// ==========================================================
// Banco de componentes: lista, ficha, foto real y visor 3D.
// La ficha y la foto funcionan aunque el 3D no cargue.
// Cada componente tiene su dirección: banco.html#led, #servo, …
// ==========================================================

import { FICHAS } from './comun/fichas.js';
import { EXTRA } from './comun/fichas-extra.js';
import { resaltar as resaltarCodigo } from './comun/practica.js';
import { iniciarModoProyector } from './comun/ui.js';
import { PRACTICAS } from './comun/lista-practicas.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

const $ = (id) => document.getElementById(id);
const lista = $('lista-componentes');
const botonProbar = $('boton-probar');
const botonLetreros = $('boton-letreros');
const estado = $('estado-probar');

let visor = null;
let fichaActual = null;
let pinElegido = null; // botón del pin marcado (pestaña Pines)

/** Marca (o desmarca) un pin en el 3D desde la pestaña Pines. */
function elegirPin(boton, pines, nombre) {
  const mismo = pinElegido === boton;
  $('ficha-patitas').querySelectorAll('.pin-ficha').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  pinElegido = mismo ? null : boton;
  if (!mismo) boton.setAttribute('aria-pressed', 'true');
  if (!visor) return;
  if (mismo || !pines) {
    visor.resaltar(null);
    estado.textContent = !mismo && !pines ? `${nombre}: esta parte no se marca en el 3D.` : '';
  } else {
    visor.resaltar(pines, nombre);
    estado.textContent = `Marcado en el 3D: ${nombre}.`;
    // En celular, el modelo queda arriba: lo mostramos.
    if (window.matchMedia('(max-width: 799px)').matches) $('escena-banco').scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

// --- Pestañas de la ficha ---
const PESTANAS_FICHA = ['resumen', 'pines', 'ejemplo', 'specs'];
function irAPestana(id) {
  PESTANAS_FICHA.forEach((p) => {
    $(`tab-${p}`).setAttribute('aria-selected', p === id ? 'true' : 'false');
    $(`tab-${p}`).tabIndex = p === id ? 0 : -1;
    $(`panel-${p}`).hidden = p !== id;
  });
  // Al salir de Pines se quitan las marcas.
  if (id !== 'pines' && pinElegido) {
    pinElegido.setAttribute('aria-pressed', 'false');
    pinElegido = null;
    if (visor) visor.resaltar(null);
    estado.textContent = '';
  }
}
PESTANAS_FICHA.forEach((p) => $(`tab-${p}`).addEventListener('click', () => irAPestana(p)));
document.querySelector('.pestanas-ficha').addEventListener('keydown', (e) => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const i = PESTANAS_FICHA.findIndex((p) => $(`tab-${p}`).getAttribute('aria-selected') === 'true');
  const sig = PESTANAS_FICHA[(i + (e.key === 'ArrowRight' ? 1 : PESTANAS_FICHA.length - 1)) % PESTANAS_FICHA.length];
  irAPestana(sig);
  $(`tab-${sig}`).focus();
});
irAPestana('resumen');

// --- Lista de componentes (botones grandes) ---
FICHAS.forEach((f) => {
  const li = document.createElement('li');
  const a = document.createElement('a');
  a.className = 'chip';
  a.href = `#${f.id}`;
  a.textContent = f.nombre;
  a.dataset.id = f.id;
  li.append(a);
  lista.append(li);
});

function llenarLista(el, elementos) {
  el.innerHTML = '';
  elementos.forEach((texto) => {
    const li = document.createElement('li');
    li.textContent = texto;
    el.append(li);
  });
}

function mostrarFoto(ficha) {
  const img = $('foto-img');
  const aviso = $('foto-aviso');
  const credito = $('foto-credito');
  const foto = ficha.foto;
  img.hidden = true;
  img.removeAttribute('src');
  credito.innerHTML = '';
  if (!foto || !foto.url) {
    aviso.hidden = false;
    aviso.textContent = 'Foto real pendiente. Mientras, observa el modelo 3D.';
    return;
  }
  aviso.hidden = false;
  aviso.textContent = 'Cargando foto…';
  img.alt = foto.alt;
  img.onload = () => { img.hidden = false; aviso.hidden = true; };
  img.onerror = () => {
    img.hidden = true;
    aviso.hidden = false;
    aviso.textContent = 'No se pudo cargar la foto (¿hay internet?). La ficha y el modelo 3D siguen funcionando.';
  };
  img.src = foto.url;

  // Crédito: autor, licencia y enlace a la página de la foto.
  credito.append('Foto: ');
  const enlace = document.createElement('a');
  enlace.href = foto.pagina;
  enlace.target = '_blank';
  enlace.rel = 'noopener';
  enlace.textContent = foto.autor;
  credito.append(enlace, ` · ${foto.licencia} · Wikimedia Commons`);
}

function mostrar(id) {
  const indice = Math.max(0, FICHAS.findIndex((f) => f.id === id));
  const ficha = FICHAS[indice];
  if (ficha === fichaActual) return;
  fichaActual = ficha;

  document.title = `${ficha.nombre} · Banco de componentes`;
  $('nombre-componente').textContent = ficha.nombre;
  $('tambien-componente').textContent = ficha.tambien ? `También le dicen: ${ficha.tambien}` : '';
  $('ficha-sirve').textContent = ficha.sirve;
  llenarLista($('ficha-conecta'), ficha.conecta);

  $('titulo-patitas').textContent = ficha.id === 'protoboard' ? 'Sus partes'
    : ficha.id === 'cable' ? 'Sus puntas'
      : ficha.id === 'servo' ? 'Sus cables' : 'Sus patitas';
  // Pines: cada renglón es un botón que marca ese pin en el modelo 3D.
  const extra = EXTRA[ficha.id] || {};
  const lista3d = $('ficha-patitas');
  lista3d.innerHTML = '';
  pinElegido = null;
  ficha.patitas.forEach(([nombre, texto], i) => {
    const pines = extra.pines?.[i] || null;
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pin-ficha';
    b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<strong></strong><span></span>';
    b.querySelector('strong').textContent = nombre;
    b.querySelector('span').textContent = texto;
    b.addEventListener('click', () => elegirPin(b, pines, nombre));
    li.append(b);
    lista3d.append(li);
  });
  $('nota-pines').textContent = (extra.pines || []).some(Boolean)
    ? 'Toca un renglón para verlo marcado en el modelo 3D. Tócalo otra vez para ver todos los nombres.'
    : 'Esta pieza no tiene patitas que marcar: mira sus puntas en el modelo 3D.';

  // Ejemplo: circuito, programa mínimo y la práctica donde se usa.
  const ej = extra.ejemplo;
  llenarLista($('ejemplo-texto'), ej ? ej.texto : ['Pronto.']);
  const cajaCodigo = $('ejemplo-codigo');
  cajaCodigo.innerHTML = '';
  if (ej?.codigo) {
    const h = document.createElement('h3');
    h.textContent = 'Programa mínimo';
    const pre = document.createElement('pre');
    pre.className = 'codigo-ejemplo';
    pre.innerHTML = ej.codigo.split('\n').map((l) => resaltarCodigo(l)).join('\n');
    cajaCodigo.append(h, pre);
  }
  const enlace = $('ejemplo-practica');
  enlace.innerHTML = '';
  const prac = ej?.practica && [...PRACTICAS.arduino, ...PRACTICAS.esp32].find((x) => x.id === ej.practica && x.listo);
  if (prac) {
    const a = document.createElement('a');
    a.href = `practicas/${prac.id}.html`;
    a.textContent = `Práctica ${prac.numero}: ${prac.titulo}`;
    enlace.append('Lo usas paso a paso en la ', a, '.');
  }

  // Especificaciones.
  const tabla = $('tabla-specs');
  tabla.innerHTML = '';
  (extra.specs || []).forEach(([dato, valor]) => {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = dato;
    const td = document.createElement('td');
    td.textContent = valor;
    tr.append(th, td);
    tabla.append(tr);
  });
  $('ficha-error-titulo').textContent = ficha.error.titulo;
  $('ficha-error').textContent = ficha.error.texto;

  mostrarFoto(ficha);

  // Botones del visor.
  botonProbar.hidden = !ficha.probar || !visor;
  botonProbar.textContent = ficha.probar || 'Probar';
  botonLetreros.hidden = !visor || !(ficha.letreros && ficha.letreros.length);
  estado.textContent = '';

  // Chip activo.
  lista.querySelectorAll('.chip').forEach((c) => {
    if (c.dataset.id === ficha.id) {
      c.setAttribute('aria-current', 'true');
      // Si la lista se desliza (celular), deja visible el chip elegido.
      const fila = lista;
      if (fila.scrollWidth > fila.clientWidth) {
        fila.scrollTo({ left: c.offsetLeft - fila.clientWidth / 2 + c.offsetWidth / 2, behavior: 'smooth' });
      }
    } else c.removeAttribute('aria-current');
  });

  // Anterior / siguiente (dan la vuelta).
  const ant = FICHAS[(indice - 1 + FICHAS.length) % FICHAS.length];
  const sig = FICHAS[(indice + 1) % FICHAS.length];
  $('anterior').href = `#${ant.id}`;
  $('anterior').textContent = `← ${ant.nombre}`;
  $('siguiente').href = `#${sig.id}`;
  $('siguiente').textContent = `${sig.nombre} →`;

  if (visor) visor.mostrar(ficha);
}

const idDeDireccion = () => decodeURIComponent(location.hash.slice(1));

window.addEventListener('hashchange', () => {
  mostrar(idDeDireccion());
  // En celular, al cambiar de pieza regresamos arriba del visor.
  if (window.matchMedia('(max-width: 799px)').matches) {
    $('nombre-componente').scrollIntoView({ block: 'start' });
  }
});

botonProbar.addEventListener('click', () => {
  if (visor) estado.textContent = visor.probar();
});
botonLetreros.addEventListener('click', () => {
  const si = botonLetreros.getAttribute('aria-pressed') !== 'true';
  botonLetreros.setAttribute('aria-pressed', si ? 'true' : 'false');
  if (visor) visor.setLetreros(si);
});

// Primero la ficha (rápido); luego el 3D.
mostrar(idDeDireccion());

import('./banco3d.js')
  .then(({ crearVisor }) => {
    visor = crearVisor($('escena-banco'));
    if (visor) {
      const ficha = fichaActual;
      fichaActual = null;
      mostrar(ficha.id);
    }
  })
  .catch(() => {
    const aviso = document.createElement('div');
    aviso.className = 'escena-aviso';
    aviso.textContent = 'No se pudo cargar el modelo 3D (revisa tu conexión a internet). La ficha y la foto siguen disponibles.';
    $('escena-banco').append(aviso);
  });

// ---------- Avance: marcar el módulo como terminado ----------
import { seccionTerminado } from './comun/avance.js';

document.querySelector('main').append(seccionTerminado('mod-banco', 'módulo'));
