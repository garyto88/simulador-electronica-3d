// ==========================================================
// Avance del alumno: qué módulos y prácticas ya terminó.
// Se guarda solo en el navegador de este celular o computadora (localStorage).
// Si el navegador no deja guardar (modo incógnito, permisos), todo sigue funcionando:
// simplemente no se recuerda al volver.
// ==========================================================

import { PRACTICAS } from './lista-practicas.js';

const CLAVE = 'sim3d-avance';

/** Módulos que cuentan para el avance (además de las prácticas). */
export const MODULOS_AVANCE = [
  { id: 'mod-banco', titulo: 'Banco de componentes', pagina: 'banco.html' },
  { id: 'mod-protoboard', titulo: 'La protoboard por dentro', pagina: 'protoboard.html' },
  { id: 'mod-resistencias', titulo: 'Código de colores', pagina: 'resistencias.html' },
  { id: 'mod-ohm', titulo: 'Ley de Ohm y multímetro', pagina: 'ohm.html' },
  { id: 'mod-esp32', titulo: 'Conoce el ESP32', pagina: 'esp32.html' },
  { id: 'mod-retos', titulo: 'Retos (modo examen)', pagina: 'retos.html' }, // se marca solo al sacar 8 o más
];

/** Todo lo que cuenta: los módulos y las prácticas que ya están listas. */
export function tareas() {
  return [
    ...MODULOS_AVANCE.map((m) => m.id),
    ...PRACTICAS.arduino.filter((p) => p.listo).map((p) => p.id),
    ...PRACTICAS.esp32.filter((p) => p.listo).map((p) => p.id),
  ];
}

let memoria = null; // copia en memoria (por si localStorage no funciona)

/** Conjunto con los id terminados. */
export function leerAvance() {
  if (memoria) return new Set(memoria);
  let lista = [];
  try {
    const t = localStorage.getItem(CLAVE);
    const datos = t ? JSON.parse(t) : [];
    if (Array.isArray(datos)) lista = datos.filter((x) => typeof x === 'string');
  } catch (e) { /* sin almacenamiento o dato dañado: empezamos de cero */ }
  memoria = lista;
  return new Set(lista);
}

function guardar(conjunto) {
  memoria = [...conjunto];
  try { localStorage.setItem(CLAVE, JSON.stringify(memoria)); } catch (e) { /* no se pudo guardar: queda en memoria */ }
  window.dispatchEvent(new CustomEvent('avance-cambio'));
}

// Si el avance cambia en otra pestaña, o la página regresa con el botón "atrás", se vuelve a leer.
window.addEventListener('storage', (e) => {
  if (e.key === CLAVE) { memoria = null; window.dispatchEvent(new CustomEvent('avance-cambio')); }
});
window.addEventListener('pageshow', (e) => {
  if (e.persisted) { memoria = null; window.dispatchEvent(new CustomEvent('avance-cambio')); }
});

export function estaTerminado(id) { return leerAvance().has(id); }

export function marcar(id, terminado) {
  const a = leerAvance();
  if (terminado) a.add(id); else a.delete(id);
  guardar(a);
}

export function borrarAvance() { guardar(new Set()); }

/** { hechas, total } de una lista de id (por omisión, de todo). */
export function resumen(ids = tareas()) {
  const a = leerAvance();
  return { hechas: ids.filter((id) => a.has(id)).length, total: ids.length };
}

/**
 * Botón para marcar o desmarcar algo como terminado. Se actualiza solo.
 * @param {string} id
 * @param {string} [que='práctica']  "práctica" o "módulo", para el texto del botón
 */
export function botonTerminado(id, que = 'práctica') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'boton boton-terminado';
  const pintar = () => {
    const si = estaTerminado(id);
    b.setAttribute('aria-pressed', si ? 'true' : 'false');
    b.textContent = si ? `✔ ${que === 'módulo' ? 'Módulo terminado' : 'Práctica terminada'} (toca para desmarcar)` : `Marcar ${que === 'módulo' ? 'módulo' : 'práctica'} como terminad${que === 'módulo' ? 'o' : 'a'}`;
  };
  b.addEventListener('click', () => { marcar(id, !estaTerminado(id)); });
  window.addEventListener('avance-cambio', pintar);
  pintar();
  return b;
}

/** Sección "¿Ya terminaste?" con el botón, para poner al final de un módulo o una práctica. */
export function seccionTerminado(id, que = 'práctica') {
  const s = document.createElement('section');
  s.className = 'avance-final';
  const p = document.createElement('p');
  p.textContent = que === 'módulo'
    ? '¿Ya exploraste este módulo? Márcalo para llevar tu avance (se guarda en este dispositivo).'
    : '¿Ya armaste, programaste y contestaste? Márcala para llevar tu avance (se guarda en este dispositivo).';
  s.append(p, botonTerminado(id, que));
  return s;
}

/** Pone o quita la etiqueta "✔ Terminada" en una tarjeta del menú o de una lista de prácticas. */
export function marcarTarjeta(tarjeta, terminada, texto = '✔ Terminada') {
  tarjeta.classList.toggle('terminada', terminada);
  let chip = tarjeta.querySelector('.chip-terminada');
  if (terminada && !chip) {
    chip = document.createElement('span');
    chip.className = 'chip-terminada';
    (tarjeta.lastElementChild || tarjeta).append(chip);
  }
  if (chip) {
    if (terminada) chip.textContent = texto;
    else chip.remove();
  }
}
