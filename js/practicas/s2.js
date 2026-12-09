// ==========================================================
// S2. Soldadura 2: simulador paso a paso. Lección con un simulador interactivo (SVG) de una unión de agujero pasante:
// vista de lado de la cara de abajo de la placa, con la pista de cobre y la patita que sale por el agujero.
// El alumno arrastra (dedo o ratón) el cautín, la soldadura y la esponja; también hay botones para teclado.
// La física va en funciones puras (crearUnion, avanzarUnion, evaluarUnion) que se prueban sin navegador.
// ==========================================================

export const T_AMBIENTE = 25;
/** La soldadura sin plomo se derrite a 227 °C, pero "moja" bien (se extiende y se pega) desde unos 270 °C. */
export const T_FUSION = 227;
export const T_MOJA = 270;
const T_PUNTA = 380;
/** Más de 6 segundos de cautín sobre la pista la sobrecalientan (se puede despegar). */
export const CONTACTO_MAX = 6;
/** Cantidad ideal de soldadura (unidades: 1 = un volcancito bien hecho). */
export const IDEAL = [0.7, 1.5];

export function crearUnion() {
  return {
    T: T_AMBIENTE, puntaLimpia: false, contacto: 0, tiempo: 0, primerContacto: null, esperaAntes: null,
    cantidad: 0, mojada: 0, fria: 0, quemada: false, pegado: false, terminada: false,
    cautin: false, soldadura: false,
  };
}

/**
 * Avanza dt segundos. herramientas = { cautin, soldadura, esponja }: qué está tocando la unión (o la esponja).
 * - El cautín calienta la unión (más rápido si la punta está limpia); sin cautín se enfría.
 * - La soldadura solo se derrite si la UNIÓN está a 227 °C o más; moja bien desde 270 °C (si no, queda "fría").
 * - Quitar el cautín con la soldadura todavía tocando deja el alambre pegado.
 */
export function avanzarUnion(u, dt, { cautin = false, soldadura = false, esponja = false } = {}) {
  if (u.terminada) return u;
  u.tiempo += dt;
  if (esponja) u.puntaLimpia = true;
  if (u.cautin && !cautin && soldadura && u.cantidad > 0) u.pegado = true;
  u.cautin = cautin; u.soldadura = soldadura;
  if (cautin) {
    const k = u.puntaLimpia ? 1.0 : 0.45; // una punta oxidada pasa mal el calor
    u.T += (T_PUNTA - u.T) * (1 - Math.exp(-k * dt));
    u.contacto += dt;
    if (u.primerContacto === null) u.primerContacto = u.tiempo - dt;
    if (u.contacto > CONTACTO_MAX) u.quemada = true;
  } else {
    u.T += (T_AMBIENTE - u.T) * (1 - Math.exp(-0.6 * dt));
  }
  if (soldadura && u.T >= T_FUSION) {
    if (u.esperaAntes === null) u.esperaAntes = u.tiempo - (u.primerContacto ?? u.tiempo);
    const r = 0.8 * dt;
    u.cantidad += r;
    if (u.T >= T_MOJA) u.mojada += r; else u.fria += r;
  }
  // Termina cuando ya hay soldadura, nada toca la unión y se enfrió lo suficiente para no moverse.
  if (u.cantidad > 0 && !cautin && !soldadura && u.T < 150) u.terminada = true;
  return u;
}

/** Forma final de la unión. */
export function formaUnion(u) {
  if (u.cantidad < 0.25) return 'nada';
  if (u.fria / u.cantidad > 0.4) return 'fria';
  if (u.cantidad < IDEAL[0]) return 'poca';
  if (u.cantidad > IDEAL[1]) return 'exceso';
  return 'volcan';
}

/** Calificación de 0 a 10 y comentarios. */
export function evaluarUnion(u) {
  const forma = formaUnion(u);
  const notas = [];
  let puntos = 10;
  const porForma = {
    volcan: [0, '✔ Forma de volcancito brillante: la soldadura mojó la pista y la patita.'],
    poca: [3, '✘ Poca soldadura: la unión queda débil. Deja la soldadura un poco más.'],
    exceso: [3, '✘ Demasiada soldadura: queda una bola que puede tocar la pista de junto (un "puente").'],
    fria: [4, '✘ Soldadura fría: bola opaca que no se pegó bien. Calienta 1 a 2 segundos ANTES de acercar la soldadura.'],
    nada: [8, '✘ Casi no hay soldadura: la unión no quedó hecha.'],
  };
  puntos -= porForma[forma][0];
  notas.push(porForma[forma][1]);
  if (u.quemada) { puntos -= 3; notas.push(`✘ El cautín estuvo más de ${CONTACTO_MAX} s: la pista se sobrecalienta y se puede despegar.`); } else notas.push('✔ No sobrecalentaste la pista.');
  if (u.pegado) { puntos -= 1; notas.push('✘ Quitaste el cautín antes que la soldadura: el alambre se queda pegado. Primero la soldadura, luego el cautín.'); } else if (u.cantidad > 0) notas.push('✔ Retiraste primero la soldadura y luego el cautín.');
  if (!u.puntaLimpia) { puntos -= 1; notas.push('✘ No limpiaste la punta en la esponja: una punta sucia calienta más lento.'); } else notas.push('✔ Limpiaste la punta antes de soldar.');
  if (u.esperaAntes !== null) notas.push(`Calentaste ${u.esperaAntes.toFixed(1)} s antes de que se derritiera la soldadura (lo ideal: de 1 a 2 s).`);
  return { puntos: Math.max(0, puntos), forma, notas };
}

/** Qué hacer ahora (la guía de arriba del simulador). */
export function siguientePaso(u) {
  if (u.terminada) return 'Listo: mira tu calificación abajo. Puedes intentarlo otra vez.';
  if (u.cantidad > 0 && !u.cautin && !u.soldadura) return '5. No muevas la pieza: la soldadura se está enfriando y endureciendo.';
  if (u.cantidad > 0 && u.soldadura) return 'Derritiendo… cuando se forme un volcancito, RETIRA LA SOLDADURA (todavía no el cautín).';
  if (u.cantidad > 0 && u.cautin) return '4. Ahora retira el cautín.';
  if (!u.puntaLimpia && !u.cautin) return '1. Limpia la punta: pásala por la esponja húmeda.';
  if (!u.cautin) return '2. Pon la punta del cautín tocando la pista Y la patita al mismo tiempo.';
  if (u.soldadura && u.T < T_FUSION) return 'La soldadura no se derrite: la unión todavía no está caliente. Espera.';
  if (u.T < T_MOJA) return 'Calentando la pista y la patita… espera 1 a 2 segundos.';
  return '3. Ya está caliente: acerca la soldadura a la unión (no a la punta del cautín).';
}

// ---------------- Simulador (SVG) ----------------
const NS = 'http://www.w3.org/2000/svg';
const UNION = { x: 200, y: 178 };      // donde se juntan la patita y la pista
const ESPONJA = { x: 330, y: 262 };
const REPOSO = { cautin: { x: 300, y: 120 }, soldadura: { x: 90, y: 110 } };
const CERCA = 26;

function nodo(nombre, attrs = {}, padre = null) {
  const e = document.createElementNS(NS, nombre);
  Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
  if (padre) padre.append(e);
  return e;
}

function interactivo(caja) {
  const titulo = document.createElement('h2');
  titulo.textContent = 'Simulador: suelda una patita';
  const intro = document.createElement('p');
  intro.textContent = 'Arrastra con el dedo o el ratón la punta del cautín y la punta de la soldadura. Cada herramienta se queda donde la sueltas. Sigue la guía amarilla.';
  const guia = document.createElement('p');
  guia.className = 'soldar-guia';
  guia.setAttribute('aria-live', 'polite');

  const svg = nodo('svg', { viewBox: '0 0 400 300', class: 'soldar-svg', role: 'img', 'aria-label': 'Vista de lado de la cara de abajo de una placa: una pista de cobre con la patita de una resistencia que sale por el agujero. Arriba están el cautín y la soldadura.' });
  nodo('rect', { x: 0, y: 0, width: 400, height: 300, fill: '#eef2f6' }, svg);
  nodo('text', { x: 12, y: 22, 'font-size': 12, fill: '#4a5a6c' }, svg).textContent = 'Cara de abajo de la placa (la resistencia está del otro lado)';
  // Placa, pista de cobre, agujero y patita.
  nodo('rect', { x: 20, y: 182, width: 360, height: 16, fill: '#1f6b3a', rx: 2 }, svg);
  nodo('rect', { x: 170, y: 178, width: 60, height: 5, fill: '#c98a3c' }, svg);
  nodo('rect', { x: 196, y: 178, width: 8, height: 20, fill: '#0e2c18' }, svg);
  nodo('rect', { x: 198, y: 140, width: 4, height: 62, fill: '#b9bec4' }, svg);
  nodo('text', { x: 236, y: 196, 'font-size': 11, fill: '#fff' }, svg).textContent = 'pista de cobre';
  nodo('text', { x: 206, y: 150, 'font-size': 11, fill: '#4a5a6c' }, svg).textContent = 'patita';
  // Soldadura de la unión (se redibuja) y brillo de calor.
  const calor = nodo('ellipse', { cx: UNION.x, cy: UNION.y, rx: 34, ry: 14, fill: '#ff7a2a', opacity: 0 }, svg);
  const charco = nodo('path', { d: '', fill: '#d6dbe0', stroke: '#9aa3ad', 'stroke-width': 1 }, svg);
  // Esponja y base.
  nodo('rect', { x: 290, y: 255, width: 90, height: 22, rx: 4, fill: '#f2c418' }, svg);
  nodo('text', { x: 300, y: 292, 'font-size': 11, fill: '#4a5a6c' }, svg).textContent = 'esponja húmeda';
  // Termómetro de la unión.
  nodo('rect', { x: 24, y: 214, width: 200, height: 12, rx: 6, fill: '#fff', stroke: '#90a4ae' }, svg);
  const barra = nodo('rect', { x: 24, y: 214, width: 0, height: 12, rx: 6, fill: '#f26b1d' }, svg);
  [[T_FUSION, 'se derrite'], [T_MOJA, 'moja bien']].forEach(([t, txt], i) => {
    const x = 24 + (t / 400) * 200;
    nodo('line', { x1: x, x2: x, y1: 210, y2: 230, stroke: '#14202e', 'stroke-width': 1.5 }, svg);
    nodo('text', { x: x - 2, y: 242 + i * 12, 'font-size': 10, fill: '#14202e', 'text-anchor': 'middle' }, svg).textContent = `${t}° ${txt}`;
  });
  const lectura = nodo('text', { x: 24, y: 208, 'font-size': 12, 'font-weight': 700, fill: '#14202e' }, svg);
  // Soldadura: alambre desde el carrete (arriba a la izquierda) hasta su punta (arrastrable).
  nodo('circle', { cx: 40, cy: 50, r: 22, fill: '#2b6fd6' }, svg);
  const alambre = nodo('path', { d: '', fill: 'none', stroke: '#c9ced4', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
  const solder = nodo('g', { class: 'soldar-herramienta', tabindex: 0, role: 'button', 'aria-label': 'Punta de la soldadura (arrástrala)' }, svg);
  nodo('circle', { cx: 0, cy: 0, r: 16, fill: 'transparent' }, solder);
  nodo('circle', { cx: 0, cy: 0, r: 3, fill: '#c9ced4', stroke: '#7d858d' }, solder);
  // Cautín: punta en (0, 0) y el cuerpo hacia arriba a la derecha.
  const iron = nodo('g', { class: 'soldar-herramienta', tabindex: 0, role: 'button', 'aria-label': 'Punta del cautín (arrástrala)' }, svg);
  nodo('path', { d: 'M0 0 L10 -14 L16 -10 Z', fill: '#8d969f' }, iron);
  const punta = nodo('path', { d: 'M0 0 L7 -10 L10 -8 Z', fill: '#4a4f57' }, iron);
  nodo('line', { x1: 13, y1: -12, x2: 70, y2: -60, stroke: '#b9bec4', 'stroke-width': 7, 'stroke-linecap': 'round' }, iron);
  nodo('line', { x1: 70, y1: -60, x2: 140, y2: -118, stroke: '#1f5fa8', 'stroke-width': 14, 'stroke-linecap': 'round' }, iron);
  nodo('circle', { cx: 0, cy: 0, r: 18, fill: 'transparent' }, iron);

  const botones = document.createElement('div');
  botones.className = 'banco-acciones';
  const crearBoton = (texto, fn) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'boton secundario'; b.textContent = texto; b.addEventListener('click', fn); botones.append(b); return b; };
  const resultado = document.createElement('div');
  resultado.className = 'iot-explicacion';
  resultado.setAttribute('aria-live', 'polite');
  caja.append(titulo, intro, guia, svg, botones, resultado);

  let u = crearUnion();
  const pos = { cautin: { ...REPOSO.cautin }, soldadura: { ...REPOSO.soldadura } };
  const cerca = (p, q, d = CERCA) => Math.hypot(p.x - q.x, p.y - q.y) < d;
  const colocar = () => {
    iron.setAttribute('transform', `translate(${pos.cautin.x} ${pos.cautin.y})`);
    solder.setAttribute('transform', `translate(${pos.soldadura.x} ${pos.soldadura.y})`);
    alambre.setAttribute('d', `M58 62 C 90 80, ${pos.soldadura.x - 40} ${pos.soldadura.y - 40}, ${pos.soldadura.x} ${pos.soldadura.y}`);
  };
  const mover = (cual, x, y) => { pos[cual] = { x: Math.max(5, Math.min(395, x)), y: Math.max(30, Math.min(295, y)) }; colocar(); };
  // Arrastrar con dedo o ratón (coordenadas del SVG).
  const aSvg = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
  [[iron, 'cautin'], [solder, 'soldadura']].forEach(([g, cual]) => {
    g.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      g.setPointerCapture?.(e.pointerId);
      const inicio = aSvg(e), desde = { ...pos[cual] };
      const alMover = (ev) => { const p = aSvg(ev); mover(cual, desde.x + p.x - inicio.x, desde.y + p.y - inicio.y); };
      const soltar = () => { g.removeEventListener('pointermove', alMover); g.removeEventListener('pointerup', soltar); g.removeEventListener('pointercancel', soltar); };
      g.addEventListener('pointermove', alMover); g.addEventListener('pointerup', soltar); g.addEventListener('pointercancel', soltar);
    });
  });
  // Botones (teclado o una sola mano).
  crearBoton('🧽 Limpiar la punta', () => { mover('cautin', ESPONJA.x, ESPONJA.y - 6); setTimeout(() => { if (cerca(pos.cautin, ESPONJA)) mover('cautin', REPOSO.cautin.x, REPOSO.cautin.y); }, 700); });
  crearBoton('🔥 Poner / quitar el cautín', () => { if (cerca(pos.cautin, UNION)) mover('cautin', REPOSO.cautin.x, REPOSO.cautin.y); else mover('cautin', UNION.x + 6, UNION.y - 2); });
  crearBoton('🧵 Acercar / retirar la soldadura', () => { if (cerca(pos.soldadura, UNION)) mover('soldadura', REPOSO.soldadura.x, REPOSO.soldadura.y); else mover('soldadura', UNION.x - 7, UNION.y - 3); });
  crearBoton('↺ Otra vez', () => { u = crearUnion(); mover('cautin', REPOSO.cautin.x, REPOSO.cautin.y); mover('soldadura', REPOSO.soldadura.x, REPOSO.soldadura.y); resultado.textContent = ''; });

  function dibujar() {
    lectura.textContent = `Unión: ${Math.round(u.T)} °C · cautín tocando: ${u.contacto.toFixed(1)} s`;
    barra.setAttribute('width', String(Math.min(200, (u.T / 400) * 200)));
    calor.setAttribute('opacity', String(Math.max(0, Math.min(0.45, (u.T - 120) / 500))));
    punta.setAttribute('fill', u.puntaLimpia ? '#d9dde2' : '#4a4f57');
    // Forma de la soldadura: volcán (mojó), bola opaca (fría) o nada.
    const a = Math.min(u.cantidad, 2.2);
    const fria = u.cantidad > 0 && u.fria / u.cantidad > 0.4;
    if (a <= 0.02) charco.setAttribute('d', '');
    else if (fria) {
      const r = 6 + a * 7;
      charco.setAttribute('d', `M${UNION.x - r} ${UNION.y} a ${r} ${r * 0.9} 0 1 1 ${2 * r} 0 Z`);
    } else {
      const ancho = 14 + a * 14, alto = 4 + a * 18;
      charco.setAttribute('d', `M${UNION.x - ancho} ${UNION.y} Q ${UNION.x - 4} ${UNION.y - 2} ${UNION.x - 2} ${UNION.y - alto} L ${UNION.x + 2} ${UNION.y - alto} Q ${UNION.x + 4} ${UNION.y - 2} ${UNION.x + ancho} ${UNION.y} Z`);
    }
    charco.setAttribute('fill', fria ? '#9aa0a6' : '#dfe3e7');
    guia.textContent = siguientePaso(u);
  }
  let ultimo = performance.now(), mostrado = false;
  function cuadro(ahora) {
    if (!caja.isConnected) return;
    const dt = Math.min(0.1, (ahora - ultimo) / 1000);
    ultimo = ahora;
    avanzarUnion(u, dt, { cautin: cerca(pos.cautin, UNION), soldadura: cerca(pos.soldadura, UNION), esponja: cerca(pos.cautin, ESPONJA, 34) });
    dibujar();
    if (u.terminada && !mostrado) {
      mostrado = true;
      const ev = evaluarUnion(u);
      resultado.innerHTML = '';
      const t = document.createElement('p'); t.className = 'iot-paso'; t.textContent = `Calificación: ${ev.puntos} de 10`;
      const ul = document.createElement('ul'); ev.notas.forEach((n) => { const li = document.createElement('li'); li.textContent = n; ul.append(li); });
      resultado.append(t, ul);
    }
    if (!u.terminada) mostrado = false;
    requestAnimationFrame(cuadro);
  }
  colocar();
  requestAnimationFrame(cuadro);
}

export default {
  id: 's2',
  tipo: 'leccion',
  placa: 'arduino',
  seccion: 'soldadura',
  numero: 'S2',
  titulo: 'Soldadura 2: simulador paso a paso',
  objetivo: 'Practicar los pasos para soldar una patita (calentar, aplicar la soldadura y retirar) hasta lograr una buena unión, antes de hacerlo con un cautín de verdad.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Solo el celular o la computadora (después, con el maestro: placa perforada, resistencias y el equipo de S1)' },
  ],
  interactivo,
  secciones: [
    {
      titulo: 'Los 5 pasos de una buena soldadura',
      lista: [
        ['1.', 'Limpia la punta en la esponja húmeda: debe quedar brillante.'],
        ['2.', 'Pon la punta tocando al mismo tiempo la pista de cobre y la patita. Cuenta 1 o 2 segundos: los dos metales se calientan.'],
        ['3.', 'Acerca la soldadura a la unión, del lado contrario a la punta (no a la punta). Se derrite y "corre" alrededor de la patita.'],
        ['4.', 'Cuando se forma un volcancito, retira primero la soldadura y luego el cautín.'],
        ['5.', 'No muevas la pieza 2 o 3 segundos, mientras se enfría y se endurece.'],
      ],
      nota: 'Todo el proceso dura de 3 a 5 segundos. Si tardas mucho más, la pista se sobrecalienta y se puede despegar de la placa.',
    },
    {
      titulo: '¿Por qué hay que calentar primero?',
      parrafos: [
        'La soldadura solo se pega a un metal que está caliente. Si la derrites en la punta y la "embarras" sobre una pista fría, se hace una bola opaca que casi no se pega: una soldadura fría. Por fuera parece unida, pero el circuito falla a ratos.',
        'Por eso el cautín calienta los metales, y son los metales calientes los que derriten la soldadura.',
      ],
    },
  ],
  preguntas: [
    {
      pregunta: '¿Qué se retira primero al terminar una soldadura?',
      opciones: ['El cautín', 'La soldadura (el alambre), y después el cautín', 'Los dos al mismo tiempo'],
      correcta: 1,
      explicacion: 'Si quitas primero el cautín, la soldadura se enfría con el alambre metido y se queda pegado.',
    },
    {
      pregunta: '¿A dónde se acerca el alambre de soldadura?',
      opciones: ['A la punta del cautín', 'A la unión caliente (pista y patita), del lado contrario a la punta', 'Al mango del cautín'],
      correcta: 1,
      explicacion: 'Así la soldadura se derrite porque los metales están calientes y corre alrededor de la patita.',
    },
    {
      pregunta: 'Te quedó una bola gris y opaca que no se pegó bien a la pista. ¿Qué pasó?',
      opciones: ['Pusiste demasiada soldadura', 'Es una soldadura fría: no calentaste lo suficiente la pista y la patita antes de aplicar la soldadura', 'La punta estaba demasiado limpia'],
      correcta: 1,
      explicacion: 'Calienta de 1 a 2 segundos antes de acercar la soldadura. En S3 verás cómo se arregla.',
    },
  ],
  reto: {
    texto: 'Logra 3 calificaciones de 10 seguidas en el simulador. Luego, con el maestro, suelda 5 resistencias en una placa perforada y compáralas con la galería de S3.',
    pista: 'Limpia la punta, calienta hasta que el termómetro pase la marca de "moja bien", deja la soldadura más o menos un segundo, retírala, y luego retira el cautín.',
  },
};
