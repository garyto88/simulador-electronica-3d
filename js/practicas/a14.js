// ==========================================================
// Práctica A14. Planta inteligente: sensor de humedad de suelo capacitivo (v1.2) y pantalla OLED I2C.
// En el UNO, I2C usa A4 (SDA) y A5 (SCL).
// Protoboard:
//   5V → inf+ 1 · GND (abajo) → inf- 1
//   OLED con sus pines en j20 (GND), j21 (VCC), j22 (SCL), j23 (SDA); la pantalla queda hacia enfrente
//   g20 → inf- 11 · h21 → inf+ 10 · f22 → A5 (SCL) · f23 → A4 (SDA)
// Sensor clavado en la maceta (a la derecha): VCC → inf+ 25 · GND → inf- 25 · AOUT → A0
// Con más agua, el sensor capacitivo da MENOS voltaje: SECO > MOJADO.
// ==========================================================

const SECO = 520;    // lectura con la tierra seca (cada alumno la cambia por la suya)
const MOJADO = 280;  // lectura con la tierra recién regada
const MINIMO = 30;   // % abajo del cual hay que regar
// El sensor "real" de la simulación (casi igual a la calibración del código, como si ya se hubiera calibrado).
const SECO_REAL = 525, MOJADO_REAL = 275;

/** Lectura de A0 con la tierra a cierta humedad (0 a 100 %). */
export function lecturaSuelo(humedad, ruido = 0) {
  const h = Math.max(0, Math.min(100, humedad)) / 100;
  return Math.round(SECO_REAL - h * (SECO_REAL - MOJADO_REAL)) + ruido;
}

function ruidoActual(ahora = performance.now()) {
  const n = Math.floor(ahora / 900);
  const f = Math.abs(Math.sin(n * 78.233) * 43758.5453) % 1;
  return f < 0.25 ? -1 : f > 0.75 ? 1 : 0;
}

function describir(h) {
  if (h < 15) return 'muy seca';
  if (h < MINIMO) return 'seca';
  if (h < 70) return 'húmeda';
  if (h < 90) return 'mojada';
  return 'encharcada';
}

/** Lo que calcula el programa (igual que en el .ino, con la división entera de map). */
export function porcentaje(lectura) {
  const m = Math.trunc(((lectura - SECO) * (100 - 0)) / (MOJADO - SECO) + 0);
  return Math.min(100, Math.max(0, m));
}

export default {
  id: 'a14',
  editable: true, // se puede programar en editor.html?p=a14
  placa: 'arduino',
  numero: 'A14',
  titulo: 'Planta inteligente',
  objetivo: 'Medir la humedad de la tierra de una maceta y mostrar en una pantalla OLED el porcentaje y si la planta necesita agua.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor de humedad de suelo capacitivo v1.2 (con su cable de 3 hilos)', ficha: null },
    { cantidad: 1, nombre: 'Pantalla OLED 0.96" I2C de 4 pines (128 × 64, SSD1306)', ficha: null },
    { cantidad: 1, nombre: 'Maceta con tierra y una planta (y un vaso con agua para regarla)', ficha: null },
    { cantidad: 9, nombre: 'Cables macho–macho (6 para el circuito y 3 para alargar el cable del sensor)', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const oled = M.oledModulo();
    M.colocarEn(oled, 'GND', hoyo('j', 20), 3 * MM);

    const maceta = M.maceta();
    maceta.position.set(122 * MM, 0, 0);
    const sensor = M.sensorHumedadSuelo();
    // Clavado en la tierra hasta poco antes de la línea blanca.
    sensor.position.set(108 * MM, maceta.userData.alturaTierra - 58 * MM, -6 * MM);
    sensor.updateMatrix();
    const pinSensor = (n) => sensor.userData.pines[n].clone().applyMatrix4(sensor.matrix);

    return {
      uno, pb, oled, maceta, sensor,
      cable5v: M.cable(pinUno('5V'), hoyo('inf+', 1), 'rojo', { altura: 12 * MM }),
      cableGnd: M.cable(pinUno('GND2'), hoyo('inf-', 1), 'negro', { altura: 10 * MM }),
      oledGnd: M.cable(hoyo('g', 20), hoyo('inf-', 11), 'negro', { altura: 12 * MM }),
      oledVcc: M.cable(hoyo('h', 21), hoyo('inf+', 10), 'rojo', { altura: 15 * MM }),
      cableScl: M.cable(hoyo('f', 22), pinUno('A5'), 'amarillo', { altura: 18 * MM }),
      cableSda: M.cable(hoyo('f', 23), pinUno('A4'), 'azul', { altura: 22 * MM }),
      sensorVcc: M.cable(pinSensor('VCC'), hoyo('inf+', 25), 'rojo', { altura: 14 * MM }),
      sensorGnd: M.cable(pinSensor('GND'), hoyo('inf-', 25), 'negro', { altura: 10 * MM }),
      sensorAout: M.cable(pinSensor('AOUT'), pinUno('A0'), 'verde', { altura: 24 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Lleva la energía a las líneas de abajo de la protoboard: 5V a la línea + (roja) y GND a la línea − (azul).', piezas: ['cable5v', 'cableGnd'], nuevo: '5V y GND a las líneas' },
    { texto: 'Coloca la pantalla OLED con sus pines en j20, j21, j22 y j23 y la pantalla hacia enfrente. Lee las letras de tu pantalla: deben quedar GND, VCC, SCL, SDA en ese orden (algunas traen VCC y GND al revés: entonces cambia esos dos cables).', piezas: ['oled'], nuevo: 'OLED: GND, VCC, SCL, SDA' },
    { texto: 'Energía de la pantalla: une g20 (GND) con la línea − y h21 (VCC) con la línea +. Casi todas estas pantallas aceptan de 3.3 a 5 V.', piezas: ['oledGnd', 'oledVcc'], nuevo: 'Energía de la OLED' },
    { texto: 'Datos de la pantalla (I2C): une f22 (SCL) con A5 y f23 (SDA) con A4. En el UNO, la comunicación I2C siempre usa esos dos pines.', piezas: ['cableScl', 'cableSda'], nuevo: 'SCL → A5, SDA → A4' },
    { texto: 'Clava el sensor en la tierra, cerca de la planta pero sin lastimar la raíz. Entiérralo sin pasar la línea blanca: la parte de arriba (con los componentes) no se debe mojar.', piezas: ['maceta', 'sensor'], nuevo: 'Sensor en la tierra' },
    { texto: 'Conecta el cable del sensor (mete un cable macho–macho en cada punta): VCC a la línea +, GND a la línea − y AOUT a A0. Revisa las letras de tu sensor: el orden puede cambiar.', piezas: ['sensorVcc', 'sensorGnd', 'sensorAout'], nuevo: 'VCC, GND y AOUT → A0' },
    { texto: 'Calibra: sube el programa y abre el monitor serie. Anota la lectura con la tierra seca y luego riega un poco y anota la lectura con la tierra mojada. Pon tus números en SECO y MOJADO y vuelve a subir el programa. Riega con cuidado: el agua no debe tocar el Arduino ni la protoboard.', piezas: [] },
  ],

  codigo: {
    archivo: 'a14_planta_inteligente.ino',
    bloques: [
      {
        titulo: 'Bibliotecas y nombres',
        explicacion: 'El sensor capacitivo mide cuánta agua hay a su alrededor sin que sus partes metálicas toquen la tierra (por eso no se oxida). Con más agua da MENOS voltaje, así que la lectura seca es más alta que la mojada. Si tu sensor es de los de dos picos metálicos (YL-69 o FC-28), se conecta igual en A0 y también baja con el agua: solo calibra SECO y MOJADO.',
        lineas: [
          ['// Práctica A14: planta inteligente', ''],
          ['// Sensor de humedad capacitivo: AOUT a A0, VCC a 5V, GND a GND.', ''],
          ['// Pantalla OLED I2C: SDA a A4, SCL a A5, VCC a 5V, GND a GND.', ''],
          ['// Bibliotecas: "Adafruit SSD1306" (con "Adafruit GFX").', ''],
          ['', ''],
          ['#include <Wire.h>              // comunicación I2C', 'Wire es la biblioteca de I2C, la "plática" de 2 cables (SDA y SCL) entre el Arduino y la pantalla.'],
          ['#include <Adafruit_GFX.h>      // letras y figuras', 'GFX sabe dibujar letras, líneas y rectángulos.'],
          ['#include <Adafruit_SSD1306.h>  // la pantalla OLED', 'SSD1306 es el chip que controla esta pantalla. Las dos bibliotecas se instalan desde el Administrador de bibliotecas del IDE.'],
          ['', ''],
          ['Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);  // 128 x 64 pixeles', 'Creamos la pantalla: 128 pixeles de ancho y 64 de alto, conectada por I2C. El -1 dice que no usa pin de reinicio.'],
          ['', ''],
          ['const int SENSOR = A0;', 'La salida AOUT del sensor es un voltaje: se lee con analogRead en A0.'],
          [`const int SECO = ${SECO};    // lectura con la tierra seca (calibra)`, 'Calibrar es medir tu propio sensor: cada sensor y cada tierra dan números un poco distintos. Cambia estos dos números por los que veas en el monitor serie.'],
          [`const int MOJADO = ${MOJADO};  // lectura con la tierra recién regada`, ''],
          [`const int MINIMO = ${MINIMO};   // abajo de este porcentaje hay que regar`, 'Con menos de 30 % de humedad, la pantalla pedirá agua.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(9600);  // para calibrar', 'En el monitor serie verás la lectura: así encuentras tus números SECO y MOJADO.'],
          ['  if (!pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {  // 0x3C = su dirección I2C', 'begin enciende la pantalla. 0x3C es su "dirección" en el I2C. ! significa "no": si NO arranca…'],
          ['    Serial.println(F("No encuentro la pantalla. Revisa SDA (A4) y SCL (A5)."));', '…avisa por el monitor serie.'],
          ['    while (true) { }  // se queda aquí para siempre', 'Sin pantalla no tiene caso seguir.'],
          ['  }', ''],
          ['  pantalla.setTextColor(SSD1306_WHITE);', 'Letras de color "prendido".'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir y calcular: loop()',
        explicacion: 'map() convierte la lectura en un porcentaje: SECO se vuelve 0 % y MOJADO se vuelve 100 %. Funciona aunque SECO sea mayor que MOJADO.',
        lineas: [
          ['void loop() {', ''],
          ['  int lectura = analogRead(SENSOR);', 'Con la tierra seca, un número alto (cerca de SECO); con la tierra mojada, uno más bajo.'],
          ['  int humedad = map(lectura, SECO, MOJADO, 0, 100);  // a porcentaje', 'Como en A4 y A6: pasa de una escala (SECO a MOJADO) a otra (0 a 100).'],
          ['  humedad = constrain(humedad, 0, 100);  // que no se salga de 0 a 100', 'Si la tierra está más seca que tu calibración, map daría un número negativo (o más de 100 si está encharcada). constrain lo deja entre 0 y 100.'],
          ['', ''],
          ['  Serial.print(F("Lectura: "));', 'F() guarda el texto fijo en la memoria grande del Arduino (la flash) y no en la RAM, que es chiquita (2 KB) y la pantalla ocupa 1 KB para su dibujo. Por eso todos los textos de este programa van dentro de F().'],
          ['  Serial.print(lectura);', ''],
          ['  Serial.print(F("  Humedad: "));', ''],
          ['  Serial.print(humedad);', ''],
          ['  Serial.println(F(" %"));', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Dibujar en la pantalla',
        explicacion: 'Primero se dibuja todo en la memoria y al final display() lo muestra de un jalón.',
        lineas: [
          ['  pantalla.clearDisplay();', 'Borramos lo anterior.'],
          ['  pantalla.setTextSize(1);', ''],
          ['  pantalla.setCursor(0, 0);', ''],
          ['  pantalla.println(F("Mi planta"));', 'Título con letra chica. La letra de la pantalla no tiene acentos.'],
          ['  pantalla.drawLine(0, 10, 127, 10, SSD1306_WHITE);', 'Una raya debajo del título.'],
          ['', ''],
          ['  pantalla.setTextSize(3);  // número grande', 'Tamaño 3: cada letra mide 18 × 24 pixeles.'],
          ['  pantalla.setCursor(0, 16);', ''],
          ['  pantalla.print(humedad);', ''],
          ['  pantalla.println(F("%"));', ''],
          ['', ''],
          ['  pantalla.setTextSize(1);', ''],
          ['  pantalla.setCursor(0, 44);', ''],
          ['  if (humedad < MINIMO) {', '¿Hay menos humedad que el mínimo?'],
          ['    pantalla.println(F("Riegame, por favor!"));', 'Pide agua (sin acento ni ¡ porque la pantalla no los tiene).'],
          ['  } else {', ''],
          ['    pantalla.println(F("Estoy bien :)"));', ''],
          ['  }', ''],
          ['', ''],
          ['  // Barra: el marco y el relleno según la humedad', ''],
          ['  pantalla.drawRect(0, 54, 128, 10, SSD1306_WHITE);', 'Un rectángulo vacío de 128 × 10 pixeles abajo de todo.'],
          ['  pantalla.fillRect(0, 54, map(humedad, 0, 100, 0, 128), 10, SSD1306_WHITE);', 'Un rectángulo relleno: su ancho va de 0 (seca) a 128 pixeles (mojada).'],
          ['  pantalla.display();  // ahora sí se ve', ''],
          ['  delay(1000);', 'Una medición por segundo es suficiente: la tierra se seca despacio.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.Serial.begin(9600);
      const o = A.oled;
      if (!o.begin()) {
        A.Serial.println('No encuentro la pantalla. Revisa SDA (A4) y SCL (A5).');
        for (;;) yield A.delay(1000);
      }
      o.setTextColor();
    },
    *loop(A) {
      const lectura = A.analogRead(A.A0);
      let humedad = A.map(lectura, SECO, MOJADO, 0, 100);
      humedad = A.constrain(humedad, 0, 100);
      A.Serial.print('Lectura: ');
      A.Serial.print(lectura);
      A.Serial.print('  Humedad: ');
      A.Serial.print(humedad);
      A.Serial.println(' %');

      const o = A.oled;
      o.clearDisplay();
      o.setTextSize(1);
      o.setCursor(0, 0);
      o.println('Mi planta');
      o.drawLine(0, 10, 127, 10);
      o.setTextSize(3);
      o.setCursor(0, 16);
      o.print(humedad);
      o.println('%');
      o.setTextSize(1);
      o.setCursor(0, 44);
      if (humedad < MINIMO) o.println('Riegame, por favor!');
      else o.println('Estoy bien :)');
      o.drawRect(0, 54, 128, 10);
      o.fillRect(0, 54, A.map(humedad, 0, 100, 0, 128), 10);
      o.display();
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar" y mueve la humedad de la tierra: la pantalla muestra el porcentaje y una barra. Con menos de ${MINIMO} % pide agua (y la planta se ve triste).`,
    pines: [[14, 'sensor de humedad (AOUT)'], [18, 'SDA (OLED)'], [19, 'SCL (OLED)']],
    enfoque: ['oled', 'sensor', 'maceta'],
    oled: { pieza: 'oled' },
    controles: [
      {
        tipo: 'deslizador', id: 'humedad', etiqueta: 'Humedad de la tierra', min: 0, max: 100, valor: 60,
        formato: (v) => `${v} % · ${describir(v)}`,
        alCambiar: (v, p) => p.maceta.userData.setHumedad(v / 100),
      },
    ],
    leerAnalogico: (pin, estado) => (pin === 14 ? lecturaSuelo(estado.humedad ?? 60, ruidoActual()) : 0),
    textoPin: (pin, estado, arduino) => {
      if (pin === 18 || pin === 19) return 'I2C (mensajes para la pantalla)';
      if (pin !== 14 || !arduino) return null;
      const lectura = arduino.A.analogRead(14);
      return `analogRead = ${lectura} → humedad ${porcentaje(lectura)} %`;
    },
    reiniciar(p) { p.oled.userData.setPantalla(null); },
  },

  preguntas: [
    {
      pregunta: 'Con el sensor capacitivo, ¿qué pasa con la lectura de analogRead cuando riegas la planta?',
      opciones: ['Sube', 'Baja', 'No cambia'],
      correcta: 1,
      explicacion: 'Este sensor da menos voltaje con más agua. Por eso SECO (520) es mayor que MOJADO (280).',
    },
    {
      pregunta: '¿Para qué sirve constrain(humedad, 0, 100)?',
      opciones: ['Para regar la planta', 'Para que el porcentaje no quede abajo de 0 ni arriba de 100', 'Para que la pantalla se prenda'],
      correcta: 1,
      explicacion: 'Si la tierra está más seca o más mojada que en la calibración, map daría −5 % o 108 %. constrain lo deja dentro de 0 a 100.',
    },
    {
      pregunta: '¿Por qué hay que calibrar (medir SECO y MOJADO con tu propio sensor)?',
      opciones: ['Porque cada sensor y cada tierra dan números un poco distintos', 'Porque el Arduino se descompone si no', 'No hace falta, todos dan lo mismo'],
      correcta: 0,
      explicacion: 'Con tus propios números, 0 % y 100 % corresponden a tu tierra seca y mojada de verdad.',
    },
  ],
  reto: {
    texto: 'Agrega un LED rojo que parpadee cuando la planta necesite agua, para verlo aunque no estés frente a la pantalla.',
    pista: 'LED con su resistencia de 220 Ω en el pin 13 (como en A1) y pinMode(13, OUTPUT) en el setup. Dentro del if (humedad < MINIMO) pon digitalWrite(13, HIGH); delay(200); digitalWrite(13, LOW); y en el else, digitalWrite(13, LOW);.',
  },
};
