// ==========================================================
// Práctica de EJEMPLO para probar la plantilla (no aparece en el menú).
// Botón en el pin 2 que enciende el LED "L" de la placa (pin 13).
// Sirve de modelo para escribir las prácticas reales.
// ==========================================================

export default {
  id: 'ejemplo',
  placa: 'arduino',
  numero: 'E0',
  titulo: 'Ejemplo: botón y LED de la placa',
  objetivo: 'Comprobar la plantilla: al presionar el botón se enciende el LED "L" del Arduino.',
  tiempo: '10 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Botón', ficha: 'boton' },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  // Arma todo el circuito. Las posiciones están en metros (MM = 0.001).
  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(20 * MM, 0, 0);
    pb.updateMatrix(); uno.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    const boton = M.boton();
    M.colocarEn(boton, 'a1', hoyo('e', 10), 2 * MM);
    return {
      uno,
      pb,
      boton,
      cable2: M.cable(pinUno('D2'), hoyo('a', 10), 'amarillo'),
      cableGnd: M.cable(pinUno('GND'), hoyo('j', 12), 'negro'),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino y la protoboard sobre la mesa.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Coloca el botón cruzando el canal central de la protoboard.', piezas: ['boton'], nuevo: 'Botón' },
    { texto: 'Conecta un cable amarillo del pin 2 a la columna del botón (a10).', piezas: ['cable2'], nuevo: 'Pin 2 → a10' },
    { texto: 'Conecta un cable negro de GND al otro lado del botón (j12).', piezas: ['cableGnd'], nuevo: 'GND → j12' },
  ],

  codigo: {
    archivo: 'e0_ejemplo.ino',
    bloques: [
      {
        titulo: 'Preparación (setup)',
        explicacion: 'Se ejecuta una sola vez, cuando el Arduino arranca.',
        lineas: [
          ['// Ejemplo: botón en el pin 2 y LED de la placa (pin 13)', ''],
          ['void setup() {', 'Aquí empieza la preparación.'],
          ['  pinMode(2, INPUT_PULLUP);', 'El pin 2 es entrada con resistencia interna: lee HIGH si no presionas.'],
          ['  pinMode(13, OUTPUT);', 'El pin 13 es salida: ahí está el LED "L".'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Repetición (loop)',
        explicacion: 'Se repite sin parar mientras el Arduino tenga corriente.',
        lineas: [
          ['void loop() {', ''],
          ['  if (digitalRead(2) == LOW) {', 'Si el botón está presionado (lee LOW)…'],
          ['    digitalWrite(13, HIGH);', '…enciende el LED.'],
          ['  } else {', 'Si no…'],
          ['    digitalWrite(13, LOW);', '…lo apaga.'],
          ['  }', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(2, A.INPUT_PULLUP);
      A.pinMode(13, A.OUTPUT);
    },
    *loop(A) {
      if (A.digitalRead(2) === A.LOW) A.digitalWrite(13, A.HIGH);
      else A.digitalWrite(13, A.LOW);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y luego mantén presionado el botón: el LED "L" de la placa se enciende.',
    pines: { 2: 'botón', 13: 'LED "L"' },
    controles: [
      { tipo: 'boton', id: 'boton', etiqueta: 'Mantén presionado el botón', alCambiar: (si, p) => p.boton.userData.setPresionado(si) },
    ],
    // Con el botón presionado, el pin 2 queda unido a GND (LOW).
    leerDigital: (pin, estado) => (pin === 2 ? (estado.boton ? 0 : 1) : undefined),
    alPin(pin, valor, tipo, p) { if (pin === 13) p.uno.userData.setLedL(!!valor); },
    reiniciar(p) { p.uno.userData.setLedL(false); p.boton.userData.setPresionado(false); },
  },

  preguntas: [
    {
      pregunta: '¿Qué lee el pin 2 cuando NO presionas el botón?',
      opciones: ['LOW', 'HIGH', 'Nada'],
      correcta: 1,
      explicacion: 'Con INPUT_PULLUP el pin queda en HIGH hasta que el botón lo une con GND.',
    },
    {
      pregunta: '¿Dónde está el LED que se enciende?',
      opciones: ['En la protoboard', 'En la placa, junto a la letra L', 'Dentro del botón'],
      correcta: 1,
      explicacion: 'El Arduino UNO trae un LED conectado al pin 13.',
    },
    {
      pregunta: '¿Por qué el botón cruza el canal central?',
      opciones: ['Para que sus dos lados no queden unidos', 'Porque se ve mejor', 'No importa dónde va'],
      correcta: 0,
      explicacion: 'Si no cruza el canal, sus patitas quedan unidas por la protoboard y siempre parece presionado.',
    },
  ],
  reto: {
    texto: 'Cambia el programa para que el LED se apague cuando presionas el botón y se encienda cuando lo sueltas.',
    pista: 'Solo tienes que intercambiar HIGH y LOW dentro del if.',
  },
};
