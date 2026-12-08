// ==========================================================
// Práctica E3. Temperatura y humedad con DHT11 en el monitor serie (biblioteca DHT, float, isnan).
// ESP32 como en E1 (filas b e i, D23 en la columna 16; 3V3 en la columna 2 y GND en la 3).
// Módulo DHT11 de 3 pines en la orilla de enfrente: S en j20, + en j21 y − en j22, con la rejilla hacia afuera.
//   j6 (GPIO 4) → f20 (S, datos) · j2 (3V3) → g21 (+) · j3 (GND) → h22 (−)
// ==========================================================

export default {
  id: 'e3',
  editable: true, // se puede programar en editor.html?p=e3
  placa: 'esp32',
  numero: 'E3',
  titulo: 'Temperatura y humedad con DHT11',
  objetivo: 'Leer la temperatura y la humedad del aire con el sensor DHT11 y mostrarlas en el monitor serie.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor DHT11 en módulo de 3 pines (S, +, −)', ficha: null },
    { cantidad: 3, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);
    const dht = M.dht11Modulo();
    M.colocarEn(dht, 'S', hoyo('j', 20), 3 * MM);
    return {
      pb, esp, dht,
      cableDatos: M.cable(hoyo('j', 6), hoyo('f', 20), 'verde', { altura: 10 * MM }),
      cable3v3: M.cable(hoyo('j', 2), hoyo('g', 21), 'rojo', { altura: 14 * MM }),
      cableGnd: M.cable(hoyo('j', 3), hoyo('h', 22), 'negro', { altura: 6 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Coloca el módulo DHT11 en la orilla de enfrente con la rejilla azul hacia afuera: S en j20, + en j21 y − en j22. Si tu DHT11 tiene 4 patitas y no trae plaquita, pon además una resistencia de 10 kΩ entre DATA y 3V3 (la 3.ª patita no se usa).', piezas: ['dht'], nuevo: 'DHT11: S, +, −' },
    { texto: 'Une j2 (columna del pin 3V3) con g21 (el + del sensor). El DHT11 funciona con 3.3 V.', piezas: ['cable3v3'], nuevo: '3V3 → +' },
    { texto: 'Une j3 (columna del GND) con h22 (el − del sensor).', piezas: ['cableGnd'], nuevo: 'GND → −' },
    { texto: 'Une j6 (columna del D4, GPIO 4) con f20 (la S, la señal de datos).', piezas: ['cableDatos'], nuevo: 'GPIO 4 → S (datos)' },
    { texto: 'En el IDE instala la biblioteca: Herramientas → Administrar bibliotecas, busca "DHT sensor library" de Adafruit e instálala (acepta instalar también "Adafruit Unified Sensor"). Sube el programa y abre el monitor serie a 115200 baudios.', piezas: [] },
  ],

  codigo: {
    archivo: 'e3_dht11_monitor.ino',
    bloques: [
      {
        titulo: 'Biblioteca y sensor',
        explicacion: 'El DHT11 manda la temperatura y la humedad en "clave" por un solo cable. La biblioteca DHT sabe leer esa clave.',
        lineas: [
          ['// Práctica E3: temperatura y humedad con DHT11', ''],
          ['// Módulo DHT11: S al GPIO 4, + a 3V3 y − a GND.', ''],
          ['// Biblioteca: "DHT sensor library" de Adafruit.', ''],
          ['', ''],
          ['#include <DHT.h>', 'Agrega la biblioteca del sensor (como la de Servo en la práctica A7).'],
          ['', ''],
          ['const int PIN_DHT = 4;  // la S del módulo va al GPIO 4', 'El cable de datos (S) está en el GPIO 4.'],
          ['DHT dht(PIN_DHT, DHT11);  // un sensor DHT11 en ese pin', 'Creamos el sensor y le decimos en qué pin está y que es un DHT11 (también existe el DHT22).'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(115200);', 'Monitor serie a 115200 baudios.'],
          ['  dht.begin();  // arranca el sensor', 'Prepara el pin y el sensor para empezar a medir.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir y mostrar: loop()',
        explicacion: 'Cada 2 segundos pedimos la humedad y la temperatura. Si algo sale mal, avisamos.',
        lineas: [
          ['void loop() {', ''],
          ['  delay(2000);  // el DHT11 es lento: una medida cada 2 segundos', 'El DHT11 tarda en medir. Si le pides datos más seguido, repite el valor anterior o falla.'],
          ['', ''],
          ['  float humedad = dht.readHumidity();         // en %', 'Humedad relativa: qué tanta agua (vapor) hay en el aire, de 20 % a 90 %.'],
          ['  float temperatura = dht.readTemperature();  // en °C', 'Temperatura en grados Celsius, de 0 a 50 °C.'],
          ['', ''],
          ['  if (isnan(humedad) || isnan(temperatura)) {  // ¿falló la lectura?', 'isnan pregunta si el valor "no es un número" (falló la lectura). || significa "o": basta con que falle una.'],
          ['    Serial.println("No se pudo leer el DHT11. Revisa los cables.");', 'Mensaje para saber que hay un problema (casi siempre, un cable flojo).'],
          ['    return;  // vuelve a empezar el loop', 'return termina esta vuelta del loop sin imprimir datos falsos.'],
          ['  }', ''],
          ['', ''],
          ['  Serial.print("Temperatura: ");', ''],
          ['  Serial.print(temperatura);', 'Escribe el número con 2 decimales, por ejemplo 24.00.'],
          ['  Serial.print(" °C   Humedad: ");', ''],
          ['  Serial.print(humedad);', ''],
          ['  Serial.println(" %");', 'Al final, el signo de porcentaje y cambio de renglón.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.Serial.begin(115200);
    },
    *loop(A) {
      yield A.delay(2000);
      const humedad = A.sensor('humedad');
      const temperatura = A.sensor('temperatura');
      if (Number.isNaN(humedad) || Number.isNaN(temperatura)) {
        A.Serial.println('No se pudo leer el DHT11. Revisa los cables.');
        return;
      }
      A.Serial.print('Temperatura: ');
      A.Serial.print(temperatura.toFixed(2));
      A.Serial.print(' °C   Humedad: ');
      A.Serial.print(humedad.toFixed(2));
      A.Serial.println(' %');
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y espera 2 segundos: el monitor serie muestra la temperatura y la humedad. Cambia el clima con los deslizadores, o desconecta el cable de datos para ver el mensaje de error.',
    pines: [[4, 'DHT11 (datos)']],
    enfoque: ['esp', 'dht'],
    controles: [
      { tipo: 'deslizador', id: 'temp', etiqueta: 'Temperatura del aire', min: 0, max: 50, valor: 24, formato: (v) => `${v} °C` },
      { tipo: 'deslizador', id: 'hum', etiqueta: 'Humedad del aire', min: 20, max: 90, valor: 55, formato: (v) => `${v} %` },
      { tipo: 'boton', id: 'suelto', etiqueta: 'Mantén presionado para desconectar el cable de datos', alCambiar: (si, p) => { p.cableDatos.visible = !si; } },
    ],
    // El DHT11 entrega números enteros (sin decimales).
    leerSensor: (nombre, estado) => {
      if (estado.suelto) return NaN;
      return nombre === 'temperatura' ? Math.round(estado.temp) : Math.round(estado.hum);
    },
    textoPin: (pin, estado) => (pin === 4
      ? (estado.suelto ? 'desconectado: no responde' : `el DHT11 manda ${Math.round(estado.temp)} °C y ${Math.round(estado.hum)} %`)
      : null),
    reiniciar(p) { p.cableDatos.visible = true; },
  },

  preguntas: [
    {
      pregunta: '¿Por qué el programa espera 2 segundos entre cada medida?',
      opciones: ['Porque el DHT11 es lento y necesita tiempo para medir', 'Para ahorrar batería del celular', 'Porque el ESP32 es lento'],
      correcta: 0,
      explicacion: 'El DHT11 solo puede dar una medida nueva cada 1 o 2 segundos.',
    },
    {
      pregunta: 'En el monitor serie aparece "No se pudo leer el DHT11". ¿Qué revisas primero?',
      opciones: ['Los cables del sensor, sobre todo el de datos (S)', 'Que el LED azul esté prendido', 'Que la temperatura sea mayor de 30 °C'],
      correcta: 0,
      explicacion: 'Si el sensor no contesta, la biblioteca regresa "no es un número" (NaN). Casi siempre es un cable flojo o en el pin equivocado.',
    },
    {
      pregunta: '¿Qué guarda una variable float?',
      opciones: ['Solo números enteros', 'Números con decimales, como 24.5', 'Texto'],
      correcta: 1,
      explicacion: 'readTemperature y readHumidity regresan float, aunque el DHT11 solo mida enteros (por eso sale 24.00).',
    },
  ],
  reto: {
    texto: 'Haz una alarma de calor: si la temperatura pasa de 30 °C, que el LED azul de la placa (GPIO 2) se prenda y el monitor serie diga "¡Hace calor!".',
    pista: 'En setup agrega pinMode(2, OUTPUT);. Después de leer: if (temperatura > 30) { digitalWrite(2, HIGH); Serial.println("¡Hace calor!"); } else { digitalWrite(2, LOW); }',
  },
};
