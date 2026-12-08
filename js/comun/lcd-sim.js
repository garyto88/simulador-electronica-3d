// ==========================================================
// Pantalla LCD 16x2 simulada, con módulo I2C (chip PCF8574), como la biblioteca
// "LiquidCrystal I2C" de Frank de Brabander (la más usada en los tutoriales).
//
// Se porta como el chip HD44780 de la pantalla real:
//  - Tiene memoria para 2 filas de 40 letras, aunque solo se ven 16 por fila. Lo que pasa de la columna 16
//    se guarda pero no se ve; al pasar de la 40 sigue en la otra fila.
//  - Las letras se quedan hasta que algo las tape: si escribes "9.5" donde decía "10.0", queda "9.50".
//  - Su tabla de letras es la "A00" (japonesa): no tiene acentos ni ñ, el 92 es ¥ en lugar de \ y el
//    símbolo de grados es el 223 y el 255 es un cuadro lleno (█). Un "°" escrito en el programa (2 bytes en UTF-8) sale como 2 letras raras.
//  - println manda también los bytes 13 y 10 (fin de línea), que en la pantalla salen como 2 letras raras.
//  - Al conectarla, la luz se prende sola y la fila de arriba muestra cuadritos (todavía no la inician).
//    init() la limpia y APAGA la luz (por eso hace falta backlight()).
//  - Si la dirección del programa no es la del módulo (0x27 o 0x3F), el módulo no contesta y se queda así.
//  - La perilla azul del módulo es el contraste: muy bajo, no se ve nada; muy alto, se ven los cuadritos.
//
// Uso en el programa de una práctica (traducción a JavaScript):
//   const lcd = A.lcd; lcd.conectar(0x27, 16, 2); lcd.init(); lcd.backlight(); lcd.setCursor(0, 1); lcd.print('Hola');
// ==========================================================

export const COLUMNAS_MEMORIA = 40;
const ESPACIO = 0x20;

/** Bytes de un texto como los guarda el Arduino (el código fuente es UTF-8). */
export function bytesDe(texto) {
  return Array.from(new TextEncoder().encode(String(texto)));
}

/** Letra que se ve para un byte (tabla A00 del HD44780). '▒' = letra rara (japonesa o sin definir). */
export function letraDe(b) {
  if (b === 0x5c) return '¥';
  if (b === 0x7e) return '→';
  if (b === 0x7f) return '←';
  if (b === 0xdf) return '°';
  if (b === 0xe4) return 'µ';
  if (b === 0xf4) return 'Ω';
  if (b === 0xff) return '█';
  if (b >= 0x20 && b < 0x7e) return String.fromCharCode(b);
  return '▒';
}

/**
 * Memoria y órdenes de la pantalla (sin dibujar nada: sirve también para las pruebas).
 * @param {object} op
 * @param {() => number} [op.direccionModulo]  dirección I2C del módulo (0x27 casi siempre; 0x3F con el chip PCF8574A)
 */
export function crearMemoriaLcd(op = {}) {
  const direccionModulo = op.direccionModulo || (() => 0x27);
  const m = {
    encendida: false,   // tiene corriente (el programa ya está corriendo)
    iniciada: false,    // ya se llamó init() con la dirección correcta
    luz: true,          // luz de fondo (al conectar el módulo, se prende sola)
    mostrar: true,      // display() / noDisplay()
    cursor: false,
    parpadeo: false,
    fila: 0, col: 0,    // dónde va a escribir la siguiente letra
    corrimiento: 0,     // scrollDisplayLeft/Right
    filas: 2, columnas: 16,
    direccion: null,    // la que puso el programa (LiquidCrystal_I2C lcd(0x27, 16, 2))
    memoria: [new Array(COLUMNAS_MEMORIA).fill(ESPACIO), new Array(COLUMNAS_MEMORIA).fill(ESPACIO)],
    propias: {},        // createChar: número (0–7) → 8 renglones de 5 bits
    version: 0,         // cambia con cada orden (para saber cuándo volver a dibujar)
  };
  const contesta = () => m.encendida && m.direccion !== null && m.direccion === direccionModulo();
  const cambio = () => { m.version += 1; };
  /** Las órdenes solo llegan si el módulo contesta en esa dirección y ya se inició (init). */
  const orden = (fn) => (...x) => { if (contesta() && m.iniciada) { fn(...x); cambio(); } };

  function escribir(b) {
    m.memoria[m.fila][m.col] = b & 0xff;
    m.col += 1;
    if (m.col >= COLUMNAS_MEMORIA) { m.col = 0; m.fila = m.filas > 1 ? 1 - m.fila : 0; }
  }
  const limpiarMemoria = () => m.memoria.forEach((f) => f.fill(ESPACIO));

  const api = {
    /** Dirección del módulo de la práctica (para que el editor avise si el programa usa otra). */
    direccionDelModulo: () => direccionModulo(),
    /** LiquidCrystal_I2C lcd(direccion, columnas, filas); */
    conectar(direccion, columnas = 16, filas = 2) {
      m.direccion = Number(direccion);
      m.columnas = columnas; m.filas = Math.min(2, Math.max(1, filas));
      cambio();
    },
    /** init() o begin(): limpia, cursor al inicio y apaga la luz (la biblioteca la deja apagada). */
    init() {
      if (!contesta()) return;
      m.iniciada = true;
      limpiarMemoria();
      m.fila = 0; m.col = 0; m.corrimiento = 0;
      m.mostrar = true; m.cursor = false; m.parpadeo = false;
      m.luz = false;
      cambio();
    },
    begin() { api.init(); },
    // La luz la maneja el PCF8574 directo: funciona aunque falte init (si la dirección es la correcta).
    backlight() { if (contesta()) { m.luz = true; cambio(); } },
    noBacklight() { if (contesta()) { m.luz = false; cambio(); } },
    setBacklight(v) { if (contesta()) { m.luz = !!v; cambio(); } },
    clear: orden(() => { limpiarMemoria(); m.fila = 0; m.col = 0; m.corrimiento = 0; }),
    home: orden(() => { m.fila = 0; m.col = 0; m.corrimiento = 0; }),
    /**
     * Igual que la biblioteca (revisé LiquidCrystal_I2C.cpp 1.1.2): dirección = columna + {0x00, 0x40, 0x14, 0x54}[fila],
     * y solo corrige la fila si es MAYOR que el número de filas. Con 2 filas, la fila 2 no se corrige: escribe en la
     * dirección 0x14, que es la columna 20 de la fila de arriba (no se ve). De la 3 en adelante se va a la última.
     */
    setCursor: orden((col, fila) => {
      let f = Math.trunc(Number(fila)) & 0xff;
      if (f > m.filas) f = m.filas - 1;
      const dir = ((Math.trunc(Number(col)) & 0xff) + [0x00, 0x40, 0x14, 0x54][f]) & 0x7f;
      m.fila = m.filas > 1 && dir >= 0x40 ? 1 : 0;
      m.col = (dir - (dir >= 0x40 ? 0x40 : 0)) % COLUMNAS_MEMORIA;
    }),
    /** Un byte (lcd.write(223) o lcd.print((char)223)). */
    write: orden((b) => escribir(Number(b))),
    /** print(texto), print(número) o print(número, decimales). Regresa cuántas letras mandó. */
    print(valor, decimales) {
      let t = valor;
      if (typeof valor === 'number' && decimales !== undefined) t = valor.toFixed(decimales);
      const bytes = bytesDe(t);
      if (contesta() && m.iniciada) { bytes.forEach(escribir); cambio(); }
      return bytes.length;
    },
    println(valor = '', decimales) {
      const n = api.print(valor, decimales);
      if (contesta() && m.iniciada) { escribir(13); escribir(10); cambio(); }
      return n + 2;
    },
    display: orden(() => { m.mostrar = true; }),
    noDisplay: orden(() => { m.mostrar = false; }),
    cursor: orden(() => { m.cursor = true; }),
    noCursor: orden(() => { m.cursor = false; }),
    blink: orden(() => { m.parpadeo = true; }),
    noBlink: orden(() => { m.parpadeo = false; }),
    scrollDisplayLeft: orden(() => { m.corrimiento = (m.corrimiento + 1) % COLUMNAS_MEMORIA; }),
    scrollDisplayRight: orden(() => { m.corrimiento = (m.corrimiento + COLUMNAS_MEMORIA - 1) % COLUMNAS_MEMORIA; }),
    /** createChar(n, renglones): letra propia en los números 0 a 7 (8 renglones de 5 puntos). */
    createChar: orden((n, renglones) => { m.propias[Number(n) & 7] = Array.from(renglones || []).slice(0, 8).map((r) => Number(r) & 0x1f); }),
  };

  return {
    api,
    estado: m,
    /** El Arduino arrancó: la pantalla recibe corriente (luz prendida y sin iniciar). */
    encender() {
      m.encendida = true; m.iniciada = false; m.luz = true; m.mostrar = true;
      m.cursor = false; m.parpadeo = false; m.fila = 0; m.col = 0; m.corrimiento = 0;
      m.direccion = null; m.propias = {};
      limpiarMemoria();
      cambio();
    },
    apagar() { m.encendida = false; m.iniciada = false; m.direccion = null; cambio(); },
    /** Byte que se ve en (fila, columna visible). */
    byteVisible(fila, i) { return m.memoria[fila][(i + m.corrimiento) % COLUMNAS_MEMORIA]; },
    /** Las filas como texto (para las pruebas y para lectores de pantalla). */
    texto() {
      if (!m.encendida) return ['', ''];
      if (!m.iniciada) return ['████████████████', ''];
      const filas = [];
      for (let f = 0; f < m.filas; f++) {
        let t = '';
        for (let i = 0; i < m.columnas; i++) t += letraDe(this.byteVisible(f, i));
        filas.push(t);
      }
      return filas;
    },
  };
}

// ==========================================================
// Dibujo (solo en el navegador)
// ==========================================================
const P = 4;          // tamaño de cada punto (px)
const HUECO = 1;      // separación entre puntos
const CELDA_X = 5 * (P + HUECO) + 3; // ancho de una letra con su separación
const CELDA_Y = 8 * (P + HUECO) + 4;
const MARGEN = 10;
export const ANCHO_LIENZO = MARGEN * 2 + 16 * CELDA_X - 3;
export const ALTO_LIENZO = MARGEN * 2 + 2 * CELDA_Y - 4;

// Letra de 5 × 7 puntos hecha para este simulador (cada número es un renglón: 16 = punto de la izquierda).
// Bytes 32 a 127 de la tabla A00; el 92 es ¥, el 126 → y el 127 ←.
const FUENTE = [
  '0,0,0,0,0,0,0', '4,4,4,4,4,0,4', '10,10,10,0,0,0,0', '10,10,31,10,31,10,10', '4,15,20,14,5,30,4',
  '24,25,2,4,8,19,3', '12,18,20,8,21,18,13', '12,4,8,0,0,0,0', '2,4,8,8,8,4,2', '8,4,2,2,2,4,8',
  '0,4,21,14,21,4,0', '0,4,4,31,4,4,0', '0,0,0,0,12,4,8', '0,0,0,31,0,0,0', '0,0,0,0,0,12,12',
  '0,1,2,4,8,16,0', '14,17,19,21,25,17,14', '4,12,4,4,4,4,14', '14,17,1,2,4,8,31', '31,2,4,2,1,17,14',
  '2,6,10,18,31,2,2', '31,16,30,1,1,17,14', '6,8,16,30,17,17,14', '31,1,2,4,8,8,8', '14,17,17,14,17,17,14',
  '14,17,17,15,1,2,12', '0,12,12,0,12,12,0', '0,12,12,0,12,4,8', '2,4,8,16,8,4,2', '0,0,31,0,31,0,0',
  '8,4,2,1,2,4,8', '14,17,1,2,4,0,4', '14,17,1,13,21,21,14', '14,17,17,17,31,17,17', '30,17,17,30,17,17,30',
  '14,17,16,16,16,17,14', '28,18,17,17,17,18,28', '31,16,16,30,16,16,31', '31,16,16,30,16,16,16', '14,17,16,23,17,17,15',
  '17,17,17,31,17,17,17', '14,4,4,4,4,4,14', '7,2,2,2,2,18,12', '17,18,20,24,20,18,17', '16,16,16,16,16,16,31',
  '17,27,21,21,17,17,17', '17,17,25,21,19,17,17', '14,17,17,17,17,17,14', '30,17,17,30,16,16,16', '14,17,17,17,21,18,13',
  '30,17,17,30,20,18,17', '15,16,16,14,1,1,30', '31,4,4,4,4,4,4', '17,17,17,17,17,17,14', '17,17,17,17,17,10,4',
  '17,17,17,21,21,21,10', '17,17,10,4,10,17,17', '17,17,17,10,4,4,4', '31,1,2,4,8,16,31', '14,8,8,8,8,8,14',
  '17,10,31,4,31,4,4', '14,2,2,2,2,2,14', '4,10,17,0,0,0,0', '0,0,0,0,0,0,31', '8,4,2,0,0,0,0',
  '0,0,14,1,15,17,15', '16,16,22,25,17,17,30', '0,0,14,16,16,17,14', '1,1,13,19,17,17,15', '0,0,14,17,31,16,14',
  '6,9,8,28,8,8,8', '0,15,17,17,15,1,14', '16,16,22,25,17,17,17', '4,0,12,4,4,4,14', '2,0,6,2,2,18,12',
  '16,16,18,20,24,20,18', '12,4,4,4,4,4,14', '0,0,26,21,21,17,17', '0,0,22,25,17,17,17', '0,0,14,17,17,17,14',
  '0,0,30,17,30,16,16', '0,0,13,19,15,1,1', '0,0,22,25,16,16,16', '0,0,14,16,14,1,30', '8,8,28,8,8,9,6',
  '0,0,17,17,17,19,13', '0,0,17,17,17,10,4', '0,0,17,17,21,21,10', '0,0,17,10,4,10,17', '0,0,17,17,15,1,14',
  '0,0,31,2,4,8,31', '2,4,4,8,4,4,2', '4,4,4,4,4,4,4', '8,4,4,2,4,4,8', '0,4,2,31,2,4,0', '0,4,8,31,8,4,0',
].map((t) => [...t.split(',').map(Number), 0]);
const OTRAS = {
  0xdf: [28, 20, 28, 0, 0, 0, 0, 0],      // °
  0xe4: [0, 0, 17, 17, 19, 29, 16, 0],    // µ
  0xf4: [0, 14, 17, 17, 17, 10, 27, 0],   // Ω
  0xff: [31, 31, 31, 31, 31, 31, 31, 31], // █ cuadro lleno (todos los puntos prendidos)
};
/** Pseudoaleatorio fijo para cada byte: así las "letras raras" siempre se ven igual. */
function glifoRaro(b) {
  const filas = [];
  let x = (b * 2654435761) >>> 0;
  for (let r = 0; r < 7; r++) { x = (x * 1103515245 + 12345) >>> 0; filas.push((x >>> 11) & 0x1f); }
  filas.push(0);
  return filas;
}
/** 8 renglones de 5 bits para un byte. */
export function glifo(b, propias = {}) {
  if (b < 16) return propias[b & 7] || glifoRaro(b); // letras propias (createChar) o memoria sin definir
  if (b >= 32 && b <= 127) return FUENTE[b - 32];
  return OTRAS[b] || glifoRaro(b);
}

const mezclar = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const rgb = (c) => `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
const limitar = (v) => Math.max(0, Math.min(1, v));

/**
 * Pantalla completa: memoria + dibujo en un lienzo.
 * @param {object} op
 * @param {(lienzo: HTMLCanvasElement) => void} [op.alDibujar]  se llama cada vez que cambia lo que se ve
 * @param {() => number} [op.contraste]   perilla azul del módulo, de 0 a 100 (50 = bien ajustada)
 * @param {() => number} [op.direccionModulo]
 */
export function crearLcd(op = {}) {
  const mem = crearMemoriaLcd({ direccionModulo: op.direccionModulo });
  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO_LIENZO; lienzo.height = ALTO_LIENZO;
  const ctx = lienzo.getContext('2d');
  let ultimaClave = '';

  function dibujar() {
    const m = mem.estado;
    const contraste = op.contraste ? op.contraste() : 50;
    const parpadeoVisible = Math.floor(performance.now() / 500) % 2 === 0;
    const clave = `${m.version}|${contraste}|${m.encendida}|${m.parpadeo && parpadeoVisible}`;
    if (clave === ultimaClave) return false;
    ultimaClave = clave;

    // Colores de una pantalla azul con letras blancas (la más común en los kits).
    const fondo = !m.encendida ? [28, 38, 56] : m.luz ? [38, 92, 214] : [16, 32, 74];
    const blanco = m.luz ? [236, 244, 255] : [70, 92, 140];
    const nivelPrendido = m.encendida ? limitar((contraste - 10) / 25) : 0;
    const nivelApagado = m.encendida ? 0.08 + 0.8 * limitar((contraste - 70) / 30) : 0.04;
    const colorPrendido = rgb(mezclar(fondo, blanco, nivelPrendido));
    const colorApagado = rgb(mezclar(fondo, blanco, nivelApagado));
    ctx.fillStyle = rgb(fondo);
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);

    for (let f = 0; f < 2; f++) {
      for (let i = 0; i < 16; i++) {
        let filas;
        if (!m.encendida) filas = null;
        else if (!m.iniciada) filas = f === 0 ? new Array(8).fill(0x1f) : null; // cuadritos de "sin iniciar"
        else if (!m.mostrar || f >= m.filas) filas = null;
        else filas = glifo(mem.byteVisible(f, i), m.propias);
        // Cursor: raya abajo (cursor) o bloque que parpadea (blink).
        const aqui = m.iniciada && m.mostrar && m.fila === f && ((m.col - m.corrimiento + COLUMNAS_MEMORIA) % COLUMNAS_MEMORIA) === i;
        if (aqui && filas) {
          if (m.parpadeo && parpadeoVisible) filas = new Array(8).fill(0x1f);
          else if (m.cursor) filas = [...filas.slice(0, 7), 0x1f];
        } else if (aqui && !filas && m.cursor) filas = [0, 0, 0, 0, 0, 0, 0, 0x1f];
        const x0 = MARGEN + i * CELDA_X;
        const y0 = MARGEN + f * CELDA_Y;
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 5; c++) {
            const prendido = filas && (filas[r] >> (4 - c)) & 1;
            ctx.fillStyle = prendido ? colorPrendido : colorApagado;
            ctx.fillRect(x0 + c * (P + HUECO), y0 + r * (P + HUECO), P, P);
          }
        }
      }
    }
    lienzo.setAttribute?.('aria-label', m.encendida ? `Pantalla LCD: ${mem.texto().join(' / ')}` : 'Pantalla LCD apagada');
    if (op.alDibujar) op.alDibujar(lienzo);
    return true;
  }

  return {
    api: mem.api,
    memoria: mem,
    lienzo,
    /** Llamar en cada cuadro: vuelve a dibujar solo si algo cambió (o el contraste, o el parpadeo). */
    refrescar: dibujar,
    encender() { mem.encender(); dibujar(); },
    apagar() { mem.apagar(); dibujar(); },
  };
}
