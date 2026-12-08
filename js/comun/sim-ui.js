// ==========================================================
// Piezas de la simulación que usan la página de cada práctica
// (practica.js) y el editor de código (editor.js):
//   crearControles  botones, interruptores y deslizadores (botón presionado, perilla…)
//   crearSonido     el sonido de tone() con Web Audio
//   crearGraficaPwm la onda PWM de un pin
// ==========================================================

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

/**
 * Controles de la simulación (sim.controles). Guarda su valor en `estado[c.id]`
 * y llama `alCambiar(c, valor)` cada vez que cambian (para mover el 3D).
 * @returns {HTMLElement} el contenedor con los controles
 */
export function crearControles(controles, estado, alCambiar) {
  const caja = el('div', { class: 'controles-sim' });
  (controles || []).forEach((c) => {
    if (c.tipo === 'boton') {
      estado[c.id] = false;
      const b = el('button', { type: 'button', class: 'boton secundario boton-mantener', 'aria-pressed': 'false' }, c.etiqueta);
      const poner = (si) => { estado[c.id] = si; b.setAttribute('aria-pressed', si ? 'true' : 'false'); alCambiar(c, si); };
      // Se mantiene presionado mientras el dedo o el ratón está encima (como un botón real).
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); poner(true); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => poner(false)));
      b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); poner(true); } });
      b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') poner(false); });
      caja.append(b);
    } else if (c.tipo === 'interruptor') {
      // Como un botón, pero se queda así hasta volverlo a tocar (útil cuando hay que esperar varios segundos).
      estado[c.id] = false;
      const b = el('button', { type: 'button', class: 'boton secundario boton-mantener', 'aria-pressed': 'false' }, c.etiqueta);
      b.addEventListener('click', () => {
        estado[c.id] = !estado[c.id];
        b.setAttribute('aria-pressed', estado[c.id] ? 'true' : 'false');
        alCambiar(c, estado[c.id]);
      });
      caja.append(b);
    } else if (c.tipo === 'deslizador') {
      estado[c.id] = c.valor ?? c.min ?? 0;
      const salida = el('output', {}, c.formato ? c.formato(estado[c.id]) : String(estado[c.id]));
      const input = el('input', {
        type: 'range', min: c.min ?? 0, max: c.max ?? 1023, step: c.paso ?? 1, value: estado[c.id], id: `control-${c.id}`,
        oninput: (e) => {
          estado[c.id] = Number(e.target.value);
          salida.textContent = c.formato ? c.formato(estado[c.id]) : String(estado[c.id]);
          alCambiar(c, estado[c.id]);
        },
      });
      caja.append(el('div', { class: 'control' }, el('label', { for: `control-${c.id}` }, `${c.etiqueta}: `, salida), input));
    } else if (c.tipo === 'palanca') {
      caja.append(crearPalanca(c, estado, alCambiar));
    } else if (c.tipo === 'teclado') {
      caja.append(crearTeclado(c, estado, alCambiar));
    }
  });
  return caja;
}

/**
 * Palanca de 2 ejes (joystick) que se arrastra con el dedo o el ratón, o con las flechas del teclado.
 * Como la real, regresa sola al centro al soltarla. Guarda `estado[c.id] = { x, y }`:
 * x de −1 (izquierda) a 1 (derecha) e y de −1 (abajo) a 1 (arriba).
 * c.formato(v) → texto que se lee debajo (por ejemplo, los números de analogRead).
 */
function crearPalanca(c, estado, alCambiar) {
  const RECORRIDO = 0.32; // la perilla se mueve hasta 32 % del ancho desde el centro
  estado[c.id] = { x: 0, y: 0 };
  const salida = el('output', { 'aria-live': 'polite' });
  const perilla = el('span', { class: 'palanca-perilla' });
  const zona = el('div', {
    class: 'palanca-zona', tabindex: '0', role: 'group',
    'aria-label': `${c.etiqueta}. Arrástrala o usa las flechas del teclado; al soltar regresa al centro.`,
  }, el('span', { class: 'palanca-cruz' }), perilla);
  const ponerTexto = () => { salida.textContent = c.formato ? c.formato(estado[c.id]) : `x = ${estado[c.id].x.toFixed(2)}, y = ${estado[c.id].y.toFixed(2)}`; };
  function poner(x, y) {
    // Se queda dentro del círculo (como la palanca real, que no pasa de su tope).
    const r = Math.hypot(x, y);
    if (r > 1) { x /= r; y /= r; }
    x = Math.round(x * 100) / 100;
    y = Math.round(y * 100) / 100;
    const v = estado[c.id];
    if (v.x === x && v.y === y) return;
    estado[c.id] = { x, y };
    perilla.style.left = `${50 + x * RECORRIDO * 100}%`;
    perilla.style.top = `${50 - y * RECORRIDO * 100}%`;
    zona.classList.toggle('movida', x !== 0 || y !== 0);
    ponerTexto();
    alCambiar(c, estado[c.id]);
  }
  const desdePuntero = (e) => {
    const r = zona.getBoundingClientRect();
    const radio = r.width * RECORRIDO;
    poner((e.clientX - (r.left + r.width / 2)) / radio, -(e.clientY - (r.top + r.height / 2)) / radio);
  };
  let arrastrando = false;
  zona.addEventListener('pointerdown', (e) => { e.preventDefault(); arrastrando = true; zona.setPointerCapture?.(e.pointerId); zona.focus({ preventScroll: true }); desdePuntero(e); });
  zona.addEventListener('pointermove', (e) => { if (arrastrando) desdePuntero(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => zona.addEventListener(ev, () => { if (arrastrando) { arrastrando = false; poner(0, 0); } }));
  // Teclado: mientras una flecha está presionada, la palanca va hasta el tope en esa dirección.
  const teclas = new Set();
  const FLECHAS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  const desdeTeclas = () => {
    let x = 0, y = 0;
    teclas.forEach((k) => { x += FLECHAS[k][0]; y += FLECHAS[k][1]; });
    poner(x, y);
  };
  zona.addEventListener('keydown', (e) => { if (FLECHAS[e.key]) { e.preventDefault(); teclas.add(e.key); desdeTeclas(); } });
  zona.addEventListener('keyup', (e) => { if (FLECHAS[e.key]) { e.preventDefault(); teclas.delete(e.key); desdeTeclas(); } });
  zona.addEventListener('blur', () => { teclas.clear(); if (!arrastrando) poner(0, 0); });
  ponerTexto();
  return el('div', { class: 'control control-palanca' }, el('span', { class: 'etiqueta-control' }, c.etiqueta), zona, salida);
}

/**
 * Sonido de tone() con Web Audio (solo si el programa usa tone).
 * @returns {{ preparar: () => boolean, sonar: (hz) => void, callar: () => void, boton: HTMLElement|null, activo: boolean }}
 */
export function crearSonido(usaTono) {
  let ctxAudio = null, osc = null, frecActual = 0, conSonido = true;
  /** Crea o despierta el audio. Se llama también al tocar "Ejecutar" (iPhone solo deja sonar después de un toque). */
  function preparar() {
    if (!sonido.activo || !conSonido) return false;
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
    if (!sonido.activo || frec === frecActual) return;
    frecActual = frec;
    try {
      if (frec > 0 && conSonido) {
        if (!preparar()) return;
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
  const boton = el('button', {
    type: 'button', class: 'boton secundario', 'aria-pressed': 'true',
    onclick: () => {
      conSonido = !conSonido;
      boton.setAttribute('aria-pressed', conSonido ? 'true' : 'false');
      boton.textContent = conSonido ? '🔊 Sonido' : '🔇 Sin sonido';
      frecActual = -1; // obliga a revisar en el siguiente cuadro
      if (!conSonido) sonar(0);
    },
  }, '🔊 Sonido');
  const sonido = {
    preparar, sonar, callar: () => sonar(0),
    /** El editor lo activa cuando el programa del alumno empieza a usar tone(). */
    activo: usaTono,
    boton,
  };
  return sonido;
}

/** Tono que debe sonar: el más agudo de los pines con tone() activo (0 = silencio). */
export function tonoActual(estadoPines) {
  return Object.values(estadoPines).reduce((f, v) => (v.tipo === 'tono' && v.valor > f ? v.valor : f), 0);
}

/**
 * Gráfica de la onda PWM (sim.graficaPwm): cuánto tiempo pasa el pin en 5 V y cuánto en 0 V.
 * @returns {{ elemento: HTMLElement|null, pintar: (estadoPines, arduino) => void }}
 */
export function crearGraficaPwm(conf, esp32) {
  if (!conf) return { elemento: null, pintar() {} };
  const grafica = el('figure', { class: 'grafica-pwm' });
  let ultimoPwm = null;
  function pintar(estadoPines, arduino) {
    const v = estadoPines[conf.pin];
    // digitalWrite cuenta como 0 % o 100 %. En el ESP32, ledcWrite tiene su propia frecuencia y resolución.
    const ledc = v && v.tipo === 'ledc' ? (arduino?.pines[conf.pin]?.ledc || { frecuencia: 50, bits: 16 }) : null;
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
    const rapido = [5, 6].includes(Number(conf.pin));
    grafica.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Onda PWM del pin ${conf.pin}: encendido el ${pct} % del tiempo">
        <line x1="${x0}" y1="${yBajo}" x2="${W - 8}" y2="${yBajo}" class="eje"/>
        <text x="${x0 - 6}" y="${yAlto + 4}" text-anchor="end">${voltaje} V</text>
        <text x="${x0 - 6}" y="${yBajo + 4}" text-anchor="end">0 V</text>
        ${Array.from({ length: periodos + 1 }, (_, i) => `<line x1="${x0 + i * T}" y1="${yAlto - 6}" x2="${x0 + i * T}" y2="${yBajo}" class="division"/>`).join('')}
        <path d="${d}" class="onda"/>
        <text x="${x0 + T / 2}" y="${H - 6}" text-anchor="middle" class="nota-eje">${ledc ? `${(1000 / ledc.frecuencia).toFixed(0)} ms` : `≈ ${rapido ? 1 : 2} ms`}</text>
      </svg>
      ${ledc ? `<figcaption>GPIO ${conf.pin}${conf.nombre ? ` (${conf.nombre})` : ''}: pulso de
        <strong>${(ciclo * 1000 / ledc.frecuencia).toFixed(2)} ms</strong> cada ${(1000 / ledc.frecuencia).toFixed(0)} ms
        (encendido el ${pct} % del tiempo), ${ledc.frecuencia} veces por segundo.${conf.nota ? ` ${conf.nota(ciclo * 1000 / ledc.frecuencia)}` : ''}</figcaption>` : `<figcaption>Pin ${conf.pin}${conf.nombre ? ` (${conf.nombre})` : ''}: encendido el
        <strong>${pct} %</strong> del tiempo → en promedio ≈ <strong>${(ciclo * 5).toFixed(1)} V</strong>.
        Se prende y se apaga unas ${rapido ? 980 : 490} veces por segundo; el ojo solo nota el promedio.</figcaption>`}`;
  }
  return { elemento: grafica, pintar };
}

/**
 * Teclado de un control remoto (o cualquier grupo de teclas que se mantienen presionadas).
 * c.teclas = [[nombre, fila, columna], ...]. Guarda en `estado[c.id]`:
 *   { tecla: nombre o null (la que está presionada ahora), nombre: la última que se presionó,
 *     desde: ms en que se presionó, hasta: ms en que se soltó (null si sigue presionada) }
 * (ms de performance.now()). alCambiar(c, nombre o null) se llama al presionar y al soltar.
 */
function crearTeclado(c, estado, alCambiar) {
  estado[c.id] = { tecla: null, nombre: null, desde: 0, hasta: null };
  const columnas = Math.max(...c.teclas.map((t) => t[2])) + 1;
  const caja = el('div', { class: 'teclado-control', role: 'group', 'aria-label': c.etiqueta, style: `grid-template-columns: repeat(${columnas}, 1fr)` });
  let actual = null;
  const soltar = () => {
    if (!actual) return;
    actual.setAttribute('aria-pressed', 'false');
    actual = null;
    estado[c.id] = { ...estado[c.id], tecla: null, hasta: performance.now() };
    alCambiar(c, null);
  };
  c.teclas.forEach(([nombre, fila, col]) => {
    const b = el('button', {
      type: 'button', class: `tecla-control${c.especiales?.[nombre] ? ` ${c.especiales[nombre]}` : ''}`, 'aria-pressed': 'false',
      style: `grid-row: ${fila + 1}; grid-column: ${col + 1}`, 'aria-label': c.nombreTecla ? c.nombreTecla(nombre) : `Tecla ${nombre}`,
    }, nombre);
    const presionar = () => {
      if (actual === b) return;
      soltar();
      actual = b;
      b.setAttribute('aria-pressed', 'true');
      estado[c.id] = { tecla: nombre, nombre, desde: performance.now(), hasta: null };
      alCambiar(c, nombre);
    };
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); presionar(); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => { if (actual === b) soltar(); }));
    b.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); presionar(); } });
    b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (actual === b) soltar(); } });
    b.addEventListener('blur', () => { if (actual === b) soltar(); });
    caja.append(b);
  });
  return el('div', { class: 'control control-teclado' }, el('span', { class: 'etiqueta-control' }, c.etiqueta), caja);
}
