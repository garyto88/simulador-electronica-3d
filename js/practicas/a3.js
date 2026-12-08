// ==========================================================
// Práctica A3. Botón que enciende un LED.
// LED: pin 13 → a10 · resistencia 220 Ω c10–c14 · LED ánodo e14, cátodo e15 · a15 → GND (arriba).
// Botón: cruza el canal en las columnas 20 y 22 (e20/f20 unidas por dentro, e22/f22 unidas por dentro).
//        pin 2 → a20; j22 → GND (abajo). Al presionar, el pin 2 queda unido a GND.
// ==========================================================

export default {
  id: 'a3',
  placa: 'arduino',
  editable: true, // se puede programar en editor.html?p=a3
  numero: 'A3',
  titulo: 'Botón que enciende un LED',
  objetivo: 'Leer un botón con digitalRead y usar if/else para encender el LED solo mientras está presionado.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Botón (push button)', ficha: 'boton' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω', ficha: 'resistencia' },
    { cantidad: 4, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const resistencia = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('c', 10), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI;
    M.colocarEn(led, 'anodo', hoyo('e', 14), 3 * MM);
    const boton = M.boton();
    M.colocarEn(boton, 'a1', hoyo('e', 20), 2 * MM);

    return {
      uno, pb, resistencia, led, boton,
      cable13: M.cable(pinUno('D13'), hoyo('a', 10), 'naranja', { altura: 16 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('a', 15), 'negro', { altura: 22 * MM }),
      cable2: M.cable(pinUno('D2'), hoyo('a', 20), 'amarillo', { altura: 18 * MM }),
      cableGndBoton: M.cable(pinUno('GND1'), hoyo('j', 22), 'negro', { altura: 14 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Arma el LED como en la práctica A1: resistencia de 220 Ω de c10 a c14 y LED con la patita larga en e14 y la corta en e15.', piezas: ['resistencia', 'led'], nuevo: 'LED y resistencia' },
    { texto: 'Conecta el pin 13 a a10 y el GND de arriba a a15.', piezas: ['cable13', 'cableGnd'], nuevo: 'Pin 13 y GND' },
    { texto: 'Coloca el botón cruzando el canal central: sus patitas en e20, f20, e22 y f22. Debe entrar sin forzarlo; si no entra, gíralo un cuarto de vuelta.', piezas: ['boton'], nuevo: 'Botón cruzando el canal' },
    { texto: 'Conecta el pin 2 a a20 (un lado del botón).', piezas: ['cable2'], nuevo: 'Pin 2 → a20' },
    { texto: 'Conecta un GND de la parte de abajo del Arduino (junto a 5V) a j22 (el otro lado del botón).', piezas: ['cableGndBoton'], nuevo: 'GND → j22' },
    { texto: 'Conecta el USB y sube el programa. Abre el monitor serie (lupa de arriba a la derecha) a 9600 baudios para ver los mensajes.', piezas: [] },
  ],

  codigo: {
    archivo: 'a3_boton_led.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: '',
        lineas: [
          ['// Práctica A3: botón que enciende un LED', ''],
          ['// Botón entre el pin 2 y GND. LED en el pin 13 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int BOTON = 2;', 'El botón está en el pin 2.'],
          ['const int LED = 13;', 'El LED está en el pin 13.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Ahora tenemos una entrada (el botón) y una salida (el LED).',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(BOTON, INPUT_PULLUP);  // entrada con resistencia interna', 'INPUT = entrada: el Arduino lee. PULLUP activa una resistencia interna que deja el pin en HIGH mientras nadie lo toca. Al presionar, el botón lo une con GND y lee LOW.'],
          ['  pinMode(LED, OUTPUT);', 'El LED es salida, como en A1.'],
          ['  Serial.begin(9600);  // para mandar mensajes a la computadora', 'Abre la comunicación con la computadora a 9600 baudios (velocidad). El monitor serie debe tener la misma velocidad.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Leer y decidir: loop()',
        explicacion: 'Primero se lee el botón y se guarda en una variable; luego if/else decide qué hacer.',
        lineas: [
          ['void loop() {', ''],
          ['  int estado = digitalRead(BOTON);  // HIGH = suelto, LOW = presionado', 'digitalRead lee el pin y regresa HIGH o LOW. Lo guardamos en la variable "estado" (una cajita con nombre que guarda un número).'],
          ['', ''],
          ['  if (estado == LOW) {  // ¿está presionado?', 'if pregunta algo. == significa "es igual a" (dos signos: uno solo sirve para guardar).'],
          ['    digitalWrite(LED, HIGH);', 'Si la respuesta es sí: enciende el LED.'],
          ['    Serial.println("Presionado");', 'Y manda el texto "Presionado" al monitor serie.'],
          ['  } else {', 'else = "si no". Se ejecuta cuando la pregunta del if es falsa.'],
          ['    digitalWrite(LED, LOW);', 'Apaga el LED.'],
          ['    Serial.println("Suelto");', 'Y escribe "Suelto".'],
          ['  }', 'Fin del if/else.'],
          ['  delay(100);  // 10 lecturas por segundo', 'Una pausa corta para no llenar el monitor serie de mensajes.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(2, A.INPUT_PULLUP);
      A.pinMode(13, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      const estado = A.digitalRead(2);
      if (estado === A.LOW) {
        A.digitalWrite(13, A.HIGH);
        A.Serial.println('Presionado');
      } else {
        A.digitalWrite(13, A.LOW);
        A.Serial.println('Suelto');
      }
      yield A.delay(100);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mantén presionado el botón de abajo: el LED se enciende y el monitor serie dice "Presionado". Al soltarlo, se apaga.',
    pines: [[2, 'botón'], [13, 'LED rojo y LED "L"']],
    enfoque: ['led', 'boton', 'resistencia'],
    controles: [
      { tipo: 'boton', id: 'boton', etiqueta: 'Mantén presionado el botón', alCambiar: (si, p) => p.boton.userData.setPresionado(si) },
    ],
    leerDigital: (pin, estado) => (pin === 2 ? (estado.boton ? 0 : 1) : undefined),
    alPin(pin, valor, tipo, p) {
      if (pin !== 13) return;
      p.led.userData.setEncendido(valor ? 0.8 : 0);
      p.uno.userData.setLedL(!!valor);
    },
    reiniciar(p) {
      p.led.userData.setEncendido(0);
      p.uno.userData.setLedL(false);
      p.boton.userData.setPresionado(false);
    },
  },

  preguntas: [
    {
      pregunta: 'Con INPUT_PULLUP, ¿qué lee digitalRead cuando el botón está presionado?',
      opciones: ['HIGH', 'LOW', '1023'],
      correcta: 1,
      explicacion: 'Al presionar, el botón une el pin 2 con GND (0 V), así que lee LOW. Suelto, la resistencia interna lo deja en HIGH.',
    },
    {
      pregunta: '¿Qué hace la estructura if / else?',
      opciones: ['Repite algo muchas veces', 'Elige entre dos caminos según una condición', 'Espera un tiempo'],
      correcta: 1,
      explicacion: 'Si la condición es verdadera hace lo del if; si es falsa, lo del else.',
    },
    {
      pregunta: '¿Cuál es la diferencia entre = y == ?',
      opciones: ['Ninguna', '= guarda un valor; == compara si dos cosas son iguales', '== guarda un valor; = compara'],
      correcta: 1,
      explicacion: 'estado = 5 guarda un 5 en la variable. estado == LOW pregunta si estado vale LOW. Confundirlos es un error muy común.',
    },
  ],
  reto: {
    texto: 'Convierte el botón en interruptor: cada vez que lo presiones, el LED cambia (si estaba apagado se enciende y si estaba encendido se apaga), y se queda así al soltar.',
    pista: 'Usa una variable bool encendido = false; y guarda la lectura anterior. Cuando la anterior sea HIGH y la actual LOW (acabas de presionar), haz encendido = !encendido; y espera delay(50) para evitar rebotes.',
  },
};
