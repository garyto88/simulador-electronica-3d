// ==========================================================
// Utilidades de interfaz compartidas (no usan three.js,
// así funcionan aunque el 3D no cargue).
// ==========================================================

const CLAVE_PROYECTOR = 'sim3d-proyector';

function leerPreferencia(clave) {
  try { return localStorage.getItem(clave); } catch (e) { return null; }
}
function guardarPreferencia(clave, valor) {
  try { localStorage.setItem(clave, valor); } catch (e) { /* sin almacenamiento: no pasa nada */ }
}

/** Aplica el modo proyector guardado y conecta el botón (si existe). */
export function iniciarModoProyector(boton) {
  const raiz = document.documentElement;
  const aplicar = (activo) => {
    raiz.dataset.proyector = activo ? 'si' : 'no';
    if (boton) boton.setAttribute('aria-pressed', activo ? 'true' : 'false');
  };
  aplicar(leerPreferencia(CLAVE_PROYECTOR) === 'si');
  if (boton) {
    boton.addEventListener('click', () => {
      const activo = raiz.dataset.proyector !== 'si';
      aplicar(activo);
      guardarPreferencia(CLAVE_PROYECTOR, activo ? 'si' : 'no');
      // Avisamos a las escenas 3D para que se reacomoden.
      window.dispatchEvent(new Event('resize'));
    });
  }
}

// ---------- Funciona sin internet (service worker) ----------
// Cada página importa este archivo, así que aquí se registra sw.js
// (está en la raíz del sitio, dos carpetas arriba de js/comun/).
const RAIZ_SITIO = new URL('../../', import.meta.url);

/**
 * Registra el service worker y, si la página tiene un elemento
 * #estado-sin-internet, dice si el equipo ya puede usarse sin conexión.
 */
async function registrarSinInternet() {
  const aviso = document.getElementById('estado-sin-internet');
  const decir = (texto, clase) => {
    if (!aviso) return;
    aviso.textContent = texto;
    aviso.dataset.estado = clase;
    aviso.hidden = false;
  };
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  // Si esta página ya venía de la copia guardada y llega una versión nueva
  // del simulador, se ofrece recargar (la primera vez no hace falta).
  const habiaVersion = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (habiaVersion) avisarVersionNueva();
  });
  try {
    await navigator.serviceWorker.register(new URL('sw.js', RAIZ_SITIO), { scope: RAIZ_SITIO.href });
  } catch (e) {
    return; // sin service worker el sitio funciona igual, solo que necesita internet
  }
  if (!aviso) return;
  const revisar = async () => {
    if (!navigator.onLine) {
      decir('Sin conexión a internet: estás usando la copia guardada en este equipo.', 'sin-red');
      return;
    }
    if (await estaGuardado()) {
      decir('✓ Este equipo ya puede usar el simulador sin internet.', 'listo');
    } else {
      decir('Guardando el simulador en este equipo para usarlo sin internet…', 'guardando');
    }
  };
  await revisar();
  window.addEventListener('online', revisar);
  window.addEventListener('offline', revisar);
  // Al terminar de guardar, el service worker toma el control de la página.
  navigator.serviceWorker.addEventListener('controllerchange', revisar);
  navigator.serviceWorker.ready.then(revisar);
}

/** Aviso pequeño abajo: "Hay una versión nueva" con botón para recargar. */
function avisarVersionNueva() {
  if (document.getElementById('aviso-version')) return;
  const caja = document.createElement('div');
  caja.id = 'aviso-version';
  caja.className = 'aviso-version';
  caja.setAttribute('role', 'status');
  const texto = document.createElement('p');
  texto.textContent = 'Hay una versión nueva del simulador.';
  const actualizar = document.createElement('button');
  actualizar.type = 'button';
  actualizar.className = 'boton';
  actualizar.textContent = 'Actualizar';
  actualizar.addEventListener('click', () => location.reload());
  const despues = document.createElement('button');
  despues.type = 'button';
  despues.className = 'boton secundario';
  despues.textContent = 'Después';
  despues.addEventListener('click', () => caja.remove());
  caja.append(texto, actualizar, despues);
  document.body.append(caja);
}

/** ¿Ya están guardados el menú y three.js? */
async function estaGuardado() {
  if (!('caches' in window)) return false;
  try {
    const mapa = document.querySelector('script[type="importmap"]');
    const three = mapa && JSON.parse(mapa.textContent).imports.three;
    const menu = await caches.match(new URL('index.html', RAIZ_SITIO).href);
    const libreria = three ? await caches.match(three) : true;
    return Boolean(menu && libreria);
  } catch (e) {
    return false;
  }
}

registrarSinInternet();
