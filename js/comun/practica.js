// ==========================================================
// Plantilla de práctica (se usa en todas las prácticas de Arduino y ESP32).
//
// Cada práctica es un módulo en js/practicas/<id>.js que exporta un objeto:
//
//   {
//     id: 'a1', placa: 'arduino' | 'esp32', numero: 'A1', titulo, objetivo (1 oración), tiempo,
//     material: [{ cantidad, nombre, ficha }],      // ficha = id del banco (para foto y enlace)
//     montaje(ctx) → { nombre: objeto3D, ... }     // arma TODO el circuito (ctx: THREE, M, MM)
//     pasos: [{ texto, piezas: ['nombre', ...], nuevo: 'letrero corto' }],
//     codigo: { archivo: 'a1_parpadeo.ino', bloques: [{ titulo, explicacion, lineas: [['código', 'explicación'], ...] }] },
//     programa: { *setup(A) {...}, *loop(A) {...} },   // traducción a JavaScript (ver arduino-sim.js)
//     simulacion: {
//       pines: { 13: 'LED rojo' } o [[13, 'LED rojo'], ...], // pines que se muestran en la lista de estado
//       alPin(pin, valor, tipo, piezas),             // actualizar el 3D cuando cambia un pin
//       controles: [{ tipo: 'boton' | 'interruptor' | 'deslizador', id, etiqueta, min, max, valor, formato(v), alCambiar(v, piezas, visor) }],
//       leerDigital(pin, estado), leerAnalogico(pin, estado), pulseIn(pin, nivel, estado),
//       (ESP32) leerTactil(pin, estado), analogicos: [34, ...], tactiles: [4, ...]  // cómo mostrar esos pines
//       leerSensor(nombre, estado)                   // sensores con biblioteca (A.sensor('temperatura'))
//       textoPin(pin, estado, arduino) → texto       // (opcional) cómo describir un pin en la lista
//       seguirPin(pin, valor, tipo, estado)          // (opcional) lógica que no depende del 3D (p. ej. contar pasos)
//       reiniciarEstado(estado)                      // (opcional) borrar esa lógica al reiniciar
//       lineasExtra(estado) → [[título, texto], ...] // (opcional) renglones extra en la lista de pines
//       oled: { pieza: 'oled' }                      // (opcional) pantalla OLED: A.oled en el programa
//       celular: true o { redes: [{ nombre, clave }] } // (opcional, ESP32) celular simulado para las prácticas de WiFi;
//                                                    // redes = el módem de la casa (para WiFi.begin)
//       celularBT: { botones: [['M1', 'P'], ...] }   // (opcional, ESP32) celular con Bluetooth y app de terminal
//       reiniciar(piezas),                           // dejar el 3D como al principio
//       graficaPwm: { pin: 9, nombre: 'LED' },       // (opcional) dibuja la onda PWM de ese pin
//       explicacion: 'qué debe pasar',
//     },
//     preguntas: [{ pregunta, opciones: [...], correcta: índice, explicacion }],
//     reto: { texto, pista },
//   }
//
// La página de la práctica solo llama: iniciarPractica(definicion, { raiz: '../' }).
// Todo lo de texto (material, código, preguntas y la simulación con la lista de pines)
// funciona aunque el 3D no cargue.
// ==========================================================

import { iniciarModoProyector } from './ui.js';
import { crearArduino } from './arduino-sim.js';
import { crearOled } from './oled-sim.js';
import { crearCelular } from './celular-sim.js';
import { crearCelularBT } from './celular-bt.js';
import { FICHAS } from './fichas.js';
import { seccionTerminado, estaTerminado } from './avance.js';

const PESTANAS = [
  ['armar', 'Armar'],
  ['codigo', 'Código'],
  ['simular', 'Simular'],
  ['preguntas', 'Preguntas'],
];

/** Texto completo del archivo .ino a partir de la definición. */
export function textoIno(def) {
  return `${def.codigo.bloques.flatMap((b) => b.lineas.map((l) => l[0])).join('\n')}\n`;
}

// ---------- Resaltado sencillo de C++ ----------
const PALABRAS = /\b(void|int|long|unsigned|float|bool|boolean|char|byte|const|if|else|for|while|return|true|false|String)\b/g;
const FUNCIONES = /\b(pinMode|digitalWrite|digitalRead|analogWrite|analogRead|delay|delayMicroseconds|millis|tone|noTone|pulseIn|touchRead|map|constrain|setup|loop|begin|print|println|attach|write|read|isnan|readTemperature|readHumidity|display|clearDisplay|setCursor|setTextSize|setTextColor|drawLine|drawRect|fillRect|softAP|softAPIP|on|send|handleClient|status|localIP|available|ledcAttach|ledcWrite|PCD_Init|PICC_IsNewCardPresent|PICC_ReadCardSerial|PICC_HaltA|toUpperCase)\b(?=\s*\()/g;
const CONSTANTES = /\b(HIGH|LOW|OUTPUT|INPUT|INPUT_PULLUP|LED_BUILTIN|A[0-5]|HEX|WL_CONNECTED)\b/g;
function escapar(t) {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
export function resaltar(linea) {
  // Separa el comentario (//) del código, sin confundirlo con "//" dentro de un texto.
  let enTexto = false, corte = -1;
  for (let i = 0; i < linea.length; i++) {
    if (linea[i] === '"') enTexto = !enTexto;
    if (!enTexto && linea[i] === '/' && linea[i + 1] === '/') { corte = i; break; }
  }
  const codigo = corte >= 0 ? linea.slice(0, corte) : linea;
  const comentario = corte >= 0 ? linea.slice(corte) : '';
  // Los textos entre comillas se separan primero para no colorear lo de adentro.
  const partes = codigo.split(/("[^"]*")/g).map((p) => {
    if (p.startsWith('"')) return `<span class="c-texto">${escapar(p)}</span>`;
    let h = escapar(p);
    if (/^\s*#/.test(p)) return `<span class="c-directiva">${h}</span>`;
    h = h.replace(PALABRAS, '<span class="c-palabra">$1</span>')
      .replace(FUNCIONES, '<span class="c-funcion">$1</span>')
      .replace(CONSTANTES, '<span class="c-constante">$1</span>')
      .replace(/\b(\d+(\.\d+)?)\b/g, '<span class="c-numero">$1</span>');
    return h;
  });
  return partes.join('') + (comentario ? `<span class="c-comentario">${escapar(comentario)}</span>` : '');
}

// ---------- Utilidades de DOM ----------
function el(etiqueta, atributos = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(atributos).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((h) => { if (h !== null && h !== undefined && h !== false) e.append(h); });
  return e;
}

/**
 * Arma la página de la práctica dentro de <main id="practica">.
 * @param {object} def   definición de la práctica
 * @param {object} [op]
 * @param {string} [op.raiz='../'] ruta a la raíz del sitio desde la página
 * @param {string} [op.rutaIno]     ruta del .ino si no está en codigos/ (solo la práctica de ejemplo)
 */
export function iniciarPractica(def, op = {}) {
  const raiz = op.raiz ?? '../';
  iniciarModoProyector(document.getElementById('boton-proyector'));
  const main = document.getElementById('practica');
  const carpeta = def.placa === 'esp32' ? 'esp32' : 'arduino';
  const rutaIno = op.rutaIno ?? `${raiz}codigos/${carpeta}/${def.codigo.archivo}`;
  document.title = `${def.numero}. ${def.titulo} · Simulador de Electrónica 3D`;

  // ---------- Encabezado ----------
  const encabezado = el('header', { class: 'practica-encabezado' },
    el('p', { class: 'practica-numero' }, `Práctica ${def.numero} · ${def.placa === 'esp32' ? 'ESP32' : 'Arduino UNO'}${def.tiempo ? ` · ${def.tiempo}` : ''}`),
    el('h1', {}, def.titulo, def.id !== 'ejemplo' ? el('span', { class: 'chip-terminada', hidden: !estaTerminado(def.id) }, '✔ Terminada') : null),
    el('p', { class: 'objetivo' }, el('strong', {}, 'Objetivo: '), def.objetivo));

  window.addEventListener('avance-cambio', () => {
    const chip = encabezado.querySelector('.chip-terminada');
    if (chip) chip.hidden = !estaTerminado(def.id);
  });

  // ---------- Material ----------
  const material = el('section', { class: 'material', 'aria-labelledby': 'titulo-material' },
    el('h2', { id: 'titulo-material' }, 'Material'),
    el('ul', { class: 'lista-material' }, def.material.map((m) => {
      const ficha = FICHAS.find((f) => f.id === m.ficha);
      const foto = ficha?.foto?.url
        ? el('img', { src: ficha.foto.url, alt: '', loading: 'lazy', decoding: 'async', onerror: (e) => e.target.remove() })
        : null;
      const nombre = ficha
        ? el('a', { href: `${raiz}banco.html#${ficha.id}`, title: 'Ver ficha en el banco de componentes' }, m.nombre)
        : m.nombre;
      return el('li', {}, foto, el('span', { class: 'cantidad' }, `${m.cantidad} ×`), el('span', {}, nombre));
    })));

  // ---------- Escena 3D (compartida por Armar y Simular) ----------
  const escena = el('div', {
    class: 'escena-3d escena-practica', id: 'escena-practica',
    'data-descripcion': `Circuito en 3D de la práctica ${def.numero}: ${def.titulo}`,
  });

  // ---------- Pestañas ----------
  const barra = el('div', { class: 'pestanas pestanas-practica', role: 'tablist', 'aria-label': 'Partes de la práctica' });
  const paneles = {};
  const botones = {};
  PESTANAS.forEach(([id, texto]) => {
    botones[id] = el('button', {
      type: 'button', role: 'tab', class: 'pestana', id: `tab-${id}`, 'aria-controls': `panel-${id}`,
      'aria-selected': 'false', onclick: () => irA(id),
    }, texto);
    barra.append(botones[id]);
    paneles[id] = el('section', { class: 'panel', id: `panel-${id}`, role: 'tabpanel', 'aria-labelledby': `tab-${id}`, hidden: true });
  });
  barra.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const ids = PESTANAS.map((p) => p[0]);
    const i = ids.indexOf(actual);
    const sig = ids[(i + (e.key === 'ArrowRight' ? 1 : ids.length - 1)) % ids.length];
    irA(sig);
    botones[sig].focus();
  });

  // ---------- 1. Armar ----------
  let paso = 0;
  const textoPaso = el('p', { class: 'texto-paso', 'aria-live': 'polite' });
  const contadorPaso = el('p', { class: 'contador' });
  const btnAnterior = el('button', { type: 'button', class: 'boton secundario', onclick: () => irAPaso(paso - 1) }, '← Anterior');
  const btnSiguiente = el('button', {
    type: 'button', class: 'boton',
    onclick: () => (paso === def.pasos.length - 1 ? irA('codigo') : irAPaso(paso + 1)),
  }, 'Siguiente →');
  paneles.armar.append(contadorPaso, textoPaso, el('div', { class: 'banco-acciones' }, btnAnterior, btnSiguiente));

  function irAPaso(n) {
    paso = Math.max(0, Math.min(def.pasos.length - 1, n));
    const p = def.pasos[paso];
    contadorPaso.textContent = `Paso ${paso + 1} de ${def.pasos.length}`;
    textoPaso.textContent = p.texto;
    btnAnterior.disabled = paso === 0;
    // En el último paso el botón lleva al código.
    btnSiguiente.textContent = paso === def.pasos.length - 1 ? '¡Listo! Ver el código →' : 'Siguiente →';
    if (vista3d) vista3d.mostrarPaso(paso);
  }
  // Al final del armado se invita a ver el código.
  const finArmado = el('p', { class: 'nota' }, 'Cuando termines de armar, pasa a ',
    el('a', { href: '#codigo', onclick: (e) => { e.preventDefault(); irA('codigo'); } }, 'el código'), '.');
  paneles.armar.append(finArmado);

  // ---------- 2. Código ----------
  const textoCompleto = textoIno(def);
  let numLinea = 0;
  const bloques = def.codigo.bloques.map((b) => el('section', { class: 'bloque-codigo' },
    el('h3', {}, b.titulo),
    b.explicacion ? el('p', { class: 'explicacion-bloque' }, b.explicacion) : null,
    el('ol', { class: 'lineas-codigo', start: String(numLinea + 1) }, b.lineas.map(([codigo, explicacion]) => {
      numLinea += 1;
      return el('li', { class: explicacion ? 'linea' : 'linea sin-explicacion' },
        el('code', { html: resaltar(codigo) || '&nbsp;' }),
        explicacion ? el('p', { class: 'explicacion-linea' }, explicacion) : null);
    }))));
  const avisoCopia = el('span', { class: 'aviso-copia', 'aria-live': 'polite' });
  paneles.codigo.append(
    el('div', { class: 'banco-acciones' },
      el('a', { class: 'boton', href: rutaIno, download: def.codigo.archivo }, `Descargar ${def.codigo.archivo}`),
      el('button', {
        type: 'button', class: 'boton secundario',
        onclick: async () => {
          try { await navigator.clipboard.writeText(textoCompleto); avisoCopia.textContent = 'Código copiado.'; } catch (e) {
            avisoCopia.textContent = 'No se pudo copiar: usa el botón Descargar.';
          }
        },
      }, 'Copiar código'),
      avisoCopia),
    def.editable ? el('p', {},
      el('a', { class: 'boton', href: `${raiz}editor.html?p=${def.id}` }, '✎ Cambiar este código y ejecutarlo')) : null,
    el('p', { class: 'nota' }, 'Cada línea tiene su explicación debajo. Los textos después de // son comentarios: el Arduino no los lee.'),
    ...bloques);

  // ---------- 3. Simular ----------
  const sim = def.simulacion || {};
  const estado = {};               // valores de los controles (botón presionado, potenciómetro…)
  const estadoPines = {};
  const listaPines = el('ul', { class: 'lista-pines' });
  const monitor = el('pre', { class: 'monitor-serie', 'aria-live': 'off', tabindex: '0' });
  const lineasMonitor = [];
  const btnEjecutar = el('button', { type: 'button', class: 'boton', onclick: () => (corriendo ? pausar() : ejecutar()) }, '▶ Ejecutar');
  const btnReiniciar = el('button', { type: 'button', class: 'boton secundario', onclick: () => reiniciar() }, '↺ Reiniciar');
  const reloj = el('span', { class: 'reloj-sim' });
  const controles = el('div', { class: 'controles-sim' });
  (sim.controles || []).forEach((c) => {
    if (c.tipo === 'boton') {
      estado[c.id] = false;
      const b = el('button', { type: 'button', class: 'boton secundario boton-mantener', 'aria-pressed': 'false' }, c.etiqueta);
      const poner = (si) => { estado[c.id] = si; b.setAttribute('aria-pressed', si ? 'true' : 'false'); if (vista3d && c.alCambiar) c.alCambiar(si, vista3d.piezas, vista3d); };
      // Se mantiene presionado mientras el dedo o el ratón está encima (como un botón real).
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); poner(true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => poner(false)));
      b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); poner(true); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') poner(false); });
      controles.append(b);
    } else if (c.tipo === 'interruptor') {
      // Como un botón, pero se queda así hasta volverlo a tocar (útil cuando hay que esperar varios segundos).
      estado[c.id] = false;
      const b = el('button', { type: 'button', class: 'boton secundario boton-mantener', 'aria-pressed': 'false' }, c.etiqueta);
      b.addEventListener('click', () => {
        estado[c.id] = !estado[c.id];
        b.setAttribute('aria-pressed', estado[c.id] ? 'true' : 'false');
        if (vista3d && c.alCambiar) c.alCambiar(estado[c.id], vista3d.piezas, vista3d);
      });
      controles.append(b);
    } else if (c.tipo === 'deslizador') {
      estado[c.id] = c.valor ?? c.min ?? 0;
      const salida = el('output', {}, c.formato ? c.formato(estado[c.id]) : String(estado[c.id]));
      const input = el('input', {
        type: 'range', min: c.min ?? 0, max: c.max ?? 1023, step: c.paso ?? 1, value: estado[c.id], id: `control-${c.id}`,
        oninput: (e) => {
          estado[c.id] = Number(e.target.value);
          salida.textContent = c.formato ? c.formato(estado[c.id]) : String(estado[c.id]);
          if (vista3d && c.alCambiar) c.alCambiar(estado[c.id], vista3d.piezas, vista3d);
        },
      });
      controles.append(el('div', { class: 'control' }, el('label', { for: `control-${c.id}` }, `${c.etiqueta}: `, salida), input));
    }
  });
  const btnAccionesSim = el('div', { class: 'banco-acciones' }, btnEjecutar, btnReiniciar, reloj);
  // Pantalla OLED (opcional): se ve aquí en grande y en el modelo 3D (sim.oled.pieza).
  const lienzoOled = sim.oled ? el('canvas', { class: 'pantalla-oled', width: 128, height: 64, role: 'img', 'aria-label': 'Pantalla OLED simulada' }) : null;
  const oled = sim.oled ? crearOled((lienzo) => {
    const c = lienzoOled.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, 128, 64);
    if (lienzo) c.drawImage(lienzo, 0, 0);
    if (vista3d && vista3d.piezas[sim.oled.pieza]) vista3d.piezas[sim.oled.pieza].userData.setPantalla(lienzo);
  }) : null;
  // Celular simulado (opcional): se conecta a la red WiFi del ESP32 y abre su página.
  const celular = sim.celular ? crearCelular({
    pedir(ruta, responder) {
      if (!arduino) return false;
      arduino.pedir(ruta, responder);
      return true;
    },
    redes: sim.celular.redes,
  }) : null;
  // Celular con Bluetooth (opcional): se vincula con el ESP32 y le manda letras desde una app de terminal.
  const celularBT = sim.celularBT ? crearCelularBT({
    enviar(texto) {
      if (!arduino) return false;
      arduino.enviarBluetooth(texto);
      return true;
    },
    botones: sim.celularBT.botones,
  }) : null;
  // Gráfica de la onda PWM (opcional): cuánto tiempo pasa el pin en 5 V y cuánto en 0 V.
  const grafica = sim.graficaPwm ? el('figure', { class: 'grafica-pwm' }) : null;
  let ultimoPwm = null;
  function pintarGrafica() {
    if (!grafica) return;
    const v = estadoPines[sim.graficaPwm.pin];
    // digitalWrite cuenta como 0 % o 100 %. En el ESP32, ledcWrite tiene su propia frecuencia y resolución.
    const ledc = v && v.tipo === 'ledc' ? (arduino?.pines[sim.graficaPwm.pin]?.ledc || { frecuencia: 50, bits: 16 }) : null;
    const valor = !v ? 0 : (ledc ? v.valor / 2 ** ledc.bits : (v.tipo === 'pwm' ? v.valor : (v.valor ? 255 : 0)) / 255);
    const clave = `${valor}-${ledc ? ledc.frecuencia : ''}`;
    if (clave === ultimoPwm) return;
    ultimoPwm = clave;
    const ciclo = valor;
    const voltaje = esp32 ? 3.3 : 5;
    const W = 320, H = 96, x0 = 40, ancho = W - x0 - 8, yAlto = 18, yBajo = 70, periodos = ledc ? 2 : 4;
    const T = ancho / periodos;
    let d = `M ${x0} ${ciclo > 0 ? yAlto : yBajo}`;
    for (let i = 0; i < periodos; i++) {
      const xi = x0 + i * T, xc = xi + ciclo * T, xf = xi + T;
      if (ciclo <= 0) d += ` L ${xf} ${yBajo}`;
      else if (ciclo >= 1) d += ` L ${xf} ${yAlto}`;
      else d += ` L ${xi} ${yAlto} L ${xc} ${yAlto} L ${xc} ${yBajo} L ${xf} ${yBajo}`;
    }
    const pct = ledc ? (ciclo * 100).toFixed(1) : Math.round(ciclo * 100);
    // En el UNO los pines 5 y 6 hacen PWM a unos 980 Hz; los demás (3, 9, 10, 11), a unos 490 Hz.
    const rapido = [5, 6].includes(Number(sim.graficaPwm.pin));
    grafica.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Onda PWM del pin ${sim.graficaPwm.pin}: encendido el ${pct} % del tiempo">
        <line x1="${x0}" y1="${yBajo}" x2="${W - 8}" y2="${yBajo}" class="eje"/>
        <text x="${x0 - 6}" y="${yAlto + 4}" text-anchor="end">${voltaje} V</text>
        <text x="${x0 - 6}" y="${yBajo + 4}" text-anchor="end">0 V</text>
        ${Array.from({ length: periodos + 1 }, (_, i) => `<line x1="${x0 + i * T}" y1="${yAlto - 6}" x2="${x0 + i * T}" y2="${yBajo}" class="division"/>`).join('')}
        <path d="${d}" class="onda"/>
        <text x="${x0 + T / 2}" y="${H - 6}" text-anchor="middle" class="nota-eje">${ledc ? `${(1000 / ledc.frecuencia).toFixed(0)} ms` : `≈ ${rapido ? 1 : 2} ms`}</text>
      </svg>
      ${ledc ? `<figcaption>GPIO ${sim.graficaPwm.pin}${sim.graficaPwm.nombre ? ` (${sim.graficaPwm.nombre})` : ''}: pulso de
        <strong>${(ciclo * 1000 / ledc.frecuencia).toFixed(2)} ms</strong> cada ${(1000 / ledc.frecuencia).toFixed(0)} ms
        (encendido el ${pct} % del tiempo), ${ledc.frecuencia} veces por segundo.${sim.graficaPwm.nota ? ` ${sim.graficaPwm.nota(ciclo * 1000 / ledc.frecuencia)}` : ''}</figcaption>` : `<figcaption>Pin ${sim.graficaPwm.pin}${sim.graficaPwm.nombre ? ` (${sim.graficaPwm.nombre})` : ''}: encendido el
        <strong>${pct} %</strong> del tiempo → en promedio ≈ <strong>${(ciclo * 5).toFixed(1)} V</strong>.
        Se prende y se apaga unas ${rapido ? 980 : 490} veces por segundo; el ojo solo nota el promedio.</figcaption>`}`;
  }

  // (append nativo escribiría "null" como texto: se quitan los vacíos)
  paneles.simular.append(...[
    sim.explicacion ? el('p', { class: 'instruccion' }, sim.explicacion) : null,
    btnAccionesSim,
    controles,
    lienzoOled ? el('h3', {}, 'Pantalla OLED') : null,
    lienzoOled,
    celular ? el('h3', {}, 'Celular') : null,
    celular ? celular.elemento : null,
    celularBT ? el('h3', {}, 'Celular') : null,
    celularBT ? celularBT.elemento : null,
    grafica ? el('h3', {}, 'Onda PWM') : null,
    grafica,
    el('h3', {}, 'Pines'),
    listaPines,
    // El monitor serie solo aparece si el programa lo usa.
    textoCompleto.includes('Serial') ? el('h3', {}, 'Monitor serie') : null,
    textoCompleto.includes('Serial') ? monitor : null,
  ].filter(Boolean));

  // ---------- Sonido de tone() con Web Audio (si el programa usa tone) ----------
  const usaTono = /\btone\s*\(/.test(textoCompleto);
  let ctxAudio = null, osc = null, frecActual = 0, conSonido = true;
  /** Crea o despierta el audio. Se llama también al tocar "Ejecutar" (iPhone solo deja sonar después de un toque). */
  function prepararAudio() {
    if (!usaTono || !conSonido) return false;
    try {
      if (!ctxAudio) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (!C) return false;
        ctxAudio = new C();
      }
      if (ctxAudio.state === 'suspended') ctxAudio.resume();
      return true;
    } catch (e) { return false; }
  }
  function sonar(frec) {
    if (!usaTono || frec === frecActual) return;
    frecActual = frec;
    try {
      if (frec > 0 && conSonido) {
        if (!prepararAudio()) return;
        if (!osc) {
          osc = ctxAudio.createOscillator();
          osc.type = 'square'; // onda cuadrada, como la que manda tone()
          const volumen = ctxAudio.createGain();
          volumen.gain.value = 0.035;
          osc.connect(volumen).connect(ctxAudio.destination);
          osc.start();
        }
        osc.frequency.setValueAtTime(Math.min(frec, 15000), ctxAudio.currentTime);
      } else if (osc) {
        osc.stop(); osc.disconnect(); osc = null;
      }
    } catch (e) { /* sin sonido la simulación sigue igual */ }
  }
  const callar = () => sonar(0);
  const btnSonido = usaTono ? el('button', {
    type: 'button', class: 'boton secundario', 'aria-pressed': 'true',
    onclick: () => {
      conSonido = !conSonido;
      btnSonido.setAttribute('aria-pressed', conSonido ? 'true' : 'false');
      btnSonido.textContent = conSonido ? '🔊 Sonido' : '🔇 Sin sonido';
      frecActual = -1; // obliga a revisar en el siguiente cuadro
      if (!conSonido) sonar(0);
    },
  }, '🔊 Sonido') : null;
  if (btnSonido) btnAccionesSim.insertBefore(btnSonido, reloj);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });

  let arduino = null;
  let corriendo = false;
  const esp32 = def.placa === 'esp32';
  // Pines que se muestran como lectura analógica o táctil en la lista de estado.
  const esAnalogico = (p) => (esp32 ? (sim.analogicos || []).includes(Number(p)) : Number(p) >= 14 && Number(p) <= 19);
  const esTactil = (p) => esp32 && (sim.tactiles || []).includes(Number(p));
  let ultimo = 0;
  let idCuadro = 0;

  function textoPin(pin) {
    // La práctica puede describir un pin a su manera (por ejemplo, el sensor DHT11).
    const propio = sim.textoPin && sim.textoPin(Number(pin), estado, arduino);
    if (propio) return propio;
    const v = estadoPines[pin];
    const modo = arduino?.pines[pin]?.modo;
    // Entradas: se muestra lo que lee el Arduino en este momento.
    if (esAnalogico(pin) && !v) {
      return arduino ? `analogRead = ${arduino.A.analogRead(Number(pin))}` : 'sin leer';
    }
    if (esTactil(pin) && !v && !modo) {
      return arduino ? `touchRead = ${arduino.A.touchRead(Number(pin))}` : 'sin leer';
    }
    if (modo && modo.startsWith('INPUT')) {
      return `lee ${arduino.A.digitalRead(Number(pin)) ? 'HIGH' : 'LOW'}`;
    }
    if (!v) return 'sin cambios';
    if (v.tipo === 'pwm') return `analogWrite ${v.valor} (${Math.round((v.valor / 255) * 100)} %)`;
    if (v.tipo === 'tono') return v.valor ? `tono de ${v.valor} Hz` : 'en silencio';
    if (v.tipo === 'servo') return `servo a ${v.valor}°`;
    if (v.tipo === 'ledc') {
      const c = arduino?.pines[pin]?.ledc || { frecuencia: 50, bits: 16 };
      const ciclo = v.valor / 2 ** c.bits, periodo = 1000 / c.frecuencia;
      return `PWM ${c.frecuencia} Hz, duty ${v.valor}: pulso de ${(ciclo * periodo).toFixed(2)} ms cada ${periodo.toFixed(0)} ms (${(ciclo * 100).toFixed(1)} %)`;
    }
    return v.valor ? `HIGH (${esp32 ? '3.3' : '5'} V)` : 'LOW (0 V)';
  }
  function pintarPines() {
    pintarGrafica();
    if (celular) celular.ponerRed(arduino ? arduino.red : null);
    if (celularBT) celularBT.ponerDispositivo(arduino ? arduino.bluetooth : null);
    listaPines.innerHTML = '';
    // sim.pines puede ser { 13: 'LED' } o una lista [[12, 'rojo'], [11, 'amarillo']] para elegir el orden.
    (Array.isArray(sim.pines) ? sim.pines : Object.entries(sim.pines || {})).forEach(([pin, nombre]) => {
      const activo = (estadoPines[pin] && estadoPines[pin].valor)
        || (arduino?.pines[pin]?.modo?.startsWith('INPUT') && arduino.A.digitalRead(Number(pin)));
      listaPines.append(el('li', { class: activo ? 'activo' : '' },
        el('strong', {}, esp32 ? pinNombre(pin) : `Pin ${pinNombre(pin)}`), ` · ${nombre}: `, textoPin(pin)));
    });
    // Renglones extra que la práctica quiera mostrar (por ejemplo, cuántos pasos ha dado un motor).
    (sim.lineasExtra ? sim.lineasExtra(estado) : []).forEach(([titulo, texto]) => {
      listaPines.append(el('li', {}, el('strong', {}, titulo), ` · ${texto}`));
    });
  }
  const pinNombre = (p) => (esp32 ? `GPIO ${p}` : (esAnalogico(p) ? `A${Number(p) - 14}` : p));

  function crear() {
    arduino = crearArduino({
      programa: def.programa,
      placa: def.placa,
      leerTactil: (pin) => (sim.leerTactil ? sim.leerTactil(pin, estado) : 60),
      leerSensor: (nombre) => (sim.leerSensor ? sim.leerSensor(nombre, estado) : NaN),
      oled: oled ? oled.api : null,
      redes: sim.celular && sim.celular.redes,
      alBluetooth: (t) => celularBT && celularBT.recibir(t),
      alCambiarPin(pin, valor, tipo) {
        estadoPines[pin] = { valor, tipo };
        if (sim.seguirPin) sim.seguirPin(pin, valor, tipo, estado);
        if (vista3d && sim.alPin) sim.alPin(pin, valor, tipo, vista3d.piezas, estado);
      },
      leerDigital: (pin) => (sim.leerDigital ? sim.leerDigital(pin, estado) : undefined),
      leerAnalogico: (pin) => (sim.leerAnalogico ? sim.leerAnalogico(pin, estado) : 0),
      pulseIn: (pin, nivel) => (sim.pulseIn ? sim.pulseIn(pin, nivel, estado) : 0),
      alImprimir(t) {
        lineasMonitor.push(t);
        if (lineasMonitor.length > 60) lineasMonitor.shift();
        monitor.textContent = lineasMonitor.join('\n');
        monitor.scrollTop = monitor.scrollHeight;
      },
    });
  }
  function cuadro(ahora) {
    if (!corriendo) return;
    const dt = Math.min(100, ahora - ultimo);
    ultimo = ahora;
    arduino.avanzar(dt);
    pintarPines();
    // El tono que suena es el del pin que tenga tone() activo.
    sonar(Object.values(estadoPines).reduce((f, v) => (v.tipo === 'tono' && v.valor > f ? v.valor : f), 0));
    reloj.textContent = `Tiempo: ${(arduino.reloj / 1000).toFixed(1)} s`;
    idCuadro = requestAnimationFrame(cuadro);
  }
  function ejecutar() {
    if (!arduino) crear();
    prepararAudio();
    corriendo = true;
    btnEjecutar.textContent = '⏸ Pausa';
    ultimo = performance.now();
    idCuadro = requestAnimationFrame(cuadro);
  }
  function pausar() {
    corriendo = false;
    cancelAnimationFrame(idCuadro);
    callar();
    btnEjecutar.textContent = '▶ Ejecutar';
  }
  function reiniciar() {
    pausar();
    arduino = null;
    Object.keys(estadoPines).forEach((k) => delete estadoPines[k]);
    if (sim.reiniciarEstado) sim.reiniciarEstado(estado);
    lineasMonitor.length = 0;
    monitor.textContent = '(Aquí aparece lo que el programa manda con Serial.println)';
    reloj.textContent = 'Tiempo: 0.0 s';
    if (oled) oled.apagar();
    if (vista3d && sim.reiniciar) sim.reiniciar(vista3d.piezas);
    // Los interruptores se quedan como estaban: el 3D vuelve a tomar su posición.
    if (vista3d && actual === 'simular') (sim.controles || []).forEach((c) => c.tipo === 'interruptor' && c.alCambiar && c.alCambiar(estado[c.id], vista3d.piezas, vista3d));
    pintarPines();
  }

  // ---------- 4. Preguntas y reto ----------
  let aciertos = 0, contestadas = 0;
  const marcador = el('p', { class: 'contador', 'aria-live': 'polite' });
  const actualizarMarcador = () => {
    marcador.textContent = `Contestadas: ${contestadas} de ${def.preguntas.length} · Correctas: ${aciertos}`;
  };
  const preguntas = def.preguntas.map((q, i) => {
    const retro = el('p', { class: 'retro', hidden: true });
    const nombre = `pregunta-${i}`;
    const opciones = q.opciones.map((texto, k) => el('label', { class: 'opcion' },
      el('input', {
        type: 'radio', name: nombre, value: String(k),
        onchange: () => {
          if (campo.dataset.contestada) return;
          campo.dataset.contestada = 'si';
          contestadas += 1;
          const bien = k === q.correcta;
          if (bien) aciertos += 1;
          campo.querySelectorAll('input').forEach((inp) => { inp.disabled = true; });
          campo.querySelectorAll('.opcion')[q.correcta].classList.add('correcta');
          if (!bien) campo.querySelectorAll('.opcion')[k].classList.add('incorrecta');
          retro.hidden = false;
          retro.className = `retro ${bien ? 'bien' : 'mal'}`;
          retro.textContent = `${bien ? '✔ ¡Correcto!' : `✘ La respuesta es: ${q.opciones[q.correcta]}.`} ${q.explicacion}`;
          actualizarMarcador();
        },
      }),
      el('span', {}, texto)));
    const campo = el('fieldset', { class: 'pregunta-campo' },
      el('legend', {}, `${i + 1}. ${q.pregunta}`), ...opciones, retro);
    return campo;
  });
  actualizarMarcador();
  paneles.preguntas.append(...[
    marcador, ...preguntas,
    def.reto ? el('section', { class: 'reto' },
      el('h3', {}, '🏆 Reto extra'),
      el('p', {}, def.reto.texto),
      def.reto.pista ? el('details', {}, el('summary', {}, 'Ver una pista'), el('p', {}, def.reto.pista)) : null) : null,
    // Avance del alumno (la práctica de ejemplo no cuenta).
    def.id !== 'ejemplo' ? seccionTerminado(def.id, 'práctica') : null,
  ].filter(Boolean));

  // ---------- Armar la página ----------
  const enlaceLista = el('p', { class: 'volver' },
    el('a', { href: `${raiz}${carpeta === 'esp32' ? 'esp32' : 'arduino'}.html` }, `← Todas las prácticas de ${carpeta === 'esp32' ? 'ESP32' : 'Arduino'}`));
  main.append(enlaceLista, encabezado, material,
    el('div', { class: 'practica-cuerpo' },
      el('div', { class: 'practica-visor' }, escena),
      el('div', { class: 'practica-paneles' }, barra, ...Object.values(paneles))));

  // ---------- Cambiar de pestaña ----------
  let actual = null;
  function irA(id) {
    if (!paneles[id]) id = 'armar';
    actual = id;
    PESTANAS.forEach(([p]) => {
      botones[p].setAttribute('aria-selected', p === id ? 'true' : 'false');
      paneles[p].hidden = p !== id;
    });
    // El 3D solo se ve al armar y al simular.
    const con3d = id === 'armar' || id === 'simular';
    escena.parentElement.hidden = !con3d;
    main.querySelector('.practica-cuerpo').classList.toggle('sin-visor', !con3d);
    if (id !== 'simular') pausar();
    if (vista3d) {
      if (id === 'simular') {
        vista3d.mostrarSimulacion();
        // El 3D toma la posición actual de los controles (perilla, luz del cuarto…).
        (sim.controles || []).forEach((c) => c.alCambiar && c.alCambiar(estado[c.id], vista3d.piezas, vista3d));
      }
      else if (id === 'armar') { if (sim.reiniciar) sim.reiniciar(vista3d.piezas); vista3d.mostrarPaso(paso); }
    }
    if (history.replaceState) history.replaceState(null, '', `#${id}`);
  }

  // ---------- 3D (se carga aparte) ----------
  let vista3d = null;
  irAPaso(0);
  reiniciar();
  irA(location.hash.slice(1) || 'armar');

  import('./practica3d.js')
    .then(({ crearVisorPractica }) => {
      vista3d = crearVisorPractica(escena, def);
      if (!vista3d) return;
      if (sim.reiniciar) sim.reiniciar(vista3d.piezas);
      irA(actual);
    })
    .catch((e) => {
      console.warn(e);
      escena.append(el('div', { class: 'escena-aviso' },
        'No se pudo cargar el circuito 3D (revisa tu conexión). Los pasos, el código, la simulación de los pines y las preguntas funcionan igual.'));
    });

  return { irA, irAPaso };
}
