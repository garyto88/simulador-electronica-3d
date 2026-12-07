// ==========================================================
// Código de colores: armar la resistencia, leer su valor y
// ejercicio al revés. Todo funciona aunque el 3D no cargue
// (las bandas se ven también en los botones de abajo).
// ==========================================================

import { iniciarModoProyector } from './comun/ui.js';
import { COLORES_RESISTENCIA, COLOR_POR_NOMBRE, textoOhms, conMiles } from './comun/colores-resistencia.js';
import {
  OPCIONES, NOMBRE_BANDA, CORTO_BANDA, significado, explicar, nuevaRondaReves, comprobar,
} from './resistencias-logica.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

const $ = (id) => document.getElementById(id);
const hex = (c) => `#${COLOR_POR_NOMBRE[c].hex.toString(16).padStart(6, '0')}`;

let bandas = ['amarillo', 'violeta', 'rojo', 'dorado']; // 4.7 kΩ ±5 %
let bandaSel = 0;
let modo = 'leer';
let r3d = null;

// ---------- Botones de las 4 bandas ----------
const botonesBanda = CORTO_BANDA.map((corto, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'banda-boton';
  b.innerHTML = '<span class="muestra"></span><span class="banda-num"></span><span class="banda-color"></span>';
  b.querySelector('.banda-num').textContent = corto;
  b.addEventListener('click', () => elegirBanda(i));
  $('bandas').append(b);
  return b;
});

function elegirBanda(i) {
  bandaSel = i;
  botonesBanda.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
  $('nombre-banda').textContent = NOMBRE_BANDA[i];
  // Paleta con los colores que sirven para esa banda.
  const paleta = $('paleta');
  paleta.innerHTML = '';
  OPCIONES[i].forEach((color) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'color-boton';
    b.setAttribute('aria-pressed', bandas[i] === color ? 'true' : 'false');
    b.innerHTML = '<span class="muestra"></span><span class="color-nombre"></span><span class="color-valor"></span>';
    b.querySelector('.muestra').style.background = hex(color);
    b.querySelector('.color-nombre').textContent = color;
    // En el ejercicio no mostramos el número de cada color: hay que saberlo (o ver la tabla).
    b.querySelector('.color-valor').textContent = modo === 'leer' ? significado(color, i) : '';
    b.addEventListener('click', () => ponerColor(i, color));
    paleta.append(b);
  });
  if (r3d) r3d.seleccionar(i);
}

function ponerColor(i, color) {
  const conTeclado = $('paleta').contains(document.activeElement) && document.activeElement.matches(':focus-visible');
  bandas[i] = color;
  actualizar();
  // Avanza solo a la siguiente banda (más rápido en el celular).
  elegirBanda(i < 3 ? i + 1 : i);
  // Con teclado, el foco sigue en la paleta nueva (en el color elegido o en el primero).
  if (conTeclado) {
    ($('paleta').querySelector('[aria-pressed="true"]') || $('paleta').querySelector('button'))?.focus();
  }
}

function actualizar() {
  botonesBanda.forEach((b, i) => {
    b.querySelector('.muestra').style.background = hex(bandas[i]);
    b.querySelector('.banda-color').textContent = bandas[i];
    b.setAttribute('aria-label', `${NOMBRE_BANDA[i]}: ${bandas[i]}`);
  });
  if (r3d) r3d.setBandas(bandas);
  if (modo === 'leer') {
    const e = explicar(bandas);
    $('valor').textContent = e.valor;
    $('tolerancia').textContent = `± ${e.tolerancia} %`;
    const ol = $('pasos');
    ol.innerHTML = '';
    e.pasos.forEach((t) => { const li = document.createElement('li'); li.textContent = t; ol.append(li); });
  }
}

// ---------- Pestañas ----------
function cambiarModo(nuevo) {
  modo = nuevo;
  ['leer', 'reves'].forEach((m) => {
    $(`tab-${m}`).setAttribute('aria-selected', m === nuevo ? 'true' : 'false');
    $(`panel-${m}`).hidden = m !== nuevo;
  });
  if (nuevo === 'reves') iniciarRonda();
  else { actualizar(); elegirBanda(bandaSel); }
}
$('tab-leer').addEventListener('click', () => cambiarModo('leer'));
$('tab-reves').addEventListener('click', () => cambiarModo('reves'));
document.querySelector('.pestanas').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const otro = modo === 'leer' ? 'reves' : 'leer';
  cambiarModo(otro);
  $(`tab-${otro}`).focus();
});

// ---------- Ejercicio al revés ----------
let ronda = [];
let indice = 0;
let aciertos = 0;

function iniciarRonda() {
  ronda = nuevaRondaReves(8);
  indice = 0;
  aciertos = 0;
  $('final').hidden = true;
  mostrarReto();
}

function mostrarReto() {
  const reto = ronda[indice];
  bandas = ['café', 'negro', 'negro', 'café']; // punto de partida neutro
  $('contador').textContent = `Reto ${indice + 1} de ${ronda.length} · Aciertos: ${aciertos}`;
  $('pregunta').textContent = `Arma una resistencia de ${textoOhms(reto.ohms)} ± 5 %`;
  $('acciones-reves').hidden = false;
  $('retro').hidden = true;
  $('armador-ayuda').textContent = `Meta: ${textoOhms(reto.ohms)} = ${conMiles(reto.ohms)} Ω. Elige una banda y luego su color.`;
  actualizar();
  elegirBanda(0);
}

$('boton-comprobar').addEventListener('click', () => {
  const reto = ronda[indice];
  const r = comprobar(bandas, reto);
  if (r.bien) aciertos += 1;
  $('acciones-reves').hidden = true;
  $('retro').hidden = false;
  $('retro').className = `retro ${r.bien ? 'bien' : 'mal'}`;
  $('retro-titulo').textContent = r.bien ? '✔ ¡Correcto!' : '✘ Todavía no';
  $('retro-texto').textContent = r.texto;
  $('contador').textContent = `Reto ${indice + 1} de ${ronda.length} · Aciertos: ${aciertos}`;
  $('boton-siguiente').textContent = indice + 1 < ronda.length ? 'Siguiente reto' : 'Ver calificación';
  // Se muestra la respuesta correcta en la resistencia 3D.
  bandas = reto.bandas.slice();
  actualizar();
  $('boton-siguiente').focus();
});

$('boton-siguiente').addEventListener('click', () => {
  indice += 1;
  if (indice < ronda.length) { mostrarReto(); return; }
  $('retro').hidden = true;
  $('acciones-reves').hidden = true;
  $('pregunta').textContent = 'Terminaste la ronda';
  $('contador').textContent = '';
  $('final').hidden = false;
  $('calificacion').textContent = `Obtuviste ${aciertos} de ${ronda.length}`;
  $('mensaje-final').textContent = aciertos === ronda.length
    ? '¡Perfecto! Ya dominas el código de colores.'
    : aciertos >= ronda.length * 0.75
      ? '¡Muy bien! Repasa la tabla de colores y vuelve a intentarlo.'
      : 'Regresa a "Leer el valor", prueba varias combinaciones y fíjate en el multiplicador (cuántos ceros).';
  $('boton-otra').focus();
});
$('boton-otra').addEventListener('click', iniciarRonda);

// ---------- Tabla de colores ----------
COLORES_RESISTENCIA.forEach((c) => {
  const tr = document.createElement('tr');
  const celda = (t) => { const td = document.createElement('td'); td.textContent = t; return td; };
  const td = document.createElement('td');
  td.innerHTML = '<span class="muestra"></span> ';
  td.querySelector('.muestra').style.background = hex(c.nombre);
  td.append(c.nombre);
  tr.append(td,
    celda(c.digito ?? '—'),
    celda(`× ${conMiles(c.multiplicador)}`),
    celda(c.tolerancia !== undefined ? `± ${c.tolerancia} %` : '—'));
  $('tabla').append(tr);
});

// ---------- Inicio ----------
actualizar();
elegirBanda(0);

import('./resistencias3d.js')
  .then(({ crearResistencia3D }) => {
    r3d = crearResistencia3D($('escena-resistencia'), bandas);
    if (r3d) { r3d.setBandas(bandas); r3d.seleccionar(bandaSel); }
  })
  .catch(() => {
    const aviso = document.createElement('div');
    aviso.className = 'escena-aviso';
    aviso.textContent = 'No se pudo cargar la resistencia 3D (revisa tu conexión). Las bandas de abajo funcionan igual.';
    $('escena-resistencia').append(aviso);
  });

// ---------- Avance: marcar el módulo como terminado ----------
import { seccionTerminado } from './comun/avance.js';

document.querySelector('main').append(seccionTerminado('mod-resistencias', 'módulo'));
