// ==========================================================
// Ley de Ohm y multímetro virtual.
// Las mediciones y las cuentas funcionan aunque el 3D no cargue.
// ==========================================================

import { iniciarModoProyector } from './comun/ui.js';
import { textoOhms, conMiles } from './comun/colores-resistencia.js';
import {
  resolver, estadoLed, brillo, RESISTENCIAS, bandasDe, formatoVoltaje, formatoCorriente,
} from './ohm-logica.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

const $ = (id) => document.getElementById(id);
const deslizV = $('voltaje');
const deslizR = $('resistencia');

let quemado = false;
let modo = 'pila';
let circuito3d = null;
let temporizadorQuema = null;
let ultimoIndiceR = Number(deslizR.value) || 4;

const QUE_MIDE = {
  pila: 'Voltaje entre las terminales de la pila',
  resistencia: 'Voltaje entre las patitas de la resistencia',
  led: 'Voltaje entre las patitas del LED',
  corriente: 'Corriente que pasa por el circuito',
};
const NOTA_MODO = {
  pila: 'Punta roja en la línea + y punta negra en la línea − (las de abajo, donde llega la pila).',
  resistencia: 'Una punta en cada columna de la resistencia (en paralelo con ella).',
  led: 'Una punta en cada patita del LED (en paralelo con él).',
  corriente: 'Se quitó el cable rojo: la corriente ahora pasa por dentro del multímetro (en serie).',
};

const v1 = (x) => x.toFixed(2);

function actualizar() {
  const v = Number(deslizV.value);
  const r = RESISTENCIAS[Number(deslizR.value)];
  const s = resolver(v, r, quemado);
  const est = estadoLed(s.i, quemado);

  // Deslizadores.
  $('salida-voltaje').textContent = `${v.toFixed(1)} V`;
  $('salida-resistencia').textContent = r === 0 ? 'sin resistencia (un cable)' : textoOhms(r);
  $('bandas-texto').textContent = r === 0 ? '' : `Bandas: ${bandasDe(r).join(', ')}`;
  $('boton-quitar').textContent = r === 0 ? 'Poner la resistencia' : 'Quitar la resistencia';

  // Multímetro.
  let numero, unidad;
  if (modo === 'corriente') { numero = formatoCorriente(s.i); unidad = 'mA'; }
  else {
    unidad = 'V';
    numero = formatoVoltaje(modo === 'pila' ? s.v : modo === 'resistencia' ? s.vR : s.vLed);
  }
  $('pantalla-numero').textContent = numero;
  $('pantalla-unidad').textContent = unidad;
  $('pantalla-que').textContent = QUE_MIDE[modo];
  $('nota-modo').textContent = NOTA_MODO[modo];
  document.querySelectorAll('.modo').forEach((b) => b.setAttribute('aria-pressed', b.dataset.modo === modo ? 'true' : 'false'));

  // Estado del LED.
  $('estado-led').textContent = est.texto;
  $('estado-led').className = `estado-led ${est.clave}`;
  $('boton-cambiar-led').hidden = !quemado;

  // Cuentas.
  const mA = (s.i * 1000);
  if (quemado) {
    $('cuenta-ohm').textContent = 'Con el LED quemado el circuito queda abierto: la corriente es 0 mA y la resistencia no tiene voltaje (0 × R = 0 V).';
  } else if (r === 0) {
    $('cuenta-ohm').textContent = 'Sin resistencia, solo el LED limita la corriente… y no sirve para eso: la corriente sube muchísimo en cuanto pasas de unos 2 V.';
  } else {
    $('cuenta-ohm').textContent = `Ley de Ohm en la resistencia: I = V ÷ R = ${v1(s.vR)} V ÷ ${conMiles(r)} Ω = ${(s.vR / r).toFixed(5)} A = ${formatoCorriente(s.i)} mA.`;
  }
  $('cuenta-suma').textContent = `Los voltajes se reparten: ${v1(s.v)} V (pila) = ${v1(s.vR)} V (resistencia) + ${v1(s.vLed)} V (LED).`;

  // 3D.
  if (circuito3d) {
    circuito3d.setResistencia(r, r ? bandasDe(r) : null);
    circuito3d.setLed(brillo(s.i), quemado);
  }

  // ¿Se quema? Brilla fuerte un instante y luego se quema.
  if (est.clave === 'quemando' && !temporizadorQuema) {
    temporizadorQuema = setTimeout(() => {
      temporizadorQuema = null;
      const v2 = Number(deslizV.value), r2 = RESISTENCIAS[Number(deslizR.value)];
      if (estadoLed(resolver(v2, r2, false).i, false).clave !== 'quemando') return;
      quemado = true;
      if (circuito3d) circuito3d.humo();
      actualizar();
    }, 450);
  }
  if (est.clave === 'quemando' && mA > 0) {
    $('estado-led').textContent = `${est.texto} (${formatoCorriente(s.i)} mA)`;
  }
}

deslizV.addEventListener('input', actualizar);
deslizR.addEventListener('input', () => {
  if (Number(deslizR.value) > 0) ultimoIndiceR = Number(deslizR.value);
  actualizar();
});
$('boton-quitar').addEventListener('click', () => {
  deslizR.value = Number(deslizR.value) === 0 ? ultimoIndiceR : 0;
  actualizar();
});
$('boton-cambiar-led').addEventListener('click', () => {
  quemado = false;
  // Para no quemar el LED nuevo al instante, se pone una resistencia segura si no había.
  if (Number(deslizR.value) === 0) deslizR.value = ultimoIndiceR;
  actualizar();
  deslizR.focus();
});
document.querySelectorAll('.modo').forEach((b) => b.addEventListener('click', () => {
  modo = b.dataset.modo;
  if (circuito3d) circuito3d.medir(modo);
  actualizar();
}));

actualizar();

import('./ohm3d.js')
  .then(({ crearCircuito }) => {
    circuito3d = crearCircuito($('escena-ohm'));
    if (circuito3d) { circuito3d.medir(modo); actualizar(); }
  })
  .catch(() => {
    const aviso = document.createElement('div');
    aviso.className = 'escena-aviso';
    aviso.textContent = 'No se pudo cargar el circuito 3D (revisa tu conexión). El multímetro y las cuentas funcionan igual.';
    $('escena-ohm').append(aviso);
  });

// ---------- Avance: marcar el módulo como terminado ----------
import { seccionTerminado } from './comun/avance.js';

document.querySelector('main').append(seccionTerminado('mod-ohm', 'módulo'));
