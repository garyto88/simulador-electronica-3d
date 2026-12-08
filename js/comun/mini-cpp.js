// ==========================================================
// Mini intérprete de una parte del lenguaje de Arduino (C++).
// Lo usa el editor de código (editor.html): el alumno escribe su
// programa y aquí se revisa y se ejecuta en el navegador, sin
// compilarlo (para compilar de verdad haría falta un servidor).
//
//   const r = prepararPrograma(texto);       // lanza ErrorPrograma si hay un error
//   r.avisos                                  // [{ linea, mensaje }] cosas raras pero válidas
//   const programa = r.crear({ alAviso });    // { *setup(A), *loop(A) } para crearArduino()
//
// Entiende: variables (int, long, unsigned, byte, bool, float…, también const),
// arreglos de una dimensión (int luces[3] = {12, 11, 10}; luces[i], sizeof),
// #define, funciones propias con parámetros y return, if/else, for, while,
// do-while, break/continue, operadores + - * / % == != < > <= >= && || ! ?: ++ --
// += -= *= /= %=, y las funciones de Arduino: pinMode, digitalWrite, digitalRead,
// analogWrite, analogRead, delay, delayMicroseconds, millis, micros, map, constrain,
// min, max, abs, random, randomSeed, tone, noTone, pulseIn y Serial.begin/print/println.
//
// Biblioteca Servo.h: #include <Servo.h>, Servo brazo; (global) y brazo.attach(9), write(90),
// read(), writeMicroseconds(1500), readMicroseconds(), attached() y detach(), como la real.
// Biblioteca Stepper.h (motor de 4 cables): Stepper motor(2048, 8, 10, 9, 11); setSpeed(rpm) y step(n).
// Pantalla OLED (Adafruit_SSD1306 + Adafruit_GFX): Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);
// begin, clearDisplay, setTextSize, setTextColor, setCursor, print, println, figuras y display (A.oled).
// F("texto") se acepta (en el Arduino guarda el texto en la memoria del programa).
// Pantalla LCD 16x2 con módulo I2C (LiquidCrystal_I2C.h de Frank de Brabander): LiquidCrystal_I2C lcd(0x27, 16, 2);
// init, backlight, setCursor, print, write, clear… (A.lcd, ver lcd-sim.js).
// char: una letra entre comillas sencillas ('A', '#', '\0'), variables char y arreglos char con texto (char clave[] = "2580";),
// que se pueden mostrar con Serial.print(clave). Por dentro una letra es su número de la tabla ASCII ('A' = 65).
// Sensor DHT (biblioteca DHT.h de Adafruit): DHT dht(4, DHT11); begin, readTemperature, readHumidity,
// computeHeatIndex; isnan(x). El sensor de la práctica lo da quien ejecuta (op.dht = { pin, tipo }).
// Teclado matricial (Keypad.h): Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS, COLUMNAS);
// getKey() y waitForKey(). La tecla que se aprieta la da quien ejecuta con A.sensor('teclado') (su letra en el teclado
// de la práctica) y op.keypad = { filas: [pines], columnas: [pines], mapa: [[letras]] } dice cómo está conectado.
// Arreglos de dos dimensiones (tablas): char teclas[4][4] = { {…}, … }; y teclas[fila][columna].
// Control remoto infrarrojo (IRremote 4): #include <IRremote.hpp>; IrReceiver.begin(2, ENABLE_LED_FEEDBACK),
// decode(), resume() y IrReceiver.decodedIRData.command / address / flags / protocol / decodedRawData.
// Las señales las da quien ejecuta con A.sensor('ir') → { command, address, protocolo, repetida } o null
// (op.ir = { pin } dice en qué pin está el receptor de la práctica).
// Serial.print(n, HEX) (también DEC, OCT y BIN) y los operadores de bits & | ^ con enteros.
//
// pulseIn: el sensor que contesta lo da quien ejecuta (op.pulseIn, ver crear abajo); sin él,
// se usa A.pulseIn del simulador. delayMicroseconds sí avanza el reloj (en fracciones de ms).
//
// Los números se comportan como en el Arduino UNO: int es de 16 bits
// (de −32768 a 32767), long de 32 bits, la división entre enteros
// quita los decimales y float imprime 2 decimales.
//
// Con { placa: 'esp32' } (prepararPrograma(texto, { placa })) se porta como el ESP32: int de 32 bits,
// pines GPIO (0 a 39, los 34 a 39 solo de entrada), LED_BUILTIN = 2, analogRead de 0 a 4095 solo en
// pines con ADC, analogWrite en cualquier salida, touchRead en los pines táctiles y el PWM del ESP32
// (núcleo 3): ledcAttach(pin, frecuencia, bits), ledcWrite(pin, duty), ledcRead y ledcDetach.
// ==========================================================

export class ErrorPrograma extends Error {
  constructor(mensaje, linea) {
    super(linea ? `Línea ${linea}: ${mensaje}` : mensaje);
    this.linea = linea || 0;
    this.texto = mensaje;
  }
}

// ---------- Tipos de dato ----------
const TIPOS = {
  bool: { bits: 1 },
  byte: { bits: 8, sinSigno: true },
  int: { bits: 16 },
  uint: { bits: 16, sinSigno: true },
  long: { bits: 32 },
  ulong: { bits: 32, sinSigno: true },
  float: { flotante: true },
  char: { bits: 8 }, // una letra (su número de la tabla ASCII), de −128 a 127 como en el UNO
};
/** Palabras con que se escribe cada tipo. */
const PALABRAS_TIPO = {
  void: 'void', int: 'int', short: 'int', long: 'long', float: 'float', double: 'float',
  bool: 'bool', boolean: 'bool', byte: 'byte', word: 'uint',
  uint8_t: 'byte', int16_t: 'int', uint16_t: 'uint', int32_t: 'long', uint32_t: 'ulong', char: 'char',
};
const NOMBRE_TIPO = { char: 'char', int: 'int', uint: 'unsigned int', long: 'long', ulong: 'unsigned long', float: 'float', bool: 'bool', byte: 'byte', void: 'void' };
const MODIFICADORES = new Set(['const', 'static', 'volatile', 'unsigned', 'signed']);
const NO_SOPORTADO = {
  String: 'String (texto) todavía no se puede usar en este editor. Para mostrar texto usa Serial.print("...").',
  switch: 'switch todavía no se puede usar en este editor: usa if y else if.',
  goto: 'goto no se puede usar.',
  class: 'class no se puede usar en este editor.',
  struct: 'struct no se puede usar en este editor.',
  IRrecv: 'IRrecv es de la versión vieja (2) de la biblioteca IRremote. Con la versión 4 no se declara nada: escribe #include <IRremote.hpp> y en setup IrReceiver.begin(2, ENABLE_LED_FEEDBACK);',
  decode_results: 'decode_results es de la versión vieja (2) de IRremote. Con la versión 4 el código de la tecla está en IrReceiver.decodedIRData.command',
};
// Biblioteca IRremote 4 (control remoto infrarrojo).
const CONSTANTES_IR = {
  ENABLE_LED_FEEDBACK: ['bool', 1], DISABLE_LED_FEEDBACK: ['bool', 0], USE_DEFAULT_FEEDBACK_LED_PIN: ['int', 0],
  IRDATA_FLAGS_EMPTY: ['int', 0], IRDATA_FLAGS_IS_REPEAT: ['int', 1], IRDATA_FLAGS_IS_AUTO_REPEAT: ['int', 2], IRDATA_FLAGS_PARITY_FAILED: ['int', 4],
  // Algunos protocolos (números del enum decode_type_t de IRProtocol.h).
  UNKNOWN: ['int', 0], APPLE: ['int', 3], DENON: ['int', 4], JVC: ['int', 5], LG: ['int', 6], NEC: ['int', 7], NEC2: ['int', 8],
  PANASONIC: ['int', 10], RC5: ['int', 16], RC6: ['int', 17], SAMSUNG: ['int', 19], SHARP: ['int', 22], SONY: ['int', 23],
};
/** IrReceiver.metodo: [mínimo de datos, máximo, tipo que regresa, ayuda]. */
const IR_METODOS = {
  begin: [1, 3, 'void', 'IrReceiver.begin lleva el pin del receptor y si parpadea el LED "L". Ejemplo: IrReceiver.begin(2, ENABLE_LED_FEEDBACK);'],
  decode: [0, 0, 'bool', 'IrReceiver.decode() va sin datos.'],
  resume: [0, 0, 'void', 'IrReceiver.resume() va sin datos.'],
  start: [0, 0, 'void', 'IrReceiver.start() va sin datos.'],
  stop: [0, 0, 'void', 'IrReceiver.stop() va sin datos.'],
};
/** Campos de IrReceiver.decodedIRData y su tipo (como en IRremote 4 para el UNO). */
const IR_CAMPOS = { command: 'uint', address: 'uint', flags: 'byte', protocol: 'int', decodedRawData: 'ulong', numberOfBits: 'uint', extra: 'uint' };
/** Número de protocolo (decode_type_t) a partir del nombre que manda la simulación. */
const IR_PROTOCOLO = { NEC: 7, SAMSUNG: 19, SONY: 23, RC5: 16, RC6: 17, LG: 6, JVC: 5, PANASONIC: 10 };

// Placa del programa que se revisa o ejecuta ('arduino' o 'esp32'). Se fija en prepararPrograma
// y al empezar a ejecutar (el editor solo tiene un programa a la vez).
let PLACA = 'arduino';
const esESP32 = () => PLACA === 'esp32';

function ajustar(v, tipo) {
  // En el ESP32, int y unsigned int son de 32 bits (como long).
  const t = esESP32() && (tipo === 'int' || tipo === 'uint') ? TIPOS[tipo === 'int' ? 'long' : 'ulong'] : TIPOS[tipo];
  if (!t) return v;
  if (t.flotante) return Math.fround(v);
  if (t.bits === 1) return v ? 1 : 0;
  if (!Number.isFinite(v)) return 0;
  v = Math.trunc(v);
  const m = 2 ** t.bits;
  v = ((v % m) + m) % m;
  if (!t.sinSigno && v >= m / 2) v -= m;
  return v;
}
/** byte y bool se vuelven int al hacer cuentas (como en C++). */
const promover = (t) => (t === 'bool' || t === 'byte' || t === 'char' ? 'int' : t);
function tipoComun(a, b) {
  if (a === 'float' || b === 'float') return 'float';
  a = promover(a); b = promover(b);
  if (a === 'ulong' || b === 'ulong') return 'ulong';
  if (a === 'long' || b === 'long') return 'long';
  if (a === 'uint' || b === 'uint') return 'uint';
  return 'int';
}

// ---------- Constantes y funciones de Arduino ----------
const CONSTANTES = {
  HIGH: ['int', 1], LOW: ['int', 0], INPUT: ['int', 0], OUTPUT: ['int', 1], INPUT_PULLUP: ['int', 2],
  LED_BUILTIN: ['int', 13], true: ['bool', 1], false: ['bool', 0],
  A0: ['int', 14], A1: ['int', 15], A2: ['int', 16], A3: ['int', 17], A4: ['int', 18], A5: ['int', 19],
  DEC: ['int', 10], HEX: ['int', 16], OCT: ['int', 8], BIN: ['int', 2],
};
// Nombres que cambian en el ESP32 (null = no existe en el ESP32).
const CONSTANTES_ESP32 = {
  LED_BUILTIN: ['int', 2],
  A0: ['int', 36], A1: null, A2: null, A3: ['int', 39], A4: ['int', 32], A5: ['int', 33], A6: ['int', 34], A7: ['int', 35],
  A10: ['int', 4], A11: ['int', 0], A12: ['int', 2], A13: ['int', 15], A14: ['int', 13], A15: ['int', 12],
  A16: ['int', 14], A17: ['int', 27], A18: ['int', 25], A19: ['int', 26],
  T0: ['int', 4], T1: ['int', 0], T2: ['int', 2], T3: ['int', 15], T4: ['int', 13],
  T5: ['int', 12], T6: ['int', 14], T7: ['int', 27], T8: ['int', 33], T9: ['int', 32],
  DAC1: ['int', 25], DAC2: ['int', 26],
};
/** Constante de Arduino según la placa (o undefined). */
function constante(nombre) {
  if (esESP32() && nombre in CONSTANTES_ESP32) return CONSTANTES_ESP32[nombre] || undefined;
  return CONSTANTES[nombre];
}
/** Funciones que solo existen en el ESP32. */
const SOLO_ESP32 = new Set(['touchRead', 'ledcAttach', 'ledcWrite', 'ledcRead', 'ledcDetach']);
/** Funciones del núcleo 2 del ESP32 que ya no existen en el núcleo 3. */
const LEDC_VIEJO = {
  ledcSetup: 'ledcSetup era del núcleo 2 del ESP32. En el núcleo 3 (el actual) se usa ledcAttach(pin, frecuencia, bits); sin canales.',
  ledcAttachPin: 'ledcAttachPin era del núcleo 2 del ESP32. En el núcleo 3 (el actual) se usa ledcAttach(pin, frecuencia, bits) y luego ledcWrite(pin, duty).',
};
const ESP32_TACTILES = [4, 0, 2, 15, 13, 12, 14, 27, 33, 32];
const ESP32_ADC = [36, 37, 38, 39, 32, 33, 34, 35, 4, 0, 2, 15, 13, 12, 14, 27, 25, 26];
const ESP32_SOLO_ENTRADA = [34, 35, 36, 37, 38, 39];

const MODOS = { 0: 'INPUT', 1: 'OUTPUT', 2: 'INPUT_PULLUP' };
const PINES_PWM = new Set([3, 5, 6, 9, 10, 11]);

// [mínimo de datos, máximo, tipo que regresa, ayuda]
const FUNCIONES = {
  pinMode: [2, 2, 'void', 'pinMode necesita 2 datos: el pin y el modo (OUTPUT, INPUT o INPUT_PULLUP). Ejemplo: pinMode(13, OUTPUT);'],
  digitalWrite: [2, 2, 'void', 'digitalWrite necesita 2 datos: el pin y HIGH o LOW. Ejemplo: digitalWrite(13, HIGH);'],
  digitalRead: [1, 1, 'int', 'digitalRead necesita 1 dato: el pin. Ejemplo: digitalRead(2)'],
  analogWrite: [2, 2, 'void', 'analogWrite necesita 2 datos: el pin (con ~) y un valor de 0 a 255. Ejemplo: analogWrite(9, 128);'],
  analogRead: [1, 1, 'int', 'analogRead necesita 1 dato: el pin analógico. Ejemplo: analogRead(A0)'],
  delay: [1, 1, 'void', 'delay necesita 1 dato: los milisegundos que espera. Ejemplo: delay(1000);'],
  delayMicroseconds: [1, 1, 'void', 'delayMicroseconds necesita 1 dato: los microsegundos.'],
  millis: [0, 0, 'ulong', 'millis() no lleva datos dentro de los paréntesis.'],
  micros: [0, 0, 'ulong', 'micros() no lleva datos dentro de los paréntesis.'],
  map: [5, 5, 'long', 'map necesita 5 datos: valor, desdeMín, desdeMáx, haciaMín, haciaMáx.'],
  constrain: [3, 3, null, 'constrain necesita 3 datos: valor, mínimo y máximo.'],
  min: [2, 2, null, 'min necesita 2 datos.'],
  max: [2, 2, null, 'max necesita 2 datos.'],
  abs: [1, 1, null, 'abs necesita 1 dato.'],
  random: [1, 2, 'long', 'random necesita 1 dato (máximo) o 2 (mínimo y máximo).'],
  randomSeed: [1, 1, 'void', 'randomSeed necesita 1 dato.'],
  tone: [2, 3, 'void', 'tone necesita 2 o 3 datos: el pin, la frecuencia en Hz y (si quieres) la duración en ms.'],
  noTone: [1, 1, 'void', 'noTone necesita 1 dato: el pin.'],
  touchRead: [1, 1, 'int', 'touchRead necesita 1 dato: el pin táctil. Ejemplo: touchRead(4)'],
  ledcAttach: [3, 3, 'bool', 'ledcAttach necesita 3 datos: el pin, la frecuencia en Hz y los bits. Ejemplo: ledcAttach(13, 50, 16);'],
  ledcWrite: [2, 2, 'bool', 'ledcWrite necesita 2 datos: el pin y el duty (de 0 al máximo de sus bits). Ejemplo: ledcWrite(13, 4915);'],
  ledcRead: [1, 1, 'ulong', 'ledcRead necesita 1 dato: el pin.'],
  ledcDetach: [1, 1, 'bool', 'ledcDetach necesita 1 dato: el pin.'],
  isnan: [1, 1, 'bool', 'isnan necesita 1 dato: el número que quieres revisar. Ejemplo: isnan(temperatura)'],
  isinf: [1, 1, 'bool', 'isinf necesita 1 dato.'],
  pulseIn: [2, 3, 'ulong', 'pulseIn necesita 2 o 3 datos: el pin, HIGH o LOW y (si quieres) cuántos microsegundos esperar como máximo. Ejemplo: pulseIn(ECHO, HIGH)'],
};
// Métodos de un Servo: [mínimo de datos, máximo, tipo que regresa, ayuda]
const SERVO = {
  attach: [1, 3, 'byte', 'attach necesita el pin de la señal. Ejemplo: brazo.attach(9);'],
  write: [1, 1, 'void', 'write necesita 1 dato: el ángulo de 0 a 180. Ejemplo: brazo.write(90);'],
  read: [0, 0, 'int', 'read() no lleva datos: regresa el último ángulo que le pediste al servo.'],
  writeMicroseconds: [1, 1, 'void', 'writeMicroseconds necesita 1 dato: el ancho del pulso en microsegundos (de 544 a 2400). Ejemplo: brazo.writeMicroseconds(1500);'],
  readMicroseconds: [0, 0, 'int', 'readMicroseconds() no lleva datos.'],
  attached: [0, 0, 'bool', 'attached() no lleva datos: dice si el servo ya tiene su pin (attach).'],
  detach: [0, 0, 'void', 'detach() no lleva datos: deja de mandar pulsos al servo.'],
};
// Métodos de un Stepper (motor paso a paso de 4 cables)
const STEPPER = {
  setSpeed: [1, 1, 'void', 'setSpeed necesita 1 dato: las vueltas por minuto. Ejemplo: motor.setSpeed(10);'],
  step: [1, 1, 'void', 'step necesita 1 dato: cuántos pasos da (con signo − gira al revés). Ejemplo: motor.step(512);'],
};
// Métodos de la pantalla OLED (Adafruit_SSD1306 + Adafruit_GFX)
const OLED = {
  begin: [0, 4, 'bool', 'begin lleva el modo de voltaje y la dirección. Ejemplo: pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C)'],
  clearDisplay: [0, 0, 'void', 'clearDisplay() no lleva datos: borra todo el dibujo.'],
  display: [0, 0, 'void', 'display() no lleva datos: manda el dibujo a la pantalla.'],
  setTextSize: [1, 2, 'void', 'setTextSize necesita 1 dato: el tamaño de la letra (1, 2, 3…).'],
  setTextColor: [1, 2, 'void', 'setTextColor necesita el color: SSD1306_WHITE o SSD1306_BLACK (y si quieres, el color del fondo).'],
  setCursor: [2, 2, 'void', 'setCursor necesita 2 datos: x (de 0 a 127) y y (de 0 a 63). Ejemplo: pantalla.setCursor(0, 16);'],
  print: [1, 2, 'void', 'print necesita 1 dato: lo que quieres escribir.'],
  println: [0, 2, 'void', 'println lleva 1 dato (o ninguno, para bajar de renglón).'],
  drawPixel: [3, 3, 'void', 'drawPixel necesita 3 datos: x, y y el color. Ejemplo: pantalla.drawPixel(10, 20, SSD1306_WHITE);'],
  drawLine: [5, 5, 'void', 'drawLine necesita 5 datos: x0, y0, x1, y1 y el color. Ejemplo: pantalla.drawLine(0, 10, 127, 10, SSD1306_WHITE);'],
  drawRect: [5, 5, 'void', 'drawRect necesita 5 datos: x, y, ancho, alto y el color.'],
  fillRect: [5, 5, 'void', 'fillRect necesita 5 datos: x, y, ancho, alto y el color.'],
  drawRoundRect: [6, 6, 'void', 'drawRoundRect necesita 6 datos: x, y, ancho, alto, radio de las esquinas y el color.'],
  fillRoundRect: [6, 6, 'void', 'fillRoundRect necesita 6 datos: x, y, ancho, alto, radio de las esquinas y el color.'],
  drawCircle: [4, 4, 'void', 'drawCircle necesita 4 datos: x y y del centro, el radio y el color. Ejemplo: pantalla.drawCircle(64, 32, 10, SSD1306_WHITE);'],
  fillCircle: [4, 4, 'void', 'fillCircle necesita 4 datos: x y y del centro, el radio y el color.'],
  drawTriangle: [7, 7, 'void', 'drawTriangle necesita 7 datos: las 3 esquinas (x, y) y el color.'],
  fillTriangle: [7, 7, 'void', 'fillTriangle necesita 7 datos: las 3 esquinas (x, y) y el color.'],
  fillScreen: [1, 1, 'void', 'fillScreen necesita 1 dato: el color.'],
  invertDisplay: [1, 1, 'void', 'invertDisplay necesita 1 dato: true (invertida) o false (normal).'],
  setTextWrap: [1, 1, 'void', 'setTextWrap necesita 1 dato: true o false.'],
  dim: [1, 1, 'void', 'dim necesita 1 dato: true (menos brillo) o false.'],
  width: [0, 0, 'int', 'width() no lleva datos.'],
  height: [0, 0, 'int', 'height() no lleva datos.'],
  getCursorX: [0, 0, 'int', 'getCursorX() no lleva datos.'],
  getCursorY: [0, 0, 'int', 'getCursorY() no lleva datos.'],
};
const CONSTANTES_OLED = {
  SSD1306_SWITCHCAPVCC: ['int', 2], SSD1306_EXTERNALVCC: ['int', 1],
  SSD1306_WHITE: ['int', 1], SSD1306_BLACK: ['int', 0], SSD1306_INVERSE: ['int', 2],
  WHITE: ['int', 1], BLACK: ['int', 0], INVERSE: ['int', 2],
};
// Métodos del sensor DHT (biblioteca DHT.h de Adafruit)
/** Métodos del teclado (biblioteca Keypad): [mínimo, máximo, tipo que regresa, ayuda]. */
const KEYPAD = {
  getKey: [0, 0, 'char', 'getKey() va sin datos: char tecla = teclado.getKey();'],
  waitForKey: [0, 0, 'char', 'waitForKey() va sin datos: espera hasta que aprieten una tecla.'],
  setDebounceTime: [1, 1, 'void', 'setDebounceTime lleva 1 dato: los milisegundos (por ejemplo, 10).'],
  setHoldTime: [1, 1, 'void', 'setHoldTime lleva 1 dato: los milisegundos (por ejemplo, 500).'],
};
const DHT_METODOS = {
  begin: [0, 1, 'void', 'begin() prepara el sensor. Ejemplo: dht.begin();'],
  readTemperature: [0, 2, 'float', 'readTemperature() da los grados Celsius; con true da Fahrenheit.'],
  readHumidity: [0, 1, 'float', 'readHumidity() da la humedad en %.'],
  computeHeatIndex: [2, 3, 'float', 'computeHeatIndex necesita la temperatura y la humedad (y false si la temperatura está en Celsius).'],
  convertCtoF: [1, 1, 'float', 'convertCtoF necesita 1 dato: los grados Celsius.'],
  convertFtoC: [1, 1, 'float', 'convertFtoC necesita 1 dato: los grados Fahrenheit.'],
};
// Métodos de la pantalla LCD 16x2 con módulo I2C (LiquidCrystal_I2C de Frank de Brabander)
const LCD = {
  init: [0, 0, 'void', 'init() no lleva datos: prepara la pantalla. Ejemplo: lcd.init();'],
  begin: [0, 3, 'void', 'begin prepara la pantalla, como init(). Ejemplo: lcd.begin(16, 2);'],
  backlight: [0, 0, 'void', 'backlight() no lleva datos: prende la luz de fondo.'],
  noBacklight: [0, 0, 'void', 'noBacklight() no lleva datos: apaga la luz de fondo.'],
  setBacklight: [1, 1, 'void', 'setBacklight necesita 1 dato: 1 (prendida) o 0 (apagada).'],
  clear: [0, 0, 'void', 'clear() no lleva datos: borra toda la pantalla.'],
  home: [0, 0, 'void', 'home() no lleva datos: regresa el cursor a la columna 0 de la fila 0.'],
  setCursor: [2, 2, 'void', 'setCursor necesita 2 datos: la columna (0 a 15) y la fila (0 o 1). Ejemplo: lcd.setCursor(0, 1);'],
  print: [1, 2, 'int', 'print necesita 1 dato: lo que quieres escribir (y, si es float, cuántos decimales).'],
  println: [0, 2, 'int', 'println lleva 1 dato (en la pantalla es mejor usar print y setCursor).'],
  write: [1, 1, 'int', 'write necesita 1 dato: el número de la letra. Ejemplo: lcd.write(223); escribe °'],
  cursor: [0, 0, 'void', 'cursor() no lleva datos: muestra una rayita donde va la siguiente letra.'],
  noCursor: [0, 0, 'void', 'noCursor() no lleva datos.'],
  blink: [0, 0, 'void', 'blink() no lleva datos: un cuadro que parpadea donde va la siguiente letra.'],
  noBlink: [0, 0, 'void', 'noBlink() no lleva datos.'],
  display: [0, 0, 'void', 'display() no lleva datos: vuelve a mostrar las letras.'],
  noDisplay: [0, 0, 'void', 'noDisplay() no lleva datos: esconde las letras (no las borra).'],
  scrollDisplayLeft: [0, 0, 'void', 'scrollDisplayLeft() no lleva datos: mueve todo una columna a la izquierda.'],
  scrollDisplayRight: [0, 0, 'void', 'scrollDisplayRight() no lleva datos: mueve todo una columna a la derecha.'],
};
const CONSTANTES_DHT = { DHT11: ['int', 11], DHT12: ['int', 12], DHT21: ['int', 21], DHT22: ['int', 22], AM2301: ['int', 21] };
/** Bibliotecas que entiende el editor (#include) → nombre corto. Wire, SPI y Adafruit_GFX vienen con la OLED. */
const BIBLIOTECAS = {
  'DHT.h': 'DHT',
  'Servo.h': 'Servo', 'Stepper.h': 'Stepper', 'Adafruit_SSD1306.h': 'Adafruit_SSD1306',
  'Adafruit_GFX.h': 'Adafruit_GFX', 'LiquidCrystal_I2C.h': 'LiquidCrystal_I2C', 'Wire.h': 'Wire', 'SPI.h': 'SPI', 'Arduino.h': 'Arduino',
  'IRremote.hpp': 'IRremote', 'IRremote.h': 'IRremote', 'Keypad.h': 'Keypad',
};

/** Pulsos de la biblioteca Servo del UNO: 544 µs = 0° y 2400 µs = 180°. */
const SERVO_MIN = 544;
const SERVO_MAX = 2400;

const SERIAL = {
  begin: [1, 1, 'void', 'Serial.begin necesita 1 dato: la velocidad. Ejemplo: Serial.begin(9600);'],
  print: [1, 2, 'void', 'Serial.print necesita 1 dato: lo que quieres mostrar.'],
  println: [0, 2, 'void', 'Serial.println lleva 1 dato (o ninguno, para dejar un renglón vacío).'],
};

// ---------- 1. Separar el texto en piezas (tokens) ----------
const SIMBOLOS = ['<<=', '>>=', '==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '%=', '::', '->',
  '+', '-', '*', '/', '%', '=', '<', '>', '!', '(', ')', '{', '}', '[', ']', ';', ',', '.', '?', ':', '&', '|', '^', '~'];
const SIMBOLOS_NO = { '&': '&', '|': '|', '^': '^', '~': '~', '::': '::', '->': '->', '<<=': '<<=', '>>=': '>>=' };
const BYTES_UNO = { bool: 1, byte: 1, char: 1, int: 2, uint: 2, long: 4, ulong: 4, float: 4 };
const BYTES_ESP32 = { ...BYTES_UNO, int: 4, uint: 4 };
const BYTES = new Proxy({}, { get: (_, k) => (esESP32() ? BYTES_ESP32 : BYTES_UNO)[k] });
/** El Arduino UNO tiene 2048 bytes de memoria para variables; un arreglo más grande que esto no cabría junto con lo demás. */
const MAX_BYTES_ARREGLO = 1500;
/** El ESP32 tiene unos 320 KB; aquí se pone un límite generoso para avisar de arreglos exagerados. */
const MAX_BYTES_ARREGLO_ESP32 = 100000;

function separar(texto) {
  const piezas = [];
  const defines = {};
  const bibliotecas = new Set();
  let i = 0;
  let linea = 1;
  const n = texto.length;
  while (i < n) {
    const c = texto[i];
    if (c === '\n') { linea++; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (texto.startsWith('//', i)) { while (i < n && texto[i] !== '\n') i++; continue; }
    if (texto.startsWith('/*', i)) {
      const fin = texto.indexOf('*/', i + 2);
      if (fin < 0) throw new ErrorPrograma('un comentario /* no se cerró con */.', linea);
      for (let k = i; k < fin; k++) if (texto[k] === '\n') linea++;
      i = fin + 2; continue;
    }
    if (c === '#') {
      let fin = texto.indexOf('\n', i); if (fin < 0) fin = n;
      const dir = texto.slice(i, fin).replace(/\/\/.*$/, '').trim();
      const m = /^#\s*(\w+)\s*(.*)$/.exec(dir);
      if (m && m[1] === 'include') {
        const lib = /^[<"]\s*([\w.]+)\s*[>"]$/.exec(m[2].trim());
        if (lib && BIBLIOTECAS[lib[1]]) bibliotecas.add(BIBLIOTECAS[lib[1]]);
        else {
          throw new ErrorPrograma(`este editor solo entiende las bibliotecas Servo.h, Stepper.h, DHT.h, la de la pantalla OLED (Wire.h, Adafruit_GFX.h y Adafruit_SSD1306.h) la de la pantalla LCD (LiquidCrystal_I2C.h), la del control remoto (IRremote.hpp) y la del teclado (Keypad.h); todavía no puede usar ${m[2].trim() || 'esa biblioteca'}. Quita esa línea.`, linea);
        }
      } else if (m && m[1] === 'define') {
        const d = /^([A-Za-z_]\w*)\s+(.+)$/.exec(m[2]);
        if (!d) throw new ErrorPrograma('#define necesita un nombre y un valor. Ejemplo: #define PIN_LED 13', linea);
        const sub = separar(d[2]).piezas.filter((p) => p.t !== 'fin');
        sub.forEach((p) => { p.linea = linea; });
        defines[d[1]] = sub;
      } else {
        throw new ErrorPrograma(`no entiendo la instrucción ${dir.split(/\s/)[0]}.`, linea);
      }
      i = fin; continue;
    }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(texto[i + 1] || ''))) {
      const m = /^(0[xX][0-9a-fA-F]+|0[bB][01]+|\d*\.\d+(?:[eE][+-]?\d+)?|\d+\.?(?:[eE][+-]?\d+)?)([uUlLfF]*)/.exec(texto.slice(i));
      let v; let flot = false;
      const cuerpo = m[1];
      if (/^0[xX]/.test(cuerpo)) v = parseInt(cuerpo.slice(2), 16);
      else if (/^0[bB]/.test(cuerpo)) v = parseInt(cuerpo.slice(2), 2);
      else { v = Number(cuerpo); flot = /[.eE]/.test(cuerpo) || /[fF]/.test(m[2]); }
      piezas.push({ t: 'num', v, flot, sufijo: m[2].toUpperCase(), linea, texto: m[0] });
      i += m[0].length; continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_]\w*/.exec(texto.slice(i));
      piezas.push({ t: 'id', v: m[0], linea });
      i += m[0].length; continue;
    }
    if (c === '"') {
      let j = i + 1; let s = '';
      while (j < n && texto[j] !== '"') {
        if (texto[j] === '\n') throw new ErrorPrograma('el texto entre comillas no se cerró: falta la comilla " del final.', linea);
        if (texto[j] === '\\') {
          const e = texto[j + 1];
          s += e === 'n' ? '\n' : e === 't' ? '\t' : e;
          j += 2; continue;
        }
        s += texto[j++];
      }
      if (j >= n) throw new ErrorPrograma('el texto entre comillas no se cerró: falta la comilla " del final.', linea);
      piezas.push({ t: 'texto', v: s, linea });
      i = j + 1; continue;
    }
    if (c === '\'') {
      // Una letra (char) entre comillas sencillas: 'A' vale 65, '#' vale 35… (su número de la tabla ASCII).
      let j = i + 1; let letra = '';
      while (j < n && texto[j] !== '\'' && texto[j] !== '\n') {
        if (texto[j] === '\\') { const e = texto[j + 1]; letra += ({ n: '\n', t: '\t', r: '\r', 0: '\0' })[e] ?? e; j += 2; continue; }
        letra += texto[j++];
      }
      if (texto[j] !== '\'') throw new ErrorPrograma('la letra entre comillas sencillas no se cerró: falta la comilla \' del final. Ejemplo: \'A\'', linea);
      if (letra === '') throw new ErrorPrograma('entre las comillas sencillas va una letra. Ejemplo: \'A\'', linea);
      const bytes = new TextEncoder().encode(letra);
      if ([...letra].length > 1) throw new ErrorPrograma(`entre comillas sencillas va UNA sola letra ('${[...letra][0]}'). Para un texto usa comillas dobles: "${letra}"`, linea);
      if (bytes.length > 1) throw new ErrorPrograma(`'${letra}' no cabe en un char: los acentos, la ñ y los símbolos especiales ocupan 2 o más bytes. Usa letras sin acento.`, linea);
      piezas.push({ t: 'num', v: bytes[0], flot: false, sufijo: '', letra: true, linea, texto: texto.slice(i, j + 1) });
      i = j + 1; continue;
    }
    if (c === '“' || c === '”') throw new ErrorPrograma('esas comillas “ ” son de procesador de texto: usa comillas normales " ".', linea);
    const s = SIMBOLOS.find((x) => texto.startsWith(x, i));
    if (!s) throw new ErrorPrograma(`no entiendo el símbolo «${c}».`, linea);
    piezas.push({ t: 'op', v: s, linea });
    i += s.length;
  }
  piezas.push({ t: 'fin', v: '', linea });
  return { piezas, defines, bibliotecas };
}

function expandirDefines(piezas, defines) {
  const salida = [];
  const expandir = (p, profundidad) => {
    if (p.t === 'id' && defines[p.v] && profundidad < 10) {
      defines[p.v].forEach((q) => expandir({ ...q, linea: p.linea }, profundidad + 1));
    } else salida.push(p);
  };
  piezas.forEach((p) => expandir(p, 0));
  return salida;
}

// ---------- Sugerencias para nombres mal escritos ----------
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // Dos letras volteadas (dealy → delay) cuentan como un solo error.
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}
function sugerir(nombre, conocidos) {
  const bajo = nombre.toLowerCase();
  const igual = conocidos.find((k) => k.toLowerCase() === bajo);
  if (igual) return ` ¿Quisiste decir ${igual}? Las mayúsculas y minúsculas cuentan.`;
  if (nombre.length <= 3) return '';
  const unicos = [...new Set(conocidos)];
  const dist = unicos.map((k) => [k, distancia(bajo, k.toLowerCase())]);
  const dm = Math.min(...dist.map((x) => x[1]));
  if (dm > Math.max(1, Math.floor(nombre.length / 4))) return '';
  const mejores = dist.filter((x) => x[1] === dm).map((x) => x[0]).slice(0, 2);
  return ` ¿Quisiste decir ${mejores.join(' o ')}?`;
}

// ---------- 2. Armar el árbol del programa (parser) ----------
function crearParser(piezas) {
  let pos = 0;
  const ver = (k = 0) => piezas[Math.min(pos + k, piezas.length - 1)];
  const anterior = () => piezas[Math.max(0, pos - 1)];
  const es = (v, k = 0) => { const p = ver(k); return (p.t === 'op' || p.t === 'id') && p.v === v; };
  const tomar = () => piezas[pos++];
  const describir = (p) => (p.t === 'fin' ? 'el final del programa' : p.t === 'texto' ? `"${p.v}"` : `«${p.texto || p.v}»`);

  function esperar(v, mensaje) {
    if (es(v)) return tomar();
    const p = ver();
    if (p.t === 'op' && (p.v === '[' || p.v === ']')) corcheteSuelto(p);
    if (v === ';') throw new ErrorPrograma('falta un punto y coma (;) al final de la instrucción.', anterior().linea);
    if (v === ')') throw new ErrorPrograma(`falta cerrar un paréntesis ) antes de ${describir(p)}.`, p.t === 'fin' ? anterior().linea : p.linea);
    throw new ErrorPrograma(mensaje || `esperaba «${v}» y encontré ${describir(p)}.`, p.t === 'fin' ? anterior().linea : p.linea);
  }
  function nombre(queEs) {
    const p = ver();
    if (p.t !== 'id') throw new ErrorPrograma(`esperaba ${queEs} y encontré ${describir(p)}.`, p.linea);
    if (PALABRAS_TIPO[p.v] || MODIFICADORES.has(p.v) || ['if', 'else', 'for', 'while', 'do', 'return'].includes(p.v)) {
      throw new ErrorPrograma(`«${p.v}» es una palabra reservada de C++ y no se puede usar como nombre.`, p.linea);
    }
    return tomar().v;
  }

  /** ¿Empieza aquí un tipo de dato? (con const, unsigned, etc.) */
  function empiezaTipo() {
    const p = ver();
    return p.t === 'id' && (PALABRAS_TIPO[p.v] !== undefined || MODIFICADORES.has(p.v));
  }
  function leerTipo() {
    let constante = false; let sinSigno = null; let base = null;
    const linea = ver().linea;
    for (;;) {
      const p = ver();
      if (p.t !== 'id') break;
      if (p.v === 'const') { constante = true; tomar(); continue; }
      if (p.v === 'static' || p.v === 'volatile') { tomar(); continue; }
      if (p.v === 'unsigned') { sinSigno = true; tomar(); continue; }
      if (p.v === 'signed') { sinSigno = false; tomar(); continue; }
      if (PALABRAS_TIPO[p.v] !== undefined && base === null) {
        base = PALABRAS_TIPO[p.v]; tomar();
        if (base === 'long' && es('long')) tomar(); // long long → long (suficiente aquí)
        if (base === 'long' && es('int')) tomar();
        continue;
      }
      break;
    }
    if (base === null) {
      if (sinSigno !== null) base = 'int';
      else throw new ErrorPrograma(`esperaba un tipo de dato (int, long, float…) y encontré ${describir(ver())}.`, linea);
    }
    if (sinSigno) {
      if (base === 'int') base = 'uint';
      else if (base === 'long') base = 'ulong';
      else if (base === 'char') base = 'byte';
      else if (base !== 'byte') throw new ErrorPrograma(`unsigned no se puede usar con ${base}.`, linea);
    }
    return { tipo: base, constante };
  }

  function revisarNoSoportado() {
    const p = ver();
    if (p.t === 'id' && NO_SOPORTADO[p.v]) throw new ErrorPrograma(NO_SOPORTADO[p.v], p.linea);
  }

  // ---- Programa completo ----
  function programa() {
    const elementos = [];
    while (ver().t !== 'fin') {
      revisarNoSoportado();
      const p = ver();
      if (p.t === 'op' && p.v === '{') {
        const ant = anterior();
        if (ant && ant.v === ';' && elementos.length && elementos[elementos.length - 1].clase === 'prototipo') {
          throw new ErrorPrograma(`sobra el punto y coma (;) después de ${elementos[elementos.length - 1].nombre}().`, ant.linea);
        }
        throw new ErrorPrograma('esta llave { está fuera de cualquier función.', p.linea);
      }
      if (p.t === 'op' && p.v === '}') throw new ErrorPrograma('sobra esta llave }: no hay ninguna { abierta.', p.linea);
      if (p.t === 'id' && p.v === 'Servo') { elementos.push(declaracionServo()); continue; }
      if (p.t === 'id' && p.v === 'Stepper') { elementos.push(declaracionStepper()); continue; }
      if (p.t === 'id' && p.v === 'Adafruit_SSD1306') { elementos.push(declaracionOled()); continue; }
      if (p.t === 'id' && p.v === 'LiquidCrystal_I2C') { elementos.push(declaracionLcd()); continue; }
      if (p.t === 'id' && p.v === 'DHT' && ver(1).t === 'id') { elementos.push(declaracionDht()); continue; }
      if (p.t === 'id' && p.v === 'Keypad' && ver(1).t === 'id') { elementos.push(declaracionKeypad()); continue; }
      if (!empiezaTipo()) {
        if (p.t === 'id' && ver(1).t === 'id') {
          const s = sugerir(p.v, [...Object.keys(PALABRAS_TIPO), 'Servo', 'Stepper', 'Adafruit_SSD1306', 'LiquidCrystal_I2C', 'DHT', 'Keypad']);
          throw new ErrorPrograma(`no conozco el tipo «${p.v}».${s}`, p.linea);
        }
        if (p.t === 'id') {
          throw new ErrorPrograma('las instrucciones van dentro de una función, entre las llaves de void setup() { } o void loop() { }.', p.linea);
        }
        throw new ErrorPrograma(`no entiendo ${describir(p)} aquí.`, p.linea);
      }
      const linea = p.linea;
      const tipo = leerTipo();
      revisarNoSoportado();
      const nom = nombre('un nombre');
      if (es('(')) {
        tomar();
        const parametros = [];
        if (es('void') && ver(1).v === ')') tomar();
        while (!es(')')) {
          if (ver().t === 'fin') esperar(')');
          const lp = ver().linea;
          if (!empiezaTipo()) throw new ErrorPrograma(`cada dato de la función necesita su tipo. Ejemplo: void ${nom}(int tiempo)`, lp);
          const tp = leerTipo();
          const np = nombre('el nombre del dato');
          if (es('[')) throw new ErrorPrograma(`todavía no se pueden pasar arreglos a una función en este editor. Escribe el arreglo ${np} arriba de setup (como variable global) y úsalo directo dentro de ${nom}.`, lp);
          parametros.push({ tipo: tp.tipo, nombre: np, linea: lp });
          if (!es(')')) esperar(',', `entre los datos de ${nom} va una coma.`);
        }
        tomar();
        if (es(';')) { tomar(); elementos.push({ clase: 'prototipo', nombre: nom, tipo: tipo.tipo, parametros, linea }); continue; }
        if (!es('{')) esperar('{', `después de ${nom}( ) va una llave { para empezar sus instrucciones.`);
        elementos.push({ clase: 'funcion', nombre: nom, tipo: tipo.tipo, parametros, cuerpo: bloque(), linea });
      } else {
        elementos.push(declaracionDespuesDeNombre(tipo, nom, linea));
      }
    }
    return elementos;
  }

  /** Servo brazo;  ·  Servo brazo, pinza;  (solo arriba de setup, como variable global) */
  function declaracionServo() {
    const linea = tomar().linea; // Servo
    const vars = [];
    for (;;) {
      const lv = ver().linea;
      const nom = nombre('el nombre del servo (por ejemplo: Servo brazo;)');
      if (es('(')) {
        if (ver(1).v === ')') throw new ErrorPrograma(`Servo ${nom}; va sin paréntesis (con ( ) el compilador cree que es una función).`, lv);
        throw new ErrorPrograma(`Servo ${nom}; va sin paréntesis: el pin se pone después, en setup, con ${nom}.attach(9);`, lv);
      }
      if (es('=')) throw new ErrorPrograma(`a un servo no se le da un valor con =: escribe Servo ${nom}; y en setup ${nom}.attach(9);`, lv);
      if (es('[')) throw new ErrorPrograma('los arreglos de servos todavía no se pueden usar en este editor: escribe un nombre para cada servo (Servo brazo, pinza;).', lv);
      vars.push({ nombre: nom, linea: lv });
      if (es(',')) { tomar(); continue; }
      break;
    }
    esperar(';');
    return { clase: 'servo', vars, linea };
  }

  /** Stepper motor(2048, 8, 10, 9, 11);  (pasos por vuelta y los 4 pines; arriba de setup) */
  function declaracionStepper() {
    const linea = tomar().linea; // Stepper
    const nom = nombre('el nombre del motor (por ejemplo: Stepper motor(2048, 8, 10, 9, 11);)');
    if (!es('(')) throw new ErrorPrograma(`después de Stepper ${nom} van entre paréntesis los pasos por vuelta y los 4 pines. Ejemplo: Stepper ${nom}(2048, 8, 10, 9, 11);`, linea);
    const args = argumentos(`Stepper ${nom}`);
    if (es(',')) throw new ErrorPrograma('declara un motor paso a paso en cada línea.', linea);
    esperar(';');
    return { clase: 'stepper', nombre: nom, args, linea };
  }

  /** DHT dht(4, DHT11);  (pin de datos y tipo de sensor; arriba de setup) */
  /** Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS, COLUMNAS);  (arriba de setup) */
  function declaracionKeypad() {
    const linea = tomar().linea; // Keypad
    const nom = nombre('el nombre del teclado (por ejemplo: Keypad teclado = Keypad(…);)');
    const ejemplo = `Keypad ${nom} = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS, COLUMNAS);`;
    if (es('=')) {
      tomar();
      if (!(ver().t === 'id' && ver().v === 'Keypad')) throw new ErrorPrograma(`después del = va Keypad( … ). Ejemplo: ${ejemplo}`, ver().linea);
      tomar();
    }
    if (!es('(')) throw new ErrorPrograma(`faltan los datos del teclado entre paréntesis. Ejemplo: ${ejemplo}`, linea);
    tomar();
    if (!(ver().t === 'id' && ver().v === 'makeKeymap')) throw new ErrorPrograma(`el primer dato es el mapa de teclas con makeKeymap. Ejemplo: ${ejemplo}`, ver().linea);
    tomar();
    esperar('(', `después de makeKeymap va entre paréntesis el nombre de la tabla de teclas. Ejemplo: ${ejemplo}`);
    const mapa = nombre('el nombre de la tabla de teclas');
    esperar(')');
    const coma = `Keypad( ) lleva 5 datos separados por comas. Ejemplo: ${ejemplo}`;
    esperar(',', coma);
    const pf = nombre('el arreglo con los pines de las filas');
    esperar(',', coma);
    const pc = nombre('el arreglo con los pines de las columnas');
    esperar(',', coma);
    const nf = expresion();
    esperar(',', coma);
    const nc = expresion();
    esperar(')');
    esperar(';');
    return { clase: 'keypad', nombre: nom, mapa, pf, pc, nf, nc, linea };
  }

  function declaracionDht() {
    const linea = tomar().linea; // DHT
    const nom = nombre('el nombre del sensor (por ejemplo: DHT dht(4, DHT11);)');
    if (!es('(')) throw new ErrorPrograma(`después de DHT ${nom} van entre paréntesis el pin y el tipo de sensor. Ejemplo: DHT ${nom}(4, DHT11);`, linea);
    const args = argumentos(`DHT ${nom}`);
    esperar(';');
    return { clase: 'dht', nombre: nom, args, linea };
  }

  /** LiquidCrystal_I2C lcd(0x27, 16, 2);  (arriba de setup) */
  function declaracionLcd() {
    const linea = tomar().linea; // LiquidCrystal_I2C
    const nom = nombre('el nombre de la pantalla (por ejemplo: LiquidCrystal_I2C lcd(0x27, 16, 2);)');
    if (!es('(')) throw new ErrorPrograma(`después de LiquidCrystal_I2C ${nom} van entre paréntesis la dirección, las columnas y las filas. Ejemplo: LiquidCrystal_I2C ${nom}(0x27, 16, 2);`, linea);
    tomar();
    const args = [];
    while (!es(')')) {
      if (ver().t === 'fin' || es(';') || es('{')) esperar(')');
      args.push(expresion());
      if (!es(')')) esperar(',', `entre los datos de LiquidCrystal_I2C ${nom}( ) va una coma.`);
      if (es(',')) tomar();
    }
    tomar();
    esperar(';');
    return { clase: 'lcd', nombre: nom, args, linea };
  }

  /** Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);  (arriba de setup) */
  function declaracionOled() {
    const linea = tomar().linea; // Adafruit_SSD1306
    const nom = nombre('el nombre de la pantalla (por ejemplo: Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);)');
    if (!es('(')) throw new ErrorPrograma(`después de Adafruit_SSD1306 ${nom} van entre paréntesis el ancho, el alto, &Wire y -1. Ejemplo: Adafruit_SSD1306 ${nom}(128, 64, &Wire, -1);`, linea);
    tomar();
    const args = [];
    while (!es(')')) {
      if (ver().t === 'fin' || es(';') || es('{')) esperar(')');
      if (es('&')) {
        const amp = tomar();
        if (ver().v !== 'Wire') throw new ErrorPrograma('aquí solo va &Wire (los cables SDA y SCL de la pantalla).', amp.linea);
        tomar();
        args.push({ clase: 'wire', linea: amp.linea });
      } else args.push(expresion());
      if (!es(')')) esperar(',', `entre los datos de Adafruit_SSD1306 ${nom}( ) va una coma.`);
      if (es(',')) tomar();
    }
    tomar();
    esperar(';');
    return { clase: 'oled', nombre: nom, args, linea };
  }

  function declaracionDespuesDeNombre(tipo, primerNombre, linea) {
    if (tipo.tipo === 'void') throw new ErrorPrograma('una variable no puede ser void: usa int, long, float…', linea);
    const vars = [];
    let nom = primerNombre;
    for (;;) {
      if (es('[')) {
        vars.push(arregloDespuesDeNombre(tipo, nom, linea));
        if (es(',')) { tomar(); nom = nombre('el nombre de la variable'); continue; }
        break;
      }
      let inicial = null;
      if (es('=')) {
        tomar();
        if (es('{')) throw new ErrorPrograma(`las llaves { } con varios valores son para arreglos. Si ${nom} es un solo número, quita las llaves; si es un arreglo, escribe ${nom}[] = { … }`, ver().linea);
        inicial = expresion();
      } else if (tipo.constante) throw new ErrorPrograma(`la constante ${nom} necesita un valor. Ejemplo: const int ${nom} = 13;`, linea);
      vars.push({ nombre: nom, inicial, linea });
      if (es(',')) { tomar(); nom = nombre('el nombre de la variable'); continue; }
      break;
    }
    esperar(';');
    return { clase: 'declaracion', tipo: tipo.tipo, constante: tipo.constante, vars, linea };
  }

  /** int luces[3] = {12, 11, 10};  ·  int luces[] = {12, 11, 10};  ·  int lecturas[10]; */
  function arregloDespuesDeNombre(tipo, nom, linea) {
    tomar(); // [
    const tamano = es(']') ? null : expresion();
    esperar(']', `después del tamaño del arreglo va el corchete ]. Ejemplo: int ${nom}[3];`);
    if (es('[')) return tablaDespuesDeNombre(tipo, nom, linea, tamano);
    let valores = null;
    if (es('=') && ver(1).t === 'texto') {
      // char clave[] = "2580";  → las letras y un 0 al final (así sabe el Arduino dónde termina el texto).
      tomar();
      const t = tomar();
      if (tipo.tipo !== 'char') throw new ErrorPrograma(`un texto entre comillas solo se puede guardar en un arreglo char. Ejemplo: char ${nom}[] = "${t.v}";`, t.linea);
      const bytes = [...new TextEncoder().encode(t.v), 0];
      valores = bytes.map((b) => ({ clase: 'num', valor: ajustar(b, 'char'), tipo: 'char', linea: t.linea }));
      return { nombre: nom, arreglo: { tamano, valores, texto: t.v }, linea };
    }
    if (es('=')) {
      tomar();
      if (!es('{')) throw new ErrorPrograma(`los valores de un arreglo van entre llaves. Ejemplo: int ${nom}[] = {12, 11, 10};`, ver().linea);
      const abre = tomar();
      valores = [];
      while (!es('}')) {
        if (ver().t === 'fin' || es(';')) throw new ErrorPrograma(`falta cerrar la llave } de los valores de ${nom}.`, abre.linea);
        valores.push(expresion());
        if (es(',')) { tomar(); continue; }
        if (!es('}')) {
          if (es(';') || ver().t === 'fin') throw new ErrorPrograma(`falta cerrar la llave } de los valores de ${nom}.`, abre.linea);
          throw new ErrorPrograma(`entre los valores del arreglo ${nom} va una coma.`, ver().linea);
        }
      }
      tomar();
    } else if (tamano === null) {
      throw new ErrorPrograma(`el arreglo ${nom} necesita su tamaño o sus valores. Ejemplo: int ${nom}[3]; o int ${nom}[] = {1, 2, 3};`, linea);
    } else if (tipo.constante) {
      throw new ErrorPrograma(`el arreglo constante ${nom} necesita sus valores. Ejemplo: const int ${nom}[] = {1, 2, 3};`, linea);
    }
    return { nombre: nom, arreglo: { tamano, valores }, linea };
  }

  /** Arreglo de dos dimensiones (una tabla): char teclas[4][4] = { {'1', '2', '3', 'A'}, … }; */
  function tablaDespuesDeNombre(tipo, nom, linea, filas) {
    tomar(); // [
    if (es(']')) throw new ErrorPrograma(`en una tabla el segundo tamaño (el número de columnas) siempre se escribe. Ejemplo: ${nom}[4][4]`, ver().linea);
    const columnas = expresion();
    esperar(']', `después del número de columnas va el corchete ]. Ejemplo: ${nom}[4][4]`);
    if (es('[')) throw new ErrorPrograma('los arreglos de tres dimensiones no se pueden usar en este editor.', ver().linea);
    let renglones = null;
    if (es('=')) {
      tomar();
      if (!es('{')) throw new ErrorPrograma(`los valores de una tabla van entre llaves, una llave por fila. Ejemplo: ${nom}[2][3] = { {1, 2, 3}, {4, 5, 6} };`, ver().linea);
      const abre = tomar();
      renglones = [];
      const lista = (cierre) => {
        const vals = [];
        while (!es('}')) {
          if (ver().t === 'fin' || es(';')) throw new ErrorPrograma(`falta cerrar una llave } de los valores de ${nom}.`, cierre.linea);
          if (es('{')) throw new ErrorPrograma(`las llaves de ${nom} solo pueden tener dos niveles: { {…}, {…} }.`, ver().linea);
          vals.push(expresion());
          if (es(',')) { tomar(); continue; }
          if (!es('}')) {
            if (es(';') || ver().t === 'fin') throw new ErrorPrograma(`falta cerrar una llave } de los valores de ${nom}.`, cierre.linea);
            throw new ErrorPrograma(`entre los valores de ${nom} va una coma.`, ver().linea);
          }
        }
        tomar();
        return vals;
      };
      while (!es('}')) {
        if (ver().t === 'fin' || es(';')) throw new ErrorPrograma(`falta cerrar la llave } de los valores de ${nom}.`, abre.linea);
        if (!es('{')) throw new ErrorPrograma(`cada fila de la tabla ${nom} va entre sus propias llaves: { {1, 2, 3}, {4, 5, 6} }`, ver().linea);
        renglones.push(lista(tomar()));
        if (es(',')) { tomar(); continue; }
        if (!es('}')) throw new ErrorPrograma(es(';') || ver().t === 'fin' ? `falta cerrar la llave } de los valores de ${nom}.` : `entre las filas de ${nom} va una coma: {…}, {…}`, ver().linea);
      }
      tomar();
    } else if (filas === null) {
      throw new ErrorPrograma(`la tabla ${nom} necesita su número de filas o sus valores. Ejemplo: int ${nom}[2][3];`, linea);
    } else if (tipo.constante) {
      throw new ErrorPrograma(`la tabla constante ${nom} necesita sus valores.`, linea);
    }
    return { nombre: nom, arreglo: { tamano: filas, columnas, renglones, valores: null }, linea };
  }

  // ---- Instrucciones ----
  function bloque() {
    const abre = esperar('{');
    const instr = [];
    while (!es('}')) {
      if (ver().t === 'fin') throw new ErrorPrograma('falta cerrar una llave }: cada { necesita su } (revisa desde esta línea).', abre.linea);
      instr.push(instruccion());
    }
    tomar();
    return { clase: 'bloque', instr, linea: abre.linea };
  }

  function instruccion() {
    revisarNoSoportado();
    const p = ver();
    const linea = p.linea;
    if (es('{')) return bloque();
    if (es(';')) { tomar(); return { clase: 'vacia', linea }; }
    if (p.t === 'id') {
      switch (p.v) {
        case 'if': {
          tomar(); esperar('(', 'después de if va un paréntesis (. Ejemplo: if (x > 5) { }');
          const cond = expresion(); esperar(')');
          const avisoVacio = es(';') ? ver().linea : 0;
          const si = instruccion();
          let sino = null;
          if (es('else')) { tomar(); sino = instruccion(); }
          return { clase: 'if', cond, si, sino, linea, avisoVacio };
        }
        case 'while': {
          tomar(); esperar('(', 'después de while va un paréntesis (.');
          const cond = expresion(); esperar(')');
          const avisoVacio = es(';') ? ver().linea : 0;
          return { clase: 'while', cond, cuerpo: instruccion(), linea, avisoVacio };
        }
        case 'do': {
          tomar(); const cuerpo = instruccion();
          if (!es('while')) throw new ErrorPrograma('después del bloque de do va while (condición);', ver().linea);
          tomar(); esperar('('); const cond = expresion(); esperar(')'); esperar(';');
          return { clase: 'dowhile', cond, cuerpo, linea };
        }
        case 'for': {
          tomar(); esperar('(', 'después de for va un paréntesis (. Ejemplo: for (int i = 0; i < 5; i++) { }');
          let inicio = null;
          if (es(';')) tomar();
          else if (empiezaTipo()) { const t = leerTipo(); inicio = declaracionDespuesDeNombre(t, nombre('el nombre de la variable'), ver().linea); }
          else { inicio = { clase: 'expr', expr: expresion(), linea }; esperar(';', 'en for van dos punto y coma: for (inicio; condición; cambio)'); }
          const cond = es(';') ? null : expresion();
          esperar(';', 'en for van dos punto y coma: for (inicio; condición; cambio)');
          const paso = es(')') ? null : expresion();
          esperar(')');
          const avisoVacio = es(';') ? ver().linea : 0;
          return { clase: 'for', inicio, cond, paso, cuerpo: instruccion(), linea, avisoVacio };
        }
        case 'return': {
          tomar();
          const valor = es(';') ? null : expresion();
          esperar(';');
          return { clase: 'return', valor, linea };
        }
        case 'break': tomar(); esperar(';'); return { clase: 'break', linea };
        case 'continue': tomar(); esperar(';'); return { clase: 'continue', linea };
        case 'else': throw new ErrorPrograma('este else no tiene su if (revisa que no sobre un ; o una } antes).', linea);
        case 'Servo':
          if (ver(1).t === 'id') throw new ErrorPrograma(`escribe Servo ${ver(1).v}; arriba de setup, fuera de las funciones: así el servo existe en todo el programa.`, linea);
          break;
        case 'Stepper':
          if (ver(1).t === 'id') throw new ErrorPrograma(`escribe Stepper ${ver(1).v}(…); arriba de setup, fuera de las funciones: así el motor existe en todo el programa.`, linea);
          break;
        case 'DHT':
          if (ver(1).t === 'id') throw new ErrorPrograma(`escribe DHT ${ver(1).v}(4, DHT11); arriba de setup, fuera de las funciones.`, linea);
          break;
        case 'LiquidCrystal_I2C':
          if (ver(1).t === 'id') throw new ErrorPrograma(`escribe LiquidCrystal_I2C ${ver(1).v}(0x27, 16, 2); arriba de setup, fuera de las funciones.`, linea);
          break;
        case 'Adafruit_SSD1306':
          if (ver(1).t === 'id') throw new ErrorPrograma(`escribe Adafruit_SSD1306 ${ver(1).v}(128, 64, &Wire, -1); arriba de setup, fuera de las funciones.`, linea);
          break;
        default:
      }
      if (empiezaTipo()) {
        // ¿Empieza aquí otra función? Entonces a la de arriba le falta su llave }.
        const guardado = pos;
        try {
          leerTipo();
          if (ver().t === 'id') { tomar(); if (es('(')) throw new ErrorPrograma('aquí empieza otra función, pero la de arriba no se cerró: falta una llave } antes de esta línea.', linea); }
        } catch (e) {
          if (e.texto && e.texto.startsWith('aquí empieza otra función')) throw e;
        }
        pos = guardado;
        const t = leerTipo();
        revisarNoSoportado();
        return declaracionDespuesDeNombre(t, nombre('el nombre de la variable'), linea);
      }
      if (ver(1).t === 'id' && !constante(p.v)) {
        const s = sugerir(p.v, Object.keys(PALABRAS_TIPO));
        if (s) throw new ErrorPrograma(`no conozco el tipo «${p.v}».${s}`, linea);
        throw new ErrorPrograma(`falta algo entre «${p.v}» y «${ver(1).v}» (¿un punto y coma, un operador o un paréntesis?).`, linea);
      }
    }
    const expr = expresion();
    esperar(';');
    return { clase: 'expr', expr, linea };
  }

  // ---- Expresiones (de menor a mayor prioridad) ----
  const ASIGNACION = new Set(['=', '+=', '-=', '*=', '/=', '%=']);
  function expresion() {
    const izq = ternario();
    if (ver().t === 'op' && ASIGNACION.has(ver().v)) {
      const op = tomar();
      if (izq.clase !== 'var' && izq.clase !== 'indice') throw new ErrorPrograma(`a la izquierda de ${op.v} debe ir el nombre de una variable.`, op.linea);
      return { clase: 'asignar', op: op.v, destino: izq, valor: expresion(), linea: op.linea };
    }
    return izq;
  }
  function ternario() {
    const cond = binario(0);
    if (es('?')) {
      const linea = tomar().linea;
      const si = expresion(); esperar(':', 'en la forma condición ? a : b falta los dos puntos (:).');
      return { clase: 'ternario', cond, si, sino: ternario(), linea };
    }
    return cond;
  }
  const NIVELES = [['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>='], ['+', '-'], ['*', '/', '%']];
  function binario(nivel) {
    if (nivel >= NIVELES.length) return unario();
    let izq = binario(nivel + 1);
    while (ver().t === 'op' && NIVELES[nivel].includes(ver().v)) {
      const op = tomar();
      izq = { clase: 'binario', op: op.v, izq, der: binario(nivel + 1), linea: op.linea };
    }
    const p = ver();
    if (p.t === 'op' && p.v === '[' && nivel === 0) corcheteSuelto(p);
    if (p.t === 'op' && SIMBOLOS_NO[p.v] && nivel === 0) {
      throw new ErrorPrograma(`el símbolo ${SIMBOLOS_NO[p.v]} todavía no se puede usar en este editor.`, p.linea);
    }
    return izq;
  }
  function unario() {
    const p = ver();
    if (p.t === 'op' && ['!', '-', '+'].includes(p.v)) { tomar(); return { clase: 'unario', op: p.v, valor: unario(), linea: p.linea }; }
    if (p.t === 'op' && (p.v === '++' || p.v === '--')) {
      tomar(); const v = unario();
      if (v.clase !== 'var' && v.clase !== 'indice') throw new ErrorPrograma(`${p.v} solo se puede usar con una variable.`, p.linea);
      return { clase: 'incremento', op: p.v, destino: v, antes: true, linea: p.linea };
    }
    if (p.t === 'op' && p.v === '&') throw new ErrorPrograma('& delante de un nombre (la "dirección" de una variable, como &Serial) no se puede usar en este editor. & entre dos números sí: a & b.', p.linea);
    if (p.t === 'op' && SIMBOLOS_NO[p.v]) throw new ErrorPrograma(`el símbolo ${SIMBOLOS_NO[p.v]} todavía no se puede usar en este editor.`, p.linea);
    if (p.t === 'op' && (p.v === '[' || p.v === ']')) corcheteSuelto(p);
    let e = primario();
    while (ver().t === 'op' && (ver().v === '++' || ver().v === '--')) {
      const op = tomar();
      if (e.clase !== 'var' && e.clase !== 'indice') throw new ErrorPrograma(`${op.v} solo se puede usar con una variable.`, op.linea);
      e = { clase: 'incremento', op: op.v, destino: e, antes: false, linea: op.linea };
    }
    return e;
  }
  function corcheteSuelto(p) {
    throw new ErrorPrograma(p.v === '['
      ? 'los corchetes [ ] van pegados al nombre de un arreglo. Ejemplo: luces[0]'
      : 'sobra este corchete ] (o falta el [ que lo abre).', p.linea);
  }
  function argumentos(nom) {
    esperar('(');
    const args = [];
    while (!es(')')) {
      if (ver().t === 'fin' || es(';') || es('{')) esperar(')');
      args.push(expresion());
      if (!es(')')) {
        if (!es(',')) {
          if (ver().t === 'fin' || es(';') || es('{')) esperar(')');
          throw new ErrorPrograma(`entre los datos de ${nom}( ) va una coma.`, ver().linea);
        }
        tomar();
      }
    }
    tomar();
    return args;
  }
  function primario() {
    const p = ver();
    if (p.t === 'num') {
      tomar();
      let tipo;
      if (p.letra) return { clase: 'num', valor: p.v, tipo: 'char', linea: p.linea };
      if (p.flot) tipo = 'float';
      else if (p.sufijo.includes('U') && p.sufijo.includes('L')) tipo = 'ulong';
      else if (p.sufijo.includes('L')) tipo = p.v <= 2147483647 ? 'long' : 'ulong';
      else if (p.sufijo.includes('U')) tipo = p.v <= 65535 ? 'uint' : 'ulong';
      else tipo = p.v <= (esESP32() ? 2147483647 : 32767) ? 'int' : p.v <= 2147483647 ? 'long' : 'ulong';
      return { clase: 'num', valor: ajustar(p.v, tipo), tipo, linea: p.linea };
    }
    if (p.t === 'texto') { tomar(); return { clase: 'texto', valor: p.v, tipo: 'texto', linea: p.linea }; }
    if (p.t === 'op' && p.v === '(') {
      tomar();
      // (char)223: convierte un número en la letra de ese número.
      if (ver().t === 'id' && ver().v === 'char' && ver(1).t === 'op' && ver(1).v === ')') {
        tomar(); tomar();
        return { clase: 'convertir', tipo: 'char', valor: unario(), linea: p.linea };
      }
      if (empiezaTipo()) {
        const t = leerTipo(); esperar(')');
        return { clase: 'convertir', tipo: t.tipo, valor: unario(), linea: p.linea };
      }
      const e = expresion(); esperar(')'); return e;
    }
    if (p.t === 'id') {
      revisarNoSoportado();
      tomar();
      if (p.v === 'Serial' || p.v.toLowerCase() === 'serial') {
        if (p.v !== 'Serial') throw new ErrorPrograma(`se escribe Serial, con S mayúscula (escribiste ${p.v}).`, p.linea);
        esperar('.', 'después de Serial va un punto. Ejemplo: Serial.println("Hola");');
        const metodo = ver();
        if (metodo.t !== 'id') throw new ErrorPrograma('después de Serial. va el nombre de la instrucción (print, println o begin).', metodo.linea);
        tomar();
        if (!SERIAL[metodo.v]) throw new ErrorPrograma(`no conozco Serial.${metodo.v}.${sugerir(metodo.v, Object.keys(SERIAL))}`, metodo.linea);
        if (!es('(')) throw new ErrorPrograma(`después de Serial.${metodo.v} van paréntesis ( ).`, metodo.linea);
        return { clase: 'llamar', nombre: `Serial.${metodo.v}`, serial: metodo.v, args: argumentos(`Serial.${metodo.v}`), linea: p.linea };
      }
      if (p.v === 'IrReceiver' || p.v === 'irReceiver' || p.v === 'IRReceiver') {
        if (p.v !== 'IrReceiver') throw new ErrorPrograma(`se escribe IrReceiver: I mayúscula, r minúscula y R mayúscula (escribiste ${p.v}).`, p.linea);
        esperar('.', 'después de IrReceiver va un punto. Ejemplo: IrReceiver.decode()');
        const m = ver();
        if (m.t !== 'id') throw new ErrorPrograma('después de IrReceiver. va begin, decode, resume o decodedIRData.', m.linea);
        tomar();
        if (m.v === 'decodedIRData') {
          esperar('.', 'después de decodedIRData va un punto y el dato. Ejemplo: IrReceiver.decodedIRData.command');
          const c = ver();
          if (c.t !== 'id') throw new ErrorPrograma('después de decodedIRData. va el dato: command, address, flags o protocol.', c.linea);
          tomar();
          if (!IR_CAMPOS[c.v]) {
            const parecido = Object.keys(IR_CAMPOS).find((k) => k.toLowerCase() === c.v.toLowerCase());
            if (parecido) throw new ErrorPrograma(`se escribe decodedIRData.${parecido}: las mayúsculas y minúsculas cuentan.`, c.linea);
            throw new ErrorPrograma(`decodedIRData no tiene ${c.v}. Tiene command (el código de la tecla), address, flags, protocol y decodedRawData.${sugerir(c.v, Object.keys(IR_CAMPOS))}`, c.linea);
          }
          if (es('(')) throw new ErrorPrograma(`decodedIRData.${c.v} es un dato, no lleva paréntesis.`, c.linea);
          return { clase: 'irDato', campo: c.v, linea: p.linea };
        }
        if (m.v === 'printIRResultShort' || m.v === 'printIRSendUsage' || m.v === 'printIRResultRawFormatted') {
          throw new ErrorPrograma(`IrReceiver.${m.v}(&Serial) no se puede usar en este editor. Para ver el código escribe Serial.println(IrReceiver.decodedIRData.command, HEX);`, m.linea);
        }
        if (!IR_METODOS[m.v]) {
          const parecido = Object.keys(IR_METODOS).find((k) => k.toLowerCase() === m.v.toLowerCase());
          if (parecido) throw new ErrorPrograma(`se escribe IrReceiver.${parecido}: las mayúsculas y minúsculas cuentan.`, m.linea);
          if (m.v === 'enableIRIn') throw new ErrorPrograma('enableIRIn es de la versión vieja de IRremote. En la versión 4 se escribe IrReceiver.begin(2, ENABLE_LED_FEEDBACK);', m.linea);
          throw new ErrorPrograma(`este editor no conoce IrReceiver.${m.v}. Entiende begin, decode, resume y decodedIRData.${sugerir(m.v, [...Object.keys(IR_METODOS), 'decodedIRData'])}`, m.linea);
        }
        if (!es('(')) throw new ErrorPrograma(`después de IrReceiver.${m.v} van paréntesis ( ).`, m.linea);
        return { clase: 'llamar', nombre: `IrReceiver.${m.v}`, ir: m.v, args: argumentos(`IrReceiver.${m.v}`), linea: p.linea };
      }
      if (p.v === 'F' && es('(')) {
        tomar();
        const t = ver();
        if (t.t !== 'texto') throw new ErrorPrograma('F( ) solo sirve con texto entre comillas. Ejemplo: F("Hola")', p.linea);
        tomar();
        esperar(')', 'después del texto de F( va el paréntesis ). Ejemplo: F("Hola")');
        return { clase: 'texto', valor: t.v, tipo: 'texto', linea: p.linea };
      }
      if (p.v === 'sizeof') {
        esperar('(', 'después de sizeof va un paréntesis. Ejemplo: sizeof(luces)');
        if (empiezaTipo()) {
          const t = leerTipo(); esperar(')');
          if (!BYTES[t.tipo]) throw new ErrorPrograma(`sizeof no funciona con ${t.tipo}.`, p.linea);
          return { clase: 'num', valor: BYTES[t.tipo], tipo: 'uint', linea: p.linea };
        }
        const valor = expresion(); esperar(')');
        return { clase: 'sizeof', valor, linea: p.linea };
      }
      if (es('(')) return { clase: 'llamar', nombre: p.v, args: argumentos(p.v), linea: p.linea };
      if (es('[')) {
        tomar();
        if (es(']')) throw new ErrorPrograma(`entre los corchetes va el número de casilla. Ejemplo: ${p.v}[0]`, p.linea);
        const indice = ternario(); // (sin "=" adentro: así a[1 = 2] avisa que falta el ])
        esperar(']', `falta cerrar el corchete ] después de ${p.v}[…`);
        if (es('[')) {
          // Tabla de dos dimensiones: nombre[fila][columna]
          tomar();
          if (es(']')) throw new ErrorPrograma(`entre los corchetes va el número de columna. Ejemplo: ${p.v}[0][1]`, p.linea);
          const indice2 = ternario();
          esperar(']', `falta cerrar el corchete ] después de ${p.v}[…][…`);
          if (es('[')) throw new ErrorPrograma('los arreglos de tres dimensiones no se pueden usar en este editor.', ver().linea);
          return { clase: 'indice', nombre: p.v, indice, indice2, linea: p.linea };
        }
        return { clase: 'indice', nombre: p.v, indice, linea: p.linea };
      }
      if (es('.')) {
        tomar();
        const metodo = ver();
        if (metodo.t !== 'id') throw new ErrorPrograma(`después de ${p.v}. va el nombre de la instrucción. Ejemplo: ${p.v}.write(90);`, metodo.linea);
        tomar();
        if (!es('(')) throw new ErrorPrograma(`después de ${p.v}.${metodo.v} van paréntesis ( ).`, metodo.linea);
        return { clase: 'llamar', nombre: `${p.v}.${metodo.v}`, objeto: p.v, metodo: metodo.v, args: argumentos(`${p.v}.${metodo.v}`), linea: p.linea };
      }
      return { clase: 'var', nombre: p.v, linea: p.linea };
    }
    if (p.t === 'fin') throw new ErrorPrograma('el programa se terminó antes de tiempo: falta completar la última instrucción.', anterior().linea);
    if (p.t === 'op' && p.v === ')') throw new ErrorPrograma('sobra un paréntesis ) o falta algo antes de él.', p.linea);
    if (p.t === 'op' && p.v === ';') throw new ErrorPrograma('falta un valor antes del punto y coma.', p.linea);
    throw new ErrorPrograma(`no entiendo ${describir(p)} aquí.`, p.linea);
  }

  return { programa };
}

// ---------- 3. Revisar nombres y tipos (como lo haría el compilador) ----------
function revisar(elementos, bibliotecas = new Set()) {
  const avisos = [];
  const funciones = {};
  // Arduino deja usar una función antes de escribirla (crea los prototipos solo).
  elementos.forEach((e) => {
    if (e.clase !== 'funcion' && e.clase !== 'prototipo') return;
    if (FUNCIONES[e.nombre]) throw new ErrorPrograma(`${e.nombre} ya es una función de Arduino: ponle otro nombre a la tuya.`, e.linea);
    const ya = funciones[e.nombre];
    if (ya && ya.cuerpo && e.clase === 'funcion') throw new ErrorPrograma(`la función ${e.nombre} está escrita dos veces.`, e.linea);
    if (!ya || e.clase === 'funcion') funciones[e.nombre] = e.clase === 'funcion' ? e : { ...e, cuerpo: null };
  });
  ['setup', 'loop'].forEach((f) => {
    const fn = funciones[f];
    if (!fn || !fn.cuerpo) {
      const parecida = Object.keys(funciones).find((k) => k.toLowerCase() === f);
      throw new ErrorPrograma(parecida
        ? `se escribe void ${f}() en minúsculas (escribiste ${parecida}).`
        : `falta la función void ${f}() { }. Todo programa de Arduino necesita setup y loop.`);
    }
    if (fn.parametros.length) throw new ErrorPrograma(`${f}() no lleva datos dentro de los paréntesis.`, fn.linea);
    if (fn.tipo !== 'void') throw new ErrorPrograma(`${f} debe ser void: void ${f}() { }`, fn.linea);
  });
  Object.values(funciones).forEach((f) => { if (!f.cuerpo) throw new ErrorPrograma(`la función ${f.nombre} se anunció pero no está escrita.`, f.linea); });

  const globales = new Map();
  const conocidos = (ambitos) => [
    ...Object.keys(CONSTANTES), ...Object.keys(FUNCIONES), ...Object.keys(funciones), 'Serial',
    ...ambitos.flatMap((a) => [...a.keys()]),
  ];
  let funcionActual = null;

  function buscar(nombre, ambitos) {
    for (let i = ambitos.length - 1; i >= 0; i--) if (ambitos[i].has(nombre)) return ambitos[i].get(nombre);
    return null;
  }

  /** Valor que ya se conoce antes de ejecutar (números, constantes y cuentas con ellos), o null. */
  function valorFijo(e) {
    if (e.clase === 'num') return e.valor;
    if (e.clase === 'var') {
      if (e.constante) return e.constante[1];
      return e.info && e.info.constante && e.info.valorFijo !== undefined ? e.info.valorFijo : null;
    }
    if (e.clase === 'sizeof') return e.bytes;
    if (e.clase === 'binario' && ['+', '-', '*', '/'].includes(e.op) && e.tipoCuenta !== 'float') {
      const a = valorFijo(e.izq); const b = valorFijo(e.der);
      if (a === null || b === null || (e.op === '/' && b === 0)) return null;
      return e.op === '+' ? a + b : e.op === '-' ? a - b : e.op === '*' ? a * b : Math.trunc(a / b);
    }
    return null;
  }

  function declarar(d, ambitos) {
    const ambito = ambitos[ambitos.length - 1];
    d.vars.forEach((v) => {
      if (ambito.has(v.nombre)) throw new ErrorPrograma(`la variable ${v.nombre} ya existe aquí: usa otro nombre.`, v.linea);
      if (constante(v.nombre) || FUNCIONES[v.nombre] || v.nombre === 'Serial') {
        throw new ErrorPrograma(`${v.nombre} ya es un nombre de Arduino: ponle otro nombre a tu variable.`, v.linea);
      }
      if (v.arreglo) { declararArreglo(d, v, ambitos); return; }
      const info = { tipo: d.tipo, constante: d.constante };
      if (v.inicial) {
        tipoDe(v.inicial, ambitos);
        revisarTexto(v.inicial);
        if (d.constante && d.tipo !== 'float') {
          const f = valorFijo(v.inicial);
          if (f !== null) info.valorFijo = ajustar(f, d.tipo);
        }
      }
      ambito.set(v.nombre, info);
    });
  }

  /** Un tamaño de arreglo: número entero fijo mayor que 0 (o una constante). */
  function tamanoFijo(expr, v, que, ambitos) {
    const t = tipoDe(expr, ambitos);
    revisarTexto(expr);
    const n = valorFijo(expr);
    const simple = que === 'tamaño del arreglo';
    if (n === null || t === 'float') {
      throw new ErrorPrograma(simple
        ? `el tamaño del arreglo ${v.nombre} debe ser un número entero fijo, o una constante (const int). Ejemplo: int ${v.nombre}[5];`
        : `el ${que} de ${v.nombre} debe ser un número entero fijo, o una constante (const int). Ejemplo: int ${v.nombre}[4][4];`, v.linea);
    }
    if (n <= 0) {
      throw new ErrorPrograma(simple
        ? `el arreglo ${v.nombre} necesita por lo menos 1 casilla (escribiste ${n}).`
        : `el ${que} de ${v.nombre} debe ser por lo menos 1 (escribiste ${n}).`, v.linea);
    }
    return n;
  }

  /** Tabla de dos dimensiones: revisa filas y columnas y la guarda "aplanada" (fila tras fila), como en la memoria. */
  function declararTabla(d, v, ambitos) {
    const a = v.arreglo;
    const nc = tamanoFijo(a.columnas, v, 'número de columnas', ambitos);
    let nf = a.tamano ? tamanoFijo(a.tamano, v, 'número de filas', ambitos) : null;
    if (a.renglones) {
      if (!a.renglones.length) throw new ErrorPrograma(`la tabla ${v.nombre} necesita por lo menos una fila de valores.`, v.linea);
      if (nf === null) nf = a.renglones.length;
      if (a.renglones.length > nf) throw new ErrorPrograma(`la tabla ${v.nombre} tiene ${nf} fila${nf === 1 ? '' : 's'}, pero le pusiste ${a.renglones.length}.`, v.linea);
      a.renglones.forEach((r, k) => {
        if (r.length > nc) throw new ErrorPrograma(`la fila ${k} de ${v.nombre} tiene ${r.length} valores y la tabla solo tiene ${nc} columna${nc === 1 ? '' : 's'}.`, r[0].linea);
      });
      // Lo que falta se llena con 0 (como en C++).
      const cero = { clase: 'num', valor: 0, tipo: 'int', linea: v.linea };
      a.valores = [];
      for (let f = 0; f < nf; f++) for (let c = 0; c < nc; c++) a.valores.push(a.renglones[f]?.[c] ?? cero);
    }
    a.filas = nf;
    a.numColumnas = nc;
    return { n: nf * nc, filas: nf, columnas: nc };
  }

  function declararArreglo(d, v, ambitos) {
    const tabla = v.arreglo.columnas ? declararTabla(d, v, ambitos) : null;
    const { tamano, valores } = v.arreglo;
    let n;
    if (tabla) n = tabla.n;
    else if (tamano) {
      n = tamanoFijo(tamano, v, 'tamaño del arreglo', ambitos);
    }
    if (valores) {
      valores.forEach((x) => {
        revisarTexto(x);
        if (tipoDe(x, ambitos) === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede guardar en un arreglo.', x.linea);
      });
      if (!valores.length && !tamano && !tabla) throw new ErrorPrograma(`el arreglo ${v.nombre} necesita por lo menos un valor entre las llaves.`, v.linea);
      if (tamano && valores.length > n && v.arreglo.texto !== undefined) {
        const largo = valores.length - 1;
        throw new ErrorPrograma(`el texto "${v.arreglo.texto}" tiene ${largo} letra${largo === 1 ? '' : 's'} y necesita ${largo + 1} casillas (una más para el 0 del final): ${v.nombre}[${n}] es muy chico. Escribe ${v.nombre}[] y el Arduino calcula el tamaño solo.`, v.linea);
      }
      if (tamano && valores.length > n) {
        throw new ErrorPrograma(`el arreglo ${v.nombre} tiene ${n} casilla${n === 1 ? '' : 's'}, pero le pusiste ${valores.length} valores.`, v.linea);
      }
      if (!tamano && !tabla) n = valores.length;
    }
    const bytes = n * BYTES[d.tipo];
    if (bytes > (esESP32() ? MAX_BYTES_ARREGLO_ESP32 : MAX_BYTES_ARREGLO)) {
      throw new ErrorPrograma(esESP32()
        ? `el arreglo ${v.nombre} ocuparía ${bytes} bytes: es demasiado grande. Hazlo más chico.`
        : `el arreglo ${v.nombre} ocuparía ${bytes} bytes y el Arduino UNO solo tiene 2048 bytes para todas sus variables. Hazlo más chico.`, v.linea);
    }
    v.arreglo.n = n;
    const info = { tipo: d.tipo, constante: d.constante, arreglo: true, tamano: n };
    if (tabla) { info.filas = tabla.filas; info.columnas = tabla.columnas; }
    if (d.constante && valores && d.tipo !== 'float') {
      const fijos = valores.map(valorFijo);
      if (fijos.every((f) => f !== null)) info.valoresFijos = fijos.map((f) => ajustar(f, d.tipo));
    }
    ambitos[ambitos.length - 1].set(v.nombre, info);
  }

  /**
   * Serial.print(clave) o lcd.print(clave) con un arreglo char: se muestra como texto (hasta el 0 del final).
   * Cambia el nodo a { clase: 'textoArreglo' } para que evaluar lo lea así.
   */
  function textoDeArreglo(a, ambitos) {
    if (a.clase !== 'var') return;
    const v = buscar(a.nombre, ambitos);
    if (v && v.arreglo && v.tipo === 'char') { a.clase = 'textoArreglo'; a.tipo = 'texto'; }
  }

  function revisarTexto(e) {
    if (e.tipo === 'texto') {
      throw new ErrorPrograma('el texto entre comillas solo se puede usar dentro de Serial.print o Serial.println (por ahora).', e.linea);
    }
  }

  function tipoDe(e, ambitos) {
    switch (e.clase) {
      case 'num': case 'texto': case 'textoArreglo': return e.tipo;
      case 'var': {
        if (constante(e.nombre)) { e.constante = constante(e.nombre); e.tipo = e.constante[0]; return e.tipo; }
        if (esESP32() && e.nombre in CONSTANTES_ESP32 && !buscar(e.nombre, ambitos)) {
          throw new ErrorPrograma(`${e.nombre} no existe en el ESP32: usa el número de GPIO (por ejemplo, analogRead(34)).`, e.linea);
        }
        const v = buscar(e.nombre, ambitos);
        if (!v && CONSTANTES_DHT[e.nombre]) {
          if (!bibliotecas.has('DHT')) throw new ErrorPrograma(`${e.nombre} es de la biblioteca del sensor: escribe #include <DHT.h> arriba.`, e.linea);
          e.constante = CONSTANTES_DHT[e.nombre]; e.tipo = e.constante[0]; return e.tipo;
        }
        if (!v && CONSTANTES_IR[e.nombre]) {
          if (!bibliotecas.has('IRremote')) throw new ErrorPrograma(`${e.nombre} es de la biblioteca del control remoto: escribe #include <IRremote.hpp> arriba.`, e.linea);
          e.constante = CONSTANTES_IR[e.nombre]; e.tipo = e.constante[0]; return e.tipo;
        }
        if (!v && CONSTANTES_OLED[e.nombre]) {
          if (!bibliotecas.has('Adafruit_SSD1306')) throw new ErrorPrograma(`${e.nombre} es de la biblioteca de la pantalla: escribe #include <Adafruit_SSD1306.h> arriba.`, e.linea);
          e.constante = CONSTANTES_OLED[e.nombre]; e.tipo = e.constante[0]; return e.tipo;
        }
        if (!v) {
          if (funciones[e.nombre] || FUNCIONES[e.nombre]) throw new ErrorPrograma(`a ${e.nombre} le faltan los paréntesis: ${e.nombre}( )`, e.linea);
          throw new ErrorPrograma(`no conozco «${e.nombre}»: no es una variable ni una palabra de Arduino.${sugerir(e.nombre, conocidos(ambitos))}`, e.linea);
        }
        if (v.dht) {
          throw new ErrorPrograma(`${e.nombre} es el sensor, no un número. Para leerlo usa ${e.nombre}.readTemperature() o ${e.nombre}.readHumidity().`, e.linea);
        }
        if (v.oled) {
          throw new ErrorPrograma(`${e.nombre} es la pantalla, no un número. Para escribir en ella usa ${e.nombre}.print(…) y ${e.nombre}.display();`, e.linea);
        }
        if (v.stepper) {
          throw new ErrorPrograma(`${e.nombre} es un motor paso a paso, no un número. Para moverlo usa ${e.nombre}.step(512);`, e.linea);
        }
        if (v.servo) {
          throw new ErrorPrograma(`${e.nombre} es un servo, no un número. Para moverlo usa ${e.nombre}.write(90); y para saber su ángulo, ${e.nombre}.read()`, e.linea);
        }
        if (v.arreglo) {
          throw new ErrorPrograma(`${e.nombre} es un arreglo: para usar uno de sus valores escribe el número de casilla entre corchetes, por ejemplo ${e.nombre}[0].`, e.linea);
        }
        e.tipo = v.tipo; e.info = v;
        return e.tipo;
      }
      case 'indice': {
        const v = buscar(e.nombre, ambitos);
        if (!v) {
          throw new ErrorPrograma(`no conozco el arreglo «${e.nombre}».${sugerir(e.nombre, conocidos(ambitos))}`, e.linea);
        }
        if (!v.arreglo) throw new ErrorPrograma(`${e.nombre} no es un arreglo: no lleva corchetes [ ].`, e.linea);
        if (v.columnas && !e.indice2) throw new ErrorPrograma(`${e.nombre} es una tabla de dos dimensiones: escribe la fila y la columna, por ejemplo ${e.nombre}[0][1].`, e.linea);
        if (!v.columnas && e.indice2) throw new ErrorPrograma(`${e.nombre} es un arreglo de una sola dimensión: lleva un solo número entre corchetes, por ejemplo ${e.nombre}[0].`, e.linea);
        for (const [ix, lim, que] of (v.columnas ? [[e.indice, v.filas, 'fila'], [e.indice2, v.columnas, 'columna']] : [[e.indice, v.tamano, 'casilla']])) {
          revisarTexto(ix);
          const ti = tipoDe(ix, ambitos);
          if (ti === 'float') throw new ErrorPrograma('el número de casilla de un arreglo debe ser entero (int), no float.', e.linea);
          if (ti === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no sirve como número de casilla.', e.linea);
          const f = valorFijo(ix);
          if (f !== null && (f < 0 || f >= lim)) {
            throw new ErrorPrograma(que === 'casilla'
              ? `el arreglo ${e.nombre} tiene ${lim} casilla${lim === 1 ? '' : 's'} (de la 0 a la ${lim - 1}): la casilla ${f} no existe.`
              : `la tabla ${e.nombre} tiene ${lim} ${que}s (de la 0 a la ${lim - 1}): la ${que} ${f} no existe.`, e.linea);
          }
        }
        e.tipo = v.tipo; e.info = v;
        return e.tipo;
      }
      case 'irDato':
        if (!bibliotecas.has('IRremote')) throw new ErrorPrograma('IrReceiver es de la biblioteca del control remoto: escribe #include <IRremote.hpp> arriba.', e.linea);
        e.tipo = IR_CAMPOS[e.campo];
        return e.tipo;
      case 'sizeof': {
        const x = e.valor;
        if (x.clase === 'var' && !constante(x.nombre)) {
          const v = buscar(x.nombre, ambitos);
          if (v && v.arreglo) { e.bytes = v.tamano * BYTES[v.tipo]; e.tipo = 'uint'; return e.tipo; }
        }
        revisarTexto(x);
        const t = tipoDe(x, ambitos);
        if (!BYTES[t]) throw new ErrorPrograma('sizeof no funciona con eso.', e.linea);
        e.bytes = BYTES[t];
        e.tipo = 'uint';
        return e.tipo;
      }
      case 'asignar': case 'incremento': {
        const t = tipoDe(e.destino, ambitos);
        if (e.destino.constante || (e.destino.info && e.destino.info.constante)) {
          throw new ErrorPrograma(e.destino.clase === 'indice'
            ? `${e.destino.nombre} es un arreglo constante: no se pueden cambiar sus valores.`
            : `${e.destino.nombre} es constante: no se puede cambiar su valor.`, e.linea);
        }
        if (e.clase === 'asignar') {
          revisarTexto(e.valor);
          const tv = tipoDe(e.valor, ambitos);
          if (tv === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede guardar en una variable.', e.linea);
          if (e.op === '%=' && (t === 'float' || tv === 'float')) throw new ErrorPrograma('% (residuo) solo funciona con números enteros.', e.linea);
          e.tipoCuenta = e.op === '=' ? t : tipoComun(t, tv);
        }
        e.tipo = t;
        return t;
      }
      case 'unario': {
        revisarTexto(e.valor);
        const t = tipoDe(e.valor, ambitos);
        if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor.', e.linea);
        e.tipo = e.op === '!' ? 'bool' : promover(t);
        return e.tipo;
      }
      case 'binario': {
        if (['==', '!='].includes(e.op)) {
          const txt = [e.izq, e.der].find((x) => x.clase === 'texto');
          if (txt) {
            throw new ErrorPrograma([...txt.valor].length === 1
              ? `para comparar una letra usa comillas sencillas: '${txt.valor}'. Con comillas dobles "${txt.valor}" es un texto y no se puede comparar así.`
              : 'un texto entre comillas no se puede comparar con == en este editor (en el Arduino compararía la memoria, no las letras): compara letra por letra con un arreglo char.', e.linea);
          }
        }
        revisarTexto(e.izq); revisarTexto(e.der);
        const a = tipoDe(e.izq, ambitos); const b = tipoDe(e.der, ambitos);
        if (a === 'void' || b === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar en una cuenta.', e.linea);
        if (e.op === '&&' || e.op === '||') { e.tipo = 'bool'; return e.tipo; }
        e.tipoCuenta = tipoComun(a, b);
        if (e.op === '%' && e.tipoCuenta === 'float') throw new ErrorPrograma('% (residuo) solo funciona con números enteros.', e.linea);
        if (['&', '|', '^'].includes(e.op) && e.tipoCuenta === 'float') throw new ErrorPrograma(`${e.op} (operación de bits) solo funciona con números enteros.`, e.linea);
        e.tipo = ['==', '!=', '<', '>', '<=', '>='].includes(e.op) ? 'bool' : e.tipoCuenta;
        return e.tipo;
      }
      case 'ternario': {
        tipoDe(e.cond, ambitos);
        const a = tipoDe(e.si, ambitos); const b = tipoDe(e.sino, ambitos);
        revisarTexto(e.si); revisarTexto(e.sino);
        e.tipo = tipoComun(a, b);
        return e.tipo;
      }
      case 'convertir': tipoDe(e.valor, ambitos); revisarTexto(e.valor); return e.tipo;
      case 'llamar': {
        if (e.serial) {
          const [mn, mx, , ayuda] = SERIAL[e.serial];
          if (e.args.length < mn || e.args.length > mx) throw new ErrorPrograma(ayuda, e.linea);
          e.args.forEach((a, i) => {
            if (i === 0) textoDeArreglo(a, ambitos);
            const t = tipoDe(a, ambitos);
            if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no hay nada que mostrar.', a.linea);
            if (i > 0) revisarTexto(a);
            if (e.serial === 'begin') revisarTexto(a);
          });
          return (e.tipo = 'void');
        }
        if (e.ir) {
          if (!bibliotecas.has('IRremote')) throw new ErrorPrograma('IrReceiver es de la biblioteca del control remoto: escribe #include <IRremote.hpp> arriba.', e.linea);
          const [mn, mx, tipo, ayuda] = IR_METODOS[e.ir];
          if (e.args.length < mn || e.args.length > mx) throw new ErrorPrograma(ayuda, e.linea);
          e.args.forEach((a) => { const t = tipoDe(a, ambitos); revisarTexto(a); if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar como dato.', a.linea); });
          return (e.tipo = tipo);
        }
        if (e.objeto === 'Wire' && !buscar('Wire', ambitos)) {
          if (!bibliotecas.has('Wire') && !bibliotecas.has('Adafruit_SSD1306')) throw new ErrorPrograma('Wire es de la biblioteca Wire.h: escribe #include <Wire.h> arriba.', e.linea);
          if (!['begin', 'setClock'].includes(e.metodo)) throw new ErrorPrograma(`este editor solo entiende Wire.begin() (la pantalla lo hace sola en begin).`, e.linea);
          e.args.forEach((a) => tipoDe(a, ambitos));
          return (e.tipo = 'void');
        }
        if (e.objeto) {
          const o = buscar(e.objeto, ambitos);
          if (!o) {
            if (e.objeto.toLowerCase() === 'serial') throw new ErrorPrograma(`se escribe Serial, con S mayúscula (escribiste ${e.objeto}).`, e.linea);
            throw new ErrorPrograma(`no conozco «${e.objeto}».${sugerir(e.objeto, conocidos(ambitos))} Si es un servo, escribe arriba de setup: Servo ${e.objeto};`, e.linea);
          }
          if (!o.servo && !o.stepper && !o.oled && !o.lcd && !o.dht && !o.keypad) throw new ErrorPrograma(`${e.objeto} es una variable, no un objeto: solo los servos, los motores paso a paso, las pantallas, el sensor DHT, el teclado y Serial llevan punto.`, e.linea);
          const tabla = o.servo ? SERVO : o.stepper ? STEPPER : o.oled ? OLED : o.lcd ? LCD : o.keypad ? KEYPAD : DHT_METODOS;
          const m = tabla[e.metodo];
          if (!m) {
            const parecido = Object.keys(tabla).find((k) => k.toLowerCase() === e.metodo.toLowerCase());
            if (parecido) throw new ErrorPrograma(`se escribe ${e.objeto}.${parecido}: las mayúsculas y minúsculas cuentan.`, e.linea);
            const que = o.servo ? 'un servo' : o.stepper ? 'un motor paso a paso' : o.oled ? 'la pantalla' : o.keypad ? 'el teclado' : 'el sensor DHT';
            if (o.lcd) throw new ErrorPrograma(`la pantalla LCD no entiende ${e.metodo} en este editor.${sugerir(e.metodo, Object.keys(tabla))} Entiende init, backlight, noBacklight, clear, home, setCursor, print, write, cursor, blink, display, noDisplay y scrollDisplayLeft/Right.`, e.linea);
            if (o.oled) throw new ErrorPrograma(`la pantalla no entiende ${e.metodo} en este editor.${sugerir(e.metodo, Object.keys(tabla))} Entiende begin, clearDisplay, display, setTextSize, setTextColor, setCursor, print, println y figuras (drawPixel, drawLine, drawRect, fillRect, drawCircle, fillCircle…).`, e.linea);
            throw new ErrorPrograma(`${que} no entiende ${e.metodo}. Entiende ${Object.keys(tabla).join(', ').replace(/, ([^,]*)$/, ' y $1')}.${sugerir(e.metodo, Object.keys(tabla))}`, e.linea);
          }
          const conTexto = (o.oled || o.lcd) && (e.metodo === 'print' || e.metodo === 'println');
          if (conTexto && e.args.length) textoDeArreglo(e.args[0], ambitos);
          e.args.forEach((a, i) => { const t = tipoDe(a, ambitos); if (!(conTexto && i === 0)) revisarTexto(a); if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar como dato.', a.linea); });
          if (e.args.length < m[0] || e.args.length > m[1]) throw new ErrorPrograma(`${e.objeto}.${m[3]}`, e.linea);
          if (e.metodo === 'attach' && e.args.length === 2) throw new ErrorPrograma(`attach lleva 1 dato (el pin) o 3 (pin, pulso mínimo y pulso máximo en µs). Ejemplo: ${e.objeto}.attach(9);`, e.linea);
          e.tipo = m[2];
          return e.tipo;
        }
        const nativa = FUNCIONES[e.nombre];
        const propia = funciones[e.nombre];
        if (!nativa && !propia && LEDC_VIEJO[e.nombre]) throw new ErrorPrograma(LEDC_VIEJO[e.nombre], e.linea);
        if (!nativa && !propia) {
          throw new ErrorPrograma(`no conozco la función «${e.nombre}».${sugerir(e.nombre, [...Object.keys(FUNCIONES), ...Object.keys(funciones)])}`, e.linea);
        }
        const tipos = e.args.map((a) => { const t = tipoDe(a, ambitos); revisarTexto(a); if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar como dato.', a.linea); return t; });
        if (nativa && SOLO_ESP32.has(e.nombre) && !esESP32()) {
          throw new ErrorPrograma(e.nombre === 'touchRead'
            ? 'touchRead solo existe en el ESP32: el Arduino UNO no tiene pines táctiles.'
            : `${e.nombre} solo existe en el ESP32. En el Arduino UNO se usa analogWrite en los pines con ~.`, e.linea);
        }
        if (nativa) {
          const [mn, mx, ret, ayuda] = nativa;
          if (e.args.length < mn || e.args.length > mx) throw new ErrorPrograma(ayuda, e.linea);
          e.tipo = ret || (e.nombre === 'abs' ? promover(tipos[0]) : tipos.reduce(tipoComun));
          return e.tipo;
        }
        if (e.args.length !== propia.parametros.length) {
          throw new ErrorPrograma(`${e.nombre} necesita ${propia.parametros.length} dato(s) y le pusiste ${e.args.length}.`, e.linea);
        }
        e.funcion = propia;
        e.tipo = propia.tipo;
        return e.tipo;
      }
      default: throw new ErrorPrograma('no entiendo esta parte.', e.linea);
    }
  }

  function revisarInstr(s, ambitos, enCiclo) {
    switch (s.clase) {
      case 'bloque': { const a = [...ambitos, new Map()]; s.instr.forEach((x) => revisarInstr(x, a, enCiclo)); break; }
      case 'vacia': break;
      case 'declaracion': declarar(s, ambitos); break;
      case 'expr':
        tipoDe(s.expr, ambitos);
        if (s.expr.clase === 'binario' && s.expr.op === '==') avisos.push({ linea: s.linea, mensaje: '¿Querías guardar un valor? Para guardar se usa un solo = (== solo compara).' });
        break;
      case 'if': case 'while': case 'dowhile': {
        tipoDe(s.cond, ambitos); revisarTexto(s.cond);
        if (s.cond.clase === 'asignar' && s.cond.op === '=') {
          avisos.push({ linea: s.linea, mensaje: 'en la condición hay un solo =, que GUARDA un valor. Para comparar se usa ==.' });
        }
        if (s.avisoVacio) avisos.push({ linea: s.avisoVacio, mensaje: `hay un ; justo después de ${s.clase === 'if' ? 'if (...)' : 'while (...)'}: así no hace nada. Quita ese punto y coma.` });
        if (s.clase === 'if') { revisarInstr(s.si, [...ambitos, new Map()], enCiclo); if (s.sino) revisarInstr(s.sino, [...ambitos, new Map()], enCiclo); }
        else revisarInstr(s.cuerpo, [...ambitos, new Map()], true);
        break;
      }
      case 'for': {
        const a = [...ambitos, new Map()];
        if (s.inicio) revisarInstr(s.inicio, a, enCiclo);
        if (s.cond) { tipoDe(s.cond, a); revisarTexto(s.cond); }
        if (s.paso) tipoDe(s.paso, a);
        if (s.avisoVacio) avisos.push({ linea: s.avisoVacio, mensaje: 'hay un ; justo después de for (...): así el ciclo no repite nada. Quita ese punto y coma.' });
        revisarInstr(s.cuerpo, [...a, new Map()], true);
        break;
      }
      case 'return': {
        if (s.valor) {
          revisarTexto(s.valor);
          tipoDe(s.valor, ambitos);
          if (funcionActual.tipo === 'void') throw new ErrorPrograma(`${funcionActual.nombre} es void: su return no lleva valor.`, s.linea);
        } else if (funcionActual.tipo !== 'void') {
          throw new ErrorPrograma(`${funcionActual.nombre} debe regresar un valor: return valor;`, s.linea);
        }
        break;
      }
      case 'break': case 'continue':
        if (!enCiclo) throw new ErrorPrograma(`${s.clase} solo se puede usar dentro de un for o un while.`, s.linea);
        break;
      default: throw new ErrorPrograma('no entiendo esta instrucción.', s.linea);
    }
  }

  elementos.forEach((e) => {
    if (e.clase === 'servo') {
      if (esESP32()) throw new ErrorPrograma('la biblioteca Servo.h es del Arduino y no funciona en el ESP32: mueve el servo con ledcAttach y ledcWrite (como en la práctica E8).', e.linea);
      if (!bibliotecas.has('Servo')) throw new ErrorPrograma('Servo es de la biblioteca Servo.h: escribe #include <Servo.h> en la primera línea del programa.', e.linea);
      e.vars.forEach((v) => {
        if (globales.has(v.nombre)) throw new ErrorPrograma(`ya hay algo que se llama ${v.nombre}: usa otro nombre para el servo.`, v.linea);
        if (constante(v.nombre) || FUNCIONES[v.nombre] || funciones[v.nombre] || v.nombre === 'Serial') {
          throw new ErrorPrograma(`${v.nombre} ya es un nombre de Arduino o de una función: ponle otro nombre al servo.`, v.linea);
        }
        globales.set(v.nombre, { servo: true });
      });
    }
    if (e.clase === 'dht') {
      if (!bibliotecas.has('DHT')) throw new ErrorPrograma('DHT es de la biblioteca del sensor de temperatura: escribe #include <DHT.h> en la primera línea del programa.', e.linea);
      if (globales.has(e.nombre)) throw new ErrorPrograma(`ya hay algo que se llama ${e.nombre}: usa otro nombre para el sensor.`, e.linea);
      if (constante(e.nombre) || FUNCIONES[e.nombre] || funciones[e.nombre] || e.nombre === 'Serial') {
        throw new ErrorPrograma(`${e.nombre} ya es un nombre de Arduino o de una función: ponle otro nombre al sensor.`, e.linea);
      }
      if (e.args.length < 2 || e.args.length > 3) throw new ErrorPrograma(`DHT ${e.nombre}( ) lleva 2 datos: el pin y el tipo de sensor. Ejemplo: DHT ${e.nombre}(4, DHT11);`, e.linea);
      e.args.forEach((a) => { const t = tipoDe(a, [globales]); revisarTexto(a); if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar como dato.', a.linea); });
      globales.set(e.nombre, { dht: true });
    }
    if (e.clase === 'keypad') {
      if (!bibliotecas.has('Keypad')) throw new ErrorPrograma('Keypad es de la biblioteca del teclado: escribe #include <Keypad.h> en la primera línea del programa.', e.linea);
      if (globales.has(e.nombre)) throw new ErrorPrograma(`ya hay algo que se llama ${e.nombre}: usa otro nombre para el teclado.`, e.linea);
      if (constante(e.nombre) || FUNCIONES[e.nombre] || funciones[e.nombre] || e.nombre === 'Serial') {
        throw new ErrorPrograma(`${e.nombre} ya es un nombre de Arduino o de una función: ponle otro nombre al teclado.`, e.linea);
      }
      const m = globales.get(e.mapa);
      if (!m) throw new ErrorPrograma(`no conozco la tabla «${e.mapa}»: escríbela arriba del teclado. Ejemplo: char ${e.mapa}[4][4] = { {'1', '2', '3', 'A'}, … };`, e.linea);
      if (!m.arreglo || !m.columnas || m.tipo !== 'char') throw new ErrorPrograma(`${e.mapa} debe ser una tabla de letras de dos dimensiones: char ${e.mapa}[4][4] = { {'1', '2', '3', 'A'}, … };`, e.linea);
      const pines = [[e.pf, 'filas'], [e.pc, 'columnas']].map(([n, que]) => {
        const a = globales.get(n);
        if (!a || !a.arreglo || a.columnas) throw new ErrorPrograma(`«${n}» debe ser el arreglo con los pines de las ${que}, escrito arriba. Ejemplo: byte ${n}[4] = {9, 8, 7, 6};`, e.linea);
        return a;
      });
      const nums = [e.nf, e.nc].map((x) => {
        const t = tipoDe(x, [globales]); revisarTexto(x);
        const v = valorFijo(x);
        if (v === null || t === 'float' || v <= 0) throw new ErrorPrograma('el número de filas y de columnas del teclado deben ser números fijos (o constantes), por ejemplo FILAS y COLUMNAS.', e.linea);
        return v;
      });
      if (nums[0] !== m.filas || nums[1] !== m.columnas) {
        throw new ErrorPrograma(`la tabla ${e.mapa} es de ${m.filas} × ${m.columnas} y al teclado le dices ${nums[0]} × ${nums[1]}: deben ser iguales.`, e.linea);
      }
      if (pines[0].tamano < nums[0]) throw new ErrorPrograma(`el teclado tiene ${nums[0]} filas pero ${e.pf} solo tiene ${pines[0].tamano} pines.`, e.linea);
      if (pines[1].tamano < nums[1]) throw new ErrorPrograma(`el teclado tiene ${nums[1]} columnas pero ${e.pc} solo tiene ${pines[1].tamano} pines.`, e.linea);
      globales.set(e.nombre, { keypad: true });
    }
    if (e.clase === 'lcd') {
      if (!bibliotecas.has('LiquidCrystal_I2C')) throw new ErrorPrograma('LiquidCrystal_I2C es de la biblioteca de la pantalla LCD: escribe #include <LiquidCrystal_I2C.h> arriba (con Wire.h).', e.linea);
      if (globales.has(e.nombre)) throw new ErrorPrograma(`ya hay algo que se llama ${e.nombre}: usa otro nombre para la pantalla.`, e.linea);
      if (constante(e.nombre) || FUNCIONES[e.nombre] || funciones[e.nombre] || e.nombre === 'Serial') {
        throw new ErrorPrograma(`${e.nombre} ya es un nombre de Arduino o de una función: ponle otro nombre a la pantalla.`, e.linea);
      }
      if (e.args.length !== 3) throw new ErrorPrograma(`LiquidCrystal_I2C ${e.nombre}( ) lleva 3 datos: la dirección, las columnas y las filas. Ejemplo: LiquidCrystal_I2C ${e.nombre}(0x27, 16, 2);`, e.linea);
      e.args.forEach((a) => { const t = tipoDe(a, [globales]); revisarTexto(a); if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar como dato.', a.linea); });
      globales.set(e.nombre, { lcd: true });
    }
    if (e.clase === 'oled') {
      if (!bibliotecas.has('Adafruit_SSD1306')) throw new ErrorPrograma('Adafruit_SSD1306 es de la biblioteca de la pantalla: escribe #include <Adafruit_SSD1306.h> arriba (con Wire.h y Adafruit_GFX.h).', e.linea);
      if (globales.has(e.nombre)) throw new ErrorPrograma(`ya hay algo que se llama ${e.nombre}: usa otro nombre para la pantalla.`, e.linea);
      if (constante(e.nombre) || FUNCIONES[e.nombre] || funciones[e.nombre] || e.nombre === 'Serial') {
        throw new ErrorPrograma(`${e.nombre} ya es un nombre de Arduino o de una función: ponle otro nombre a la pantalla.`, e.linea);
      }
      const [w, h, twi, rst] = e.args;
      if (e.args.length < 2 || e.args.length > 4) throw new ErrorPrograma(`Adafruit_SSD1306 ${e.nombre}( ) lleva el ancho, el alto, &Wire y el pin de reinicio. Ejemplo: Adafruit_SSD1306 ${e.nombre}(128, 64, &Wire, -1);`, e.linea);
      [w, h].forEach((a) => { if (a.clase !== 'wire') { tipoDe(a, [globales]); revisarTexto(a); } });
      if (w.clase === 'wire' || h.clase === 'wire' || valorFijo(w) !== 128 || valorFijo(h) !== 64) {
        throw new ErrorPrograma(`la pantalla de esta práctica es de 128 × 64 pixeles: escribe Adafruit_SSD1306 ${e.nombre}(128, 64, &Wire, -1);`, e.linea);
      }
      if (twi && twi.clase !== 'wire') throw new ErrorPrograma(`el tercer dato es &Wire (la pantalla usa los cables SDA y SCL): Adafruit_SSD1306 ${e.nombre}(128, 64, &Wire, -1);`, e.linea);
      if (rst) { if (rst.clase === 'wire') throw new ErrorPrograma('&Wire va en el tercer lugar.', e.linea); tipoDe(rst, [globales]); revisarTexto(rst); }
      globales.set(e.nombre, { oled: true });
    }
    if (e.clase === 'stepper') {
      if (!bibliotecas.has('Stepper')) throw new ErrorPrograma('Stepper es de la biblioteca Stepper.h: escribe #include <Stepper.h> en la primera línea del programa.', e.linea);
      if (globales.has(e.nombre)) throw new ErrorPrograma(`ya hay algo que se llama ${e.nombre}: usa otro nombre para el motor.`, e.linea);
      if (constante(e.nombre) || FUNCIONES[e.nombre] || funciones[e.nombre] || e.nombre === 'Serial') {
        throw new ErrorPrograma(`${e.nombre} ya es un nombre de Arduino o de una función: ponle otro nombre al motor.`, e.linea);
      }
      if (e.args.length !== 5) {
        throw new ErrorPrograma(e.args.length === 3 || e.args.length === 6
          ? `este editor solo entiende el motor de 4 cables: Stepper ${e.nombre}(pasos por vuelta, pin1, pin2, pin3, pin4);`
          : `Stepper ${e.nombre}( ) lleva 5 datos: los pasos por vuelta y los 4 pines. Ejemplo: Stepper ${e.nombre}(2048, 8, 10, 9, 11);`, e.linea);
      }
      e.args.forEach((a) => { const t = tipoDe(a, [globales]); revisarTexto(a); if (t === 'void') throw new ErrorPrograma('esa función no regresa ningún valor: no se puede usar como dato.', a.linea); });
      globales.set(e.nombre, { stepper: true });
    }
    if (e.clase === 'declaracion') declarar(e, [globales]);
    if (e.clase === 'funcion') {
      funcionActual = e;
      const params = new Map();
      e.parametros.forEach((p) => {
        if (params.has(p.nombre)) throw new ErrorPrograma(`el dato ${p.nombre} está repetido.`, p.linea);
        params.set(p.nombre, { tipo: p.tipo });
      });
      // Las variables globales que se escriban DESPUÉS de la función no se ven dentro de ella (como en C++).
      const vistas = new Map(globales);
      const locales = new Map();
      e.cuerpo.instr.forEach((x) => revisarInstr(x, [vistas, params, locales], false));
    }
  });
  return { funciones, avisos };
}

// ---------- 4. Ejecutar ----------
const SENAL_BREAK = { senal: 'break' };
const SENAL_CONTINUE = { senal: 'continue' };
const PASOS_POR_MS = 1000; // instrucciones sin delay que "cuestan" 1 ms (para no congelar la página)

function crearEjecutor(elementos, funciones, opciones = {}) {
  const alAviso = opciones.alAviso || (() => {});
  const avisados = new Set();
  const avisarUnaVez = (clave, linea, mensaje) => {
    if (avisados.has(clave)) return;
    avisados.add(clave);
    alAviso({ linea, mensaje });
  };
  let A = null;
  let pasos = 0;
  let serialListo = false;
  const modos = {};
  const globales = new Map();
  // Último nivel escrito en cada pin y cuándo subió o bajó (en µs): el sensor ultrasónico
  // necesita saber si TRIG dio un pulso de 10 µs antes de pulseIn.
  const niveles = {};
  const flancos = {};
  const ahoraUs = () => (A.micros ? A.micros() : A.millis() * 1000);
  const ledc = {}; // (ESP32) pin → { frecuencia, bits, duty } después de ledcAttach
  // Receptor infrarrojo (IRremote 4): pin de begin, si escucha, si falta resume() y los datos de la última señal.
  const ir = { pin: null, activo: false, pendiente: false, sinResume: 0, datos: {} };

  /**
   * Teclado (biblioteca Keypad). La simulación dice qué letra se apretó en el teclado de la práctica; con su lugar
   * (fila y columna) y los pines donde está conectada, se busca qué letra dice la tabla del programa. Así, si el
   * programa tiene la tabla o los pines cambiados, sale otra letra, como en el teclado real.
   */
  function leerTecla(e, o) {
    const L = e.linea;
    const s = A.sensor('teclado');
    if (typeof s !== 'string' || !s) return 0;
    const k = opciones.keypad;
    if (!k) { avisarUnaVez('kp-sin', L, 'en esta práctica no hay ningún teclado conectado: getKey() no recibe teclas.'); return 0; }
    let r = -1; let c = -1;
    k.mapa.forEach((fila, i) => { const j = fila.indexOf(s); if (j >= 0) { r = i; c = j; } });
    if (r < 0) return 0;
    const pinF = k.filas[r]; const pinC = k.columnas[c];
    const fi = o.pf.indexOf(pinF); const ci = o.pc.indexOf(pinC);
    if (fi < 0 || ci < 0) {
      avisarUnaVez(`kp-pin-${fi < 0 ? `f${pinF}` : `c${pinC}`}`, L, fi < 0
        ? `apretaste ${s}: su fila está conectada al pin ${pinF}, pero ese pin no está en los pines de las filas del programa. La biblioteca no ve esa tecla.`
        : `apretaste ${s}: su columna está conectada al pin ${pinC}, pero ese pin no está en los pines de las columnas del programa. La biblioteca no ve esa tecla.`);
      return 0;
    }
    return ajustar(o.mapa.valores[fi * o.nc + ci], 'char');
  }
  function* llamarKeypad(e, args, o) {
    switch (e.metodo) {
      case 'getKey': return leerTecla(e, o);
      case 'waitForKey':
        // Se queda esperando (sin hacer nada más) hasta que aprieten una tecla.
        for (;;) {
          const t = leerTecla(e, o);
          if (t) return t;
          yield A.delay(1);
        }
      default: return 0; // setDebounceTime, setHoldTime
    }
  }

  /** IrReceiver.begin / decode / resume / start / stop, como la biblioteca IRremote 4. */
  function llamarIr(e, args) {
    const L = e.linea;
    switch (e.ir) {
      case 'begin': {
        const pin = pinValido(args[0], L);
        ir.pin = pin; ir.activo = true; ir.pendiente = false;
        if (opciones.ir && pin !== opciones.ir.pin) {
          avisarUnaVez('ir-pin', L, `el receptor está conectado al pin ${opciones.ir.pin} y el programa escucha el pin ${pin}: no va a llegar ninguna señal.`);
        }
        return 0;
      }
      case 'start': ir.activo = ir.pin !== null; return 0;
      case 'stop': ir.activo = false; return 0;
      case 'resume': ir.pendiente = false; ir.sinResume = 0; return 0;
      case 'decode': {
        if (ir.pin === null) {
          avisarUnaVez('ir-begin', L, 'falta IrReceiver.begin(2, ENABLE_LED_FEEDBACK); en setup: el receptor todavía no escucha.');
          return 0;
        }
        if (ir.pendiente) {
          // Como la biblioteca real: sin resume(), decode() entrega la misma señal una y otra vez.
          if (++ir.sinResume >= 3) avisarUnaVez('ir-resume', L, 'falta IrReceiver.resume(); después de usar la señal: sin él, decode() entrega la misma tecla una y otra vez y ya no escucha teclas nuevas.');
          return 1;
        }
        if (!ir.activo || !opciones.ir || ir.pin !== opciones.ir.pin) return 0;
        const s = A.sensor('ir');
        if (!s || typeof s !== 'object') return 0;
        const command = s.command & 0xff;
        const address = (s.address ?? 0) & 0xffff;
        // decodedRawData como lo arma IRremote para NEC: dirección, dirección invertida, código y código invertido
        // (o la dirección de 16 bits, como en SAMSUNG), del byte más bajo al más alto.
        const dir16 = address > 0xff ? address : address | ((~address & 0xff) << 8);
        const raw = (dir16 | (command << 16) | ((~command & 0xff) << 24)) >>> 0;
        ir.datos = {
          command, address, flags: s.repetida ? 1 : 0, protocol: IR_PROTOCOLO[s.protocolo] ?? IR_PROTOCOLO.NEC,
          decodedRawData: raw, numberOfBits: 32, extra: 0,
        };
        ir.pendiente = true;
        ir.sinResume = 0;
        return 1;
      }
      default: return 0;
    }
  }

  function* contar() {
    if (++pasos >= PASOS_POR_MS) { pasos = 0; yield 1; }
  }

  const buscar = (nombre, ambitos) => {
    for (let i = ambitos.length - 1; i >= 0; i--) if (ambitos[i].has(nombre)) return ambitos[i].get(nombre);
    return null;
  };

  function pinValido(pin, linea, analogico) {
    if (esESP32()) {
      if (!Number.isInteger(pin) || pin < 0 || pin > 39 || [20, 24, 28, 29, 30, 31].includes(pin)) {
        throw new ErrorPrograma(`el GPIO ${pin} no existe en el ESP32 (van del 0 al 39, sin el 20, el 24 ni del 28 al 31).`, linea);
      }
      if (pin >= 6 && pin <= 11) throw new ErrorPrograma(`los GPIO 6 al 11 están conectados a la memoria del ESP32 (flash): si los usas, se traba. Usa otro pin.`, linea);
      return pin;
    }
    if (analogico && pin >= 0 && pin <= 5) return pin + 14;
    if (!Number.isInteger(pin) || pin < 0 || pin > 19) throw new ErrorPrograma(`el pin ${pin} no existe en el Arduino UNO (son del 0 al 13 y A0 a A5).`, linea);
    return pin;
  }

  function textoSerial(v, tipo, decimales) {
    if (tipo === 'texto') return v;
    if (tipo === 'char') { const b = v & 0xff; return b >= 32 && b < 127 ? String.fromCharCode(b) : '\ufffd'; }
    if (tipo === 'float') {
      if (Number.isNaN(v)) return 'nan';
      if (!Number.isFinite(v)) return 'inf';
      return v.toFixed(decimales === undefined ? 2 : Math.max(0, Math.min(10, decimales)));
    }
    // Con un entero, el segundo dato es la base: DEC (10), HEX (16), OCT (8) o BIN (2). Como Print.cpp,
    // en otra base que no sea 10 un número negativo sale como su versión de 32 bits sin signo (−1 → FFFFFFFF).
    const base = decimales === undefined || decimales < 2 || decimales > 36 ? 10 : decimales;
    if (base === 10) return String(v);
    return (v < 0 ? v >>> 0 : v).toString(base).toUpperCase();
  }

  function* llamarNativa(e, args, tipos) {
    const L = e.linea;
    switch (e.nombre) {
      case 'pinMode': {
        const pin = pinValido(args[0], L);
        const modo = MODOS[args[1]];
        if (!modo) throw new ErrorPrograma('el modo de pinMode debe ser OUTPUT, INPUT o INPUT_PULLUP.', L);
        if (esESP32() && ESP32_SOLO_ENTRADA.includes(pin)) {
          if (modo === 'OUTPUT') avisarUnaVez(`soloEntrada${pin}`, L, `el GPIO ${pin} solo puede ser entrada (del 34 al 39 no tienen salida): ahí no puedes prender un LED. Usa otro pin, por ejemplo el 23.`);
          if (modo === 'INPUT_PULLUP') avisarUnaVez(`sinPullup${pin}`, L, `los GPIO 34 a 39 no tienen resistencia interna: con INPUT_PULLUP el pin queda "al aire". Pon una resistencia de 10 kΩ a 3.3 V o usa otro pin.`);
        }
        modos[pin] = modo;
        A.pinMode(pin, A[modo]);
        return 0;
      }
      case 'digitalWrite': {
        const pin = pinValido(args[0], L);
        const soloEntrada = esESP32() && ESP32_SOLO_ENTRADA.includes(pin);
        if (soloEntrada) {
          avisarUnaVez(`soloEntrada${pin}`, L, `el GPIO ${pin} solo puede ser entrada (del 34 al 39 no tienen salida): digitalWrite no lo prende. Usa otro pin, por ejemplo el 23.`);
        } else if (modos[pin] !== 'OUTPUT') {
          avisarUnaVez(`dw${pin}`, L, esESP32()
            ? `usaste digitalWrite(${pin}, …) sin pinMode(${pin}, OUTPUT) en setup. En el ESP32 el pin no cambia: el LED no prende.`
            : `usaste digitalWrite(${pin}, …) sin pinMode(${pin}, OUTPUT) en setup. En el Arduino real el pin no da toda la corriente: un LED apenas brillaría.`);
        }
        const nivel = args[1] ? 1 : 0;
        if (nivel !== (niveles[pin] || 0)) {
          flancos[pin] = { ...flancos[pin], [nivel ? 'subida' : 'bajada']: ahoraUs() };
        }
        niveles[pin] = nivel;
        A.digitalWrite(pin, nivel);
        if ((soloEntrada || modos[pin] !== 'OUTPUT') && opciones.alPinDebil) opciones.alPinDebil(pin, args[1] ? 1 : 0);
        return 0;
      }
      case 'digitalRead': return A.digitalRead(pinValido(args[0], L));
      case 'analogWrite': {
        const pin = pinValido(args[0], L);
        if (args[1] < 0 || args[1] > 255) {
          avisarUnaVez(`awr${pin}`, L, `analogWrite acepta de 0 a 255 y aquí le diste ${args[1]}. Este editor lo recorta (a ${args[1] < 0 ? 0 : 255}), pero el Arduino real no: daría un brillo o una velocidad que no esperas. Usa map o constrain para no pasarte.`);
        }
        if (esESP32()) {
          // En el ESP32 (núcleo 3) analogWrite funciona en cualquier pin de salida.
          if (ESP32_SOLO_ENTRADA.includes(pin)) avisarUnaVez(`soloEntrada${pin}`, L, `el GPIO ${pin} solo puede ser entrada (del 34 al 39 no tienen salida): analogWrite no hace nada ahí.`);
          else A.analogWrite(pin, args[1]);
          return 0;
        }
        if (!PINES_PWM.has(pin)) {
          avisarUnaVez(`aw${pin}`, L, `el pin ${pin} no tiene ~ (PWM): analogWrite solo lo prende (128 o más) o lo apaga. Los pines con ~ son 3, 5, 6, 9, 10 y 11.`);
          A.digitalWrite(pin, args[1] >= 128 ? 1 : 0);
          return 0;
        }
        A.analogWrite(pin, args[1]);
        return 0;
      }
      case 'analogRead': {
        const pin = pinValido(args[0], L, true);
        if (esESP32()) {
          if (!ESP32_ADC.includes(pin)) {
            avisarUnaVez(`adc${pin}`, L, `el GPIO ${pin} no puede medir voltajes (no tiene ADC) y analogRead da 0. Usa uno de estos: 32 a 39, 4, 0, 2, 15, 13, 12, 14, 27, 25 o 26.`);
            return 0;
          }
          return A.analogRead(pin);
        }
        if (pin < 14) throw new ErrorPrograma(`analogRead solo funciona con los pines A0 a A5 (escribiste ${args[0]}).`, L);
        return A.analogRead(pin);
      }
      case 'ledcAttach': {
        const pin = pinValido(args[0], L);
        const [, frecuencia, bits] = args;
        if (ESP32_SOLO_ENTRADA.includes(pin)) {
          avisarUnaVez(`soloEntrada${pin}`, L, `el GPIO ${pin} solo puede ser entrada (del 34 al 39 no tienen salida): ahí no hay PWM.`);
          return 0;
        }
        if (bits < 1 || bits > 20 || frecuencia <= 0 || frecuencia * 2 ** bits > 80000000) {
          avisarUnaVez(`ledcMal${pin}`, L, bits < 1 || bits > 20
            ? `ledcAttach: los bits van de 1 a 20 y le diste ${bits}. No se pudo preparar el PWM (regresa false).`
            : `ledcAttach: con ${frecuencia} Hz y ${bits} bits no alcanza el reloj del ESP32 (frecuencia × 2^bits debe ser menor que 80 000 000). Baja la frecuencia o los bits.`);
          return 0;
        }
        ledc[pin] = { frecuencia, bits, duty: 0 };
        modos[pin] = 'OUTPUT';
        A.ledcAttach(pin, frecuencia, bits);
        return 1;
      }
      case 'ledcWrite': {
        const pin = pinValido(args[0], L);
        const c = ledc[pin];
        if (!c) {
          avisarUnaVez(`ledcSin${pin}`, L, `usaste ledcWrite(${pin}, …) sin ledcAttach(${pin}, frecuencia, bits) en setup: el pin no saca pulsos (regresa false).`);
          return 0;
        }
        const max = 2 ** c.bits - 1;
        let duty = Math.trunc(args[1]);
        if (duty < 0 || duty > max) {
          avisarUnaVez(`ledcRango${pin}`, L, `con ${c.bits} bits, el duty va de 0 a ${max} y aquí le diste ${duty}: se queda en ${duty < 0 ? 0 : max}.`);
          duty = Math.min(max, Math.max(0, duty));
        }
        c.duty = duty;
        A.ledcWrite(pin, duty);
        return 1;
      }
      case 'ledcRead': {
        const c = ledc[pinValido(args[0], L)];
        return c ? c.duty : 0;
      }
      case 'ledcDetach': {
        const pin = pinValido(args[0], L);
        if (!ledc[pin]) return 0;
        delete ledc[pin];
        A.digitalWrite(pin, 0); // deja de sacar pulsos
        return 1;
      }
      case 'isnan': return Number.isNaN(args[0]) ? 1 : 0;
      case 'isinf': return args[0] === Infinity || args[0] === -Infinity ? 1 : 0;
      case 'touchRead': {
        const pin = pinValido(args[0], L);
        if (!ESP32_TACTILES.includes(pin)) {
          avisarUnaVez(`touch${pin}`, L, `el GPIO ${pin} no es táctil y touchRead da 0. Los pines táctiles son 4, 0, 2, 15, 13, 12, 14, 27, 33 y 32 (T0 a T9).`);
          return 0;
        }
        return A.touchRead(pin);
      }
      case 'delay': {
        if (args[0] < 0) throw new ErrorPrograma('delay no acepta números negativos.', L);
        pasos = 0;
        if (args[0] > 0) yield A.delay(args[0]);
        return 0;
      }
      case 'delayMicroseconds': {
        if (args[0] < 0) throw new ErrorPrograma('delayMicroseconds no acepta números negativos.', L);
        pasos = 0;
        if (args[0] > 0) yield A.delay(args[0] / 1000);
        return 0;
      }
      case 'pulseIn': {
        const pin = pinValido(args[0], L);
        const nivel = args[1] ? 1 : 0;
        // Sin tercer dato, el Arduino espera hasta 1 segundo (1 000 000 µs).
        const limite = args.length > 2 ? args[2] : 1000000;
        if (limite < 0) throw new ErrorPrograma('el tiempo máximo de pulseIn no puede ser negativo.', L);
        let r = opciones.pulseIn ? opciones.pulseIn(pin, nivel, limite, { ahora: ahoraUs(), flancos }) : null;
        if (!r) {
          const us = A.pulseIn(pin, nivel);
          r = { us, espera: us > 0 ? us : limite };
        }
        let { us } = r;
        let espera = r.espera ?? us;
        // Si el pulso termina después del tiempo máximo, pulseIn se rinde y da 0 (como el real).
        if (us > 0 && espera > limite) { us = 0; espera = limite; }
        if (us === 0 && r.motivo) avisarUnaVez(`pulseIn${pin}-${r.clave || r.motivo}`, L, r.motivo);
        pasos = 0;
        if (espera > 0) yield A.delay(espera / 1000);
        return ajustar(Math.round(us), 'ulong');
      }
      case 'millis': return ajustar(A.millis(), 'ulong');
      case 'micros': return ajustar(ahoraUs(), 'ulong');
      case 'map': {
        if (args[2] === args[1]) throw new ErrorPrograma('en map, el segundo y el tercer dato no pueden ser iguales (sería dividir entre cero).', L);
        return ajustar(Math.trunc(((args[0] - args[1]) * (args[4] - args[3])) / (args[2] - args[1]) + args[3]), 'long');
      }
      case 'constrain': return Math.min(args[2], Math.max(args[1], args[0]));
      case 'min': return Math.min(args[0], args[1]);
      case 'max': return Math.max(args[0], args[1]);
      case 'abs': return Math.abs(args[0]);
      case 'random': {
        const [lo, hi] = args.length === 1 ? [0, args[0]] : args;
        if (hi <= lo) return lo;
        return lo + Math.floor(Math.random() * (hi - lo));
      }
      case 'randomSeed': return 0;
      case 'tone': A.tone(pinValido(args[0], L), args[1], args[2]); return 0;
      case 'noTone': A.noTone(pinValido(args[0], L)); return 0;
      default: throw new ErrorPrograma(`no sé ejecutar ${e.nombre}.`, L);
    }
  }

  /**
   * Métodos de un Servo, como la biblioteca Servo.h del UNO:
   * write(0..180) son grados; con 544 o más son microsegundos del pulso (544 µs = 0°, 2400 µs = 180°).
   * Hasta que se llama attach no salen pulsos y el servo no se mueve; al hacer attach va al último
   * ángulo que se le pidió (90° si no se le ha pedido ninguno).
   */
  function llamarServo(e, args, s) {
    const L = e.linea;
    const nombre = e.objeto;
    // Ángulo de un pulso, igual que read() de la biblioteca: map(pulso + 1, mín, máx, 0, 180).
    const aAngulo = (us) => Math.trunc(((us + 1 - s.min) * 180) / (s.max - s.min));
    const mover = () => {
      if (s.unido) s.sim.write(aAngulo(s.us));
      else if (s.sim) avisarUnaVez(`servo-detach-${nombre}`, L, `${nombre} está desconectado (detach): no recibe pulsos y no se mueve. Para moverlo otra vez, usa ${nombre}.attach(${s.pin}).`);
      else avisarUnaVez(`servo-sin-attach-${nombre}`, L, `usaste ${nombre}.${e.metodo} sin ${nombre}.attach(9) en setup: el servo no recibe pulsos y no se mueve.`);
    };
    switch (e.metodo) {
      case 'attach': {
        const pin = pinValido(args[0], L);
        if (args.length === 3) {
          if (args[1] >= args[2]) throw new ErrorPrograma(`en ${nombre}.attach, el pulso mínimo (${args[1]}) debe ser menor que el máximo (${args[2]}).`, L);
          s.min = args[1]; s.max = args[2];
          s.us = Math.min(s.max, Math.max(s.min, s.us));
        }
        if (!s.sim) s.sim = A.crearServo();
        s.sim.attach(pin);
        s.pin = pin; s.unido = true;
        modos[pin] = 'OUTPUT'; // attach pone el pin como salida
        s.sim.write(aAngulo(s.us));
        return s.indice;
      }
      case 'write': {
        let v = args[0];
        if (v < SERVO_MIN) {
          if (v < 0 || v > 180) {
            avisarUnaVez(`servo-rango-${nombre}`, L, `un servo va de 0 a 180 grados y aquí le diste ${v}: la biblioteca lo deja en ${v < 0 ? 0 : 180}.`);
            v = Math.min(180, Math.max(0, v));
          }
          s.us = Math.trunc(s.min + ((s.max - s.min) * Math.trunc(v)) / 180);
        } else {
          avisarUnaVez(`servo-us-${nombre}`, L, `${nombre}.write(${v}): con un número de ${SERVO_MIN} o más, write lo toma como microsegundos del pulso, no como grados.`);
          s.us = Math.min(s.max, Math.max(s.min, Math.trunc(v)));
        }
        mover();
        return 0;
      }
      case 'writeMicroseconds': {
        const v = args[0];
        if (v < s.min || v > s.max) {
          avisarUnaVez(`servo-us-rango-${nombre}`, L, `el pulso del servo va de ${s.min} a ${s.max} microsegundos y aquí le diste ${v}: la biblioteca lo recorta a ${v < s.min ? s.min : s.max}.`);
        }
        s.us = Math.min(s.max, Math.max(s.min, Math.trunc(v)));
        mover();
        return 0;
      }
      case 'read': return aAngulo(s.us);
      case 'readMicroseconds': return s.us;
      case 'attached': return s.unido ? 1 : 0;
      case 'detach': s.unido = false; return 0; // ya no manda pulsos: se queda donde está, sin fuerza
      default: throw new ErrorPrograma(`no sé ejecutar ${e.nombre}.`, L);
    }
  }

  /**
   * Métodos de un Stepper, como la biblioteca Stepper.h: setSpeed(rpm) fija la espera entre pasos
   * (60 000 000 / (pasos por vuelta × rpm) µs) y step(n) da n pasos y no regresa hasta terminar.
   */
  function* llamarStepper(e, args, m) {
    const L = e.linea;
    const nombre = e.objeto;
    if (e.metodo === 'setSpeed') {
      const rpm = Math.trunc(args[0]);
      if (rpm <= 0) throw new ErrorPrograma(`${nombre}.setSpeed necesita un número mayor que 0 (las vueltas por minuto). Con ${rpm}, la biblioteca dividiría entre cero.`, L);
      if (m.pasosVuelta === 2048 && rpm > 15) {
        avisarUnaVez(`stepper-rapido-${nombre}`, L, `el motor 28BYJ-48 da como máximo unas 15 vueltas por minuto. Con ${rpm}, el motor real se salta pasos o solo vibra (en este simulador sí gira).`);
      }
      m.rpm = rpm;
      m.sim.setSpeed(rpm);
      return 0;
    }
    // step(n): n es int, como en la biblioteca (step(40000) da la vuelta a negativo).
    const n = ajustar(args[0], 'int');
    if (m.rpm === null && n !== 0) {
      avisarUnaVez(`stepper-sin-velocidad-${nombre}`, L, `usaste ${nombre}.step sin ${nombre}.setSpeed(10) en setup: la biblioteca manda los pasos lo más rápido que puede y el motor real no alcanza a seguirlos (solo vibra). En este simulador sí gira.`);
    }
    pasos = 0;
    yield* m.sim.step(n);
    return 0;
  }

  /**
   * Sensor DHT, como la biblioteca DHT.h de Adafruit: lee de verdad como máximo cada 2 s (si se pide antes,
   * repite la lectura anterior); cada lectura nueva tarda unos 25 ms. Sin begin, la primera lectura llega hasta
   * los 2 s. Los bytes del DHT11 se interpretan según el tipo declarado (con DHT22 salen números raros).
   */
  function* llamarDht(e, args, d) {
    const L = e.linea;
    const nombre = e.objeto;
    const aF = (c) => c * 1.8 + 32;
    switch (e.metodo) {
      case 'begin':
        d.iniciado = true;
        d.ultima = A.millis() - 2000;
        return 0;
      case 'convertCtoF': return aF(args[0]);
      case 'convertFtoC': return (args[0] - 32) * 0.55555;
      case 'computeHeatIndex': {
        // Fórmula de la biblioteca (Rothfusz con ajustes), en Fahrenheit.
        const enF = args.length > 2 ? !!args[2] : true;
        const t = enF ? args[0] : aF(args[0]);
        const h = args[1];
        let hi = 0.5 * (t + 61.0 + (t - 68.0) * 1.2 + h * 0.094);
        if (hi > 79) {
          hi = -42.379 + 2.04901523 * t + 10.14333127 * h - 0.22475541 * t * h - 0.00683783 * t * t
            - 0.05481717 * h * h + 0.00122874 * t * t * h + 0.00085282 * t * h * h - 0.00000199 * t * t * h * h;
          if (h < 13 && t >= 80 && t <= 112) hi -= ((13 - h) * 0.25) * Math.sqrt((17 - Math.abs(t - 95)) * 0.05882);
          else if (h > 85 && t >= 80 && t <= 87) hi += ((h - 85) * 0.1) * ((87 - t) * 0.2);
        }
        return enF ? hi : (hi - 32) * 0.55555;
      }
      default: break;
    }
    // readTemperature(F, forzar) o readHumidity(forzar)
    const forzar = e.metodo === 'readTemperature' ? !!args[1] : !!args[0];
    if (!d.iniciado) avisarUnaVez(`dht-begin-${nombre}`, L, `falta ${nombre}.begin(); en setup: sin él, el sensor no responde en los primeros 2 segundos.`);
    const ahora = A.millis();
    if (forzar || ahora - d.ultima >= 2000) {
      d.ultima = ahora;
      d.lectura = yield* leerDht(d, L, nombre);
    }
    const r = d.lectura;
    if (!r) return NaN;
    if (e.metodo === 'readHumidity') return r.h;
    return args[0] ? aF(r.t) : r.t;
  }

  /** Una lectura del sensor: { t, h } o null si no contestó. */
  function* leerDht(d, L, nombre) {
    const s = opciones.dht;
    if (!s) {
      avisarUnaVez('dht-sin-sensor', L, 'en esta práctica no hay ningún sensor DHT conectado: la lectura sale nan.');
      return null;
    }
    if (d.pin !== s.pin) {
      avisarUnaVez(`dht-pin-${nombre}`, L, `el DHT11 está conectado al pin ${s.pin} y en el programa pusiste el ${d.pin}: no contesta y la lectura sale nan.`);
      yield A.delay(3); // espera la respuesta que nunca llega
      return null;
    }
    pasos = 0;
    yield A.delay(25); // la orden de inicio (20 ms) y los 40 bits
    const t = A.sensor('temperatura');
    const h = A.sensor('humedad');
    if (Number.isNaN(t) || Number.isNaN(h)) return null;
    // Los 4 bytes que manda un DHT11: humedad (entero, decimal) y temperatura (entero, decimal).
    const ht = Math.round(Math.abs(t) * 10);
    const b = [Math.trunc(h) & 0xff, Math.round((h % 1) * 10) & 0xff, Math.trunc(ht / 10) & 0x7f, (ht % 10) | (t < 0 ? 0x80 : 0)];
    switch (d.tipo) {
      case 11: case 12: {
        // Igual que DHT.cpp: el DHT11 marca el signo en el byte 3 y el DHT12 en el byte 2.
        let tt = b[2];
        if (d.tipo === 11 && (b[3] & 0x80)) tt = -1 - tt;
        tt += (b[3] & 0x0f) * 0.1;
        if (d.tipo === 12 && (b[2] & 0x80)) tt = -tt;
        return { t: ajustar(tt, 'float'), h: ajustar(b[0] + b[1] * 0.1, 'float') };
      }
      case 21: case 22: {
        if (d.tipo !== s.tipo) avisarUnaVez(`dht-tipo-${nombre}`, L, `el sensor de la práctica es un DHT11 y el programa dice DHT${d.tipo}: la biblioteca lee sus números de otra forma y salen valores raros.`);
        let tt = (((b[2] & 0x7f) << 8) | b[3]) * 0.1;
        if (b[2] & 0x80) tt = -tt;
        return { t: ajustar(tt, 'float'), h: ajustar(((b[0] << 8) | b[1]) * 0.1, 'float') };
      }
      default:
        avisarUnaVez(`dht-tipo-${nombre}`, L, `la biblioteca no conoce el tipo ${d.tipo}: usa DHT11 o DHT22.`);
        return null;
    }
  }

  /**
   * Métodos de la pantalla OLED (Adafruit_SSD1306): se dibuja en la memoria del Arduino y solo se ve
   * con display(). Sin begin no hay nada; begin sin dirección usa 0x3D (la pantalla de la práctica es 0x3C).
   */
  function llamarOled(e, args, o) {
    const L = e.linea;
    const nombre = e.objeto;
    const pant = A.oled;
    if (!pant) {
      avisarUnaVez('oled-sin-pantalla', L, 'en esta práctica no hay ninguna pantalla OLED conectada: no se verá nada.');
      return e.metodo === 'begin' ? 1 : e.metodo === 'width' ? 128 : e.metodo === 'height' ? 64 : 0;
    }
    if (e.metodo === 'begin') {
      const direccion = args.length > 1 ? args[1] : 0x3D;
      o.iniciada = true;
      o.direccionMala = direccion !== 0x3C;
      if (o.direccionMala) {
        avisarUnaVez('oled-direccion', L, args.length > 1
          ? `la pantalla de la práctica tiene la dirección 0x3C y aquí escribiste 0x${direccion.toString(16).toUpperCase()}: los mensajes no le llegan y se queda apagada.`
          : `sin la dirección, begin usa 0x3D para pantallas de 128 × 64, pero la de la práctica es 0x3C: escribe ${nombre}.begin(SSD1306_SWITCHCAPVCC, 0x3C)`);
      } else pant.begin();
      return 1; // la biblioteca solo regresa false si no hay memoria para el dibujo
    }
    if (e.metodo === 'width') return 128;
    if (e.metodo === 'height') return 64;
    if (!o.iniciada) {
      avisarUnaVez('oled-sin-begin', L, `usaste ${nombre}.${e.metodo} antes de ${nombre}.begin(SSD1306_SWITCHCAPVCC, 0x3C): la pantalla no está preparada y no se verá nada.`);
      return 0;
    }
    const n = args.map((v) => Math.trunc(v));
    switch (e.metodo) {
      case 'print': case 'println': {
        const txt = args.length ? textoSerial(args[0], e.args[0].tipo, args[1]) : '';
        if (e.metodo === 'print') pant.print(txt); else pant.println(txt);
        return 0;
      }
      case 'getCursorX': return pant.getCursorX ? pant.getCursorX() : 0;
      case 'getCursorY': return pant.getCursorY ? pant.getCursorY() : 0;
      case 'display':
        o.mostrada = true;
        if (!o.direccionMala) pant.display();
        return 0;
      default:
        if (typeof pant[e.metodo] === 'function') pant[e.metodo](...n);
        return 0;
    }
  }

  /**
   * Métodos de la pantalla LCD (LiquidCrystal_I2C): las letras llegan a A.lcd (lcd-sim.js), que se porta como
   * la pantalla real. Aquí solo se agregan avisos para entender lo que pasa.
   */
  function llamarLcd(e, args, o) {
    const L = e.linea;
    const nombre = e.objeto;
    const lcd = A.lcd;
    if (!lcd) {
      avisarUnaVez('lcd-sin-pantalla', L, 'en esta práctica no hay ninguna pantalla LCD conectada: no se verá nada.');
      return 0;
    }
    const hex = (n) => `0x${Number(n).toString(16).toUpperCase()}`;
    const m = e.metodo;
    if (m === 'init' || m === 'begin') {
      o.iniciada = true;
      const modulo = lcd.direccionDelModulo ? lcd.direccionDelModulo() : o.direccion;
      if (o.direccion !== modulo) {
        avisarUnaVez('lcd-direccion', L, `el módulo I2C de la práctica tiene la dirección ${hex(modulo)} y tu programa usa ${hex(o.direccion)}: no contesta y la pantalla se queda con los cuadritos.`);
      }
      lcd.init();
      return 0;
    }
    if (!o.iniciada && !['backlight', 'noBacklight', 'setBacklight'].includes(m)) {
      avisarUnaVez('lcd-sin-init', L, `usaste ${nombre}.${m} antes de ${nombre}.init(): la pantalla todavía no está preparada y no se verá nada.`);
    }
    switch (m) {
      case 'print': case 'println': {
        let n = 0;
        if (args.length) {
          const tipo = e.args[0].tipo;
          if (tipo === 'char') { lcd.write(args[0] & 0xff); n = 1; } else {
            const txt = textoSerial(args[0], tipo, args[1]);
            if (/[^\x20-\x7d]/.test(txt)) {
              avisarUnaVez('lcd-letras', L, 'la pantalla no tiene acentos, ñ ni °: esas letras salen raras. Para ° usa lcd.print((char)223); o lcd.write(223);');
            }
            n = lcd.print(txt);
          }
        }
        if (m === 'println') {
          avisarUnaVez('lcd-println', L, 'println manda también el "fin de línea" (los números 13 y 10), que en la pantalla salen como 2 letras raras y no bajan de fila. Usa print y setCursor(0, 1) para escribir abajo.');
          lcd.write(13); lcd.write(10); n += 2;
        }
        return n;
      }
      case 'write': lcd.write(Math.trunc(args[0]) & 0xff); return 1;
      case 'setCursor': {
        const [col, fila] = args.map((v) => Math.trunc(v));
        if (col < 0 || col > 15 || fila < 0 || fila > 1) {
          avisarUnaVez('lcd-cursor', L, `setCursor(${col}, ${fila}): la pantalla solo muestra las columnas 0 a 15 y las filas 0 y 1. Lo que escribas ahí no se va a ver.`);
        }
        lcd.setCursor(col, fila);
        return 0;
      }
      case 'setBacklight': lcd.setBacklight(args[0]); return 0;
      default:
        if (typeof lcd[m] === 'function') lcd[m]();
        return 0;
    }
  }

  function* evaluar(e, ambitos) {
    switch (e.clase) {
      case 'num': case 'texto': return e.valor;
      case 'textoArreglo': {
        // Las letras del arreglo hasta el 0 (como hace Serial.print con un char[]).
        const v = buscar(e.nombre, ambitos);
        let t = '';
        for (const b of v.valores) { if (b === 0) break; const c = b & 0xff; t += c >= 32 && c < 127 ? String.fromCharCode(c) : '\ufffd'; }
        return t;
      }
      case 'var': {
        if (e.constante) return e.constante[1];
        return buscar(e.nombre, ambitos).valor;
      }
      case 'indice': {
        const { celda, i } = yield* casilla(e, ambitos);
        return celda.valores[i];
      }
      case 'sizeof': return e.bytes;
      case 'irDato': return ajustar(ir.datos[e.campo] ?? 0, e.tipo);
      case 'asignar': {
        const lugar = yield* lugarDe(e.destino, ambitos);
        let v = yield* evaluar(e.valor, ambitos);
        if (e.op !== '=') v = operar(e.op[0], lugar.leer(), v, e.tipoCuenta, e.linea);
        return lugar.escribir(v);
      }
      case 'incremento': {
        const lugar = yield* lugarDe(e.destino, ambitos);
        const antes = lugar.leer();
        const despues = lugar.escribir(antes + (e.op === '++' ? 1 : -1));
        return e.antes ? despues : antes;
      }
      case 'unario': {
        const v = yield* evaluar(e.valor, ambitos);
        if (e.op === '!') return v ? 0 : 1;
        return ajustar(e.op === '-' ? -v : v, e.tipo);
      }
      case 'binario': {
        if (e.op === '&&') return (yield* evaluar(e.izq, ambitos)) ? ((yield* evaluar(e.der, ambitos)) ? 1 : 0) : 0;
        if (e.op === '||') return (yield* evaluar(e.izq, ambitos)) ? 1 : ((yield* evaluar(e.der, ambitos)) ? 1 : 0);
        const a = yield* evaluar(e.izq, ambitos);
        const b = yield* evaluar(e.der, ambitos);
        return operar(e.op, a, b, e.tipoCuenta, e.linea);
      }
      case 'ternario': return ajustar((yield* evaluar(e.cond, ambitos)) ? yield* evaluar(e.si, ambitos) : yield* evaluar(e.sino, ambitos), e.tipo);
      case 'convertir': return ajustar(yield* evaluar(e.valor, ambitos), e.tipo);
      case 'llamar': {
        const args = [];
        for (const a of e.args) args.push(yield* evaluar(a, ambitos));
        if (e.serial) {
          if (e.serial === 'begin') { serialListo = true; return 0; }
          if (!serialListo) {
            avisarUnaVez('serial', e.linea, 'usaste Serial.print sin Serial.begin(9600) en setup: en el Arduino real no saldría nada en el monitor serie.');
            return 0;
          }
          const txt = e.args.length ? textoSerial(args[0], e.args[0].tipo, args[1]) : '';
          if (e.serial === 'print') A.Serial.print(txt); else A.Serial.println(txt);
          return 0;
        }
        if (e.ir) return llamarIr(e, args);
        if (e.objeto) {
          const o = buscar(e.objeto, ambitos);
          if (!o) return 0; // Wire.begin(): la pantalla ya lo hace en begin
          if (o.oled) return llamarOled(e, args, o);
          if (o.lcd) return llamarLcd(e, args, o);
          if (o.dht) return yield* llamarDht(e, args, o);
          if (o.keypad) return yield* llamarKeypad(e, args, o);
          return o.servo ? llamarServo(e, args, o) : yield* llamarStepper(e, args, o);
        }
        if (FUNCIONES[e.nombre]) return yield* llamarNativa(e, args, e.args.map((a) => a.tipo));
        return yield* llamarPropia(e.funcion, args);
      }
      default: throw new ErrorPrograma('no sé evaluar esto.', e.linea);
    }
  }

  /** Casilla de un arreglo: revisa que exista (en el Arduino real, salirse del arreglo daña otra memoria sin avisar). */
  function* casilla(e, ambitos) {
    const celda = buscar(e.nombre, ambitos);
    if (e.indice2) {
      const f = yield* evaluar(e.indice, ambitos);
      const c = yield* evaluar(e.indice2, ambitos);
      const nf = celda.valores.length / celda.columnas;
      if (f < 0 || f >= nf || c < 0 || c >= celda.columnas) {
        throw new ErrorPrograma(`la tabla ${e.nombre} tiene ${nf} filas y ${celda.columnas} columnas (desde la 0) y pediste ${e.nombre}[${f}][${c}]. `
          + 'En el Arduino real no saldría ningún error: leería o cambiaría memoria que no es de la tabla y el programa haría cosas raras.', e.linea);
      }
      return { celda, i: f * celda.columnas + c };
    }
    const i = yield* evaluar(e.indice, ambitos);
    if (i < 0 || i >= celda.valores.length) {
      const n = celda.valores.length;
      throw new ErrorPrograma(`el arreglo ${e.nombre} tiene ${n} casilla${n === 1 ? '' : 's'} (de la 0 a la ${n - 1}) y pediste la casilla ${i}. `
        + 'En el Arduino real no saldría ningún error: leería o cambiaría memoria que no es del arreglo y el programa haría cosas raras.', e.linea);
    }
    return { celda, i };
  }
  /** Dónde se guarda un valor: una variable o una casilla de un arreglo. */
  function* lugarDe(destino, ambitos) {
    if (destino.clase === 'indice') {
      const { celda, i } = yield* casilla(destino, ambitos);
      return {
        leer: () => celda.valores[i],
        escribir: (v) => { celda.valores[i] = ajustar(v, celda.tipo); return celda.valores[i]; },
      };
    }
    const celda = buscar(destino.nombre, ambitos);
    return {
      leer: () => celda.valor,
      escribir: (v) => { celda.valor = ajustar(v, celda.tipo); return celda.valor; },
    };
  }

  function operar(op, a, b, tipo, linea) {
    const fl = tipo === 'float';
    if (['==', '!=', '<', '>', '<=', '>='].includes(op)) {
      a = ajustar(a, tipo); b = ajustar(b, tipo);
      switch (op) {
        case '==': return a === b ? 1 : 0;
        case '!=': return a !== b ? 1 : 0;
        case '<': return a < b ? 1 : 0;
        case '>': return a > b ? 1 : 0;
        case '<=': return a <= b ? 1 : 0;
        default: return a >= b ? 1 : 0;
      }
    }
    a = ajustar(a, tipo); b = ajustar(b, tipo);
    switch (op) {
      case '+': return ajustar(a + b, tipo);
      case '-': return ajustar(a - b, tipo);
      case '*': return ajustar(fl ? a * b : Number(BigInt(a) * BigInt(b) % (2n ** 64n)), tipo);
      case '/':
        if (fl) return ajustar(a / b, tipo);
        if (b === 0) throw new ErrorPrograma('dividiste entre cero. En el Arduino real el resultado sería basura.', linea);
        return ajustar(Math.trunc(a / b), tipo);
      case '%':
        if (b === 0) throw new ErrorPrograma('sacaste el residuo (%) entre cero.', linea);
        return ajustar(a % b, tipo);
      // Operaciones de bits (enteros de hasta 32 bits: caben en las de JavaScript).
      case '&': return ajustar(a & b, tipo);
      case '|': return ajustar(a | b, tipo);
      case '^': return ajustar(a ^ b, tipo);
      default: throw new ErrorPrograma(`no sé hacer ${op}.`, linea);
    }
  }

  function* declarar(d, ambito, ambitos) {
    for (const v of d.vars) {
      if (v.arreglo) {
        const valores = new Array(v.arreglo.n).fill(0);
        if (v.arreglo.valores) {
          for (let k = 0; k < v.arreglo.valores.length; k++) valores[k] = ajustar(yield* evaluar(v.arreglo.valores[k], ambitos), d.tipo);
        }
        ambito.set(v.nombre, { valores, tipo: d.tipo, columnas: v.arreglo.numColumnas || 0 });
        continue;
      }
      const valor = v.inicial ? yield* evaluar(v.inicial, ambitos) : 0;
      ambito.set(v.nombre, { valor: ajustar(valor, d.tipo), tipo: d.tipo });
    }
  }

  // Regresa undefined, SENAL_BREAK, SENAL_CONTINUE o { senal: 'return', valor }.
  function* ejecutar(s, ambitos) {
    yield* contar();
    switch (s.clase) {
      case 'bloque': {
        const a = [...ambitos, new Map()];
        for (const x of s.instr) { const r = yield* ejecutar(x, a); if (r) return r; }
        return undefined;
      }
      case 'vacia': return undefined;
      case 'declaracion': yield* declarar(s, ambitos[ambitos.length - 1], ambitos); return undefined;
      case 'expr': yield* evaluar(s.expr, ambitos); return undefined;
      case 'if': {
        if (yield* evaluar(s.cond, ambitos)) return yield* ejecutar(s.si, [...ambitos, new Map()]);
        if (s.sino) return yield* ejecutar(s.sino, [...ambitos, new Map()]);
        return undefined;
      }
      case 'while': case 'dowhile': {
        let primera = s.clase === 'dowhile';
        while (primera || (yield* evaluar(s.cond, ambitos))) {
          primera = false;
          const r = yield* ejecutar(s.cuerpo, [...ambitos, new Map()]);
          if (r === SENAL_BREAK) break;
          if (r && r.senal === 'return') return r;
          yield* contar();
        }
        return undefined;
      }
      case 'for': {
        const a = [...ambitos, new Map()];
        if (s.inicio) {
          if (s.inicio.clase === 'declaracion') yield* declarar(s.inicio, a[a.length - 1], a);
          else yield* evaluar(s.inicio.expr, a);
        }
        while (!s.cond || (yield* evaluar(s.cond, a))) {
          const r = yield* ejecutar(s.cuerpo, [...a, new Map()]);
          if (r === SENAL_BREAK) break;
          if (r && r.senal === 'return') return r;
          if (s.paso) yield* evaluar(s.paso, a);
          yield* contar();
        }
        return undefined;
      }
      case 'return': return { senal: 'return', valor: s.valor ? yield* evaluar(s.valor, ambitos) : 0 };
      case 'break': return SENAL_BREAK;
      case 'continue': return SENAL_CONTINUE;
      default: throw new ErrorPrograma('no sé ejecutar esta instrucción.', s.linea);
    }
  }

  let profundidad = 0;
  function* llamarPropia(f, args) {
    if (profundidad >= 200) {
      throw new ErrorPrograma(`la función ${f.nombre} se llama a sí misma demasiadas veces: el Arduino se quedaría sin memoria.`, f.linea);
    }
    profundidad++;
    const ambito = new Map();
    f.parametros.forEach((p, i) => ambito.set(p.nombre, { valor: ajustar(args[i], p.tipo), tipo: p.tipo }));
    try {
      const r = yield* ejecutar(f.cuerpo, [globales, ambito]);
      if (r && r.senal === 'return') return f.tipo === 'void' ? 0 : ajustar(r.valor, f.tipo);
      return 0;
    } finally {
      profundidad--;
    }
  }

  return {
    *setup(arduino) {
      PLACA = opciones.placa || 'arduino';
      A = arduino;
      // Primero las variables globales y los servos, en el orden en que están escritos.
      let servos = 0;
      for (const e of elementos) {
        if (e.clase === 'declaracion') yield* declarar(e, globales, [globales]);
        if (e.clase === 'oled') globales.set(e.nombre, { oled: true, iniciada: false, direccionMala: false });
        if (e.clase === 'lcd') {
          // Como el constructor de la biblioteca: solo guarda la dirección y el tamaño (todavía no habla con la pantalla).
          const v = [];
          for (const a of e.args) v.push(Math.trunc(yield* evaluar(a, [globales])));
          globales.set(e.nombre, { lcd: true, direccion: v[0], iniciada: false });
          if (A.lcd) A.lcd.conectar(v[0], v[1], v[2]);
          if (v[1] !== 16 || v[2] !== 2) avisarUnaVez('lcd-tamano', e.linea, `la pantalla de la práctica es de 16 columnas y 2 filas: escribe LiquidCrystal_I2C ${e.nombre}(0x${v[0].toString(16).toUpperCase()}, 16, 2);`);
        }
        if (e.clase === 'keypad') {
          // Como makeKeymap: el teclado guarda la tabla de letras y los pines de filas y columnas.
          const nf = Math.trunc(yield* evaluar(e.nf, [globales]));
          const nc = Math.trunc(yield* evaluar(e.nc, [globales]));
          const pf = globales.get(e.pf).valores.slice(0, nf);
          const pc = globales.get(e.pc).valores.slice(0, nc);
          [...pf, ...pc].forEach((p) => pinValido(p, e.linea));
          globales.set(e.nombre, { keypad: true, mapa: globales.get(e.mapa), pf, pc, nf, nc });
        }
        if (e.clase === 'dht') {
          const v = [];
          for (const a of e.args) v.push(Math.trunc(yield* evaluar(a, [globales])));
          pinValido(v[0], e.linea);
          globales.set(e.nombre, { dht: true, pin: v[0], tipo: v[1], iniciado: false, ultima: 0, lectura: null });
        }
        if (e.clase === 'stepper') {
          const v = [];
          for (const a of e.args) v.push(Math.trunc(yield* evaluar(a, [globales])));
          const [pasosVuelta, ...pinesM] = v;
          if (pasosVuelta <= 0) throw new ErrorPrograma(`el primer dato de Stepper ${e.nombre}( ) son los pasos por vuelta y debe ser mayor que 0 (el 28BYJ-48 da 2048).`, e.linea);
          pinesM.forEach((p) => { pinValido(p, e.linea); modos[p] = 'OUTPUT'; });
          if (new Set(pinesM).size < 4) throw new ErrorPrograma(`los 4 pines de Stepper ${e.nombre}( ) deben ser distintos.`, e.linea);
          globales.set(e.nombre, { stepper: true, pasosVuelta, rpm: null, sim: A.crearStepper(pasosVuelta, ...pinesM) });
        }
        if (e.clase === 'servo') {
          // Pulso inicial: 1500 µs; la biblioteca lo reporta como 1502 (readMicroseconds) y 93° (read).
          e.vars.forEach((v) => globales.set(v.nombre, { servo: true, indice: servos++, us: 1502, min: SERVO_MIN, max: SERVO_MAX, unido: false, sim: null }));
        }
      }
      yield* llamarPropia(funciones.setup, []);
    },
    *loop(arduino) {
      PLACA = opciones.placa || 'arduino';
      A = arduino;
      yield* llamarPropia(funciones.loop, []);
    },
  };
}

/**
 * Revisa el programa completo. Si tiene un error lanza ErrorPrograma (con .linea).
 * @returns {{ avisos: {linea:number, mensaje:string}[], crear: (op?) => { setup, loop } }}
 */
export function prepararPrograma(texto, op = {}) {
  PLACA = op.placa === 'esp32' ? 'esp32' : 'arduino';
  const placa = PLACA;
  const { piezas, defines, bibliotecas } = separar(String(texto));
  const elementos = crearParser(expandirDefines(piezas, defines)).programa();
  const { funciones, avisos } = revisar(elementos, bibliotecas);
  return {
    avisos,
    /**
     * @param {{ alAviso?: Function, alPinDebil?: Function, pulseIn?: Function }} [op]
     *   pulseIn(pin, nivel, limiteUs, { ahora, flancos }) → { us, espera, motivo?, clave? } | null
     *   us: lo que regresa pulseIn (0 = no hubo pulso); espera: µs que tarda en regresar;
     *   motivo: por qué no hubo pulso (sale como aviso); flancos[pin] = { subida, bajada } en µs.
     */
    crear: (op) => crearEjecutor(elementos, funciones, { ...op, placa }),
  };
}

export const _paraPruebas = { ajustar, tipoComun, NOMBRE_TIPO };
