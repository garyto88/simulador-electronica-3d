// ==========================================================
// Práctica E7. Control por Bluetooth: el ESP32 recibe letras desde el celular (BluetoothSerial, Bluetooth clásico)
// y prende o apaga un LED. App gratuita para Android: "Serial Bluetooth Terminal" (de Kai Morich).
// El iPhone no sirve: no deja que las apps usen Bluetooth clásico.
// Circuito de E5: ESP32 en las filas b e i (D23 en la columna 16).
//   GPIO 23 → cable j16 → j20 · resistencia 220 Ω g20–g24 · LED i24/i25 · j25 → j3 (GND).
// ==========================================================

const NOMBRE_BT = 'ESP32-Equipo1';
const LED = 23;

export default {
  id: 'e7',
  placa: 'esp32',
  numero: 'E7',
  titulo: 'Control por Bluetooth',
  objetivo: 'Prender y apagar un LED mandando letras por Bluetooth desde una app gratuita del celular.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Celular Android con la app gratuita "Serial Bluetooth Terminal" (de Kai Morich, en Google Play)', ficha: null },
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
      cable23: M.cable(hoyo('j', 16), hoyo('j', 20), 'naranja', { altura: 6 * MM }),
      cableGnd: M.cable(hoyo('j', 25), hoyo('j', 3), 'negro', { altura: 12 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Arma el LED como en E5: resistencia de 220 Ω de g20 a g24 y LED con la patita larga en i24 y la corta en i25.', piezas: ['resistencia', 'led'], nuevo: 'LED y resistencia' },
    { texto: 'Une j16 (D23, GPIO 23) con j20, y j25 (patita corta del LED) con j3 (GND). Es el circuito de E5: lo nuevo es el Bluetooth.', piezas: ['cable23', 'cableGnd'], nuevo: 'GPIO 23 y GND' },
    { texto: 'Cambia en el código el número de "ESP32-Equipo1" por el de tu equipo. Sube el programa y abre el monitor serie a 115200 baudios.', piezas: [] },
    { texto: 'Necesitas un celular Android: el iPhone no deja que las apps usen este tipo de Bluetooth. En Ajustes → Bluetooth, busca tu ESP32 y toca Vincular.', piezas: [] },
    { texto: 'Instala desde Google Play la app gratuita "Serial Bluetooth Terminal" (de Kai Morich). Ábrela, ve al menú ☰ → Devices → Bluetooth Classic y elige tu ESP32. Toca el ícono de conectar, escribe P y envía: el LED se prende. Con A se apaga. Tip: mantén presionado el botón M1 para que mande "P" con un toque, y M2 para "A".', piezas: [] },
  ],

  codigo: {
    archivo: 'e7_control_bluetooth.ino',
    bloques: [
      {
        titulo: 'Biblioteca y nombres',
        explicacion: 'BluetoothSerial hace que el Bluetooth funcione como un monitor serie sin cables: lo que escribes en la app le llega al ESP32.',
        lineas: [
          ['// Práctica E7: control por Bluetooth', ''],
          ['// Prende y apaga un LED desde un celular Android con la app gratuita', ''],
          ['// "Serial Bluetooth Terminal": la letra P prende y la letra A apaga.', ''],
          ['// LED rojo en el GPIO 23 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['#include <BluetoothSerial.h>  // Bluetooth como si fuera un monitor serie', 'Ya viene con el paquete del ESP32: no hay que instalar nada. Con el paquete 3.x, el IDE puede mostrar un aviso que dice "deprecated": no es un error, el programa funciona.'],
          ['', ''],
          ['BluetoothSerial SerialBT;  // el Bluetooth del ESP32', 'Creamos el objeto SerialBT. Se usa igual que Serial, pero sus mensajes viajan por Bluetooth.'],
          ['const int LED = 23;', 'El LED rojo va en el GPIO 23 (D23).'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Encendemos el Bluetooth con un nombre. Ese nombre aparece en la lista del celular.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', ''],
          ['  Serial.begin(115200);', 'El monitor serie de siempre (por el cable USB).'],
          ['  SerialBT.begin("ESP32-Equipo1");  // el nombre que verás en el celular', 'Enciende el Bluetooth. Cada equipo debe usar un nombre distinto para no confundirse.'],
          ['  Serial.println("Bluetooth listo. Busca ESP32-Equipo1 en tu celular.");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Leer y obedecer: loop()',
        explicacion: 'Si llegó una letra, la leemos y decidimos qué hacer con if. Además le contestamos al celular.',
        lineas: [
          ['void loop() {', ''],
          ['  if (SerialBT.available()) {  // ¿llegó algo del celular?', 'available() dice cuántas letras han llegado y no se han leído. Si es 0, no hay nada nuevo.'],
          ['    char letra = SerialBT.read();  // lee una letra', 'char guarda una sola letra. read() toma la siguiente letra que llegó.'],
          ['', ''],
          ['    if (letra == \'P\' || letra == \'p\') {', 'Las letras sueltas van entre comillas simples. Aceptamos P mayúscula o minúscula (|| = "o").'],
          ['      digitalWrite(LED, HIGH);', 'Prende el LED.'],
          ['      SerialBT.println("LED prendido");  // le contesta al celular', 'Este mensaje viaja por Bluetooth y aparece en la app.'],
          ['      Serial.println("Recibí P: LED prendido");', 'Y este, en el monitor serie de la computadora.'],
          ['    } else if (letra == \'A\' || letra == \'a\') {', 'else if = "si no, ¿será…?". Revisa otra posibilidad.'],
          ['      digitalWrite(LED, LOW);', 'Apaga el LED.'],
          ['      SerialBT.println("LED apagado");', ''],
          ['      Serial.println("Recibí A: LED apagado");', ''],
          ['    } else if (letra != \'\\r\' && letra != \'\\n\') {  // ignora el "Enter"', 'La app manda un "Enter" (\\r y \\n) después de cada mensaje. && = "y": solo contestamos si no es ninguno de los dos.'],
          ['      SerialBT.println("No entiendo. Manda P o A.");', 'Cualquier otra letra recibe esta respuesta.'],
          ['    }', ''],
          ['  }', ''],
          ['  delay(20);', 'Una pausa cortita entre revisiones.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      g.SerialBT = A.crearBluetooth();
      A.pinMode(LED, A.OUTPUT);
      A.Serial.begin(115200);
      g.SerialBT.begin(NOMBRE_BT);
      A.Serial.println(`Bluetooth listo. Busca ${NOMBRE_BT} en tu celular.`);
    },
    *loop(A) {
      const bt = A.globales.SerialBT;
      if (bt.available()) {
        const letra = bt.read();
        if (letra === 'P' || letra === 'p') {
          A.digitalWrite(LED, A.HIGH);
          bt.println('LED prendido');
          A.Serial.println('Recibí P: LED prendido');
        } else if (letra === 'A' || letra === 'a') {
          A.digitalWrite(LED, A.LOW);
          bt.println('LED apagado');
          A.Serial.println('Recibí A: LED apagado');
        } else if (letra !== '\r' && letra !== '\n') {
          bt.println('No entiendo. Manda P o A.');
        }
      }
      yield A.delay(20);
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar". En el celular de abajo vincula "${NOMBRE_BT}", abre la app y toca "Conectar". Manda P para prender y A para apagar (o usa los botones M1 y M2). Prueba también a mandar una palabra, como hola.`,
    pines: [[LED, 'LED rojo']],
    enfoque: ['esp', 'led', 'resistencia'],
    celularBT: { botones: [['M1', 'P'], ['M2', 'A']] },
    alPin(pin, valor, tipo, p) {
      if (pin === LED) p.led.userData.setEncendido(valor ? 0.6 : 0);
    },
    reiniciar(p) { p.led.userData.setEncendido(0); },
  },

  preguntas: [
    {
      pregunta: '¿Por qué esta práctica no funciona con un iPhone?',
      opciones: ['Porque el iPhone no deja que las apps usen Bluetooth clásico', 'Porque el iPhone no tiene Bluetooth', 'Porque la app cuesta dinero'],
      correcta: 0,
      explicacion: 'BluetoothSerial usa Bluetooth clásico. Android lo permite; el iPhone solo deja usar Bluetooth de bajo consumo (BLE), que se programa distinto.',
    },
    {
      pregunta: 'Con el LED prendido, mandas la palabra "hola". ¿Qué pasa?',
      opciones: ['Nada, porque "hola" no es P ni A', 'Contesta 3 veces "No entiendo" y el LED se apaga', 'El LED parpadea 4 veces'],
      correcta: 1,
      explicacion: 'El loop lee letra por letra: h, o y l no son comandos ("No entiendo"), pero la a sí: apaga el LED. ¡Pruébalo en la simulación!',
    },
    {
      pregunta: 'Comparado con la página WiFi de E5, ¿qué es cierto del Bluetooth?',
      opciones: ['Llega más lejos que el WiFi', 'No necesita red ni dirección IP, pero solo funciona de cerca (unos 10 metros)', 'Necesita internet'],
      correcta: 1,
      explicacion: 'Con Bluetooth el celular se conecta directo al ESP32: solo hay que vincularlo. A cambio, el alcance es corto.',
    },
  ],
  reto: {
    texto: 'Agrega la letra T: cada vez que la mandes, el LED cambia (si estaba prendido se apaga y si estaba apagado se prende).',
    pista: 'Agrega otro else if (letra == \'T\' || letra == \'t\') { digitalWrite(LED, !digitalRead(LED)); } antes del último. digitalRead lee cómo está el pin y ! lo voltea. Ponle la T al botón M3 de la app.',
  },
};
