// ==========================================================
// Página "Apartado ESP32": conoce la placa (pines por grupo en 3D), comparación con el
// Arduino UNO, instalación en el IDE paso a paso y lista de prácticas.
// El texto funciona aunque el 3D no cargue.
// ==========================================================
import { iniciarModoProyector } from './comun/ui.js';
import { PRACTICAS } from './comun/lista-practicas.js';
import { seccionTerminado, leerAvance, marcarTarjeta } from './comun/avance.js';
import { GRUPOS, PINES, nombreCorto, COMPARACION, INSTALACION, PROBLEMAS } from './esp32-datos.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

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

// ---------- 1. Pines por grupo ----------
const barra = document.getElementById('grupos');
const detalle = document.getElementById('detalle-grupo');
let vista3d = null;
let grupoActual = GRUPOS[0].id;

function mostrarGrupo(id) {
  grupoActual = id;
  const g = GRUPOS.find((x) => x.id === id);
  barra.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id ? 'true' : 'false'));
  const items = g.pines.map((pin) => {
    const nota = g.notas[pin];
    const gpio = PINES[pin];
    return el('li', {},
      el('strong', {}, pin === 'GND2' ? 'GND' : pin),
      gpio !== null && !pin.startsWith('D') ? ` (GPIO ${gpio})` : '',
      nota ? ` — ${nota}` : '');
  });
  detalle.replaceChildren(
    el('h3', {}, g.titulo),
    el('p', {}, g.resumen),
    el('ul', { class: `pines-grupo grupo-${g.color}` }, items));
  if (vista3d) {
    vista3d.marcar(g.pines.map((pin) => ({
      pin,
      texto: g.id === 'tactiles' ? `${nombreCorto(pin)} · ${g.notas[pin]}` : nombreCorto(pin),
    })), `grupo-${g.color}`);
  }
}
GRUPOS.forEach((g) => {
  barra.append(el('button', {
    type: 'button', class: `boton secundario chip-grupo grupo-${g.color}`, 'data-id': g.id, 'aria-pressed': 'false',
    onclick: () => mostrarGrupo(g.id),
  }, g.titulo));
});
mostrarGrupo(grupoActual);

const btnLed = document.getElementById('boton-led');
let ledParpadea = false;
btnLed.addEventListener('click', () => {
  ledParpadea = !ledParpadea;
  btnLed.setAttribute('aria-pressed', ledParpadea ? 'true' : 'false');
  btnLed.textContent = ledParpadea ? 'Detener el LED azul' : 'Parpadear el LED azul (GPIO 2)';
  if (vista3d) vista3d.parpadear(ledParpadea);
});

import('./esp32-3d.js')
  .then(({ crearVistaEsp32 }) => {
    vista3d = crearVistaEsp32(document.getElementById('escena-esp32'));
    if (vista3d) mostrarGrupo(grupoActual);
  })
  .catch((e) => {
    console.warn(e);
    document.getElementById('escena-esp32').append(el('div', { class: 'escena-aviso' },
      'No se pudo cargar la placa en 3D (revisa tu conexión). La lista de pines funciona igual.'));
  });

// ---------- 2. Comparación ----------
document.getElementById('tabla-comparacion').append(
  el('thead', {}, el('tr', {}, ['', 'Arduino UNO', 'ESP32', '¿Qué significa?'].map((t) => el('th', { scope: 'col' }, t)))),
  el('tbody', {}, COMPARACION.map(([tema, uno, esp, nota]) => el('tr', {},
    el('th', { scope: 'row' }, tema), el('td', { 'data-et': 'Arduino UNO' }, uno),
    el('td', { 'data-et': 'ESP32' }, el('strong', {}, esp)), el('td', { class: 'significa' }, nota)))));

// ---------- 3. Instalación ----------
document.getElementById('pasos-instalacion').append(...INSTALACION.map((p) =>
  el('li', {}, el('strong', {}, p.titulo), el('p', {}, p.texto))));
document.getElementById('problemas').append(...PROBLEMAS.map(([sintoma, solucion]) =>
  el('details', {}, el('summary', {}, sintoma), el('p', {}, solucion))));

// ---------- 4. Prácticas ----------
const lista = document.getElementById('lista-esp32');
PRACTICAS.esp32.forEach((p) => {
  const tarjeta = el(p.listo ? 'a' : 'div', {
    class: `tarjeta tarjeta-practica${p.listo ? '' : ' pronto'}`, href: p.listo ? `practicas/${p.id}.html` : null,
  },
  el('span', { class: 'numero-practica' }, p.numero),
  el('span', {}, el('h3', {}, p.titulo), el('p', {}, p.resumen), p.listo ? null : el('span', { class: 'etiqueta' }, 'En construcción')));
  lista.append(el('li', {}, tarjeta));
});

// ---------- Avance ----------
// "Conoce el ESP32" se marca al final de la sección 3; cada práctica terminada lleva ✔ en su tarjeta.
document.querySelector('[aria-labelledby="t-practicas"]').before(seccionTerminado('mod-esp32', 'módulo'));
function pintarAvance() {
  const a = leerAvance();
  lista.querySelectorAll('.tarjeta-practica').forEach((t, i) => {
    marcarTarjeta(t, a.has(PRACTICAS.esp32[i].id));
  });
}
window.addEventListener('avance-cambio', pintarAvance);
pintarAvance();
