// ==========================================================
// Práctica E9. Lector de tarjetas RFID RC522: lee el número (UID) de una tarjeta y enciende
// el LED verde si es la tarjeta permitida o el rojo si no (biblioteca MFRC522, comunicación SPI).
// ESP32 como en E1 (filas b e i; D23 en la columna 16). Fila de enfrente (j):
//   3V3 = 2, GND = 3, D5 = 9, D18 = 10, D19 = 11, D22 = 15, D23 = 16.
// Fila de atrás (a): GND = 3, D27 = 7, D26 = 8.
// Lector RC522 acostado enfrente de la protoboard, con su tira de pines (hacia arriba) del lado de la protoboard:
//   SDA → j9 (GPIO 5) · SCK → j10 (GPIO 18) · MOSI → j16 (GPIO 23) · MISO → j11 (GPIO 19)
//   RST → j15 (GPIO 22) · GND → j3 · 3.3V → j2 · IRQ sin conectar.
// LEDs en la mitad de atrás, a la derecha del ESP32 (cátodos al riel − de atrás, unido al GND de a3):
//   verde: a8 (GPIO 26) → a19 · 220 Ω b19–b23 · LED d23 (+) / d24 (−) · e24 → riel −
//   rojo:  a7 (GPIO 27) → a25 · 220 Ω b25–b29 · LED d29 (+) / d30 (−) · e30 → riel −
// ==========================================================

const UID_BLANCA = 'A3 5F 12 9C';   // la tarjeta blanca (la permitida en el código)
const UID_LLAVERO = '7B 2E C4 15';  // el llavero azul
const LED_VERDE = 26;
const LED_ROJO = 27;

export default {
  id: 'e9',
  placa: 'esp32',
  numero: 'E9',
  titulo: 'Lector de tarjetas RFID',
  objetivo: 'Leer el número de una tarjeta RFID con el lector RC522 y encender el LED verde si es la tarjeta permitida o el rojo si no lo es.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Lector RFID RC522 (13.56 MHz) con su tarjeta blanca y su llavero', ficha: null },
    { cantidad: 1, nombre: 'LED verde y LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 2, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 7, nombre: 'Cables hembra–macho (para el lector)', ficha: 'cable' },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ THREE, M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);

    // Lector enfrente de la protoboard (la tira de pines queda a unos 2 cm de la orilla).
    const lector = M.rc522Modulo();
    lector.position.set(hoyo('j', 9).x + 8 * MM, 0, hoyo('j', 9).z + 52 * MM);
    lector.updateMatrix();
    const pinL = (n) => lector.userData.pines[n].clone().applyMatrix4(lector.matrix);
    const cl = (pinPb, pinLector, color, altura) => M.cable(hoyo('j', pinPb), pinL(pinLector), color, { altura: altura * MM });

    // LEDs y resistencias.
    const resVerde = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resVerde, 'a', hoyo('b', 19), 2.5 * MM);
    const ledVerde = M.led({ color: 'verde' });
    ledVerde.rotation.y = Math.PI; // ánodo (patita larga) a la izquierda
    M.colocarEn(ledVerde, 'anodo', hoyo('d', 23), 3 * MM);
    const resRojo = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resRojo, 'a', hoyo('b', 25), 2.5 * MM);
    const ledRojo = M.led({ color: 'rojo' });
    ledRojo.rotation.y = Math.PI;
    M.colocarEn(ledRojo, 'anodo', hoyo('d', 29), 3 * MM);

    // Tarjetas: descansan a los lados del lector y suben encima de la antena al "acercarlas".
    const encima = new THREE.Vector3(lector.position.x, 14 * MM, lector.position.z + 8 * MM);
    const tarjeta = (tipo, reposo) => {
      const t = M.tarjetaRfid(tipo);
      t.position.copy(reposo);
      t.userData.objetivo = reposo.clone();
      t.userData.setEncima = (si) => { t.userData.objetivo = (si ? encima : reposo).clone(); };
      t.userData.actualizar = (dt) => { t.position.lerp(t.userData.objetivo, Math.min(1, dt * 10)); };
      return t;
    };
    const blanca = tarjeta('tarjeta', new THREE.Vector3(lector.position.x + 78 * MM, 0, lector.position.z));
    const llavero = tarjeta('llavero', new THREE.Vector3(lector.position.x - 52 * MM, 0, lector.position.z));

    return {
      pb, esp, lector, blanca, llavero,
      c33: cl(2, '3.3V', 'rojo', 30),
      cGnd: cl(3, 'GND', 'negro', 26),
      cSda: cl(9, 'SDA', 'amarillo', 14),
      cSck: cl(10, 'SCK', 'verde', 18),
      cMiso: cl(11, 'MISO', 'azul', 22),
      cRst: cl(15, 'RST', 'blanco', 12),
      cMosi: cl(16, 'MOSI', 'naranja', 16),
      resVerde, ledVerde, resRojo, ledRojo,
      cVerde: M.cable(hoyo('a', 8), hoyo('a', 19), 'verde', { altura: 16 * MM }),
      cRojo: M.cable(hoyo('a', 7), hoyo('a', 25), 'rojo', { altura: 20 * MM }),
      cGndRiel: M.cable(hoyo('a', 3), hoyo('sup-', 3), 'negro', { altura: 6 * MM }),
      cCatVerde: M.cable(hoyo('e', 24), hoyo('sup-', 20), 'negro', { altura: 8 * MM }),
      cCatRojo: M.cable(hoyo('e', 30), hoyo('sup-', 25), 'negro', { altura: 8 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Pon el lector RC522 en la mesa, enfrente de la protoboard, con su tira de pines del lado de la protoboard. Si la tira viene suelta, pídele a tu maestro que la suelde.', piezas: ['lector'], nuevo: 'Lector RC522' },
    { texto: 'Energía del lector (con cables hembra–macho): 3.3V del lector → j2 (3V3) y GND → j3. ¡Ojo! El RC522 trabaja con 3.3 V: no lo conectes a VIN ni a 5 V.', piezas: ['c33', 'cGnd'], nuevo: '3.3V y GND' },
    { texto: 'Cables de datos (SPI): SDA → j9 (D5), SCK → j10 (D18), MISO → j11 (D19), MOSI → j16 (D23) y RST → j15 (D22). El pin IRQ no se conecta.', piezas: ['cSda', 'cSck', 'cMiso', 'cMosi', 'cRst'], nuevo: 'SPI: SDA, SCK, MOSI, MISO, RST' },
    { texto: 'LED verde: resistencia de 220 Ω de b19 a b23 y LED con la patita larga en d23 y la corta en d24. LED rojo: resistencia de b25 a b29 y LED con la larga en d29 y la corta en d30.', piezas: ['resVerde', 'ledVerde', 'resRojo', 'ledRojo'], nuevo: 'LEDs verde y rojo' },
    { texto: 'Une a8 (D26, GPIO 26) con a19 para el verde y a7 (D27, GPIO 27) con a25 para el rojo. Son pines de la fila de atrás de la placa.', piezas: ['cVerde', 'cRojo'], nuevo: 'GPIO 26 y GPIO 27' },
    { texto: 'Tierra de los LEDs: une a3 (el GND de atrás) con el riel azul (−) de atrás, y e24 y e30 (las patitas cortas) con ese mismo riel.', piezas: ['cGndRiel', 'cCatVerde', 'cCatRojo'], nuevo: 'GND al riel −' },
    { texto: 'Instala la biblioteca "MFRC522" (de GithubCommunity) en Herramientas → Administrar bibliotecas. Sube el programa, abre el monitor serie a 115200 baudios y acerca tu tarjeta: copia el número que aparece, pégalo en TARJETA_PERMITIDA y vuelve a subir el programa.', piezas: ['blanca', 'llavero'], nuevo: 'Tarjeta y llavero' },
  ],

  codigo: {
    archivo: 'e9_lector_rfid.ino',
    bloques: [
      {
        titulo: 'Bibliotecas, pines y la tarjeta permitida',
        explicacion: 'Cada tarjeta RFID tiene un número único (UID) guardado en un chip. El lector la "despierta" con ondas de radio y le pregunta su número, sin pilas y sin tocarla.',
        lineas: [
          ['// Práctica E9: lector de tarjetas RFID RC522', ''],
          ['// Lector: SDA al GPIO 5, SCK al 18, MOSI al 23, MISO al 19, RST al 22, 3.3V y GND.', ''],
          ['// LED verde en el GPIO 26 y LED rojo en el GPIO 27, cada uno con 220 ohms.', ''],
          ['// Biblioteca: "MFRC522" (de GithubCommunity).', ''],
          ['', ''],
          ['#include <SPI.h>      // comunicación SPI (la usa el lector)', 'SPI es otra forma de "platicar" entre chips, más rápida que I2C. Usa varios cables: SCK (reloj), MOSI y MISO (datos de ida y de vuelta) y SDA para escoger el lector.'],
          ['#include <MFRC522.h>  // el lector RC522', 'MFRC522 es el chip del lector. La biblioteca sabe hablar con él.'],
          ['', ''],
          ['const int PIN_SDA = 5;    // también se llama SS', 'SDA (o SS) le avisa al lector que le vamos a hablar a él.'],
          ['const int PIN_RST = 22;   // para reiniciar el lector', 'RST reinicia el lector al arrancar.'],
          ['const int LED_VERDE = 26;', ''],
          ['const int LED_ROJO = 27;', ''],
          ['', ''],
          ['MFRC522 lector(PIN_SDA, PIN_RST);', 'Creamos el lector y le decimos sus pines SDA y RST. Los de SPI (18, 19 y 23) el ESP32 ya los conoce.'],
          ['', ''],
          ['String TARJETA_PERMITIDA = "A3 5F 12 9C";  // cámbiala por el número de tu tarjeta', 'El número de la tarjeta que sí tiene permiso. Al principio no sabes el tuyo: el monitor serie te lo dirá.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(115200);', ''],
          ['  pinMode(LED_VERDE, OUTPUT);', ''],
          ['  pinMode(LED_ROJO, OUTPUT);', ''],
          ['  SPI.begin();         // SCK = 18, MISO = 19, MOSI = 23', 'Enciende SPI en los pines de siempre del ESP32.'],
          ['  lector.PCD_Init();   // prepara el lector', 'PCD es el lector (la "antena"). Init lo deja listo para buscar tarjetas.'],
          ['  Serial.println("Acerca una tarjeta al lector...");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: '¿Hay tarjeta? Leer su número: loop()',
        explicacion: 'Si no hay tarjeta, el loop termina rápido (return) y vuelve a preguntar. Cuando hay una, armamos su número en un String.',
        lineas: [
          ['void loop() {', ''],
          ['  if (!lector.PICC_IsNewCardPresent()) return;  // ¿hay una tarjeta nueva?', 'PICC es la tarjeta. Si NO (!) hay una tarjeta nueva cerca, return: se acaba esta vuelta y el loop vuelve a empezar.'],
          ['  if (!lector.PICC_ReadCardSerial()) return;    // ¿se pudo leer su número?', 'Pide el número de la tarjeta. Si falla (la alejaste muy rápido), lo intenta en la siguiente vuelta.'],
          ['', ''],
          ['  String uid = "";', 'Aquí vamos a juntar el número, que viene en pedazos (bytes).'],
          ['  for (byte i = 0; i < lector.uid.size; i++) {', 'Un for que pasa por cada pedazo. La tarjeta blanca tiene 4.'],
          ['    if (lector.uid.uidByte[i] < 0x10) uid += "0";  // siempre 2 cifras', 'Los pedazos se escriben en hexadecimal (cifras del 0 al 9 y de la A a la F). Si el número es chico, le ponemos un 0 adelante: "05" en lugar de "5".'],
          ['    uid += String(lector.uid.uidByte[i], HEX);', 'Convierte el pedazo a texto en hexadecimal y lo pega al final.'],
          ['    if (i < lector.uid.size - 1) uid += " ";       // espacio entre pedazos', 'Un espacio entre pedazos, menos después del último.'],
          ['  }', ''],
          ['  uid.toUpperCase();  // a5 → A5', 'Lo pasa a mayúsculas para compararlo con TARJETA_PERMITIDA.'],
          ['  Serial.print("Tarjeta: ");', ''],
          ['  Serial.println(uid);', 'Aquí ves el número de tu tarjeta. Cópialo.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Decidir: ¿tiene permiso?',
        explicacion: 'Comparamos el número con el permitido y prendemos el LED que toca durante 2 segundos.',
        lineas: [
          ['  if (uid == TARJETA_PERMITIDA) {', '== compara: ¿son iguales los dos textos, letra por letra?'],
          ['    Serial.println("Acceso permitido");', ''],
          ['    digitalWrite(LED_VERDE, HIGH);', 'Es la tarjeta correcta: verde.'],
          ['  } else {', ''],
          ['    Serial.println("Acceso negado");', ''],
          ['    digitalWrite(LED_ROJO, HIGH);', 'Cualquier otra: rojo.'],
          ['  }', ''],
          ['  delay(2000);', 'El LED se queda prendido 2 segundos.'],
          ['  digitalWrite(LED_VERDE, LOW);', ''],
          ['  digitalWrite(LED_ROJO, LOW);', ''],
          ['  lector.PICC_HaltA();  // "duerme" la tarjeta: no la vuelve a leer hasta que la alejes', 'Halt = alto. La tarjeta se queda dormida mientras siga cerca; así no se lee una y otra vez.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.Serial.begin(115200);
      A.pinMode(LED_VERDE, A.OUTPUT);
      A.pinMode(LED_ROJO, A.OUTPUT);
      A.Serial.println('Acerca una tarjeta al lector...');
    },
    *loop(A) {
      const g = A.globales;
      // PICC_IsNewCardPresent: hay una tarjeta cerca y no está "dormida" (HaltA).
      const uid = A.sensor('tarjeta');
      if (!uid) { g.dormida = null; return; }
      if (uid === g.dormida) return;
      A.Serial.print('Tarjeta: ');
      A.Serial.println(uid);
      if (uid === UID_BLANCA) {
        A.Serial.println('Acceso permitido');
        A.digitalWrite(LED_VERDE, A.HIGH);
      } else {
        A.Serial.println('Acceso negado');
        A.digitalWrite(LED_ROJO, A.HIGH);
      }
      yield A.delay(2000);
      A.digitalWrite(LED_VERDE, A.LOW);
      A.digitalWrite(LED_ROJO, A.LOW);
      g.dormida = uid; // PICC_HaltA
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mantén presionado un botón para acercar la tarjeta blanca (la permitida) o el llavero azul. Lee en el monitor serie el número de cada una. Para volver a leer la misma, aléjala y acércala otra vez.',
    pines: [[LED_VERDE, 'LED verde'], [LED_ROJO, 'LED rojo'], [5, 'SDA del lector (SPI)']],
    enfoque: ['lector', 'ledVerde', 'ledRojo', 'blanca'],
    controles: [
      { tipo: 'boton', id: 'blanca', etiqueta: 'Mantén presionado: acercar la tarjeta blanca', alCambiar: (si, p) => { p.blanca.userData.setEncima(si); p.lector.userData.setLeyendo(si); } },
      { tipo: 'boton', id: 'llavero', etiqueta: 'Mantén presionado: acercar el llavero azul', alCambiar: (si, p) => { p.llavero.userData.setEncima(si); p.lector.userData.setLeyendo(si); } },
    ],
    leerSensor: (nombre, estado) => {
      if (nombre !== 'tarjeta') return NaN;
      if (estado.blanca) return UID_BLANCA;
      if (estado.llavero) return UID_LLAVERO;
      return null;
    },
    textoPin: (pin, estado, arduino) => {
      if (pin !== 5) return null;
      if (!arduino) return 'sin usar todavía';
      return estado.blanca || estado.llavero ? 'SPI: platicando con el lector (hay tarjeta)' : 'SPI: el lector busca tarjetas';
    },
    alPin(pin, valor, tipo, p) {
      if (pin === LED_VERDE) p.ledVerde.userData.setEncendido(valor ? 0.6 : 0);
      if (pin === LED_ROJO) p.ledRojo.userData.setEncendido(valor ? 0.6 : 0);
    },
    reiniciar(p) {
      p.ledVerde.userData.setEncendido(0);
      p.ledRojo.userData.setEncendido(0);
      p.blanca.userData.setEncima(false);
      p.llavero.userData.setEncima(false);
      p.lector.userData.setLeyendo(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Cómo sabe el programa cuál es la tarjeta permitida?',
      opciones: ['Por su color', 'Por su número único (UID), que compara con TARJETA_PERMITIDA', 'Por lo cerca que la acercas'],
      correcta: 1,
      explicacion: 'Cada tarjeta trae grabado un número distinto. El programa lo lee y lo compara letra por letra con ==.',
    },
    {
      pregunta: '¿A qué pin de la placa va el 3.3V del lector?',
      opciones: ['A VIN, porque necesita 5 V', 'Al 3V3 del ESP32', 'Al GPIO 5'],
      correcta: 1,
      explicacion: 'El RC522 trabaja con 3.3 V. Con 5 V se puede dañar.',
    },
    {
      pregunta: 'Dejas la tarjeta blanca encima del lector. ¿Qué pasa después de los 2 segundos?',
      opciones: ['Se vuelve a leer cada 2 segundos', 'No se vuelve a leer hasta que la alejes y la acerques otra vez, por PICC_HaltA', 'El LED verde se queda prendido para siempre'],
      correcta: 1,
      explicacion: 'HaltA "duerme" la tarjeta. Mientras siga cerca, PICC_IsNewCardPresent dice que no hay tarjeta nueva.',
    },
  ],
  reto: {
    texto: 'Dale permiso también al llavero azul: que las dos prendan el LED verde.',
    pista: 'Agrega String OTRA_PERMITIDA = "7B 2E C4 15"; (con el número de tu llavero) y cambia el if por: if (uid == TARJETA_PERMITIDA || uid == OTRA_PERMITIDA) {',
  },
};
