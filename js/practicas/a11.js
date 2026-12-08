// ==========================================================
// Práctica A11. Motor de CD con transistor: el pin del Arduino no da suficiente corriente para un motor,
// así que controla un transistor TIP120 que hace de "llave". Diodo 1N4007 de protección. Velocidad con PWM.
// Protoboard (mitad de atrás, filas a–e):
//   pin ~9 → a16 · 1 kΩ b16–b20 · TIP120 con las letras hacia enfrente: B e20, C e21, E e22
//   a22 (emisor) → línea − de arriba ← GND del Arduino
//   5V del Arduino → a25 · diodo 1N4007: ánodo c21, cátodo (franja) c25
//   motor: terminal + → b25 (5 V) · terminal − → b21 (colector)
// El motor descansa en la mesa, detrás de la protoboard.
// ==========================================================

const MOTOR = 9;
const ARRANQUE = 50; // con menos PWM que esto, un motor pequeño casi no vence su propia fricción

export default {
  id: 'a11',
  editable: true, // se puede programar en editor.html?p=a11
  placa: 'arduino',
  numero: 'A11',
  titulo: 'Motor de CD con transistor',
  objetivo: 'Encender un motor y cambiar su velocidad usando un transistor como llave, porque el pin del Arduino solo no puede moverlo.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Motor de CD pequeño de 3 a 6 V (de juguete) con una hélice o un pedazo de cinta en la flecha', ficha: null },
    { cantidad: 1, nombre: 'Transistor TIP120', ficha: null },
    { cantidad: 1, nombre: 'Diodo 1N4007 (o 1N4001)', ficha: null },
    { cantidad: 1, nombre: 'Resistencia de 1 kΩ (café, negro, rojo, dorado)', ficha: 'resistencia' },
    { cantidad: 6, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const resistencia = M.resistencia({ bandas: ['café', 'negro', 'rojo', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('b', 16), 2.5 * MM);
    const transistor = M.transistorTip120();
    M.colocarEn(transistor, 'B', hoyo('e', 20), 3 * MM);
    const diodo = M.diodo({ separacion: 4 });
    M.colocarEn(diodo, 'anodo', hoyo('c', 21), 2.5 * MM);

    const motor = M.motorDC();
    motor.position.set(hoyo('a', 23).x + 16 * MM, 0, hoyo('sup-', 1).z - 30 * MM);
    motor.updateMatrix();
    const terminal = (n) => motor.userData.pines[n].clone().applyMatrix4(motor.matrix);

    return {
      uno, pb, resistencia, transistor, diodo, motor,
      cable9: M.cable(pinUno('D9'), hoyo('a', 16), 'amarillo', { altura: 16 * MM }),
      cableEmisor: M.cable(hoyo('a', 22), hoyo('sup-', 18), 'negro', { altura: 5 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('sup-', 1), 'negro', { altura: 14 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('a', 25), 'rojo', { altura: 26 * MM }),
      motorMas: M.cable(hoyo('b', 25), terminal('positivo'), 'rojo', { altura: 10 * MM }),
      motorMenos: M.cable(hoyo('b', 21), terminal('negativo'), 'negro', { altura: 14 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. No conectes el USB hasta el final.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Coloca el transistor TIP120 con las letras hacia ti: sus patitas, de izquierda a derecha, son B (base), C (colector) y E (emisor). Ponlas en e20, e21 y e22.', piezas: ['transistor'], nuevo: 'TIP120: B, C, E' },
    { texto: 'Resistencia de 1 kΩ (café, negro, rojo) de b16 a b20, y un cable del pin ~9 a a16. La resistencia cuida al pin: a la base solo le hace falta un poquito de corriente.', piezas: ['resistencia', 'cable9'], nuevo: 'Pin 9 → 1 kΩ → base' },
    { texto: 'Une a22 (emisor) con la línea − de arriba, y el GND del Arduino con esa misma línea.', piezas: ['cableEmisor', 'cableGnd'], nuevo: 'Emisor → GND' },
    { texto: 'Une el pin 5V del Arduino con a25. Esa columna será el + del motor.', piezas: ['cable5v'], nuevo: '5V → columna 25' },
    { texto: 'Coloca el diodo de c21 a c25 con la franja plateada en c25 (del lado de 5V). Si lo pones al revés hace un corto: revisa la franja dos veces.', piezas: ['diodo'], nuevo: 'Diodo: franja en c25' },
    { texto: 'Conecta el motor: un cable de su terminal + a b25 (5 V) y otro de su terminal − a b21 (colector). Si el motor gira al revés de lo que quieres, intercambia estos dos cables.', piezas: ['motor', 'motorMas', 'motorMenos'], nuevo: 'Motor: + a 5 V, − al colector' },
    { texto: 'Sube el programa. ¡Cuidado con la hélice al girar! Si el Arduino se reinicia cuando arranca el motor, el USB no da suficiente corriente: pide a tu maestro un portapilas de 4 pilas AA para el motor (su − unido al GND del Arduino).', piezas: [] },
  ],

  codigo: {
    archivo: 'a11_motor_transistor.ino',
    bloques: [
      {
        titulo: '¿Por qué un transistor?',
        explicacion: 'Un pin del Arduino da máximo unos 20 mA. Un motor pequeño necesita de 100 a 300 mA. El transistor es como una llave de agua: una corriente chiquita en la base deja pasar una corriente grande del colector al emisor.',
        lineas: [
          ['// Práctica A11: motor de CD con transistor', ''],
          ['// Pin 9 → resistencia de 1 kΩ → base del TIP120. Emisor a GND.', ''],
          ['// Motor entre 5V y el colector. Diodo 1N4007 en paralelo con el motor (franja hacia 5V).', ''],
          ['', ''],
          ['const int MOTOR = 9;  // pin con ~ (PWM) que va a la base', 'El pin 9 no mueve el motor: solo le dice al transistor cuánto abrir la "llave".'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(MOTOR, OUTPUT);', ''],
          ['  Serial.begin(9600);', 'Para ver en el monitor serie qué está haciendo el motor.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Velocidades: loop()',
        explicacion: 'Con PWM el transistor se prende y se apaga muy rápido: mientras más tiempo prendido, más rápido gira el motor.',
        lineas: [
          ['void loop() {', ''],
          ['  Serial.println("Lento");', ''],
          ['  analogWrite(MOTOR, 120);  // casi la mitad', '120 de 255: el motor recibe energía casi la mitad del tiempo y gira lento. Con menos de 50 quizá ni arranque.'],
          ['  delay(2000);', ''],
          ['', ''],
          ['  Serial.println("Rapido");', ''],
          ['  analogWrite(MOTOR, 255);  // a toda velocidad', '255: la llave queda abierta todo el tiempo.'],
          ['  delay(2000);', ''],
          ['', ''],
          ['  Serial.println("Apagado");', ''],
          ['  analogWrite(MOTOR, 0);    // se detiene', 'Al cerrar la llave, el motor (que es una bobina) da un "jalón" de voltaje al revés. El diodo lo absorbe y protege al transistor.'],
          ['  delay(2000);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(MOTOR, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      A.Serial.println('Lento');
      A.analogWrite(MOTOR, 120);
      yield A.delay(2000);
      A.Serial.println('Rapido');
      A.analogWrite(MOTOR, 255);
      yield A.delay(2000);
      A.Serial.println('Apagado');
      A.analogWrite(MOTOR, 0);
      yield A.delay(2000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el motor gira lento 2 segundos, rápido 2 segundos y se detiene 2 segundos. Mira en la gráfica cuánto tiempo está prendido el pin 9.',
    pines: [[MOTOR, 'base del transistor']],
    enfoque: ['motor', 'transistor', 'diodo'],
    graficaPwm: { pin: MOTOR, nombre: 'base del transistor' },
    alPin(pin, valor, tipo, p) {
      if (pin !== MOTOR) return;
      const pwm = tipo === 'pwm' ? valor : (valor ? 255 : 0);
      p.motor.userData.setVelocidad(pwm < ARRANQUE ? 0 : (pwm - ARRANQUE) / (255 - ARRANQUE) * 0.85 + 0.15);
    },
    // info (solo en el editor) dice si el pin se usó con digitalWrite o con analogWrite.
    textoPin: (pin, estado, arduino, info) => {
      if (pin !== MOTOR || !arduino) return null;
      const v = arduino.pines[MOTOR];
      if (!v || v.valor === undefined) return null;
      const digital = info && info.tipo === 'digital';
      const pwm = digital ? (v.valor ? 255 : 0) : v.valor;
      const como = pwm === 0 ? 'motor detenido' : pwm < ARRANQUE ? 'muy poco: el motor no alcanza a arrancar' : pwm < 200 ? 'el motor gira lento' : 'el motor gira rápido';
      if (digital) return `digitalWrite ${v.valor ? 'HIGH' : 'LOW'} → ${como}`;
      return `analogWrite ${pwm} (${Math.round((pwm / 255) * 100)} %) → ${como}`;
    },
    reiniciar(p) { p.motor.userData.setVelocidad(0); },
  },

  preguntas: [
    {
      pregunta: '¿Por qué no se conecta el motor directo al pin 9?',
      opciones: ['Porque el pin da muy poca corriente (unos 20 mA) y el motor necesita mucho más', 'Porque el motor es de 127 V', 'Porque el pin 9 no tiene PWM'],
      correcta: 0,
      explicacion: 'El motor pide de 100 a 300 mA. El pin podría dañarse. El transistor deja pasar esa corriente grande cuando el pin se lo indica.',
    },
    {
      pregunta: '¿Para qué sirve el diodo?',
      opciones: ['Para que el motor gire más rápido', 'Para absorber el "jalón" de voltaje del motor al apagarse y proteger al transistor', 'Para encender un LED'],
      correcta: 1,
      explicacion: 'El motor tiene bobinas. Al cortarle la corriente, generan un pico de voltaje al revés; el diodo le da un camino y nada se daña.',
    },
    {
      pregunta: '¿Qué hace analogWrite(MOTOR, 120)?',
      opciones: ['El motor gira 120 vueltas', 'El motor gira más o menos a media velocidad', 'El motor gira 120 grados'],
      correcta: 1,
      explicacion: 'Es PWM, como el brillo del LED en A4: 120 de 255 es casi la mitad del tiempo prendido.',
    },
  ],
  reto: {
    texto: 'Controla la velocidad del motor con un potenciómetro, como el brillo del LED en la práctica A4.',
    pista: 'Conecta el potenciómetro a A0 (extremos a 5V y GND). En el loop: int valor = analogRead(A0); analogWrite(MOTOR, valor / 4); (analogRead da de 0 a 1023 y analogWrite pide de 0 a 255).',
  },
};
