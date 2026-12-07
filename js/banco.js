// ==========================================================
// Banco de componentes: lista, ficha, foto real y visor 3D.
// La ficha y la foto funcionan aunque el 3D no cargue.
// Cada componente tiene su dirección: banco.html#led, #servo, …
// ==========================================================

import { FICHAS } from './comun/fichas.js';
import { iniciarModoProyector } from './comun/ui.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

const $ = (id) => document.getElementById(id);
const lista = $('lista-componentes');
const botonProbar = $('boton-probar');
const botonLetreros = $('boton-letreros');
const estado = $('estado-probar');

let visor = null;
let fichaActual = null;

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
  const dl = $('ficha-patitas');
  dl.innerHTML = '';
  ficha.patitas.forEach(([nombre, texto]) => {
    const dt = document.createElement('dt');
    dt.textContent = nombre;
    const dd = document.createElement('dd');
    dd.textContent = texto;
    dl.append(dt, dd);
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
