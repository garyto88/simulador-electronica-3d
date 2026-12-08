// ==========================================================
// Editor de código: el alumno cambia el programa de una práctica
// y lo ejecuta en el navegador (mini intérprete, ver mini-cpp.js)
// con el circuito 3D, la lista de pines y el monitor serie.
// ==========================================================
import { iniciarModoProyector } from './comun/ui.js';
import { prepararPrograma, ErrorPrograma } from './comun/mini-cpp.js';
import { crearArduino } from './comun/arduino-sim.js';
import { PRACTICAS_EDITOR } from './editor-practicas.js';

function el(etiqueta, atributos = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(atributos).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((h) => { if (h !== null && h !== undefined && h !== false) e.append(h); });
  return e;
}
const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
const borrar = (k) => { try { localStorage.removeItem(k); } catch (e) { /* nada */ } };

export async function iniciarEditor(main) {
  iniciarModoProyector(document.getElementById('boton-proyector'));
  const id = new URLSearchParams(location.search).get('p') || 'a1';
  const conf = PRACTICAS_EDITOR[id] || PRACTICAS_EDITOR.a1;
  const def = (await conf.cargar()).default;
  const original = `${def.codigo.bloques.flatMap((b) => b.lineas.map((l) => l[0])).join('\n')}\n`;
  const CLAVE = `sim3d-editor-${def.id}`;
  const sim = def.simulacion || {};
  document.title = `Editor de código: ${def.numero} · Simulador de Electrónica 3D`;

  // ---------- Encabezado ----------
  main.append(el('header', { class: 'practica-encabezado' },
    el('p', { class: 'practica-numero' },
      el('a', { href: `practicas/${def.id}.html#codigo` }, `← Práctica ${def.numero}. ${def.titulo}`)),
    el('h1', {}, 'Programa tú mismo'),
    el('p', { class: 'objetivo' }, 'Cambia el programa, presiona ', el('strong', {}, '▶ Ejecutar'),
      ' y mira qué hace el Arduino. Si algo está mal escrito, aquí te dice en qué línea. ', conf.circuito)));

  // ---------- Editor ----------
  const numeros = el('pre', { class: 'editor-numeros', 'aria-hidden': 'true' });
  const area = el('textarea', {
    class: 'editor-texto', id: 'codigo', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off',
    autocorrect: 'off', wrap: 'off', 'aria-label': 'Código del programa (C++ de Arduino)', 'aria-describedby': 'estado-programa',
  });
  area.value = leer(CLAVE) ?? original;
  const caja = el('div', { class: 'editor-caja' }, numeros, area);
  const estado = el('div', { class: 'estado-programa', id: 'estado-programa', role: 'status', 'aria-live': 'polite' });
  const btnEjecutar = el('button', { type: 'button', class: 'boton', title: 'También con Ctrl + Enter' }, '▶ Ejecutar');
  const btnReiniciar = el('button', { type: 'button', class: 'boton secundario' }, '↺ Reiniciar');
  const btnOriginal = el('button', { type: 'button', class: 'boton secundario' }, 'Volver al original');
  const btnDescargar = el('button', { type: 'button', class: 'boton secundario' }, 'Descargar .ino');
  const avisoGuardado = el('p', { class: 'nota' }, 'Tus cambios se guardan solos en este dispositivo.');

  // ---------- Simulación ----------
  const escena = el('div', { class: 'escena-3d', id: 'escena-editor', 'data-descripcion': `Circuito de la práctica ${def.numero} en 3D` });
  const reloj = el('span', { class: 'reloj-sim' }, 'Tiempo: 0.0 s');
  const listaPines = el('ul', { class: 'lista-pines' });
  const monitor = el('pre', { class: 'monitor-serie', tabindex: '0', 'aria-label': 'Monitor serie' });

  main.append(el('div', { class: 'editor-rejilla' },
    el('section', { class: 'editor-columna', 'aria-labelledby': 'titulo-codigo' },
      el('h2', { id: 'titulo-codigo' }, 'Tu programa'),
      caja,
      el('div', { class: 'banco-acciones' }, btnEjecutar, btnReiniciar, btnOriginal, btnDescargar),
      estado,
      avisoGuardado),
    el('section', { class: 'editor-columna', 'aria-labelledby': 'titulo-sim' },
      el('h2', { id: 'titulo-sim' }, 'Así se ve'),
      escena,
      el('div', { class: 'banco-acciones' }, reloj),
      el('h3', {}, 'Pines'),
      listaPines,
      el('h3', {}, 'Monitor serie'),
      monitor)));

  main.append(
    el('section', { class: 'seccion-ideas', 'aria-labelledby': 'titulo-ideas' },
      el('h2', { id: 'titulo-ideas' }, 'Ideas para probar'),
      el('ol', {}, conf.ideas.map((t) => el('li', {}, t.split('`').map((parte, i) => (i % 2 ? el('code', {}, parte) : parte)))))),
    el('details', { class: 'detalle-guia' },
      el('summary', {}, '¿Qué instrucciones entiende este editor?'),
      el('ul', {},
        el('li', {}, el('code', {}, 'pinMode, digitalWrite, digitalRead, analogWrite, analogRead, delay, millis, map, constrain, min, max, abs, random, tone, noTone')),
        el('li', {}, el('code', {}, 'Serial.begin, Serial.print, Serial.println')),
        el('li', {}, 'Variables ', el('code', {}, 'int, long, unsigned long, byte, bool, float'), ' (también ', el('code', {}, 'const'), ' y ', el('code', {}, '#define'), ').'),
        el('li', {}, el('code', {}, 'if / else, for, while, do-while, break, continue'), ' y tus propias funciones con ', el('code', {}, 'return'), '.'),
        el('li', {}, 'Los números se portan como en el Arduino UNO: ', el('code', {}, 'int'), ' llega hasta 32767 (si te pasas, da la vuelta a negativos) y ',
          el('code', {}, '7 / 2'), ' da 3 porque quita los decimales.')),
      el('p', { class: 'nota' }, 'Todavía no entiende bibliotecas (#include), arreglos, String ni char. '
        + 'Este editor interpreta el programa en el navegador para que funcione en cualquier celular y sin internet; '
        + 'el Arduino de verdad lo compila con el IDE de Arduino, que es más estricto y entiende todo el lenguaje C++.')));

  // ---------- Números de línea ----------
  let lineaError = 0;
  function pintarNumeros() {
    const n = area.value.split('\n').length;
    numeros.textContent = '';
    for (let i = 1; i <= n; i++) {
      numeros.append(el('span', { class: i === lineaError ? 'con-error' : '' }, String(i)), '\n');
    }
    numeros.scrollTop = area.scrollTop;
  }
  area.addEventListener('scroll', () => { numeros.scrollTop = area.scrollTop; });

  function irALinea(n) {
    const lineas = area.value.split('\n');
    const inicio = lineas.slice(0, n - 1).reduce((s, l) => s + l.length + 1, 0);
    area.focus();
    area.setSelectionRange(inicio, inicio + (lineas[n - 1] || '').length);
    const alto = parseFloat(getComputedStyle(area).lineHeight) || 24;
    area.scrollTop = Math.max(0, (n - 3) * alto);
  }

  function mostrarEstado(tipo, titulo, linea, avisos = []) {
    estado.className = `estado-programa ${tipo}`;
    estado.textContent = '';
    estado.append(el('p', { class: 'estado-titulo' }, titulo));
    if (linea) estado.append(el('button', { type: 'button', class: 'boton secundario boton-chico', onclick: () => irALinea(linea) }, `Ir a la línea ${linea}`));
    if (avisos.length) {
      estado.append(el('ul', { class: 'lista-avisos' }, avisos.map((a) => el('li', {},
        el('strong', {}, a.linea ? `Aviso (línea ${a.linea}): ` : 'Aviso: '), a.mensaje))));
    }
    lineaError = tipo === 'error' ? linea : 0;
    pintarNumeros();
  }

  // ---------- 3D ----------
  let vista3d = null;
  import('./comun/practica3d.js')
    .then(({ crearVisorPractica }) => {
      vista3d = crearVisorPractica(escena, def);
      if (!vista3d) return;
      vista3d.mostrarSimulacion();
      if (sim.reiniciar) sim.reiniciar(vista3d.piezas);
    })
    .catch((e) => {
      console.warn(e);
      escena.append(el('div', { class: 'escena-aviso' }, 'No se pudo cargar el circuito 3D. La lista de pines y el monitor serie funcionan igual.'));
    });

  // ---------- Ejecutar ----------
  let arduino = null;
  let corriendo = false;
  let idCuadro = 0;
  let ultimo = 0;
  let pinesSim = {};
  let lineasMonitor = [];
  let avisosEjecucion = [];
  let avisosFijos = [];
  const nombres = Object.fromEntries(Array.isArray(sim.pines) ? sim.pines : Object.entries(sim.pines || {}));

  function pintarPines() {
    listaPines.textContent = '';
    const usados = new Set([...Object.keys(arduino ? arduino.pines : {}), ...Object.keys(pinesSim)].map(Number));
    if (!usados.size) { listaPines.append(el('li', {}, 'Todavía no se usa ningún pin.')); return; }
    [...usados].sort((a, b) => a - b).forEach((pin) => {
      const p = pinesSim[pin];
      const modo = arduino?.pines[pin]?.modo;
      let texto;
      if (!p) texto = modo ? `modo ${modo}` : '—';
      else if (p.tipo === 'pwm') texto = `PWM ${p.valor} de 255 (${Math.round((p.valor / 255) * 100)} %)`;
      else if (p.tipo === 'tono') texto = p.valor ? `tono de ${p.valor} Hz` : 'sin tono';
      else texto = p.valor ? (p.debil ? 'HIGH débil (falta pinMode OUTPUT)' : 'HIGH (5 V)') : 'LOW (0 V)';
      const nombrePin = pin >= 14 ? `A${pin - 14}` : String(pin);
      listaPines.append(el('li', { class: p && p.valor ? 'activo' : '' },
        el('strong', {}, `Pin ${nombrePin}`), nombres[pin] ? ` · ${nombres[pin]}` : ' · (no hay nada conectado)', `: ${texto}`));
    });
  }

  function detener() {
    corriendo = false;
    cancelAnimationFrame(idCuadro);
    btnEjecutar.textContent = '▶ Ejecutar';
  }
  function limpiar() {
    detener();
    arduino = null;
    pinesSim = {};
    lineasMonitor = [];
    monitor.textContent = '(Aquí aparece lo que el programa manda con Serial.print y Serial.println)';
    reloj.textContent = 'Tiempo: 0.0 s';
    if (vista3d && sim.reiniciar) sim.reiniciar(vista3d.piezas);
    pintarPines();
  }

  function cuadro(ahora) {
    if (!corriendo) return;
    const dt = Math.min(100, ahora - ultimo);
    ultimo = ahora;
    try {
      arduino.avanzar(dt);
    } catch (e) {
      detener();
      if (e instanceof ErrorPrograma) mostrarEstado('error', `Se detuvo: ${e.message}`, e.linea);
      else { console.error(e); mostrarEstado('error', 'Algo falló al ejecutar el programa. Revisa la última línea que cambiaste.'); }
      return;
    }
    reloj.textContent = `Tiempo: ${(arduino.reloj / 1000).toFixed(1)} s`;
    pintarPines();
    idCuadro = requestAnimationFrame(cuadro);
  }

  function ejecutar() {
    if (corriendo) { detener(); return; }
    if (!arduino) {
      let preparado;
      try {
        preparado = prepararPrograma(area.value);
      } catch (e) {
        if (!(e instanceof ErrorPrograma)) { console.error(e); mostrarEstado('error', 'No pude leer el programa.'); return; }
        mostrarEstado('error', `Hay un error. ${e.message}`, e.linea);
        return;
      }
      limpiar();
      avisosFijos = preparado.avisos;
      avisosEjecucion = [];
      arduino = crearArduino({
        programa: preparado.crear({
          alAviso: (a) => {
            avisosEjecucion.push(a);
            mostrarEstado('bien', '✔ El programa está corriendo.', 0, [...avisosFijos, ...avisosEjecucion]);
          },
          alPinDebil: (pin, valor) => {
            if (pinesSim[pin]) pinesSim[pin].debil = true;
            if (vista3d && conf.pinDebil) conf.pinDebil(pin, valor, vista3d.piezas);
          },
        }),
        alCambiarPin(pin, valor, tipo) {
          pinesSim[pin] = { valor, tipo };
          if (vista3d && sim.alPin) sim.alPin(pin, valor, tipo, vista3d.piezas, {});
        },
        leerDigital: (pin) => (sim.leerDigital ? sim.leerDigital(pin, {}) : undefined),
        leerAnalogico: (pin) => (sim.leerAnalogico ? sim.leerAnalogico(pin, {}) : 0),
        alImprimir(t) {
          lineasMonitor.push(t);
          if (lineasMonitor.length > 80) lineasMonitor.shift();
          monitor.textContent = lineasMonitor.join('\n');
          monitor.scrollTop = monitor.scrollHeight;
        },
      });
      mostrarEstado('bien', '✔ El programa está corriendo.', 0, avisosFijos);
      if (vista3d) vista3d.mostrarSimulacion();
    }
    corriendo = true;
    btnEjecutar.textContent = '⏸ Pausa';
    ultimo = performance.now();
    idCuadro = requestAnimationFrame(cuadro);
  }

  btnEjecutar.addEventListener('click', ejecutar);
  btnReiniciar.addEventListener('click', () => {
    limpiar();
    mostrarEstado('info', 'Listo. Presiona ▶ Ejecutar para empezar desde el principio.');
  });
  btnOriginal.addEventListener('click', () => {
    if (area.value !== original && !window.confirm('¿Borrar tus cambios y volver al programa original?')) return;
    area.value = original;
    borrar(CLAVE);
    limpiar();
    mostrarEstado('info', 'Volviste al programa original de la práctica.');
  });
  btnDescargar.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([area.value], { type: 'text/plain' }));
    const a = el('a', { href: url, download: conf.archivo });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  let reloj2 = 0;
  area.addEventListener('input', () => {
    if (arduino) {
      limpiar();
      mostrarEstado('info', 'Cambiaste el programa. Presiona ▶ Ejecutar para probarlo.');
    } else if (lineaError) {
      lineaError = 0;
    }
    pintarNumeros();
    clearTimeout(reloj2);
    reloj2 = setTimeout(() => (area.value === original ? borrar(CLAVE) : guardar(CLAVE, area.value)), 400);
  });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ejecutar(); }
  });

  limpiar();
  mostrarEstado('info', area.value === original
    ? 'Este es el programa de la práctica. Presiona ▶ Ejecutar o cámbialo primero.'
    : 'Recuperé los cambios que habías hecho. Presiona ▶ Ejecutar para probarlos.');
}
