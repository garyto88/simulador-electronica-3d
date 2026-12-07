// ==========================================================
// Pantalla OLED simulada (128 × 64, como la biblioteca Adafruit_SSD1306 + Adafruit_GFX).
// Se dibuja en un búfer y solo se ve cuando el programa llama display(), igual que la real.
// Letra: celdas de 6 × 8 pixeles por tamaño (setTextSize), como la letra de Adafruit_GFX.
// Uso en el programa de la práctica:  const o = A.oled; o.clearDisplay(); o.setCursor(0, 0); o.println('Hola'); o.display();
// ==========================================================

export const ANCHO = 128;
export const ALTO = 64;
const COLOR_ENCENDIDO = [170, 225, 255]; // blanco azulado de las OLED

/**
 * @param {(lienzo: HTMLCanvasElement|null) => void} alMostrar  se llama en cada display() (null = apagada)
 */
export function crearOled(alMostrar) {
  const bufer = document.createElement('canvas');
  bufer.width = ANCHO; bufer.height = ALTO;
  const b = bufer.getContext('2d', { willReadFrequently: true });
  const cuadro = document.createElement('canvas'); // lo que se ve (1 bit, ya "pixeleado")
  cuadro.width = ANCHO; cuadro.height = ALTO;
  const c = cuadro.getContext('2d');
  let tam = 1, x = 0, y = 0, encendida = false;

  const limpiar = () => { b.fillStyle = '#000'; b.fillRect(0, 0, ANCHO, ALTO); };
  limpiar();

  function salto() { x = 0; y += 8 * tam; }
  function letra(ch) {
    if (ch === '\n') { salto(); return; }
    if (ch === '\r') return;
    if (x + 6 * tam > ANCHO) salto(); // al llegar a la orilla, sigue abajo (como la real)
    b.fillStyle = '#fff';
    b.font = `${8 * tam}px "DejaVu Sans Mono", "Courier New", monospace`;
    b.textBaseline = 'top';
    // La letra ocupa 5 × 7 de su celda de 6 × 8.
    b.save();
    b.beginPath(); b.rect(x, y, 6 * tam, 8 * tam); b.clip();
    b.setTransform(1, 0, 0, 1, 0, 0);
    b.translate(x, y);
    b.scale((5 * tam) / b.measureText('M').width, 1);
    b.fillText(ch, 0, 0);
    b.restore();
    x += 6 * tam;
  }
  const texto = (t) => String(t).split('').forEach(letra);
  /** Arduino imprime los float con 2 decimales, o con los que se pidan: print(24.6, 0) → "25". */
  const formato = (v, decimales) => (typeof v === 'number' && !Number.isInteger(v) || decimales !== undefined
    ? (Number.isNaN(v) ? 'nan' : Number(v).toFixed(decimales ?? 2)) : String(v));

  const api = {
    begin() { encendida = true; return true; },
    clearDisplay() { limpiar(); x = 0; y = 0; },
    setTextSize(n) { tam = Math.max(1, Math.round(n)); },
    setTextColor() {},
    setCursor(nx, ny) { x = nx; y = ny; },
    print(v, decimales) { texto(formato(v, decimales)); },
    println(v = '', decimales) { texto(formato(v, decimales)); salto(); },
    drawLine(x0, y0, x1, y1) {
      b.strokeStyle = '#fff'; b.lineWidth = 1;
      b.beginPath(); b.moveTo(x0 + 0.5, y0 + 0.5); b.lineTo(x1 + 0.5, y1 + 0.5); b.stroke();
    },
    drawRect(rx, ry, w, h) { b.strokeStyle = '#fff'; b.lineWidth = 1; b.strokeRect(rx + 0.5, ry + 0.5, w - 1, h - 1); },
    fillRect(rx, ry, w, h) { b.fillStyle = '#fff'; b.fillRect(rx, ry, w, h); },
    /** Manda el búfer a la pantalla: cada pixel queda prendido o apagado (1 bit). */
    display() {
      if (!encendida) return;
      const datos = b.getImageData(0, 0, ANCHO, ALTO);
      const salida = c.createImageData(ANCHO, ALTO);
      for (let i = 0; i < datos.data.length; i += 4) {
        const prendido = datos.data[i] > 110;
        salida.data[i] = prendido ? COLOR_ENCENDIDO[0] : 0;
        salida.data[i + 1] = prendido ? COLOR_ENCENDIDO[1] : 0;
        salida.data[i + 2] = prendido ? COLOR_ENCENDIDO[2] : 0;
        salida.data[i + 3] = 255;
      }
      c.putImageData(salida, 0, 0);
      alMostrar(cuadro);
    },
  };
  return {
    api,
    lienzo: cuadro,
    /** Apaga la pantalla (al reiniciar la simulación). */
    apagar() { encendida = false; limpiar(); x = 0; y = 0; tam = 1; alMostrar(null); },
  };
}
