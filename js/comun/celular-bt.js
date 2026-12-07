// ==========================================================
// Celular simulado con Bluetooth (sin three.js) para la práctica E7.
//
// Dos pantallas, como en un celular Android:
//   1. Bluetooth (en Ajustes): lista de dispositivos. El ESP32 aparece solo cuando
//      el programa ya hizo SerialBT.begin("nombre"). Hay que vincularlo una vez.
//   2. App "Terminal Bluetooth": se conecta al ESP32 ya vinculado, manda texto
//      (con Enter = \r\n al final, como la app real) y muestra lo que contesta.
//      Tiene botones rápidos (M1, M2) que mandan una letra con un toque.
//
// Uso (lo hace practica.js si la práctica tiene `simulacion.celularBT`):
//   const cel = crearCelularBT({ enviar(texto) { arduino.enviarBluetooth(texto) }, botones: [['M1', 'P'], ['M2', 'A']] });
//   cel.ponerDispositivo(arduino ? arduino.bluetooth : null);  // en cada cuadro
//   cel.recibir(texto);                                         // cuando el ESP32 hace SerialBT.print
// ==========================================================

const VECINOS = ['Bocina-Sala', 'Audífonos-23'];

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

/**
 * @param {object} op
 * @param {(texto: string) => boolean} op.enviar  manda texto al ESP32 (false si el programa no corre)
 * @param {[string, string][]} [op.botones]      botones rápidos: [etiqueta, texto que mandan]
 */
export function crearCelularBT(op) {
  let dispositivo = null;   // nombre Bluetooth del ESP32 (si el programa ya hizo begin)
  const vinculados = new Set();
  let conectado = false;
  let pantalla = 'ajustes';
  let mensaje = '';
  let porVincular = null;
  let pendiente = '';       // texto recibido sin fin de renglón todavía

  const estadoBarra = el('span', { class: 'cel-estado-red' });
  const pantallaEl = el('div', { class: 'cel-pantalla' });
  const elemento = el('div', { class: 'celular', role: 'region', 'aria-label': 'Celular simulado con Bluetooth' },
    el('div', { class: 'cel-barra' }, el('span', { class: 'cel-hora' }, '10:30'), estadoBarra),
    pantallaEl, el('div', { class: 'cel-boton-inicio', 'aria-hidden': 'true' }));

  // ---------- App Terminal Bluetooth (se crea una vez: así no se borra la conversación) ----------
  const registro = el('div', { class: 'bt-registro', 'aria-live': 'polite', tabindex: '0' });
  const btnConectar = el('button', { type: 'button', class: 'cel-btn bt-conectar', onclick: () => (conectado ? desconectar('Desconectado.') : conectar()) });
  const tituloApp = el('span', { class: 'bt-titulo' });
  const entrada = el('input', {
    type: 'text', class: 'cel-url', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false',
    placeholder: 'Escribe aquí', 'aria-label': 'Texto para mandar al ESP32',
    onkeydown: (e) => { if (e.key === 'Enter') { e.preventDefault(); mandar(entrada.value); entrada.value = ''; } },
  });
  const btnEnviar = el('button', { type: 'button', class: 'cel-ir', 'aria-label': 'Enviar', onclick: () => { mandar(entrada.value); entrada.value = ''; } }, 'Enviar');
  const rapidos = el('div', { class: 'bt-rapidos' }, (op.botones || []).map(([etq, texto]) => el('button', {
    type: 'button', class: 'cel-btn secundario', title: `Manda "${texto}"`, onclick: () => mandar(texto),
  }, `${etq}: ${texto}`)));
  const app = el('div', { class: 'cel-navegador' },
    el('div', { class: 'cel-barra-url' },
      el('button', { type: 'button', class: 'cel-volver', onclick: () => { pantalla = 'ajustes'; dibujar(); } }, '‹ Ajustes'),
      tituloApp, btnConectar),
    registro, rapidos,
    el('div', { class: 'cel-barra-url bt-escribir' }, entrada, btnEnviar));

  function linea(texto, clase) {
    registro.append(el('p', { class: `bt-linea ${clase}` }, texto));
    while (registro.childNodes.length > 80) registro.firstChild.remove();
    registro.scrollTop = registro.scrollHeight;
  }

  function conectar() {
    const nombre = [...vinculados][0];
    if (!nombre) { linea('Primero vincula el ESP32 en Ajustes → Bluetooth.', 'aviso'); return; }
    linea(`Conectando a ${nombre}…`, 'aviso');
    if (dispositivo !== nombre) { linea('No se pudo conectar: el ESP32 no responde. ¿Está corriendo el programa?', 'aviso'); return; }
    conectado = true;
    linea('Conectado', 'aviso');
    dibujar();
  }

  function desconectar(texto) {
    if (!conectado) return;
    conectado = false;
    pendiente = '';
    linea(texto, 'aviso');
    dibujar();
  }

  function mandar(texto) {
    if (!conectado) { linea('No estás conectado: toca "Conectar".', 'aviso'); return; }
    linea(texto, 'enviado');
    op.enviar(`${texto}\r\n`); // la app manda el texto y un "Enter" (CR + LF)
  }

  /** Texto que mandó el ESP32 con SerialBT.print/println. Solo llega si el celular está conectado. */
  function recibir(texto) {
    if (!conectado) return;
    pendiente += texto;
    const partes = pendiente.split(/\r?\n/);
    pendiente = partes.pop();
    partes.forEach((p) => linea(p, 'recibido'));
  }

  // ---------- Ajustes → Bluetooth ----------
  function pantallaAjustes() {
    const lista = [...(dispositivo ? [dispositivo] : []), ...VECINOS];
    return el('div', { class: 'cel-wifi' },
      el('h4', {}, 'Bluetooth'),
      mensaje ? el('p', { class: 'cel-aviso' }, mensaje) : null,
      el('p', { class: 'cel-nota' }, 'Dispositivos cercanos:'),
      el('ul', { class: 'cel-redes' }, lista.map((n) => el('li', {},
        el('button', {
          type: 'button', class: `cel-red${vinculados.has(n) ? ' conectada' : ''}`,
          onclick: () => {
            if (vinculados.has(n)) return;
            if (n !== dispositivo) { mensaje = `"${n}" no es parte de la práctica.`; dibujar(); return; }
            porVincular = n; pantalla = 'vincular'; dibujar();
          },
        }, el('span', { class: 'cel-red-nombre' }, n),
        el('span', { class: 'cel-red-detalle' }, vinculados.has(n) ? (conectado ? 'Conectado' : 'Vinculado') : ''))))),
      dispositivo ? null : el('p', { class: 'cel-nota' }, '¿No aparece el ESP32? Presiona "Ejecutar": el programa enciende el Bluetooth al arrancar.'),
      el('button', { type: 'button', class: 'cel-btn bt-abrir', onclick: () => { pantalla = 'app'; mensaje = ''; dibujar(); } }, 'Abrir la app Terminal Bluetooth'));
  }

  function pantallaVincular() {
    return el('div', { class: 'cel-wifi' },
      el('h4', {}, '¿Vincular?'),
      el('p', {}, `¿Quieres vincular tu celular con "${porVincular}"?`),
      el('div', { class: 'cel-acciones' },
        el('button', { type: 'button', class: 'cel-btn secundario', onclick: () => { pantalla = 'ajustes'; dibujar(); } }, 'Cancelar'),
        el('button', {
          type: 'button', class: 'cel-btn',
          onclick: () => { vinculados.clear(); vinculados.add(porVincular); mensaje = `Vinculado con "${porVincular}". Ahora abre la app.`; pantalla = 'ajustes'; dibujar(); },
        }, 'Vincular')));
  }

  function dibujar() {
    estadoBarra.textContent = conectado ? `ᛒ ${[...vinculados][0]}` : 'ᛒ';
    tituloApp.textContent = conectado ? [...vinculados][0] : 'Terminal';
    btnConectar.textContent = conectado ? 'Desconectar' : 'Conectar';
    btnConectar.classList.toggle('secundario', conectado);
    if (pantalla === 'app') { if (pantallaEl.firstChild !== app) pantallaEl.replaceChildren(app); }
    else pantallaEl.replaceChildren(pantalla === 'vincular' ? pantallaVincular() : pantallaAjustes());
  }

  /** Nombre Bluetooth del ESP32 (o null). Se llama en cada cuadro: solo redibuja si cambió. */
  function ponerDispositivo(nombre) {
    if (nombre === dispositivo) return;
    dispositivo = nombre;
    if (conectado && dispositivo !== [...vinculados][0]) desconectar('Se perdió la conexión: el ESP32 se reinició o se apagó.');
    if (pantalla === 'vincular' && porVincular !== dispositivo) pantalla = 'ajustes';
    if (pantalla !== 'app') dibujar();
  }

  dibujar();
  return { elemento, ponerDispositivo, recibir, get conectado() { return conectado; } };
}
