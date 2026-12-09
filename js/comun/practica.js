// ==========================================================
// Plantilla de práctica (se usa en todas las prácticas de Arduino y ESP32).
//
// Cada práctica es un módulo en js/practicas/<id>.js que exporta un objeto:
//
//   {
//     id: 'a1', placa: 'arduino' | 'esp32', numero: 'A1', titulo, objetivo (1 oración), tiempo,
//     seccion: 'robotica'                          // (opcional) la práctica está en robotica.html y no en arduino.html
//     material: [{ cantidad, nombre, ficha }],      // ficha = id del banco (para foto y enlace)
//     montaje(ctx) → { nombre: objeto3D, ... }     // arma TODO el circuito (ctx: THREE, M, MM)
//     pasos: [{ texto, piezas: ['nombre', ...], nuevo: 'letrero corto' }],
//     codigo: { archivo: 'a1_parpadeo.ino', bloques: [{ titulo, explicacion, figura?: { svg, pie }, lineas: [['código', 'explicación'], ...] }] },
//     alMostrarPaso(n, piezas)                     // (opcional) cambiar algo del 3D en cada paso (p. ej. quitar un jumper)
//     programa: { *setup(A) {...}, *loop(A) {...} },   // traducción a JavaScript (ver arduino-sim.js)
//     simulacion: {
//       pines: { 13: 'LED rojo' } o [[13, 'LED rojo'], ...], // pines que se muestran en la lista de estado
//       alPin(pin, valor, tipo, piezas),             // actualizar el 3D cuando cambia un pin
//       controles: [{ tipo: 'boton' | 'interruptor' | 'deslizador' | 'palanca', id, etiqueta, min, max, valor, formato(v), alCambiar(v, piezas, visor) }],
//       leerDigital(pin, estado, reloj), leerAnalogico(pin, estado), pulseIn(pin, nivel, estado),  // reloj = ms del Arduino
//       (ESP32) leerTactil(pin, estado), analogicos: [34, ...], tactiles: [4, ...]  // cómo mostrar esos pines
//       leerSensor(nombre, estado)                   // sensores con biblioteca (A.sensor('temperatura'))
//       textoPin(pin, estado, arduino) → texto       // (opcional) cómo describir un pin en la lista
//       seguirPin(pin, valor, tipo, estado)          // (opcional) lógica que no depende del 3D (p. ej. contar pasos)
//       reiniciarEstado(estado)                      // (opcional) borrar esa lógica al reiniciar
//       lineasExtra(estado) → [[título, texto], ...] // (opcional) renglones extra en la lista de pines
//       oled: { pieza: 'oled' }                      // (opcional) pantalla OLED: A.oled en el programa
//       lcd: { pieza, contraste: id del control, direccion(estado) → 0x27 } // (opcional) LCD 16x2 I2C: A.lcd
//       pantallaArriba: true                         // (opcional) la pantalla OLED o LCD se ve antes de los controles
//       celular: true o { redes: [{ nombre, clave }] } // (opcional, ESP32) celular simulado para las prácticas de WiFi;
//                                                    // redes = el módem de la casa (para WiFi.begin)
//       celularBT: { botones: [['M1', 'P'], ...] }   // (opcional, ESP32) celular con Bluetooth y app de terminal
//       redes: [{ nombre, clave }]                   // (opcional, ESP32) red de la casa para WiFi.begin, sin celular
//       http(url, estado, reloj) → { codigo, cuerpo }// (opcional, ESP32) quien contesta A.http(url) (servicio en internet)
//       panel(estado) → { elemento, pintar(estado, arduino) } // (opcional) panel propio en Simular (p. ej. el canal de E11)
//       alAvanzar(dtMs, piezas, estado)              // (opcional) en cada cuadro, solo mientras el programa corre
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
import { crearLcd } from './lcd-sim.js';
import { crearCelular } from './celular-sim.js';
import { crearCelularBT } from './celular-bt.js';
import { FICHAS } from './fichas.js';
import { seccionTerminado, estaTerminado } from './avance.js';
import { crearControles, crearSonido, crearGraficaPwm, tonoActual } from './sim-ui.js';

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
const FUNCIONES = /\b(pinMode|digitalWrite|digitalRead|analogWrite|analogRead|delay|delayMicroseconds|millis|tone|noTone|pulseIn|touchRead|map|constrain|setup|loop|begin|print|println|attach|write|read|isnan|readTemperature|readHumidity|display|clearDisplay|setCursor|setTextSize|setTextColor|drawLine|drawRect|fillRect|softAP|softAPIP|on|send|handleClient|status|localIP|available|ledcAttach|ledcWrite|PCD_Init|PICC_IsNewCardPresent|PICC_ReadCardSerial|PICC_HaltA|toUpperCase|init|backlight|noBacklight|clear|home)\b(?=\s*\()/g;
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
    // (Opcional) un diagrama hecho con código: figura: { svg: '<svg…>', pie: 'texto debajo' }
    b.figura ? el('figure', { class: 'figura-bloque' }, el('div', { html: b.figura.svg }), b.figura.pie ? el('figcaption', {}, b.figura.pie) : null) : null,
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
      el('a', { class: 'boton', href: `${raiz}editor.html?p=${def.id}` }, '✎ Cambiar este código y ejecutarlo')) : '', // (append escribiría "null")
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
  const controles = crearControles(sim.controles, estado, (c, v) => {
    if (vista3d && c.alCambiar) c.alCambiar(v, vista3d.piezas, vista3d);
    if (lcd) lcd.refrescar(); // la perilla de contraste se nota aunque la simulación esté en pausa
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
  // Pantalla LCD 16x2 con módulo I2C (opcional): se ve aquí en grande y en el modelo 3D (sim.lcd.pieza).
  const lienzoLcd = sim.lcd ? el('canvas', { class: 'pantalla-lcd', role: 'img', 'aria-label': 'Pantalla LCD apagada' }) : null;
  const ponerLcd3d = (lienzo) => {
    const pieza = vista3d && vista3d.piezas[sim.lcd.pieza];
    if (pieza) pieza.userData.setPantalla(lienzo);
  };
  const lcd = sim.lcd ? crearLcd({
    contraste: () => (sim.lcd.contraste ? estado[sim.lcd.contraste] ?? 50 : 50),
    direccionModulo: () => (sim.lcd.direccion ? sim.lcd.direccion(estado) : 0x27),
    alDibujar(lienzo) {
      lienzoLcd.width = lienzo.width; lienzoLcd.height = lienzo.height;
      lienzoLcd.getContext('2d').drawImage(lienzo, 0, 0);
      lienzoLcd.setAttribute('aria-label', lienzo.getAttribute('aria-label') || 'Pantalla LCD');
      ponerLcd3d(lienzo);
    },
  }) : null; // se dibuja apagada en reiniciar()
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
  // Panel propio de la práctica (opcional), por ejemplo el canal de internet de E11.
  const panelPropio = sim.panel ? sim.panel(estado) : null;
  // Gráfica de la onda PWM (opcional): cuánto tiempo pasa el pin en 5 V y cuánto en 0 V.
  const graficaPwm = crearGraficaPwm(sim.graficaPwm, def.placa === 'esp32');
  const grafica = graficaPwm.elemento;
  const pintarGrafica = () => graficaPwm.pintar(estadoPines, arduino);

  // (append nativo escribiría "null" como texto: se quitan los vacíos)
  paneles.simular.append(...[
    sim.explicacion ? el('p', { class: 'instruccion' }, sim.explicacion) : null,
    btnAccionesSim,
    // Con sim.pantallaArriba (A19, joystick) la pantalla va antes de los controles: en el celular se ve
    // la pantalla arriba mientras el pulgar mueve la palanca abajo.
    sim.pantallaArriba ? null : controles,
    lienzoOled ? el('h3', {}, 'Pantalla OLED') : null,
    lienzoOled,
    lienzoLcd ? el('h3', {}, 'Pantalla LCD') : null,
    lienzoLcd,
    sim.pantallaArriba ? controles : null,
    celular ? el('h3', {}, 'Celular') : null,
    celular ? celular.elemento : null,
    celularBT ? el('h3', {}, 'Celular') : null,
    celularBT ? celularBT.elemento : null,
    panelPropio ? panelPropio.elemento : null,
    grafica ? el('h3', {}, 'Onda PWM') : null,
    grafica,
    el('h3', {}, 'Pines'),
    listaPines,
    // El monitor serie solo aparece si el programa lo usa.
    textoCompleto.includes('Serial') ? el('h3', {}, 'Monitor serie') : null,
    textoCompleto.includes('Serial') ? monitor : null,
  ].filter(Boolean));

  // ---------- Sonido de tone() con Web Audio (si el programa usa tone) ----------
  const sonido = crearSonido(/\btone\s*\(/.test(textoCompleto));
  const prepararAudio = sonido.preparar;
  const sonar = sonido.sonar;
  const callar = sonido.callar;
  if (sonido.activo) btnAccionesSim.insertBefore(sonido.boton, reloj);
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
    if (panelPropio) panelPropio.pintar(estado, arduino);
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
      lcd: lcd ? lcd.api : null,
      redes: sim.redes || (sim.celular && sim.celular.redes),
      http: sim.http ? (url, reloj) => sim.http(url, estado, reloj) : undefined,
      alBluetooth: (t) => celularBT && celularBT.recibir(t),
      alCambiarPin(pin, valor, tipo) {
        estadoPines[pin] = { valor, tipo };
        if (sim.seguirPin) sim.seguirPin(pin, valor, tipo, estado);
        if (vista3d && sim.alPin) sim.alPin(pin, valor, tipo, vista3d.piezas, estado);
      },
      // Tercer dato: el reloj del Arduino (ms), para sensores con tiempos propios (PIR de A17).
      leerDigital: (pin) => (sim.leerDigital ? sim.leerDigital(pin, estado, arduino ? arduino.reloj : 0) : undefined),
      leerAnalogico: (pin) => (sim.leerAnalogico ? sim.leerAnalogico(pin, estado) : 0),
      pulseIn: (pin, nivel) => (sim.pulseIn ? sim.pulseIn(pin, nivel, estado) : 0),
      alImprimir(t) {
        lineasMonitor.push(t);
        if (lineasMonitor.length > 60) lineasMonitor.shift();
        monitor.textContent = lineasMonitor.join('\n');
        monitor.scrollTop = monitor.scrollHeight;
      },
    });
    if (lcd) lcd.encender(); // el Arduino arranca: la pantalla recibe corriente
  }
  function cuadro(ahora) {
    if (!corriendo) return;
    const dt = Math.min(100, ahora - ultimo);
    ultimo = ahora;
    if (vista3d && sim.alAvanzar) {
      // La práctica mueve algo con el tiempo del Arduino (p. ej. el carrito de R2; en pausa no se mueve).
      // Arduino y movimiento avanzan juntos en pasos de 10 ms: así los sensores "ven" la posición casi al instante,
      // aunque el equipo sea lento y cada cuadro tarde más.
      for (let hecho = 0; hecho < dt; hecho += 10) {
        const d = Math.min(10, dt - hecho);
        arduino.avanzar(d);
        sim.alAvanzar(d, vista3d.piezas, estado);
      }
    } else {
      arduino.avanzar(dt);
    }
    if (lcd) lcd.refrescar();
    pintarPines();
    // El tono que suena es el del pin que tenga tone() activo.
    sonar(tonoActual(estadoPines));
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
    if (lcd) lcd.apagar();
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
  const [paginaLista, nombreLista] = def.seccion === 'robotica' ? ['robotica', 'robótica']
    : carpeta === 'esp32' ? ['esp32', 'ESP32'] : ['arduino', 'Arduino'];
  const enlaceLista = el('p', { class: 'volver' },
    el('a', { href: `${raiz}${paginaLista}.html` }, `← Todas las prácticas de ${nombreLista}`));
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
        if (lcd) ponerLcd3d(lcd.lienzo);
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
