// ==========================================================
// Práctica A15. Sensor de fuerza (FSR 402): divisor de voltaje como el de la LDR (A6) y tres LEDs
// que se prenden como una barra: entre más fuerte aprietas, más LEDs.
// Cada LED: pin → a[b] · 220 Ω c[b]–c[b+4] · LED ánodo e[b+4], cátodo e[b+5] · a[b+5] → línea − de arriba.
//   verde en el pin 5 (b = 2), amarillo en el 6 (b = 8) y rojo en el 7 (b = 14). GND → línea − de arriba.
// FSR con sus patitas en f22 y f23 · 10 kΩ de g23 a g27 · j22 → 5V · i23 → A0 · j27 → GND (abajo).
// ==========================================================

const LUCES = [
  { nombre: 'verde', pin: 5, base: 2, cable: 'verde', limite: 100 },
  { nombre: 'amarillo', pin: 6, base: 8, cable: 'amarillo', limite: 400 },
  { nombre: 'rojo', pin: 7, base: 14, cable: 'rojo', limite: 700 },
];
const [TOQUE, MEDIO, FUERTE] = LUCES.map((l) => l.limite);

/** Gramos que corresponden a la posición del deslizador (0 = nadie lo toca; 1 a 100 → de 10 g a 5 kg). */
export const gramos = (p) => (p <= 0 ? 0 : 10 ** (1 + (2.7 * p) / 100));

/**
 * Lectura de A0 con cierta fuerza. Modelo aproximado del FSR 402: sin tocar, más de 1 MΩ; su resistencia baja
 * más o menos al revés de la fuerza (unos 40 kΩ con 100 g y unos 5 kΩ con 1 kg). Divisor con 10 kΩ a GND.
 */
export function lecturaFsr(g) {
  const r = g < 5 ? 10e6 : 300000 * (g / 10) ** -0.9;
  return Math.round((1023 * 10000) / (10000 + r));
}

function describir(p) {
  const g = gramos(p);
  if (g === 0) return 'nadie lo toca';
  const peso = g < 1000 ? `${Math.round(g)} g` : `${(g / 1000).toFixed(1)} kg`;
  const como = g < 60 ? 'roce' : g < 300 ? 'toque suave' : g < 1200 ? 'apretón' : 'muy fuerte';
  return `${como} (como ${peso} encima)`;
}

export default {
  id: 'a15',
  editable: true, // se puede programar en editor.html?p=a15
  placa: 'arduino',
  numero: 'A15',
  titulo: 'Sensor de fuerza (FSR)',
  objetivo: 'Medir qué tan fuerte aprietas un sensor de fuerza (FSR) y prender uno, dos o tres LEDs según la presión.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor de fuerza FSR 402 (el redondo)', ficha: null },
    { cantidad: 1, nombre: 'Resistencia de 10 kΩ (café, negro, naranja, dorado)', ficha: 'resistencia' },
    { cantidad: 3, nombre: 'LEDs: verde, amarillo y rojo', ficha: 'led' },
    { cantidad: 3, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 10, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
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
      piezas[`cable_${nombre}`] = M.cable(pinUno(`D${pin}`), hoyo('a', base), cable, { altura: (12 + base * 0.6) * MM });
      piezas[`gnd_${nombre}`] = M.cable(hoyo('a', base + 5), rielCerca(base + 5), 'negro', { altura: 5 * MM });
    });

    const sensor = M.fsr();
    M.colocarEn(sensor, 'a', hoyo('f', 22), 3 * MM);
    const r10k = M.resistencia({ bandas: ['café', 'negro', 'naranja', 'dorado'], separacion: 4 });
    M.colocarEn(r10k, 'a', hoyo('g', 23), 2.5 * MM);
    Object.assign(piezas, {
      sensor, r10k,
      cable5v: M.cable(pinUno('5V'), hoyo('j', 22), 'rojo', { altura: 24 * MM }),
      cableA0: M.cable(pinUno('A0'), hoyo('i', 23), 'blanco', { altura: 16 * MM }),
      cableGndFsr: M.cable(pinUno('GND2'), hoyo('j', 27), 'negro', { altura: 10 * MM }),
    });
    return piezas;
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa y une el GND de arriba del Arduino con la línea − de arriba.', piezas: ['uno', 'pb', 'cableGnd'], nuevo: 'GND → línea −' },
    { texto: 'LED verde: resistencia de 220 Ω de c2 a c6, LED con la patita larga en e6 y la corta en e7, y un cable negro de a7 a la línea −.', piezas: ['r_verde', 'led_verde', 'gnd_verde'], nuevo: 'LED verde' },
    { texto: 'LED amarillo, 6 columnas a la derecha: resistencia de c8 a c12, LED con la larga en e12 y la corta en e13, y cable de a13 a la línea −.', piezas: ['r_amarillo', 'led_amarillo', 'gnd_amarillo'], nuevo: 'LED amarillo' },
    { texto: 'LED rojo: resistencia de c14 a c18, LED con la larga en e18 y la corta en e19, y cable de a19 a la línea −.', piezas: ['r_rojo', 'led_rojo', 'gnd_rojo'], nuevo: 'LED rojo' },
    { texto: 'Une los pines: el 5 con a2 (verde), el 6 con a8 (amarillo) y el 7 con a14 (rojo).', piezas: ['cable_verde', 'cable_amarillo', 'cable_rojo'], nuevo: 'Pines 5, 6 y 7' },
    { texto: 'Mete las patitas del FSR en f22 y f23 con el círculo hacia ti. No tiene polaridad. No dobles la película junto a las patitas: ahí se rompe fácil.', piezas: ['sensor'], nuevo: 'FSR: f22 y f23' },
    { texto: 'Resistencia de 10 kΩ (café, negro, naranja) de g23 a g27. Como con la LDR de A6, el FSR y esta resistencia forman un divisor de voltaje: la columna 23 es el punto que vamos a medir.', piezas: ['r10k'], nuevo: '10 kΩ: g23 a g27' },
    { texto: 'Une 5V con j22, A0 con i23 y un GND de abajo con j27.', piezas: ['cable5v', 'cableA0', 'cableGndFsr'], nuevo: '5V, A0 y GND' },
    { texto: 'Sube el programa y abre el monitor serie. Aprieta el círculo con el dedo: suave prende el verde, más fuerte el amarillo y muy fuerte el rojo.', piezas: [] },
  ],

  codigo: {
    archivo: 'a15_sensor_fuerza.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'El FSR es una resistencia que cambia con la fuerza: sin tocarlo tiene más de un millón de ohms y, al apretarlo, baja hasta unos cuantos cientos. No es una báscula (no mide gramos exactos), pero sirve muy bien para saber si aprietas poco o mucho.',
        lineas: [
          ['// Práctica A15: sensor de fuerza (FSR) y 3 LEDs', ''],
          ['// FSR entre 5V y A0; resistencia de 10 kohms entre A0 y GND.', ''],
          ['// LEDs con resistencia de 220 ohms: verde en 5, amarillo en 6, rojo en 7.', ''],
          ['', ''],
          ['const int FSR = A0;', 'El punto entre el FSR y la resistencia de 10 kΩ va a A0.'],
          ['const int VERDE = 5;', ''],
          ['const int AMARILLO = 6;', ''],
          ['const int ROJO = 7;', ''],
          ['', ''],
          [`const int TOQUE = ${TOQUE};   // más que esto: prende el verde`, 'Tres límites, de menor a mayor. Puedes cambiarlos según qué tan fuerte aprieten tus compañeros.'],
          [`const int MEDIO = ${MEDIO};   // más que esto: también el amarillo`, ''],
          [`const int FUERTE = ${FUERTE};  // más que esto: también el rojo`, ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(VERDE, OUTPUT);', 'Los tres LEDs son salidas.'],
          ['  pinMode(AMARILLO, OUTPUT);', ''],
          ['  pinMode(ROJO, OUTPUT);', ''],
          ['  Serial.begin(9600);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir y prender: loop()',
        explicacion: 'Son tres if separados (no else if): cada LED revisa su propio límite. Por eso, con mucha fuerza se cumplen los tres y se prenden los tres, como una barra.',
        lineas: [
          ['void loop() {', ''],
          ['  int fuerza = analogRead(FSR);  // 0 = nadie lo toca', 'Sin tocarlo, el FSR casi no deja pasar corriente y la resistencia de 10 kΩ deja A0 en 0 V: lee 0. Con más fuerza, el número sube.'],
          ['  Serial.print("Fuerza: ");', ''],
          ['  Serial.println(fuerza);', ''],
          ['', ''],
          ['  if (fuerza > TOQUE) {', '¿Lo están tocando aunque sea poquito?'],
          ['    digitalWrite(VERDE, HIGH);', ''],
          ['  } else {', ''],
          ['    digitalWrite(VERDE, LOW);', ''],
          ['  }', ''],
          ['', ''],
          ['  if (fuerza > MEDIO) {', '¿Aprietan más fuerte?'],
          ['    digitalWrite(AMARILLO, HIGH);', ''],
          ['  } else {', ''],
          ['    digitalWrite(AMARILLO, LOW);', ''],
          ['  }', ''],
          ['', ''],
          ['  if (fuerza > FUERTE) {', '¿Aprietan muy fuerte?'],
          ['    digitalWrite(ROJO, HIGH);', ''],
          ['  } else {', ''],
          ['    digitalWrite(ROJO, LOW);', ''],
          ['  }', ''],
          ['  delay(100);  // 10 lecturas por segundo', 'Rápido para que los LEDs respondan al momento.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      LUCES.forEach((l) => A.pinMode(l.pin, A.OUTPUT));
      A.Serial.begin(9600);
    },
    *loop(A) {
      const fuerza = A.analogRead(A.A0);
      A.Serial.print('Fuerza: ');
      A.Serial.println(fuerza);
      A.digitalWrite(5, fuerza > TOQUE ? A.HIGH : A.LOW);
      A.digitalWrite(6, fuerza > MEDIO ? A.HIGH : A.LOW);
      A.digitalWrite(7, fuerza > FUERTE ? A.HIGH : A.LOW);
      yield A.delay(100);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mueve la fuerza del dedo: con un toque suave se prende el verde, con un apretón también el amarillo y muy fuerte los tres.',
    pines: [[14, 'FSR'], [5, 'LED verde'], [6, 'LED amarillo'], [7, 'LED rojo']],
    enfoque: ['sensor', 'r10k', 'led_verde', 'led_amarillo', 'led_rojo'],
    controles: [
      {
        tipo: 'deslizador', id: 'fuerza', etiqueta: 'Fuerza del dedo', min: 0, max: 100, valor: 0,
        formato: (v) => describir(v),
        alCambiar: (v, p) => p.sensor.userData.setPresion(v / 100),
      },
    ],
    leerAnalogico: (pin, estado) => (pin === 14 ? lecturaFsr(gramos(estado.fuerza ?? 0)) : 0),
    alPin(pin, valor, tipo, p) {
      const luz = LUCES.find((l) => l.pin === pin);
      // Con analogWrite (en el editor) el brillo sigue al PWM; el ojo no es lineal (como en A4).
      if (luz) p[`led_${luz.nombre}`].userData.setEncendido(tipo === 'pwm' ? 0.9 * Math.sqrt(valor / 255) : (valor ? 0.9 : 0));
    },
    reiniciar(p) { LUCES.forEach((l) => p[`led_${l.nombre}`].userData.setEncendido(0)); },
  },

  preguntas: [
    {
      pregunta: 'Si nadie toca el FSR, ¿qué número lee analogRead?',
      opciones: ['Casi 0', 'Casi 1023', 'Unos 512'],
      correcta: 0,
      explicacion: 'Sin fuerza, el FSR tiene una resistencia enorme y la de 10 kΩ deja A0 conectado a GND: lee casi 0.',
    },
    {
      pregunta: 'Si el monitor serie dice "Fuerza: 550", ¿qué LEDs están prendidos?',
      opciones: ['Solo el verde', 'El verde y el amarillo', 'Los tres'],
      correcta: 1,
      explicacion: '550 es mayor que 100 (verde) y que 400 (amarillo), pero menor que 700 (rojo).',
    },
    {
      pregunta: '¿Qué pasaría si usaras else if en lugar de tres if separados (revisando primero TOQUE)?',
      opciones: ['Nada, funciona igual', 'Con un apretón fuerte solo se prendería el verde, porque se cumple la primera condición y ya no revisa las demás', 'Se prenderían los tres siempre'],
      correcta: 1,
      explicacion: 'Con else if solo se ejecuta la primera condición que se cumpla. Con if separados, cada LED decide por su cuenta.',
    },
  ],
  reto: {
    texto: '¿Quién aprieta más fuerte? Guarda la lectura más grande y muéstrala en el monitor serie como "Récord".',
    pista: 'Antes del setup: int record = 0; En el loop, después de leer: if (fuerza > record) { record = fuerza; Serial.print("Nuevo record: "); Serial.println(record); }',
  },
};
