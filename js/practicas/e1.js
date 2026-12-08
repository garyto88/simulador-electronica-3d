// ==========================================================
// Práctica E1. Parpadeo de LED con ESP32 (GPIO, 3.3 V y monitor serie a 115200).
// ESP32 DevKit V1 cruzando el canal: fila de atrás en la fila b y fila de enfrente en la fila i,
// del D23 (columna 16) al 3V3 (columna 2). Solo queda libre la fila j de enfrente (y la a de atrás).
//   j6 (GPIO 4) → cable → j20 · resistencia 220 Ω g20–g24 · LED ánodo i24, cátodo i25 · j25 → cable → j3 (GND).
// El LED azul de la placa (GPIO 2) y el LED rojo se turnan cada medio segundo.
// ==========================================================

export default {
  id: 'e1',
  editable: true, // se puede programar en editor.html?p=e1
  placa: 'esp32',
  numero: 'E1',
  titulo: 'Parpadeo de LED con ESP32',
  objetivo: 'Programar el ESP32 para que su LED azul y un LED rojo en la protoboard se prendan por turnos.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);

    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);

    const resistencia = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('g', 20), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI; // ánodo (patita larga) a la izquierda
    M.colocarEn(led, 'anodo', hoyo('i', 24), 3 * MM);

    return {
      pb, esp, resistencia, led,
      cable4: M.cable(hoyo('j', 6), hoyo('j', 20), 'amarillo', { altura: 8 * MM }),
      cableGnd: M.cable(hoyo('j', 25), hoyo('j', 3), 'negro', { altura: 12 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 cruzando el canal de la protoboard: una fila de pines en la fila b y la otra en la fila i, del 3V3 en la columna 2 al D23 en la columna 16. Presiona parejo, sin doblar los pines.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Coloca la resistencia de 220 Ω de g20 a g24, a la derecha del ESP32.', piezas: ['resistencia'], nuevo: '220 Ω: g20 a g24' },
    { texto: 'Coloca el LED rojo: la patita larga (+) en i24, junto a la resistencia, y la corta (−) en i25.', piezas: ['led'], nuevo: 'LED: larga en i24' },
    { texto: 'Une j6 (la columna del pin D4, que es el GPIO 4) con j20 (la columna donde empieza la resistencia).', piezas: ['cable4'], nuevo: 'GPIO 4 → j20' },
    { texto: 'Une j25 (la patita corta del LED) con j3 (la columna del pin GND, junto al 3V3).', piezas: ['cableGnd'], nuevo: 'LED → GND' },
    { texto: 'Conecta el cable USB. En el IDE elige la placa "DOIT ESP32 DEVKIT V1" y su puerto, y sube el programa. Si se queda en "Connecting…", mantén presionado el botón BOOT. Abre el monitor serie a 115200 baudios.', piezas: [] },
  ],

  codigo: {
    archivo: 'e1_parpadeo_esp32.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'En el ESP32 los pines se nombran con su número de GPIO. En la placa, el GPIO 4 dice "D4".',
        lineas: [
          ['// Práctica E1: parpadeo de LED con ESP32', ''],
          ['// LED azul de la placa en el GPIO 2. LED rojo en el GPIO 4 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int LED_AZUL = 2;  // el LED que ya trae la placa', 'En el ESP32 DevKit el LED de la placa está en el GPIO 2 (en el Arduino UNO estaba en el 13).'],
          ['const int LED_ROJO = 4;  // el LED de la protoboard (pin D4)', 'El LED rojo va en el GPIO 4, uno de los pines "para tus proyectos".'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Igual que en el Arduino: decimos qué pines son salidas y abrimos el monitor serie.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED_AZUL, OUTPUT);', 'Salida, como en el Arduino.'],
          ['  pinMode(LED_ROJO, OUTPUT);', ''],
          ['  Serial.begin(115200);  // el ESP32 usa 115200 baudios', 'El ESP32 se comunica más rápido: 115200 baudios. El monitor serie debe tener la misma velocidad o verás letras raras.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Por turnos: loop()',
        explicacion: 'Cuando uno se prende, el otro se apaga. Cada medio segundo cambian.',
        lineas: [
          ['void loop() {', ''],
          ['  digitalWrite(LED_AZUL, HIGH);  // HIGH en el ESP32 = 3.3 V', 'HIGH saca 3.3 V (en el Arduino eran 5 V). Alcanza para prender un LED con su resistencia.'],
          ['  digitalWrite(LED_ROJO, LOW);', 'Mientras tanto, el rojo se apaga.'],
          ['  Serial.println("Azul");', 'Avisa en el monitor serie cuál está prendido.'],
          ['  delay(500);', 'Medio segundo (500 milisegundos).'],
          ['', ''],
          ['  digitalWrite(LED_AZUL, LOW);', 'Ahora al revés: el azul se apaga…'],
          ['  digitalWrite(LED_ROJO, HIGH);', '…y el rojo se prende.'],
          ['  Serial.println("Rojo");', ''],
          ['  delay(500);', 'Otro medio segundo y el loop vuelve a empezar.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(2, A.OUTPUT);
      A.pinMode(4, A.OUTPUT);
      A.Serial.begin(115200);
    },
    *loop(A) {
      A.digitalWrite(2, A.HIGH);
      A.digitalWrite(4, A.LOW);
      A.Serial.println('Azul');
      yield A.delay(500);
      A.digitalWrite(2, A.LOW);
      A.digitalWrite(4, A.HIGH);
      A.Serial.println('Rojo');
      yield A.delay(500);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el LED azul de la placa y el LED rojo se prenden por turnos, medio segundo cada uno, y el monitor serie dice cuál está prendido.',
    pines: [[2, 'LED azul de la placa'], [4, 'LED rojo']],
    enfoque: ['esp', 'led', 'resistencia'],
    alPin(pin, valor, tipo, p) {
      if (pin === 2) p.esp.userData.setLedAzul(!!valor);
      // Con 3.3 V y 220 Ω pasan unos 6 mA: el LED brilla un poco menos que con el Arduino.
      if (pin === 4) p.led.userData.setEncendido(valor ? 0.6 : 0);
    },
    reiniciar(p) {
      p.esp.userData.setLedAzul(false);
      p.led.userData.setEncendido(0);
    },
  },

  preguntas: [
    {
      pregunta: '¿Cuántos volts saca un pin del ESP32 cuando está en HIGH?',
      opciones: ['5 V', '3.3 V', '12 V'],
      correcta: 1,
      explicacion: 'El ESP32 trabaja con 3.3 V. Por eso nunca hay que conectarle 5 V a un pin.',
    },
    {
      pregunta: 'En la placa, el pin dice "D4". ¿Qué número va en el código?',
      opciones: ['D4', '4', '14'],
      correcta: 1,
      explicacion: 'En el código se usa el número de GPIO: 4. La D solo está impresa en la placa.',
    },
    {
      pregunta: 'En el monitor serie salen letras raras en lugar de "Azul" y "Rojo". ¿Qué falta?',
      opciones: ['Cambiar el monitor serie a 115200 baudios', 'Quitar el LED rojo', 'Presionar el botón BOOT'],
      correcta: 0,
      explicacion: 'El programa usa Serial.begin(115200). Si el monitor serie está en otra velocidad (por ejemplo 9600), no se entiende el mensaje.',
    },
  ],
  reto: {
    texto: 'Haz que el LED rojo parpadee el doble de rápido que el azul: mientras el azul está prendido, el rojo se prende y se apaga una vez completa.',
    pista: 'Divide cada medio segundo en dos partes de 250 ms. Por ejemplo: azul HIGH y rojo HIGH, delay(250); rojo LOW, delay(250); azul LOW y rojo HIGH, delay(250); rojo LOW, delay(250).',
  },
};
