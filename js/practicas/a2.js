// ==========================================================
// Práctica A2. Semáforo (como los de México: el verde parpadea antes del amarillo).
// Cada luz: pin → cable → a[b] · resistencia 220 Ω c[b]–c[b+4] · LED ánodo e[b+4], cátodo e[b+5] · a[b+5] → cable → línea − de arriba.
// Rojo en el pin 12 (b = 4), amarillo en el 11 (b = 12) y verde en el 10 (b = 20). GND del Arduino → línea −.
// ==========================================================

const LUCES = [
  { nombre: 'rojo', pin: 12, base: 4, cable: 'rojo' },
  { nombre: 'amarillo', pin: 11, base: 12, cable: 'amarillo' },
  { nombre: 'verde', pin: 10, base: 20, cable: 'verde' },
];

export default {
  id: 'a2',
  placa: 'arduino',
  editable: true, // se puede programar en editor.html?p=a2
  numero: 'A2',
  titulo: 'Semáforo',
  objetivo: 'Controlar tres LEDs con tiempos distintos para imitar un semáforo, usando un ciclo for para el parpadeo.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 3, nombre: 'LEDs: rojo, amarillo y verde', ficha: 'led' },
    { cantidad: 3, nombre: 'Resistencias de 220 Ω', ficha: 'resistencia' },
    { cantidad: 7, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    // Agujero de la línea − de arriba que queda más cerca de una columna.
    const rielCerca = (col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo('sup-', n).x - x) < Math.abs(hoyo('sup-', mejor).x - x)) mejor = n;
      return hoyo('sup-', mejor);
    };

    const piezas = { uno, pb, cableGnd: M.cable(pinUno('GND'), hoyo('sup-', 1), 'negro', { altura: 14 * MM }) };
    LUCES.forEach(({ nombre, pin, base, cable }) => {
      const r = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
      M.colocarEn(r, 'a', hoyo('c', base), 2.5 * MM);
      const led = M.led({ color: nombre });
      led.rotation.y = Math.PI; // ánodo a la izquierda
      M.colocarEn(led, 'anodo', hoyo('e', base + 4), 3 * MM);
      piezas[`r_${nombre}`] = r;
      piezas[`led_${nombre}`] = led;
      piezas[`cable_${nombre}`] = M.cable(pinUno(`D${pin}`), hoyo('a', base), cable, { altura: (14 + base * 0.6) * MM });
      piezas[`gnd_${nombre}`] = M.cable(hoyo('a', base + 5), rielCerca(base + 5), 'negro', { altura: 5 * MM });
    });
    return piezas;
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Une el GND del Arduino con la línea − (azul) de arriba de la protoboard. Ahí conectaremos las tres patitas cortas.', piezas: ['cableGnd'], nuevo: 'GND → línea −' },
    { texto: 'Luz roja: resistencia de c4 a c8, LED rojo con la patita larga en e8 y la corta en e9, y un cable negro de a9 a la línea −.', piezas: ['r_rojo', 'led_rojo', 'gnd_rojo'], nuevo: 'Luz roja' },
    { texto: 'Luz amarilla: igual, 8 columnas a la derecha: resistencia de c12 a c16, LED con la larga en e16 y la corta en e17, y cable de a17 a la línea −.', piezas: ['r_amarillo', 'led_amarillo', 'gnd_amarillo'], nuevo: 'Luz amarilla' },
    { texto: 'Luz verde: resistencia de c20 a c24, LED con la larga en e24 y la corta en e25, y cable de a25 a la línea −.', piezas: ['r_verde', 'led_verde', 'gnd_verde'], nuevo: 'Luz verde' },
    { texto: 'Conecta los pines: el 12 a a4 (rojo), el 11 a a12 (amarillo) y el 10 a a20 (verde).', piezas: ['cable_rojo', 'cable_amarillo', 'cable_verde'], nuevo: 'Pines 12, 11 y 10' },
    { texto: 'Revisa que cada patita larga esté del lado de su resistencia. Conecta el USB y sube el programa.', piezas: [] },
  ],

  codigo: {
    archivo: 'a2_semaforo.ino',
    bloques: [
      {
        titulo: 'Nombres de los pines',
        explicacion: 'Un nombre por cada luz: así no hay que recordar qué número es cada color.',
        lineas: [
          ['// Práctica A2: semáforo', ''],
          ['// Rojo en el pin 12, amarillo en el 11 y verde en el 10 (cada uno con 220 ohms).', ''],
          ['', ''],
          ['const int ROJO = 12;', 'ROJO vale 12: el pin de la luz roja.'],
          ['const int AMARILLO = 11;', 'AMARILLO vale 11.'],
          ['const int VERDE = 10;', 'VERDE vale 10.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Los tres pines serán salidas.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(ROJO, OUTPUT);', 'El pin 12 manda voltaje a la luz roja.'],
          ['  pinMode(AMARILLO, OUTPUT);', 'El pin 11, a la amarilla.'],
          ['  pinMode(VERDE, OUTPUT);', 'El pin 10, a la verde.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Verde y verde parpadeando',
        explicacion: 'El ciclo for repite un bloque varias veces. Aquí hace que el verde parpadee 3 veces.',
        lineas: [
          ['void loop() {', 'Todo el ciclo del semáforo se repite para siempre.'],
          ['  // 1) Verde: los coches avanzan', ''],
          ['  digitalWrite(VERDE, HIGH);', 'Se enciende la luz verde.'],
          ['  delay(5000);', 'Se queda encendida 5 segundos (5000 ms).'],
          ['', ''],
          ['  // 2) Verde parpadeando 3 veces: aviso de que va a cambiar', ''],
          ['  for (int i = 0; i < 3; i++) {', 'for repite lo de adentro: i empieza en 0, se repite mientras i < 3, y cada vez i aumenta 1 (i++). Son 3 vueltas: i = 0, 1 y 2.'],
          ['    digitalWrite(VERDE, LOW);', 'Apaga el verde…'],
          ['    delay(500);', '…medio segundo…'],
          ['    digitalWrite(VERDE, HIGH);', '…lo vuelve a encender…'],
          ['    delay(500);', '…otro medio segundo.'],
          ['  }', 'Fin del for.'],
          ['  digitalWrite(VERDE, LOW);', 'Al terminar los parpadeos, el verde se apaga.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Amarillo y rojo',
        explicacion: 'Cada luz se enciende, espera su tiempo y se apaga antes de pasar a la siguiente.',
        lineas: [
          ['  // 3) Amarillo: precaución', ''],
          ['  digitalWrite(AMARILLO, HIGH);', 'Enciende el amarillo.'],
          ['  delay(2000);', '2 segundos.'],
          ['  digitalWrite(AMARILLO, LOW);', 'Lo apaga.'],
          ['', ''],
          ['  // 4) Rojo: alto total', ''],
          ['  digitalWrite(ROJO, HIGH);', 'Enciende el rojo.'],
          ['  delay(5000);', '5 segundos.'],
          ['  digitalWrite(ROJO, LOW);', 'Lo apaga y loop vuelve a empezar con el verde.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(12, A.OUTPUT);
      A.pinMode(11, A.OUTPUT);
      A.pinMode(10, A.OUTPUT);
    },
    *loop(A) {
      A.digitalWrite(10, A.HIGH);
      yield A.delay(5000);
      for (let i = 0; i < 3; i++) {
        A.digitalWrite(10, A.LOW);
        yield A.delay(500);
        A.digitalWrite(10, A.HIGH);
        yield A.delay(500);
      }
      A.digitalWrite(10, A.LOW);
      A.digitalWrite(11, A.HIGH);
      yield A.delay(2000);
      A.digitalWrite(11, A.LOW);
      A.digitalWrite(12, A.HIGH);
      yield A.delay(5000);
      A.digitalWrite(12, A.LOW);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y observa el ciclo completo: verde 5 s, verde parpadea 3 veces, amarillo 2 s y rojo 5 s.',
    pines: [[12, 'LED rojo'], [11, 'LED amarillo'], [10, 'LED verde']],
    enfoque: ['led_rojo', 'led_amarillo', 'led_verde', 'r_rojo', 'r_verde'],
    alPin(pin, valor, tipo, p) {
      const luz = LUCES.find((l) => l.pin === pin);
      if (luz) p[`led_${luz.nombre}`].userData.setEncendido(valor ? 0.8 : 0);
    },
    reiniciar(p) { LUCES.forEach((l) => p[`led_${l.nombre}`].userData.setEncendido(0)); },
  },

  preguntas: [
    {
      pregunta: 'Con for (int i = 0; i < 3; i++), ¿cuántas veces parpadea el verde?',
      opciones: ['2 veces', '3 veces', '4 veces'],
      correcta: 1,
      explicacion: 'i toma los valores 0, 1 y 2. Cuando i llega a 3 ya no se cumple i < 3 y el for termina: 3 vueltas.',
    },
    {
      pregunta: '¿Cuánto dura un ciclo completo del semáforo?',
      opciones: ['12 segundos', '15 segundos', '10 segundos'],
      correcta: 1,
      explicacion: 'Verde 5 s + parpadeo 3 s (3 × 1 s) + amarillo 2 s + rojo 5 s = 15 s.',
    },
    {
      pregunta: '¿Por qué cada LED lleva su propia resistencia?',
      opciones: ['Porque cada LED necesita limitar su corriente', 'Porque el Arduino solo tiene una salida', 'Para que cambien de color'],
      correcta: 0,
      explicacion: 'Cada LED está en su propio camino de corriente (su pin), así que cada uno necesita su resistencia de 220 Ω.',
    },
  ],
  reto: {
    texto: 'Agrega un semáforo para peatones con dos LEDs más (verde en el pin 7 y rojo en el pin 6): cuando los coches tienen rojo, los peatones tienen verde; el resto del tiempo, rojo.',
    pista: 'Arma los dos LEDs igual que los otros (cada uno con su resistencia). En el código, enciende el verde de peatones junto con el ROJO de coches, y el rojo de peatones durante el verde y el amarillo.',
  },
};
