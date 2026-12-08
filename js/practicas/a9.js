// ==========================================================
// Práctica A9. LED RGB: mezclar colores con tres salidas PWM (analogWrite) y una función propia.
// LED RGB de cátodo común con sus 4 patitas en la fila i: rojo i14, cátodo i15 (la más larga), verde i16, azul i17.
// Cada color lleva su resistencia de 220 Ω cruzando el canal (de c a f en su columna):
//   pin ~11 → a14 · 220 Ω c14–f14 → rojo      pin ~10 → a16 · 220 Ω c16–f16 → verde
//   pin ~9  → a17 · 220 Ω c17–f17 → azul      j15 (cátodo) → línea − de abajo ← GND del Arduino
// ==========================================================

const PINES = { rojo: 11, verde: 10, azul: 9 };
const COLORES = [
  ['rojo', 255, 0, 0], ['verde', 0, 255, 0], ['azul', 0, 0, 255], ['amarillo', 255, 255, 0],
  ['cian', 0, 255, 255], ['magenta', 255, 0, 255], ['blanco', 255, 255, 255], ['naranja', 255, 60, 0],
];

export default {
  id: 'a9',
  editable: true, // se puede programar en editor.html?p=a9
  placa: 'arduino',
  numero: 'A9',
  titulo: 'LED RGB',
  objetivo: 'Mezclar luz roja, verde y azul en un LED RGB con tres salidas PWM para formar otros colores.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED RGB de 5 mm de cátodo común (4 patitas)', ficha: null },
    { cantidad: 3, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const rgb = M.ledRgb();
    M.colocarEn(rgb, 'rojo', hoyo('i', 14), 3 * MM);
    // Resistencias de pie sobre el canal: la patita "a" atrás (fila c) y la "b" enfrente (fila f).
    const resistencia = (col) => {
      const r = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 5 });
      r.rotation.y = -Math.PI / 2;
      M.colocarEn(r, 'a', hoyo('c', col), 2.5 * MM);
      return r;
    };
    return {
      uno, pb, rgb,
      rRojo: resistencia(14), rVerde: resistencia(16), rAzul: resistencia(17),
      cRojo: M.cable(pinUno('D11'), hoyo('a', 14), 'rojo', { altura: 16 * MM }),
      cVerde: M.cable(pinUno('D10'), hoyo('a', 16), 'verde', { altura: 20 * MM }),
      cAzul: M.cable(pinUno('D9'), hoyo('a', 17), 'azul', { altura: 24 * MM }),
      cCatodo: M.cable(hoyo('j', 15), hoyo('inf-', 13), 'negro', { altura: 5 * MM }),
      cGnd: M.cable(pinUno('GND2'), hoyo('inf-', 1), 'negro', { altura: 12 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Mira las 4 patitas del LED RGB: la más larga es el cátodo (−). Ponlo con sus patitas en i14, i15, i16 e i17, con la más larga en i15. Así quedan: rojo en 14, cátodo en 15, verde en 16 y azul en 17.', piezas: ['rgb'], nuevo: 'LED RGB: la larga en i15' },
    { texto: 'Pon las tres resistencias de 220 Ω cruzando el canal, cada una en su columna: de c14 a f14 (rojo), de c16 a f16 (verde) y de c17 a f17 (azul). La columna 15 (cátodo) no lleva resistencia.', piezas: ['rRojo', 'rVerde', 'rAzul'], nuevo: '3 resistencias de 220 Ω' },
    { texto: 'Cables de color: pin ~11 a a14 (rojo), pin ~10 a a16 (verde) y pin ~9 a a17 (azul). Los tres pines tienen ~: pueden hacer PWM.', piezas: ['cRojo', 'cVerde', 'cAzul'], nuevo: 'Pines ~11, ~10 y ~9' },
    { texto: 'Une j15 (cátodo) con la línea − de abajo, y un GND del Arduino con esa misma línea.', piezas: ['cCatodo', 'cGnd'], nuevo: 'Cátodo → GND' },
    { texto: 'Sube el programa. Si tu LED es de ánodo común (la patita larga va a 5V en lugar de GND), los colores salen al revés: en la función color usa 255 − r, 255 − g y 255 − b.', piezas: [] },
  ],

  codigo: {
    archivo: 'a9_led_rgb.ino',
    bloques: [
      {
        titulo: 'Nombres de los pines',
        explicacion: 'Un LED RGB son tres LEDs (rojo, verde y azul) en una sola cápsula, con una patita común. Cada color va a su propio pin.',
        lineas: [
          ['// Práctica A9: LED RGB', ''],
          ['// Cátodo común a GND. Rojo al pin 11, verde al 10 y azul al 9 (cada uno con 220 ohms).', ''],
          ['', ''],
          ['const int ROJO = 11;', 'Los tres pines tienen ~ en la placa: pueden usar analogWrite (PWM).'],
          ['const int VERDE = 10;', ''],
          ['const int AZUL = 9;', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Nuestra función color()',
        explicacion: 'En lugar de escribir tres analogWrite cada vez, hacemos una función que recibe los tres números.',
        lineas: [
          ['void color(int r, int g, int b) {', 'Una función con tres "ingredientes": r (rojo), g (verde, green) y b (azul, blue), cada uno de 0 a 255.'],
          ['  analogWrite(ROJO, r);', 'Cuánta luz roja: 0 = nada, 255 = toda.'],
          ['  analogWrite(VERDE, g);', 'Cuánta luz verde.'],
          ['  analogWrite(AZUL, b);', 'Cuánta luz azul. Mezclados, el ojo ve otro color.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(ROJO, OUTPUT);', ''],
          ['  pinMode(VERDE, OUTPUT);', ''],
          ['  pinMode(AZUL, OUTPUT);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Los colores: loop()',
        explicacion: 'La luz se mezcla distinto que la pintura: rojo + verde da amarillo, y los tres juntos dan blanco.',
        lineas: [
          ['void loop() {', ''],
          ['  color(255, 0, 0);      // rojo', 'Solo rojo.'],
          ['  delay(1000);', ''],
          ['  color(0, 255, 0);      // verde', ''],
          ['  delay(1000);', ''],
          ['  color(0, 0, 255);      // azul', ''],
          ['  delay(1000);', ''],
          ['  color(255, 255, 0);    // amarillo = rojo + verde', 'Con la luz, rojo y verde hacen amarillo (con pintura saldría café).'],
          ['  delay(1000);', ''],
          ['  color(0, 255, 255);    // cian = verde + azul', ''],
          ['  delay(1000);', ''],
          ['  color(255, 0, 255);    // magenta = rojo + azul', ''],
          ['  delay(1000);', ''],
          ['  color(255, 255, 255);  // blanco = los tres', 'Los tres colores al máximo se ven blancos.'],
          ['  delay(1000);', ''],
          ['  color(255, 60, 0);     // naranja = mucho rojo y poco verde', 'Con valores intermedios salen más colores: cambia el 60 y mira.'],
          ['  delay(1000);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      Object.values(PINES).forEach((p) => A.pinMode(p, A.OUTPUT));
    },
    *loop(A) {
      for (const [, r, g, b] of COLORES) {
        A.analogWrite(PINES.rojo, r);
        A.analogWrite(PINES.verde, g);
        A.analogWrite(PINES.azul, b);
        yield A.delay(1000);
      }
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el LED pasa por rojo, verde, azul, amarillo, cian, magenta, blanco y naranja, un segundo cada uno. Mira en la lista cuánto vale cada color.',
    pines: [[PINES.rojo, 'rojo'], [PINES.verde, 'verde'], [PINES.azul, 'azul']],
    enfoque: ['rgb', 'rRojo', 'rAzul'],
    alPin(pin, valor, tipo, p) {
      const u = p.rgb.userData;
      u.valores = u.valores || { r: 0, g: 0, b: 0 };
      const v = tipo === 'pwm' ? valor / 255 : (valor ? 1 : 0);
      if (pin === PINES.rojo) u.valores.r = v;
      if (pin === PINES.verde) u.valores.g = v;
      if (pin === PINES.azul) u.valores.b = v;
      u.setColor(u.valores.r, u.valores.g, u.valores.b);
    },
    reiniciar(p) {
      p.rgb.userData.valores = { r: 0, g: 0, b: 0 };
      p.rgb.userData.setColor(0, 0, 0);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué color da color(255, 255, 0)?',
      opciones: ['Café', 'Amarillo', 'Morado'],
      correcta: 1,
      explicacion: 'Con luz, rojo + verde se ve amarillo. Con pintura sería distinto: la luz se suma.',
    },
    {
      pregunta: '¿Por qué los tres colores van en los pines 9, 10 y 11?',
      opciones: ['Porque son los únicos que dan 5 V', 'Porque tienen ~ y pueden hacer PWM con analogWrite', 'Porque están juntos'],
      correcta: 1,
      explicacion: 'Para mezclar con cantidades intermedias (como 60) se necesita PWM, y solo los pines con ~ lo tienen: 3, 5, 6, 9, 10 y 11.',
    },
    {
      pregunta: '¿Cuál patita del LED RGB de cátodo común va a GND?',
      opciones: ['La más larga', 'La más corta', 'Cualquiera'],
      correcta: 0,
      explicacion: 'La patita más larga es el cátodo común: la comparten los tres LEDs de adentro.',
    },
  ],
  reto: {
    texto: 'Haz que el LED pase poco a poco de rojo a azul, sin saltos.',
    pista: 'Usa un for: for (int i = 0; i <= 255; i++) { color(255 - i, 0, i); delay(10); }. Mientras el rojo baja, el azul sube.',
  },
};
