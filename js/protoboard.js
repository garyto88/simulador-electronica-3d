// ==========================================================
// "La protoboard por dentro": modo Explorar y modo Ejercicio.
// Las preguntas y respuestas funcionan aunque el 3D no cargue.
// ==========================================================

import { iniciarModoProyector } from './comun/ui.js';
import { nuevaRonda, nombreAgujero, explicarAgujero, mensajeFinal } from './protoboard-ejercicio.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

const $ = (id) => document.getElementById(id);
let tablero = null;
let modo = 'explorar';

// ---------- Pestañas ----------
function cambiarModo(nuevo) {
  modo = nuevo;
  ['explorar', 'ejercicio'].forEach((m) => {
    const activo = m === nuevo;
    $(`tab-${m}`).setAttribute('aria-selected', activo ? 'true' : 'false');
    $(`panel-${m}`).hidden = !activo;
  });
  if (nuevo === 'explorar') {
    if (tablero) {
      tablero.verPorDentro($('boton-dentro').getAttribute('aria-pressed') === 'true');
      tablero.seleccionar(null);
    }
    $('resultado-explorar').textContent = '';
  } else {
    iniciarRonda();
  }
}
$('tab-explorar').addEventListener('click', () => cambiarModo('explorar'));
$('tab-ejercicio').addEventListener('click', () => cambiarModo('ejercicio'));
// Flechas del teclado entre pestañas.
document.querySelector('.pestanas').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const otro = modo === 'explorar' ? 'ejercicio' : 'explorar';
  cambiarModo(otro);
  $(`tab-${otro}`).focus();
});

// ---------- Explorar ----------
$('boton-dentro').addEventListener('click', () => {
  const si = $('boton-dentro').getAttribute('aria-pressed') !== 'true';
  $('boton-dentro').setAttribute('aria-pressed', si ? 'true' : 'false');
  $('boton-dentro').textContent = si ? 'Ver por fuera' : 'Ver por dentro';
  if (tablero) tablero.verPorDentro(si);
});

function alTocar(agujero) {
  if (modo !== 'explorar' || !tablero) return;
  tablero.seleccionar(agujero);
  $('resultado-explorar').textContent = agujero
    ? explicarAgujero(agujero[0], agujero[1])
    : 'Toca justo sobre un agujero (puedes acercar la vista para atinarle mejor).';
}

// ---------- Ejercicio ----------
let ronda = [];
let indice = 0;
let aciertos = 0;

function iniciarRonda() {
  ronda = nuevaRonda();
  indice = 0;
  aciertos = 0;
  $('final').hidden = true;
  mostrarPregunta();
}

function mostrarPregunta() {
  const p = ronda[indice];
  const [a, b] = p.puntos;
  $('contador').textContent = `Pregunta ${indice + 1} de ${ronda.length} · Aciertos: ${aciertos}`;
  $('pregunta').textContent = '¿Los puntos 1 y 2 están unidos por dentro?';
  $('puntos-pregunta').innerHTML = '';
  [a, b].forEach(([f, n], i) => {
    const s = document.createElement('span');
    s.className = `etiqueta-punto marca-${i + 1}`;
    s.textContent = `Punto ${i + 1}: ${nombreAgujero(f, n)}`;
    $('puntos-pregunta').append(s);
  });
  $('respuestas').hidden = false;
  $('respuestas').querySelectorAll('button').forEach((bt) => { bt.disabled = false; });
  $('retro').hidden = true;
  if (tablero) {
    tablero.verPorDentro(false);
    tablero.marcarPuntos(p.puntos);
  }
}

function responder(dijoSi) {
  const p = ronda[indice];
  const bien = dijoSi === p.unidos;
  if (bien) aciertos += 1;
  $('respuestas').querySelectorAll('button').forEach((bt) => { bt.disabled = true; });
  $('respuestas').hidden = true;
  $('retro').hidden = false;
  $('retro').className = `retro ${bien ? 'bien' : 'mal'}`;
  $('retro-titulo').textContent = bien
    ? `✔ ¡Correcto! ${p.unidos ? 'Sí están unidos.' : 'No están unidos.'}`
    : `✘ No. En realidad ${p.unidos ? 'sí están unidos' : 'no están unidos'}.`;
  $('retro-texto').textContent = `${p.porque} Mira las laminitas amarillas en el 3D.`;
  $('contador').textContent = `Pregunta ${indice + 1} de ${ronda.length} · Aciertos: ${aciertos}`;
  $('boton-siguiente').textContent = indice + 1 < ronda.length ? 'Siguiente pregunta' : 'Ver calificación';
  if (tablero) {
    tablero.verPorDentro(true);
    tablero.revelar(p.puntos);
  }
  $('boton-siguiente').focus();
}

$('respuestas').addEventListener('click', (e) => {
  const bt = e.target.closest('button[data-respuesta]');
  if (bt && !bt.disabled) responder(bt.dataset.respuesta === 'si');
});

$('boton-siguiente').addEventListener('click', () => {
  indice += 1;
  if (indice < ronda.length) { mostrarPregunta(); return; }
  // Fin de la ronda.
  $('retro').hidden = true;
  $('respuestas').hidden = true;
  $('pregunta').textContent = 'Terminaste la ronda';
  $('puntos-pregunta').innerHTML = '';
  $('contador').textContent = '';
  $('final').hidden = false;
  $('calificacion').textContent = `Obtuviste ${aciertos} de ${ronda.length}`;
  $('mensaje-final').textContent = mensajeFinal(aciertos, ronda.length);
  $('boton-otra').focus();
});
$('boton-otra').addEventListener('click', iniciarRonda);

// ---------- Foto ----------
$('foto-laminas').addEventListener('error', () => {
  $('foto-laminas').hidden = true;
  $('aviso-laminas').hidden = false;
});

// ---------- 3D (se carga aparte) ----------
import('./protoboard3d.js')
  .then(({ crearTablero }) => {
    tablero = crearTablero($('escena-protoboard'), alTocar);
    if (!tablero) {
      $('instruccion-explorar').textContent = 'Tu equipo no puede mostrar el 3D, pero el ejercicio sí funciona: lee los nombres de los agujeros.';
      return;
    }
    // Si ya se estaba en el ejercicio, marca la pregunta actual.
    if (modo === 'ejercicio' && ronda[indice]) tablero.marcarPuntos(ronda[indice].puntos);
  })
  .catch(() => {
    const aviso = document.createElement('div');
    aviso.className = 'escena-aviso';
    aviso.textContent = 'No se pudo cargar la protoboard 3D (revisa tu conexión). El ejercicio sí funciona con los nombres de los agujeros.';
    $('escena-protoboard').append(aviso);
  });

// ---------- Avance: marcar el módulo como terminado ----------
import { seccionTerminado } from './comun/avance.js';

document.querySelector('main').append(seccionTerminado('mod-protoboard', 'módulo'));
