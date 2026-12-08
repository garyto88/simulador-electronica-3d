// ==========================================================
// Pantalla OLED simulada (128 × 64, como la biblioteca Adafruit_SSD1306 + Adafruit_GFX).
// Se dibuja en un búfer y solo se ve cuando el programa llama display(), igual que la real.
// Letra: celdas de 6 × 8 pixeles por tamaño (setTextSize), como la letra de Adafruit_GFX.
// Uso en el programa de la práctica:  const o = A.oled; o.clearDisplay(); o.setCursor(0, 0); o.println('Hola'); o.display();
// Colores como la biblioteca: 1 = blanco (prendido, el que se usa si no se dice), 0 = negro (apagado), 2 = inverso.
// El editor de código (mini-cpp.js) usa además las figuras, setTextColor con fondo, invertDisplay, etc.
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
  let colorTexto = 1, fondoTexto = null, envolver = true, invertida = false;
  let ultimo = null; // último dibujo mandado con display() (para invertDisplay)

  const limpiar = () => { b.fillStyle = '#000'; b.fillRect(0, 0, ANCHO, ALTO); };
  limpiar();

  /** Dibuja con un color de la biblioteca: 1 blanco, 0 negro, 2 inverso (cambia lo que haya). */
  function conColor(color, dibujar) {
    b.save();
    if (color === 2) { b.globalCompositeOperation = 'difference'; b.fillStyle = '#fff'; b.strokeStyle = '#fff'; }
    else { b.fillStyle = color === 0 ? '#000' : '#fff'; b.strokeStyle = b.fillStyle; }
    b.lineWidth = 1;
    dibujar();
    b.restore();
  }
  /** Rectángulo con esquinas redondas (roundRect no existe en navegadores viejos: ahí sale con esquinas rectas). */
  const redondo = (rx, ry, w, h, r) => (b.roundRect ? b.roundRect(rx, ry, w, h, r) : b.rect(rx, ry, w, h));
  const conTrazo = (color, trazo, relleno) => conColor(color, () => { b.beginPath(); trazo(); if (relleno) b.fill(); else b.stroke(); });

  function salto() { x = 0; y += 8 * tam; }
  function letra(ch) {
    if (ch === '\n') { salto(); return; }
    if (ch === '\r') return;
    if (envolver && x + 6 * tam > ANCHO) salto(); // al llegar a la orilla, sigue abajo (como la real)
    if (fondoTexto !== null) conColor(fondoTexto, () => b.fillRect(x, y, 6 * tam, 8 * tam));
    b.save();
    if (colorTexto === 2) b.globalCompositeOperation = 'difference';
    b.fillStyle = colorTexto === 0 ? '#000' : '#fff';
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
    /** setTextColor(color) o setTextColor(color, fondo). Sin datos (como en las prácticas): blanco. */
    setTextColor(color = 1, fondo) { colorTexto = color; fondoTexto = fondo === undefined ? null : fondo; },
    setCursor(nx, ny) { x = nx; y = ny; },
    getCursorX() { return x; },
    getCursorY() { return y; },
    setTextWrap(si) { envolver = !!si; },
    dim() {},
    print(v, decimales) { texto(formato(v, decimales)); },
    println(v = '', decimales) { texto(formato(v, decimales)); salto(); },
    drawPixel(px, py, color = 1) { conColor(color, () => b.fillRect(px, py, 1, 1)); },
    drawLine(x0, y0, x1, y1, color = 1) {
      conTrazo(color, () => { b.moveTo(x0 + 0.5, y0 + 0.5); b.lineTo(x1 + 0.5, y1 + 0.5); });
    },
    drawRect(rx, ry, w, h, color = 1) { conColor(color, () => b.strokeRect(rx + 0.5, ry + 0.5, w - 1, h - 1)); },
    fillRect(rx, ry, w, h, color = 1) { conColor(color, () => b.fillRect(rx, ry, w, h)); },
    drawRoundRect(rx, ry, w, h, r, color = 1) { conTrazo(color, () => redondo(rx + 0.5, ry + 0.5, w - 1, h - 1, r)); },
    fillRoundRect(rx, ry, w, h, r, color = 1) { conTrazo(color, () => redondo(rx, ry, w, h, r), true); },
    drawCircle(cx, cy, r, color = 1) { conTrazo(color, () => b.arc(cx + 0.5, cy + 0.5, r, 0, Math.PI * 2)); },
    fillCircle(cx, cy, r, color = 1) { conTrazo(color, () => b.arc(cx + 0.5, cy + 0.5, r + 0.5, 0, Math.PI * 2), true); },
    drawTriangle(x0, y0, x1, y1, x2, y2, color = 1) {
      conTrazo(color, () => { b.moveTo(x0 + 0.5, y0 + 0.5); b.lineTo(x1 + 0.5, y1 + 0.5); b.lineTo(x2 + 0.5, y2 + 0.5); b.closePath(); });
    },
    fillTriangle(x0, y0, x1, y1, x2, y2, color = 1) {
      conTrazo(color, () => { b.moveTo(x0 + 0.5, y0 + 0.5); b.lineTo(x1 + 0.5, y1 + 0.5); b.lineTo(x2 + 0.5, y2 + 0.5); b.closePath(); }, true);
    },
    fillScreen(color = 1) { conColor(color, () => b.fillRect(0, 0, ANCHO, ALTO)); },
    /** Invierte la pantalla en ese momento (es una orden a la pantalla: no necesita display()). */
    invertDisplay(si) { invertida = !!si; if (ultimo) mostrar(); },
    /** Manda el búfer a la pantalla: cada pixel queda prendido o apagado (1 bit). */
    display() {
      if (!encendida) return;
      ultimo = b.getImageData(0, 0, ANCHO, ALTO);
      mostrar();
    },
  };
  /** Pasa el último dibujo a la pantalla (1 bit por pixel; al revés si está invertida). */
  function mostrar() {
    const salida = c.createImageData(ANCHO, ALTO);
    for (let i = 0; i < ultimo.data.length; i += 4) {
      const prendido = (ultimo.data[i] > 110) !== invertida;
      salida.data[i] = prendido ? COLOR_ENCENDIDO[0] : 0;
      salida.data[i + 1] = prendido ? COLOR_ENCENDIDO[1] : 0;
      salida.data[i + 2] = prendido ? COLOR_ENCENDIDO[2] : 0;
      salida.data[i + 3] = 255;
    }
    c.putImageData(salida, 0, 0);
    alMostrar(cuadro);
  }
  return {
    api,
    lienzo: cuadro,
    /** Apaga la pantalla (al reiniciar la simulación). */
    apagar() {
      encendida = false; limpiar(); x = 0; y = 0; tam = 1;
      colorTexto = 1; fondoTexto = null; envolver = true; invertida = false; ultimo = null;
      alMostrar(null);
    },
  };
}
