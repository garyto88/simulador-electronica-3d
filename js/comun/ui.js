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
