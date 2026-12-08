// ==========================================================
// Práctica E4. Pantalla OLED: texto y lectura del DHT11 (I2C, bibliotecas Adafruit_SSD1306 y DHT).
// ESP32 como en E1 (filas b e i; 3V3 en la columna 2, GND en la 3, GPIO 21 en la 12, GPIO 22 en la 15, GPIO 4 en la 6).
// OLED acostada con sus pines en j20 (GND), j21 (VCC), j22 (SCL) y j23 (SDA); la pantalla queda hacia enfrente.
//   j3 → f20 (GND) · j2 → g21 (VCC) · j15 (GPIO 22) → h22 (SCL) · j12 (GPIO 21) → i23 (SDA)
// DHT11 (módulo) en e26 (S), e27 (+) y e28 (−), con la rejilla hacia enfrente.
//   j6 (GPIO 4) → b26 · h21 (3V3 de la OLED) → c27 · i20 (GND de la OLED) → d28
// ==========================================================

export default {
  id: 'e4',
  editable: true, // se puede programar en editor.html?p=e4
  placa: 'esp32',
  numero: 'E4',
  titulo: 'Pantalla OLED',
  objetivo: 'Escribir texto en una pantalla OLED y mostrar en ella la temperatura y la humedad del DHT11.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Pantalla OLED 0.96" I2C de 4 pines (128 × 64, SSD1306)', ficha: null },
    { cantidad: 1, nombre: 'Sensor DHT11 en módulo de 3 pines (de la práctica E3)', ficha: null },
    { cantidad: 7, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);
    const oled = M.oledModulo();
    M.colocarEn(oled, 'GND', hoyo('j', 20), 3 * MM);
    const dht = M.dht11Modulo();
    M.colocarEn(dht, 'S', hoyo('e', 26), 3 * MM);
    return {
      pb, esp, oled, dht,
      cableGnd: M.cable(hoyo('j', 3), hoyo('f', 20), 'negro', { altura: 8 * MM }),
      cable3v3: M.cable(hoyo('j', 2), hoyo('g', 21), 'rojo', { altura: 12 * MM }),
      cableScl: M.cable(hoyo('j', 15), hoyo('h', 22), 'amarillo', { altura: 6 * MM }),
      cableSda: M.cable(hoyo('j', 12), hoyo('i', 23), 'azul', { altura: 9 * MM }),
      dhtDatos: M.cable(hoyo('j', 6), hoyo('b', 26), 'verde', { altura: 22 * MM }),
      dht3v3: M.cable(hoyo('h', 21), hoyo('c', 27), 'rojo', { altura: 14 * MM }),
      dhtGnd: M.cable(hoyo('i', 20), hoyo('d', 28), 'negro', { altura: 10 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Coloca la pantalla OLED con sus pines en j20, j21, j22 y j23 y la pantalla hacia enfrente. Lee las letras de tu pantalla: deben quedar GND, VCC, SCL, SDA en ese orden (algunas traen VCC y GND al revés: entonces cambia esos dos cables).', piezas: ['oled'], nuevo: 'OLED: GND, VCC, SCL, SDA' },
    { texto: 'Energía de la pantalla: une j3 (GND del ESP32) con f20 (GND de la OLED) y j2 (3V3) con g21 (VCC).', piezas: ['cableGnd', 'cable3v3'], nuevo: 'GND y 3V3' },
    { texto: 'Datos de la pantalla (I2C): une j15 (D22, GPIO 22) con h22 (SCL) y j12 (D21, GPIO 21) con i23 (SDA).', piezas: ['cableScl', 'cableSda'], nuevo: 'SCL → 22 · SDA → 21' },
    { texto: 'Coloca el DHT11 en e26 (S), e27 (+) y e28 (−), con la rejilla hacia enfrente.', piezas: ['dht'], nuevo: 'DHT11' },
    { texto: 'El 3V3 del ESP32 solo tiene un hoyo libre, así que el DHT11 toma la energía de las columnas de la OLED: une h21 (3V3) con c27 (+) e i20 (GND) con d28 (−).', piezas: ['dht3v3', 'dhtGnd'], nuevo: 'Energía del DHT11' },
    { texto: 'Une j6 (D4, GPIO 4) con b26 (S, datos del DHT11).', piezas: ['dhtDatos'], nuevo: 'GPIO 4 → S' },
    { texto: 'Instala las bibliotecas "Adafruit SSD1306" (acepta "Adafruit GFX") y "DHT sensor library" desde Herramientas → Administrar bibliotecas. Sube el programa: primero verás "Hola!" y luego la temperatura y la humedad.', piezas: [] },
  ],

  codigo: {
    archivo: 'e4_oled_dht11.ino',
    bloques: [
      {
        titulo: 'Bibliotecas y objetos',
        explicacion: 'La pantalla habla con el ESP32 por I2C: solo 2 cables de datos (SDA y SCL) que en el ESP32 son los GPIO 21 y 22.',
        lineas: [
          ['// Práctica E4: pantalla OLED con la temperatura y la humedad', ''],
          ['// OLED I2C: SDA al GPIO 21 y SCL al GPIO 22. DHT11: S al GPIO 4.', ''],
          ['// Bibliotecas: "Adafruit SSD1306" (con "Adafruit GFX") y "DHT sensor library".', ''],
          ['', ''],
          ['#include <Wire.h>              // comunicación I2C', 'Wire es la biblioteca de I2C, la "plática" de 2 cables entre el ESP32 y la pantalla.'],
          ['#include <Adafruit_GFX.h>      // letras y figuras', 'GFX sabe dibujar letras, líneas y rectángulos.'],
          ['#include <Adafruit_SSD1306.h>  // la pantalla OLED', 'SSD1306 es el chip que controla esta pantalla.'],
          ['#include <DHT.h>', 'La biblioteca del sensor, como en E3.'],
          ['', ''],
          ['Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);  // 128 × 64 pixeles', 'Creamos la pantalla: 128 pixeles de ancho y 64 de alto, conectada por Wire (I2C). El -1 dice que no usa pin de reinicio.'],
          ['DHT dht(4, DHT11);', 'El DHT11 en el GPIO 4.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación y saludo: setup()',
        explicacion: 'Encendemos la pantalla, escribimos un saludo grande y lo dejamos 2 segundos.',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(115200);', ''],
          ['  dht.begin();', ''],
          ['  if (!pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {  // 0x3C = su dirección I2C', 'begin enciende la pantalla. 0x3C es su "dirección": así la encuentra el ESP32 entre otras cosas conectadas a I2C. ! significa "no": si NO arranca…'],
          ['    Serial.println("No encuentro la pantalla. Revisa SDA (21) y SCL (22).");', '…avisa por el monitor serie.'],
          ['    while (true) { }  // se queda aquí para siempre', 'Un ciclo que nunca termina: sin pantalla no tiene caso seguir.'],
          ['  }', ''],
          ['  pantalla.clearDisplay();  // borra todo', 'Borra lo que hubiera en la memoria de la pantalla.'],
          ['  pantalla.setTextColor(SSD1306_WHITE);', 'Letras de color "prendido" (en estas pantallas, blanco o azul).'],
          ['  pantalla.setTextSize(3);  // letra grande', 'Tamaño 3: cada letra mide 18 × 24 pixeles (el tamaño 1 mide 6 × 8).'],
          ['  pantalla.setCursor(20, 20);  // x = 20, y = 20', 'El cursor es donde empieza a escribir: 20 pixeles desde la izquierda y 20 desde arriba.'],
          ['  pantalla.println("Hola!");', 'Escribe el saludo. La letra de la pantalla no tiene acentos, ñ ni ¡.'],
          ['  pantalla.display();  // ahora sí se ve', 'Todo lo anterior se dibuja en la memoria; display() lo manda a la pantalla de un jalón.'],
          ['  delay(2000);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Mostrar los datos: loop()',
        explicacion: 'Cada 2 segundos: leer el sensor, borrar, dibujar el título, una línea y los números, y mostrar.',
        lineas: [
          ['void loop() {', ''],
          ['  float temperatura = dht.readTemperature();', 'Igual que en E3.'],
          ['  float humedad = dht.readHumidity();', ''],
          ['', ''],
          ['  pantalla.clearDisplay();', 'Borramos para no escribir encima de lo anterior.'],
          ['  pantalla.setTextSize(1);', 'Letra chica para el título.'],
          ['  pantalla.setCursor(0, 0);', 'Esquina de arriba a la izquierda.'],
          ['  pantalla.println("Estacion del clima");', ''],
          ['  pantalla.drawLine(0, 12, 127, 12, SSD1306_WHITE);  // una raya', 'Dibuja una línea de (0, 12) a (127, 12): de orilla a orilla, debajo del título.'],
          ['', ''],
          ['  pantalla.setTextSize(2);', 'Letra mediana para los números.'],
          ['  pantalla.setCursor(0, 20);', ''],
          ['  if (isnan(temperatura) || isnan(humedad)) {', 'Si el sensor no contestó…'],
          ['    pantalla.println("Error DHT");', '…lo dice en la pantalla.'],
          ['  } else {', ''],
          ['    pantalla.print(temperatura, 0);  // sin decimales', 'El 0 pide 0 decimales: escribe 24 en lugar de 24.00.'],
          ['    pantalla.println(" C");', 'C de grados Celsius.'],
          ['    pantalla.setCursor(0, 42);', 'Bajamos al segundo renglón.'],
          ['    pantalla.print(humedad, 0);', ''],
          ['    pantalla.println(" %");', ''],
          ['  }', ''],
          ['  pantalla.display();', 'Mostramos todo junto.'],
          ['  delay(2000);', 'El DHT11 mide cada 2 segundos.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.Serial.begin(115200);
      const o = A.oled;
      o.begin();
      o.clearDisplay();
      o.setTextColor();
      o.setTextSize(3);
      o.setCursor(20, 20);
      o.println('Hola!');
      o.display();
      yield A.delay(2000);
    },
    *loop(A) {
      const o = A.oled;
      const temperatura = A.sensor('temperatura');
      const humedad = A.sensor('humedad');
      o.clearDisplay();
      o.setTextSize(1);
      o.setCursor(0, 0);
      o.println('Estacion del clima');
      o.drawLine(0, 12, 127, 12);
      o.setTextSize(2);
      o.setCursor(0, 20);
      if (Number.isNaN(temperatura) || Number.isNaN(humedad)) {
        o.println('Error DHT');
      } else {
        o.print(temperatura, 0);
        o.println(' C');
        o.setCursor(0, 42);
        o.print(humedad, 0);
        o.println(' %');
      }
      o.display();
      yield A.delay(2000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": la pantalla dice "Hola!" 2 segundos y luego muestra la temperatura y la humedad, que se actualizan cada 2 segundos. Cambia el clima con los deslizadores.',
    pines: [[21, 'SDA (OLED)'], [22, 'SCL (OLED)'], [4, 'DHT11 (datos)']],
    enfoque: ['oled', 'dht'],
    oled: { pieza: 'oled' },
    controles: [
      { tipo: 'deslizador', id: 'temp', etiqueta: 'Temperatura del aire', min: 0, max: 50, valor: 24, formato: (v) => `${v} °C` },
      { tipo: 'deslizador', id: 'hum', etiqueta: 'Humedad del aire', min: 20, max: 90, valor: 55, formato: (v) => `${v} %` },
      { tipo: 'boton', id: 'suelto', etiqueta: 'Mantén presionado para desconectar el cable del DHT11', alCambiar: (si, p) => { p.dhtDatos.visible = !si; } },
    ],
    leerSensor: (nombre, estado) => {
      if (estado.suelto) return NaN;
      return nombre === 'temperatura' ? Math.round(estado.temp) : Math.round(estado.hum);
    },
    textoPin: (pin, estado, arduino) => {
      if (pin === 21 || pin === 22) return arduino ? 'I2C: platicando con la pantalla' : 'sin usar todavía';
      if (pin === 4) return estado.suelto ? 'desconectado: no responde' : `el DHT11 manda ${Math.round(estado.temp)} °C y ${Math.round(estado.hum)} %`;
      return null;
    },
    reiniciar(p) { p.dhtDatos.visible = true; },
  },

  preguntas: [
    {
      pregunta: '¿Para qué sirve pantalla.display()?',
      opciones: ['Para borrar la pantalla', 'Para mandar a la pantalla todo lo que se dibujó en la memoria', 'Para cambiar el tamaño de la letra'],
      correcta: 1,
      explicacion: 'print, drawLine y los demás dibujan en la memoria. Hasta que llamas display() se ve en la pantalla.',
    },
    {
      pregunta: 'En el ESP32, ¿qué GPIO son SDA y SCL para I2C?',
      opciones: ['SDA = 21 y SCL = 22', 'SDA = 2 y SCL = 4', 'SDA = 34 y SCL = 35'],
      correcta: 0,
      explicacion: 'Son los pines de I2C que usa Wire si no le dices otros. En la placa dicen D21 y D22.',
    },
    {
      pregunta: 'Con setTextSize(2), ¿cuánto mide cada letra?',
      opciones: ['6 × 8 pixeles', '12 × 16 pixeles', '128 × 64 pixeles'],
      correcta: 1,
      explicacion: 'El tamaño 1 mide 6 × 8 pixeles; el 2, el doble: 12 × 16. Por eso en 128 pixeles caben 10 letras de tamaño 2.',
    },
  ],
  reto: {
    texto: 'Agrega a la pantalla una barra que crezca con la temperatura: vacía con 0 °C y llena con 50 °C.',
    pista: 'Dibuja el marco con pantalla.drawRect(0, 58, 128, 6, SSD1306_WHITE); y el relleno con pantalla.fillRect(0, 58, map(temperatura, 0, 50, 0, 128), 6, SSD1306_WHITE); antes de display().',
  },
};
