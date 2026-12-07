// ==========================================================
// Celular simulado (sin three.js) para las prácticas de WiFi del ESP32.
//
// Tiene dos pantallas, como un celular de verdad:
//   1. Wi-Fi: lista de redes. La del ESP32 aparece solo cuando el programa
//      ya la creó con WiFi.softAP (y pide su contraseña).
//   2. Navegador: barra de dirección y la página que manda el ESP32.
//      La página se dibuja tal como la escribió el programa (en un iframe
//      sin scripts) y al tocar un enlace se le pide esa dirección al ESP32.
//
// Uso (lo hace practica.js si la práctica tiene `simulacion.celular`):
//   const cel = crearCelular({ pedir(ruta, responder) { ... return true si hay ESP32 } });
//   contenedor.append(cel.elemento);
//   cel.ponerRed(arduino ? arduino.red : null);   // en cada cuadro
// ==========================================================

// Redes "de los vecinos" para que la lista se parezca a la real.
const VECINAS = [
  { nombre: 'Escuela-Invitados', senal: 2 },
  { nombre: 'Vecino-2.4G', senal: 1 },
];
const ESPERA_MAX = 4000; // ms: si el ESP32 no contesta en este tiempo, el navegador se rinde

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

/** Barras de señal en SVG (1 a 3). */
function senal(n) {
  const barras = [0, 1, 2].map((i) => `<rect x="${2 + i * 6}" y="${12 - i * 4}" width="4" height="${4 + i * 4}" rx="1" opacity="${i < n ? 1 : 0.25}"/>`).join('');
  const s = el('span', { class: 'cel-senal', 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 20 16" width="20" height="16" fill="currentColor">${barras}</svg>`;
  return s;
}

/**
 * Separa lo que escribió el alumno en la barra: "http://192.168.4.1/prender?x=1" → { esquema, host, ruta: '/prender' }.
 * WebServer.h busca la función solo con la ruta (sin lo que va después de "?").
 */
export function leerDireccion(texto) {
  let t = String(texto || '').trim();
  let esquema = 'http';
  const m = t.match(/^([a-z]+):\/\//i);
  if (m) { esquema = m[1].toLowerCase(); t = t.slice(m[0].length); }
  const corte = t.search(/[/?#]/);
  const host = (corte >= 0 ? t.slice(0, corte) : t).toLowerCase();
  let ruta = corte >= 0 ? t.slice(corte) : '/';
  ruta = ruta.replace(/[?#].*$/, '') || '/';
  if (!ruta.startsWith('/')) ruta = `/${ruta}`;
  return { esquema, host, ruta };
}

/**
 * @param {object} op
 * @param {(ruta: string, responder: (r) => void) => boolean} op.pedir  manda la petición al ESP32 simulado
 */
export function crearCelular(op) {
  let red = null;            // red que creó el programa
  let conectado = null;      // nombre de la red a la que está conectado el celular
  const conocidas = {};      // nombre → clave correcta ya escrita (el celular las recuerda)
  let pantalla = 'wifi';
  let mensajeWifi = '';
  let redElegida = null;     // red a la que se le está escribiendo la contraseña
  let turno = 0;             // para ignorar respuestas viejas
  let temporizador = 0;
  let direccionActual = '';

  const hora = el('span', { class: 'cel-hora' }, '10:30');
  const estadoRed = el('span', { class: 'cel-estado-red' });
  const barra = el('div', { class: 'cel-barra' }, hora, estadoRed);
  const pantallaEl = el('div', { class: 'cel-pantalla' });
  const elemento = el('div', { class: 'celular', role: 'region', 'aria-label': 'Celular simulado' },
    barra, pantallaEl, el('div', { class: 'cel-boton-inicio', 'aria-hidden': 'true' }));

  // ---------- Navegador (se crea una vez y se reutiliza) ----------
  const entradaUrl = el('input', {
    type: 'text', class: 'cel-url', inputmode: 'url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    placeholder: 'Escribe la dirección', 'aria-label': 'Dirección de la página',
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); navegar(entradaUrl.value); } },
  });
  const btnIr = el('button', { type: 'button', class: 'cel-ir', onclick: () => navegar(entradaUrl.value) }, 'Ir');
  const btnWifi = el('button', {
    type: 'button', class: 'cel-volver', title: 'Volver a la lista de redes Wi-Fi', 'aria-label': 'Volver a Wi-Fi',
    onclick: () => { pantalla = 'wifi'; mensajeWifi = ''; dibujar(); },
  }, '‹ Wi-Fi');
  const avisoSinInternet = el('p', { class: 'cel-aviso' },
    'Esta red no tiene internet. Si tu celular pregunta, elige "Mantener conexión".');
  const contenido = el('div', { class: 'cel-contenido', 'aria-live': 'polite' });
  const marco = el('iframe', { class: 'cel-pagina', title: 'Página que manda el ESP32', sandbox: 'allow-same-origin' });
  const navegador = el('div', { class: 'cel-navegador' },
    el('div', { class: 'cel-barra-url' }, btnWifi, entradaUrl, btnIr), avisoSinInternet, contenido);

  // Al tocar un enlace de la página, el celular le pide esa dirección al ESP32.
  marco.addEventListener('load', () => {
    const doc = marco.contentDocument;
    if (!doc) return;
    doc.addEventListener('click', (e) => {
      const a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      e.preventDefault();
      seguirEnlace(a.getAttribute('href'));
    });
    doc.addEventListener('submit', (e) => {
      e.preventDefault();
      seguirEnlace(e.target.getAttribute('action') || '/');
    });
  });

  function seguirEnlace(href) {
    if (/^[a-z]+:\/\//i.test(href)) { navegar(href); return; }
    const { host } = leerDireccion(direccionActual);
    const ruta = href.startsWith('/') ? href : `/${href}`;
    navegar(`${host}${ruta}`);
  }

  function mostrarMensaje(titulo, texto) {
    clearTimeout(temporizador);
    contenido.replaceChildren(el('div', { class: 'cel-error' }, el('strong', {}, titulo), el('p', {}, texto)));
  }

  function navegar(texto) {
    const { esquema, host, ruta } = leerDireccion(texto);
    if (!host) { mostrarMensaje('Escribe una dirección', 'Por ejemplo, la que aparece en el monitor serie.'); return; }
    direccionActual = `${host}${ruta === '/' ? '' : ruta}`;
    entradaUrl.value = direccionActual;
    turno += 1;
    const miTurno = turno;
    if (!conectado || !red || conectado !== red.nombre) {
      mostrarMensaje('Sin conexión', 'El celular no está conectado a la red del ESP32. Regresa a Wi-Fi y conéctate.');
      return;
    }
    if (esquema === 'https') {
      mostrarMensaje('No se puede acceder a este sitio', 'El ESP32 no usa "https". Escribe la dirección con http:// o sin nada antes.');
      return;
    }
    if (host !== red.ip) {
      mostrarMensaje('No se puede acceder a este sitio', `Nadie contesta en "${host}". En la red del ESP32 no hay internet: escribe la dirección que aparece en el monitor serie.`);
      return;
    }
    contenido.replaceChildren(el('p', { class: 'cel-cargando' }, 'Cargando…'));
    const enviada = op.pedir(ruta, (r) => {
      if (miTurno !== turno) return; // llegó tarde: el alumno ya pidió otra cosa
      clearTimeout(temporizador);
      if (!r) { mostrarMensaje('Página vacía', 'El ESP32 no mandó nada para esta dirección.'); return; }
      if (/^text\/html/i.test(r.tipo)) {
        marco.srcdoc = r.cuerpo;
        contenido.replaceChildren(marco);
      } else {
        contenido.replaceChildren(el('pre', { class: 'cel-texto' }, r.cuerpo));
      }
    });
    clearTimeout(temporizador);
    if (!enviada) { mostrarMensaje('El ESP32 no contesta', 'Presiona "Ejecutar" para que el programa corra.'); return; }
    temporizador = setTimeout(() => {
      if (miTurno !== turno) return;
      turno += 1;
      mostrarMensaje('El ESP32 no contesta', '¿Está en pausa? Presiona "Ejecutar" y vuelve a intentarlo.');
    }, ESPERA_MAX);
  }

  // ---------- Wi-Fi ----------
  function conectar(nombre) {
    conectado = nombre;
    mensajeWifi = '';
    pantalla = 'navegador';
    contenido.replaceChildren(el('p', { class: 'cel-cargando' }, 'Conectado. Escribe la dirección de la página arriba y toca "Ir".'));
    dibujar();
    entradaUrl.focus({ preventScroll: true });
  }

  function elegirRed(nombre) {
    if (red && nombre === red.nombre) {
      if (conectado === nombre) { pantalla = 'navegador'; dibujar(); return; }
      // Red abierta (sin clave) o ya conocida: se conecta directo.
      if (!red.clave || conocidas[nombre] === red.clave) { conectar(nombre); return; }
    }
    redElegida = nombre;
    pantalla = 'clave';
    dibujar();
  }

  function pantallaWifi() {
    const redes = [...(red ? [{ nombre: red.nombre, senal: 3, esp: true }] : []), ...VECINAS];
    return el('div', { class: 'cel-wifi' },
      el('h4', {}, 'Wi-Fi'),
      mensajeWifi ? el('p', { class: 'cel-aviso' }, mensajeWifi) : null,
      el('ul', { class: 'cel-redes' }, redes.map((r) => el('li', {},
        el('button', { type: 'button', class: `cel-red${conectado === r.nombre ? ' conectada' : ''}`, onclick: () => elegirRed(r.nombre) },
          senal(r.senal),
          el('span', { class: 'cel-red-nombre' }, r.nombre),
          el('span', { class: 'cel-red-detalle' }, conectado === r.nombre ? 'Conectado' : (r.esp && !red.clave ? 'Abierta' : '🔒')))))),
      red ? null : el('p', { class: 'cel-nota' }, '¿No aparece la red del ESP32? Presiona "Ejecutar": el programa la crea al arrancar.'));
  }

  function pantallaClave() {
    const error = el('p', { class: 'cel-error-clave', 'aria-live': 'assertive' });
    const entrada = el('input', {
      type: 'text', class: 'cel-clave', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
      'aria-label': 'Contraseña',
      onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); probar(); } },
    });
    function probar() {
      const esLaDelEsp = red && redElegida === red.nombre;
      if (!esLaDelEsp) {
        error.textContent = 'Esa red no es parte de la práctica: conéctate a la del ESP32.';
        return;
      }
      if (entrada.value !== red.clave) {
        error.textContent = 'Contraseña incorrecta. Búscala en el código (es la variable CLAVE).';
        return;
      }
      conocidas[red.nombre] = red.clave;
      conectar(red.nombre);
    }
    setTimeout(() => entrada.focus({ preventScroll: true }), 0);
    return el('div', { class: 'cel-wifi' },
      el('h4', {}, redElegida),
      el('label', { class: 'cel-etiqueta' }, 'Contraseña', entrada),
      error,
      el('div', { class: 'cel-acciones' },
        el('button', { type: 'button', class: 'cel-btn secundario', onclick: () => { pantalla = 'wifi'; dibujar(); } }, 'Cancelar'),
        el('button', { type: 'button', class: 'cel-btn', onclick: probar }, 'Conectar')));
  }

  function dibujar() {
    estadoRed.replaceChildren(conectado ? senal(3) : '', ` ${conectado || 'Sin Wi-Fi'}`);
    if (pantalla === 'navegador') pantallaEl.replaceChildren(navegador);
    else pantallaEl.replaceChildren(pantalla === 'clave' ? pantallaClave() : pantallaWifi());
  }

  /** La red que creó el programa (o null). Se llama en cada cuadro: solo redibuja si algo cambió. */
  function ponerRed(nueva) {
    const igual = (!nueva && !red) || (nueva && red && nueva.nombre === red.nombre && nueva.clave === red.clave);
    if (igual) return;
    red = nueva ? { ...nueva } : null;
    if (conectado && (!red || red.nombre !== conectado)) {
      mensajeWifi = `Se perdió la conexión con "${conectado}": el ESP32 se reinició o se apagó.`;
      conectado = null;
      turno += 1;
      clearTimeout(temporizador);
      pantalla = 'wifi';
    }
    if (pantalla === 'clave' && !red) pantalla = 'wifi';
    if (pantalla !== 'navegador') dibujar(); // no se borra lo que el alumno está escribiendo en el navegador
    else estadoRed.replaceChildren(conectado ? senal(3) : '', ` ${conectado || 'Sin Wi-Fi'}`);
  }

  dibujar();
  return { elemento, ponerRed, navegar, get conectado() { return conectado; } };
}
