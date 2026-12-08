// ==========================================================
// Práctica A18. Pantalla LCD 16x2 con módulo I2C: termómetro con el LM35 de A12.
// Protoboard: 5V → línea + de abajo · GND → línea − de abajo.
//   LM35 con la cara plana hacia enfrente: VS f20, VOUT f21, GND f22 · j20 → línea + · j22 → línea − · j21 → A0.
// Pantalla acostada enfrente de la protoboard, con el módulo I2C debajo y sus pines a la izquierda
// (cables hembra–macho): GND → línea − · VCC → línea + · SDA → A4 · SCL → A5.
// Biblioteca: "LiquidCrystal I2C" de Frank de Brabander (Administrador de bibliotecas del IDE).
// ==========================================================
import { lecturaLm35 } from './a12.js';

const TITULO = 'Termometro LM35';
const DEDOS = 34; // °C de la piel de los dedos

// Modelo térmico como el de A12: el sensor se acerca poco a poco a la temperatura de lo que lo rodea.
let tempSensor = null;
let ultimoMs = 0;
let sensor3d = null;
/** Temperatura del sensor (°C) en este momento, según el cuarto y si lo están tocando. */
export function temperaturaSensor(estado, ahora = performance.now()) {
  const cuarto = estado.cuarto ?? 24;
  if (tempSensor === null) { tempSensor = cuarto; ultimoMs = ahora; }
  const dt = Math.max(0, Math.min(2000, ahora - ultimoMs)) / 1000;
  ultimoMs = ahora;
  const meta = estado.tocar ? DEDOS : cuarto;
  tempSensor += (meta - tempSensor) * (1 - Math.exp(-dt / (estado.tocar ? 3 : 5)));
  if (sensor3d) sensor3d.userData.setCalor((tempSensor - 27) / 7);
  return tempSensor;
}
export function reiniciarTemperatura() { tempSensor = null; }

/** Cálculo del programa (igual que en el .ino): lectura × 500 / 1024. */
export const aGrados = (lectura) => (lectura * 500.0) / 1024.0;

export default {
  id: 'a18',
  editable: true, // se puede programar en editor.html?p=a18
  placa: 'arduino',
  numero: 'A18',
  titulo: 'Pantalla LCD 16x2 con módulo I2C',
  objetivo: 'Escribir texto en una pantalla LCD de 16 × 2 con solo 4 cables (I2C) y mostrar en ella la temperatura que mide un LM35.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Pantalla LCD 16x2 (1602) con módulo I2C ya soldado atrás (4 pines: GND, VCC, SDA, SCL)', ficha: null },
    { cantidad: 1, nombre: 'Sensor de temperatura LM35 (el de la práctica A12)', ficha: null },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 4, nombre: 'Cables hembra–macho (para los pines de la pantalla)', ficha: 'cable' },
    { cantidad: 1, nombre: 'Desarmador pequeño (para la perilla de contraste)', ficha: null },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    /** Agujero de una línea de alimentación ('inf+' o 'inf-') más cercano a una columna. */
    const riel = (fila, col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo(fila, n).x - x) < Math.abs(hoyo(fila, mejor).x - x)) mejor = n;
      return hoyo(fila, mejor);
    };

    const sensor = M.lm35();
    M.colocarEn(sensor, 'VS', hoyo('f', 20), 3 * MM);
    sensor3d = sensor;

    const lcd = M.lcd1602I2c();
    lcd.position.set(30 * MM, 0, 64 * MM);
    lcd.updateMatrix();
    const pinLcd = (n) => lcd.userData.pines[n].clone().applyMatrix4(lcd.matrix);

    return {
      uno, pb, sensor, lcd,
      cable5v: M.cable(pinUno('5V'), hoyo('inf+', 1), 'rojo', { altura: 12 * MM }),
      cableGnd: M.cable(pinUno('GND2'), hoyo('inf-', 1), 'negro', { altura: 10 * MM }),
      sensorVs: M.cable(hoyo('j', 20), riel('inf+', 19), 'rojo', { altura: 6 * MM }),
      sensorGnd: M.cable(hoyo('j', 22), riel('inf-', 23), 'negro', { altura: 6 * MM }),
      cableA0: M.cable(hoyo('j', 21), pinUno('A0'), 'amarillo', { altura: 20 * MM }),
      lcdGnd: M.cable(pinLcd('GND'), hoyo('inf-', 4), 'negro', { altura: 10 * MM }),
      lcdVcc: M.cable(pinLcd('VCC'), hoyo('inf+', 5), 'rojo', { altura: 12 * MM }),
      lcdSda: M.cable(pinLcd('SDA'), pinUno('A4'), 'azul', { altura: 16 * MM }),
      lcdScl: M.cable(pinLcd('SCL'), pinUno('A5'), 'verde', { altura: 20 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Lleva la energía a las líneas de abajo: 5V a la línea + (roja) y GND a la línea − (azul). La pantalla y el sensor van a compartir esa energía.', piezas: ['uno', 'pb', 'cable5v', 'cableGnd'], nuevo: '5V y GND a las líneas' },
    { texto: 'Coloca el LM35 con la cara plana (la de las letras) hacia ti, en f20 (+), f21 (salida) y f22 (−).', piezas: ['sensor'], nuevo: 'LM35: f20, f21, f22' },
    { texto: 'Une j20 con la línea +, j22 con la línea − y j21 con A0. Revisa dos veces: si el LM35 queda al revés, se calienta mucho.', piezas: ['sensorVs', 'sensorGnd', 'cableA0'], nuevo: 'Sensor: +, −, A0' },
    { texto: 'Pon la pantalla enfrente de la protoboard, con las letras hacia arriba. Atrás tiene soldado el módulo I2C: una plaquita negra con una perilla azul y 4 pines. Lee sus letras: GND, VCC, SDA y SCL.', piezas: ['lcd'], nuevo: 'Pantalla con módulo I2C' },
    { texto: 'Con cables hembra–macho: GND de la pantalla a la línea − y VCC a la línea +. Esta pantalla trabaja con 5 V.', piezas: ['lcdGnd', 'lcdVcc'], nuevo: 'GND y VCC de la pantalla' },
    { texto: 'Los datos (I2C): SDA con A4 y SCL con A5. En el UNO, el I2C siempre usa esos dos pines (igual que la OLED de A14). Así, 4 cables bastan para una pantalla que sin el módulo necesitaría 12.', piezas: ['lcdSda', 'lcdScl'], nuevo: 'SDA → A4, SCL → A5' },
    { texto: 'Instala la biblioteca "LiquidCrystal I2C" (de Frank de Brabander) desde el Administrador de bibliotecas, conecta el USB y sube el programa. ¿Se prende la luz pero no ves letras, o solo cuadritos? Gira la perilla azul de atrás con el desarmador (es el contraste). Si siguen los cuadritos en la fila de arriba, tu módulo puede tener la dirección 0x3F: cámbiala en el programa.', piezas: [] },
  ],

  codigo: {
    archivo: 'a18_pantalla_lcd_i2c.ino',
    bloques: [
      {
        titulo: 'Bibliotecas y nombres',
        explicacion: 'La pantalla 16x2 muestra 2 filas de 16 letras. Sola necesita muchos cables, pero con el módulo I2C de atrás (chip PCF8574) se maneja con solo 2 cables de datos: SDA y SCL.',
        lineas: [
          ['// Práctica A18: termómetro con pantalla LCD 16x2 (I2C)', ''],
          ['// Pantalla con módulo I2C: GND a GND, VCC a 5V, SDA a A4, SCL a A5.', ''],
          ['// LM35: + a 5V, salida a A0, - a GND.', ''],
          ['// Biblioteca: "LiquidCrystal I2C" (de Frank de Brabander).', ''],
          ['', ''],
          ['#include <Wire.h>               // comunicación I2C', 'Wire es la biblioteca del I2C, la "plática" de 2 cables entre el Arduino y la pantalla.'],
          ['#include <LiquidCrystal_I2C.h>  // la pantalla LCD', 'Esta biblioteca sabe mandarle letras a la pantalla por el módulo I2C.'],
          ['', ''],
          ['LiquidCrystal_I2C lcd(0x27, 16, 2);  // dirección, columnas, filas', 'Creamos la pantalla: dirección 0x27, 16 columnas y 2 filas. La dirección es como el "número de casa" del módulo en el I2C. Casi todos usan 0x27; los que traen el chip PCF8574A usan 0x3F.'],
          ['', ''],
          ['const int SENSOR = A0;', 'La salida del LM35, como en A12.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Las columnas y las filas se cuentan desde 0: la primera fila es la 0 y la segunda es la 1.',
        lineas: [
          ['void setup() {', ''],
          ['  lcd.init();       // prepara la pantalla y la deja limpia', 'init enciende la pantalla, la borra y pone el cursor al inicio. (En otras versiones de la biblioteca se llama lcd.begin().)'],
          ['  lcd.backlight();  // prende la luz de fondo', 'Sin esta línea las letras casi no se ven: init deja la luz apagada.'],
          ['  lcd.setCursor(0, 0);  // columna 0, fila 0', 'El cursor es el lugar donde se escribe la siguiente letra: columna 0 (la primera) de la fila 0 (la de arriba).'],
          [`  lcd.print("${TITULO}");`, `Escribe el título en la fila de arriba (${TITULO.length} letras: caben, porque son 16). La pantalla no tiene acentos ni ñ: por eso dice "Termometro".`],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir y mostrar: loop()',
        explicacion: 'La pantalla NO se borra sola: cada letra se queda hasta que otra la tape. Por eso escribimos siempre en el mismo lugar y terminamos con espacios.',
        lineas: [
          ['void loop() {', ''],
          ['  int lectura = analogRead(SENSOR);', ''],
          ['  float grados = lectura * 500.0 / 1024.0;  // LM35: 10 mV por grado', 'Es la fórmula de A12 en una sola línea: (lectura × 5 / 1024) × 100.'],
          ['', ''],
          ['  lcd.setCursor(0, 1);  // columna 0, fila 1 (la de abajo)', 'Regresamos al inicio de la fila de abajo para escribir encima de la medida anterior.'],
          ['  lcd.print("Temp: ");', ''],
          ['  lcd.print(grados, 1);  // con 1 decimal', 'Igual que Serial.print: el 1 dice cuántos decimales.'],
          ['  lcd.print((char)223);  // el símbolo de grados', 'La pantalla tiene su propia tabla de letras y ahí el símbolo ° es el número 223. (char)223 le manda ese número. Si escribes "°" en el programa, salen dos letras raras.'],
          ['  lcd.print("C   ");    // los espacios borran lo que sobre', 'Si la temperatura baja de 10.0 a 9.5, el número tiene una letra menos y quedaría un pedazo de la medida anterior. Los espacios lo tapan.'],
          ['  delay(1000);  // una medida por segundo', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const lcd = A.lcd;
      lcd.conectar(0x27, 16, 2); // LiquidCrystal_I2C lcd(0x27, 16, 2);
      lcd.init();
      lcd.backlight();
      lcd.setCursor(0, 0);
      lcd.print(TITULO);
    },
    *loop(A) {
      const lcd = A.lcd;
      const lectura = A.analogRead(A.A0);
      const grados = aGrados(lectura);
      lcd.setCursor(0, 1);
      lcd.print('Temp: ');
      lcd.print(grados, 1);
      lcd.write(223);
      lcd.print('C   ');
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mira la pantalla. Aprieta el sensor con los dedos (botón): la temperatura sube poco a poco. Prueba también la perilla de contraste (muy baja o muy alta) y qué pasa si tu módulo tiene la dirección 0x3F en lugar de 0x27.',
    pines: [[14, 'salida del LM35'], [18, 'SDA de la pantalla'], [19, 'SCL de la pantalla']],
    enfoque: ['lcd', 'sensor'],
    lcd: { pieza: 'lcd', contraste: 'contraste', direccion: (estado) => (estado.modulo3F ? 0x3F : 0x27) },
    controles: [
      { tipo: 'deslizador', id: 'cuarto', etiqueta: 'Temperatura del cuarto', min: 5, max: 40, valor: 24, formato: (v) => `${v} °C` },
      { tipo: 'boton', id: 'tocar', etiqueta: 'Mantén presionado para apretar el sensor con los dedos' },
      {
        tipo: 'deslizador', id: 'contraste', etiqueta: 'Perilla azul del módulo (contraste)', min: 0, max: 100, valor: 50,
        formato: (v) => (v < 20 ? `${v}: muy bajo, no se ve nada` : v > 75 ? `${v}: muy alto, se ven los cuadritos` : `${v}: bien`),
      },
      { tipo: 'interruptor', id: 'modulo3F', etiqueta: 'Mi módulo tiene la dirección 0x3F (chip PCF8574A)' },
    ],
    leerAnalogico: (pin, estado) => (pin === 14 ? lecturaLm35(temperaturaSensor(estado)) : 0),
    textoPin: (pin, estado, arduino) => {
      if (!arduino) return null;
      if (pin === 14) {
        const lectura = arduino.A.analogRead(14);
        return `analogRead = ${lectura} → ${aGrados(lectura).toFixed(1)} °C`;
      }
      if (pin === 18 || pin === 19) return 'datos I2C con la pantalla (la biblioteca Wire los maneja)';
      return null;
    },
    reiniciar(p) {
      reiniciarTemperatura();
      p.sensor.userData.setCalor(0);
      p.lcd.userData.setPantalla(null);
    },
  },

  preguntas: [
    {
      pregunta: '¿Dónde escribe la pantalla después de lcd.setCursor(0, 1)?',
      opciones: ['En la columna 1 de la fila 0', 'En la primera columna de la fila de abajo', 'En la última columna'],
      correcta: 1,
      explicacion: 'Primero va la columna y luego la fila, y las dos se cuentan desde 0: (0, 1) es el inicio de la segunda fila.',
    },
    {
      pregunta: 'La temperatura bajó de 10.0 a 9.5 y, sin los espacios de "C   ", la pantalla diría "Temp: 9.5°CC". ¿Por qué?',
      opciones: ['Porque la pantalla está descompuesta', 'Porque las letras se quedan hasta que otra las tape: la medida nueva es más corta y quedó una letra de la anterior', 'Porque el LM35 midió mal'],
      correcta: 1,
      explicacion: 'La pantalla no se borra sola. Se puede usar lcd.clear(), pero borra todo y hace parpadear la pantalla; tapar con espacios es más limpio.',
    },
    {
      pregunta: 'La luz de la pantalla se prende, pero solo se ven cuadritos en la fila de arriba. ¿Qué revisas primero?',
      opciones: ['Que el LM35 esté bien conectado', 'La perilla de contraste, la dirección (0x27 o 0x3F) y los cables SDA y SCL', 'Que el delay sea más largo'],
      correcta: 1,
      explicacion: 'Los cuadritos quieren decir que la pantalla tiene corriente pero el Arduino no ha podido "hablar" con ella: dirección equivocada, SDA y SCL cambiados, o falta init().',
    },
  ],
  reto: {
    texto: 'Guarda la temperatura más alta que ha medido y muéstrala en la fila de arriba: "Max: 26.5" (en lugar del título).',
    pista: 'Antes del setup: float maxima = 0; En el loop: if (grados > maxima) { maxima = grados; } y luego lcd.setCursor(0, 0); lcd.print("Max: "); lcd.print(maxima, 1); lcd.print("       "); (7 espacios: el título tenía 15 letras y "Max: 9.5" solo 8, así que hay que tapar hasta 7).',
  },
};
