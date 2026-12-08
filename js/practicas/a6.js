// ==========================================================
// Práctica A6. Luz automática con LDR (divisor de voltaje, analogRead y umbral).
// LED: pin 13 → a10 · resistencia 220 Ω c10–c14 · LED ánodo e14, cátodo e15 · a15 → GND (arriba).
// LDR: patitas en f20 y f21. Resistencia de 10 kΩ de g21 a g25.
//   j20 → 5V · i21 → A0 (la unión de la LDR con la resistencia) · j25 → GND (abajo).
// Más luz → la LDR baja su resistencia → más voltaje en A0 → número más alto.
// ==========================================================

/** Lectura de A0 que daría el divisor (LDR tipo GL5528 de unos 15 kΩ con 10 lux, y 10 kΩ a GND). */
export function lecturaLdr(luzPorcentaje, tapada = false) {
  // Deslizador de 0 a 100 % → de 0.1 a 1000 lux (escala logarítmica, como la sentimos).
  let lux = 10 ** (-1 + (4 * luzPorcentaje) / 100);
  if (tapada) lux = Math.min(lux, 0.5); // con el dedo encima casi no le llega luz
  const rLdr = Math.min(1e6, 15000 * (lux / 10) ** -0.7);
  return Math.round((1023 * 10000) / (10000 + rLdr));
}

function describirLuz(p) {
  const lux = 10 ** (-1 + (4 * p) / 100);
  if (lux < 0.5) return 'noche oscura';
  if (lux < 4) return 'muy poca luz';
  if (lux < 30) return 'poca luz, atardecer';
  if (lux < 300) return 'cuarto con luz';
  return 'mucha luz';
}

const UMBRAL = 400;

export default {
  id: 'a6',
  editable: true, // se puede programar en editor.html?p=a6
  placa: 'arduino',
  numero: 'A6',
  titulo: 'Luz automática con LDR',
  objetivo: 'Medir la luz con una fotorresistencia (LDR) y encender un LED automáticamente cuando oscurece.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Fotorresistencia (LDR)', ficha: 'ldr' },
    { cantidad: 1, nombre: 'Resistencia de 10 kΩ (café, negro, naranja, dorado)', ficha: 'resistencia' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const r220 = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(r220, 'a', hoyo('c', 10), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI; // ánodo (patita larga) a la izquierda
    M.colocarEn(led, 'anodo', hoyo('e', 14), 3 * MM);

    const ldr = M.ldr({ separacion: 2.54 });
    M.colocarEn(ldr, 'a', hoyo('f', 20), 3 * MM);
    // Tapa oscura (como el dedo o una tapita) que aparece al "tapar la LDR" en la simulación.
    const tapa = new THREE.Mesh(
      new THREE.CylinderGeometry(3.4 * MM, 3.4 * MM, 7 * MM, 32),
      new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.7, transparent: true, opacity: 0.85 }));
    tapa.position.set(0, 18.5 * MM, 0); // el centro del grupo queda entre las dos patitas
    tapa.visible = false;
    ldr.add(tapa);
    ldr.userData.tapa = tapa;

    const r10k = M.resistencia({ bandas: ['café', 'negro', 'naranja', 'dorado'], separacion: 4 });
    M.colocarEn(r10k, 'a', hoyo('g', 21), 2.5 * MM);

    return {
      uno, pb, r220, led, ldr, r10k,
      cable13: M.cable(pinUno('D13'), hoyo('a', 10), 'naranja', { altura: 16 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('a', 15), 'negro', { altura: 22 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('j', 20), 'rojo', { altura: 24 * MM }),
      cableA0: M.cable(pinUno('A0'), hoyo('i', 21), 'amarillo', { altura: 16 * MM }),
      cableGndLdr: M.cable(pinUno('GND2'), hoyo('j', 25), 'negro', { altura: 10 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el cable USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Arma el LED como en la práctica A1: resistencia de 220 Ω de c10 a c14 y LED con la patita larga (+) en e14 y la corta (−) en e15.', piezas: ['r220', 'led'], nuevo: 'LED y resistencia de 220 Ω' },
    { texto: 'Une el pin 13 con a10 y el GND de arriba con a15.', piezas: ['cable13', 'cableGnd'], nuevo: 'Pin 13 y GND' },
    { texto: 'Coloca la LDR con sus patitas en f20 y f21. No tiene polaridad: entra en cualquier sentido.', piezas: ['ldr'], nuevo: 'LDR: f20 y f21' },
    { texto: 'Coloca la resistencia de 10 kΩ (café, negro, naranja) de g21 a g25. La columna 21 une la LDR con la resistencia: ese punto es el que vamos a medir.', piezas: ['r10k'], nuevo: '10 kΩ: g21 a g25' },
    { texto: 'Une el pin 5V con j20 (la otra patita de la LDR) y un GND de abajo con j25 (el otro extremo de la resistencia).', piezas: ['cable5v', 'cableGndLdr'], nuevo: '5V y GND' },
    { texto: 'Une el pin A0 con i21, la columna donde se juntan la LDR y la resistencia de 10 kΩ.', piezas: ['cableA0'], nuevo: 'A0 → columna 21' },
    { texto: 'Conecta el USB, sube el programa y abre el monitor serie. Tapa la LDR con tu dedo: el número baja y el LED se prende. Si se prende con muy poca o con demasiada oscuridad, cambia el UMBRAL.', piezas: [] },
  ],

  codigo: {
    archivo: 'a6_luz_automatica_ldr.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Además de los pines, guardamos el umbral: el número que separa "oscuro" de "con luz".',
        lineas: [
          ['// Práctica A6: luz automática con LDR', ''],
          ['// LDR entre 5V y A0; resistencia de 10 kohms entre A0 y GND (divisor de voltaje).', ''],
          ['// LED en el pin 13 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int LDR = A0;', 'La LDR se lee en la entrada analógica A0, como el potenciómetro de la práctica A4.'],
          ['const int LED = 13;', 'El LED está en el pin 13 (también se prende el LED "L" de la placa).'],
          [`const int UMBRAL = ${UMBRAL};  // abajo de este número = "está oscuro"`, 'Umbral = límite. Si la lectura baja de 400, el programa decide que ya oscureció. Lo puedes ajustar a tu salón.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', 'El LED es una salida. A0 no necesita pinMode: ya es entrada.'],
          ['  Serial.begin(9600);  // para ver cuánta luz hay', 'Con el monitor serie veremos el número de la luz y así elegimos un buen umbral.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir y decidir: loop()',
        explicacion: 'Igual que un alumbrado público: mide la luz, la compara con el umbral y decide si prende o apaga.',
        lineas: [
          ['void loop() {', ''],
          ['  int luz = analogRead(LDR);  // más luz = número más alto', 'Con mucha luz la LDR deja pasar más corriente y A0 recibe más voltaje (número cerca de 1000). A oscuras, el número baja hasta casi 0.'],
          ['  Serial.print("Luz: ");', ''],
          ['  Serial.println(luz);', 'Escribe "Luz: " y el número en el monitor serie.'],
          ['', ''],
          ['  if (luz < UMBRAL) {  // ¿está oscuro?', '< significa "menor que". Si la luz es menor que 400, está oscuro.'],
          ['    digitalWrite(LED, HIGH);  // prende la luz', 'Oscuro: prende el LED.'],
          ['  } else {', 'Si no (hay suficiente luz)…'],
          ['    digitalWrite(LED, LOW);   // hay luz: apágala', '…apaga el LED para no gastar energía.'],
          ['  }', ''],
          ['  delay(200);  // 5 lecturas por segundo', 'Una pausa corta para que el monitor serie no se llene tan rápido.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(13, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      const luz = A.analogRead(A.A0);
      A.Serial.print('Luz: ');
      A.Serial.println(luz);
      if (luz < UMBRAL) A.digitalWrite(13, A.HIGH);
      else A.digitalWrite(13, A.LOW);
      yield A.delay(200);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y baja la luz del cuarto (o mantén presionado el botón para tapar la LDR): cuando el número de A0 baja de 400, el LED se prende solo.',
    pines: [[14, 'LDR'], [13, 'LED rojo y LED "L"']],
    enfoque: ['led', 'ldr', 'r10k', 'r220'],
    controles: [
      {
        tipo: 'deslizador', id: 'luz', etiqueta: 'Luz del cuarto', min: 0, max: 100, valor: 75,
        formato: (v) => `${v} % · ${describirLuz(v)}`,
        // Con 75 % o más el cuarto se ve normal; abajo se va oscureciendo la escena.
        alCambiar: (v, p, visor) => visor && visor.iluminacion(Math.min(1, 0.1 + (1.2 * v) / 100)),
      },
      { tipo: 'boton', id: 'tapar', etiqueta: 'Mantén presionado para tapar la LDR con el dedo', alCambiar: (si, p) => { p.ldr.userData.tapa.visible = si; } },
    ],
    leerAnalogico: (pin, estado) => (pin === 14 ? lecturaLdr(estado.luz, estado.tapar) : 0),
    alPin(pin, valor, tipo, p) {
      if (pin !== 13) return;
      p.led.userData.setEncendido(valor ? 0.9 : 0);
      p.uno.userData.setLedL(!!valor);
    },
    reiniciar(p) {
      p.led.userData.setEncendido(0);
      p.uno.userData.setLedL(false);
      p.ldr.userData.tapa.visible = false;
    },
  },

  preguntas: [
    {
      pregunta: 'Con este circuito, ¿qué pasa con el número de analogRead cuando hay más luz?',
      opciones: ['Sube (se acerca a 1023)', 'Baja (se acerca a 0)', 'No cambia'],
      correcta: 0,
      explicacion: 'Con más luz la LDR tiene menos resistencia, a A0 le llega más voltaje y el número sube.',
    },
    {
      pregunta: '¿Para qué sirve la constante UMBRAL?',
      opciones: ['Para que el LED brille más', 'Es el número que separa "oscuro" de "con luz"', 'Para medir la temperatura'],
      correcta: 1,
      explicacion: 'Si la lectura es menor que el umbral, el programa decide que está oscuro. Cambiándolo ajustas cuándo se prende el LED.',
    },
    {
      pregunta: '¿Para qué sirve la resistencia de 10 kΩ que va de A0 a GND?',
      opciones: ['Para que el LED no se queme', 'Forma un divisor de voltaje con la LDR para que el voltaje en A0 cambie con la luz', 'No sirve, se puede quitar'],
      correcta: 1,
      explicacion: 'Sin ella, A0 quedaría casi siempre en 5 V (o "al aire") y la lectura no cambiaría con la luz. La LDR y la resistencia se reparten los 5 V.',
    },
  ],
  reto: {
    texto: 'Haz una luz de noche "inteligente": entre más oscuro esté, más brilla el LED.',
    pista: 'Pasa el LED al pin ~9 (como en A4) y usa int brillo = map(luz, 0, 1023, 255, 0); con analogWrite(9, brillo). Fíjate que el map va "al revés": mucha luz → 0.',
  },
};
