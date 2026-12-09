// ==========================================================
// Práctica R1. Puente H L298N: el Arduino controla hacia dónde gira un motor de CD (IN1, IN2) y qué tan rápido (ENA con PWM).
// Sin protoboard. El motor usa su PROPIA pila: 4 AA = 6 V (bajo voltaje).
//   Pin ~5 → ENA (sin su puente) · pin 7 → IN1 · pin 8 → IN2   (cables hembra–macho)
//   5V del Arduino → tornillo +5V · GND del Arduino → tornillo GND   (puente 5V-EN quitado)
//   Motor → OUT1 y OUT2 · + del portapilas → +12V · − del portapilas → GND (junto con el GND del Arduino)
// ==========================================================

const ENA = 5;
const IN1 = 7;
const IN2 = 8;
/** Con menos PWM que esto, el motor casi no recibe fuerza (el L298N además "se come" unos 2 V) y no arranca. */
export const ARRANQUE = 90;

/**
 * Qué hace el motor con las 3 señales. { ena: 0–255, in1: 0|1, in2: 0|1 }
 * → { modo: 'adelante' | 'atras' | 'libre' | 'freno', pwm, giro: −1..1 (para el 3D) }
 */
export function estadoMotor(s = {}) {
  const ena = s.ena || 0, in1 = s.in1 ? 1 : 0, in2 = s.in2 ? 1 : 0;
  // Hoja de datos del L298: con IN1 = IN2 el motor frena (si ENA está prendido) o queda suelto (si ENA está en 0).
  if (in1 === in2) return { modo: ena > 0 ? 'freno' : 'libre', pwm: ena, giro: 0 };
  const dir = in1 ? 1 : -1;
  const fuerza = ena < ARRANQUE ? 0 : ((ena - ARRANQUE) / (255 - ARRANQUE)) * 0.85 + 0.15;
  return { modo: dir > 0 ? 'adelante' : 'atras', pwm: ena, giro: dir * fuerza };
}

/** Frase para la lista de la simulación. `en` y `ins` son los nombres de los pines (canal B: 'ENB', 'IN3 e IN4'). */
export function textoMotor(s, en = 'ENA', ins = 'IN1 e IN2') {
  const m = estadoMotor(s);
  const pct = Math.round((m.pwm / 255) * 100);
  if (m.modo === 'libre') return `parado: ${en} en 0, el motor queda suelto y se detiene solo`;
  if (m.modo === 'freno') return `parado con freno: ${ins} iguales y ${en} prendido (frena de golpe)`;
  const hacia = m.modo === 'adelante' ? 'hacia adelante' : 'hacia atrás';
  if (m.pwm === 0) return `parado: ${en} en 0 (${ins} ya apuntan ${hacia})`;
  if (m.pwm < ARRANQUE) return `${hacia} con ENA al ${pct} %: muy poca fuerza, no alcanza a arrancar`;
  return `gira ${hacia} al ${pct} % de su velocidad`;
}

const SVG_PUENTE_H = (() => {
  // Dos dibujos: los 4 interruptores en forma de H y por dónde pasa la corriente.
  const panel = (cerrados, titulo, sub, flecha, nombre) => {
    const ox = 10;
    const xL = ox + 50, xR = ox + 230, yA = 52, yB = 232, yM = 142;
    const sw = (x, y1, y2, nombre, cerrado) => {
      const a = y1 + 14, b = y2 - 14;
      return `<path d="M${x} ${y1}V${a}M${x} ${b}V${y2}" stroke="#14202e" stroke-width="3"/>`
        + `<circle cx="${x}" cy="${a}" r="3.5" fill="#14202e"/><circle cx="${x}" cy="${b}" r="3.5" fill="#14202e"/>`
        + (cerrado
          ? `<path d="M${x} ${a}V${b}" stroke="#0b6e4f" stroke-width="4" stroke-linecap="round"/>`
          : `<path d="M${x} ${b}L${x + (x < ox + 140 ? 24 : -24)} ${a + 6}" stroke="#b3261e" stroke-width="4" stroke-linecap="round"/>`)
        + `<text x="${x + (x < ox + 140 ? -12 : 12)}" y="${(a + b) / 2 + 5}" font-size="15" font-weight="700" text-anchor="${x < ox + 140 ? 'end' : 'start'}" fill="#14202e">${nombre}</text>`;
    };
    const ruta = cerrados.includes('S1')
      ? `M${xL} ${yA}V${yM}H${xR}V${yB}`
      : `M${xR} ${yA}V${yM}H${xL}V${yB}`;
    return `<svg viewBox="0 0 300 250" role="img" aria-label="${nombre}">`
      + `<text x="${ox + 140}" y="18" font-size="16" font-weight="700" text-anchor="middle" fill="#14202e">${titulo}</text>`
      + `<text x="${ox + 140}" y="38" font-size="13" text-anchor="middle" fill="#4a5a6c">${sub}</text>`
      + `<path d="${ruta}" stroke="#f2a900" stroke-width="12" fill="none" opacity="0.45" stroke-linejoin="round"/>`
      + `<path d="M${xL - 20} ${yA}H${xR + 20}" stroke="#d42a1f" stroke-width="3"/><text x="${xL - 22}" y="${yA + 5}" font-size="14" font-weight="700" text-anchor="end" fill="#d42a1f">+6 V</text>`
      + `<path d="M${xL - 20} ${yB}H${xR + 20}" stroke="#14202e" stroke-width="3"/><text x="${xL - 22}" y="${yB + 5}" font-size="14" font-weight="700" text-anchor="end" fill="#14202e">GND</text>`
      + sw(xL, yA, yM - 18, 'S1', cerrados.includes('S1'))
      + sw(xL, yM + 18, yB, 'S2', cerrados.includes('S2'))
      + sw(xR, yA, yM - 18, 'S3', cerrados.includes('S3'))
      + sw(xR, yM + 18, yB, 'S4', cerrados.includes('S4'))
      + `<path d="M${xL} ${yM - 18}V${yM + 18}M${xR} ${yM - 18}V${yM + 18}M${xL} ${yM}H${ox + 118}M${ox + 162} ${yM}H${xR}" stroke="#14202e" stroke-width="3"/>`
      + `<circle cx="${ox + 140}" cy="${yM}" r="22" fill="#e9eef5" stroke="#14202e" stroke-width="3"/>`
      + `<text x="${ox + 140}" y="${yM + 6}" font-size="18" font-weight="700" text-anchor="middle" fill="#14202e">M</text>`
      + `<text x="${ox + 140}" y="${yM - 30}" font-size="22" font-weight="700" text-anchor="middle" fill="#b36b00">${flecha}</text>`
      + `</svg>`;
  };
  return '<div class="figura-par">'
    + panel(['S1', 'S4'], 'Adelante', 'IN1 = HIGH, IN2 = LOW', '⟳', 'Puente H hacia adelante: con S1 y S4 cerrados, la corriente baja por la izquierda, cruza el motor de izquierda a derecha y llega a GND por S4.')
    + panel(['S3', 'S2'], 'Atrás', 'IN1 = LOW, IN2 = HIGH', '⟲', 'Puente H hacia atrás: con S3 y S2 cerrados, la corriente baja por la derecha, cruza el motor de derecha a izquierda y llega a GND por S2.')
    + '</div>';
})();

export default {
  id: 'r1',
  editable: true, // se puede programar en editor.html?p=r1
  placa: 'arduino',
  seccion: 'robotica', // aparece en robotica.html
  numero: 'R1',
  titulo: 'Puente H: dirección y velocidad de un motor',
  objetivo: 'Usar un puente H L298N para que el Arduino decida hacia dónde gira un motor de CD y qué tan rápido.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Módulo puente H L298N (placa roja con disipador negro)', ficha: null },
    { cantidad: 1, nombre: 'Motor de CD pequeño de 3 a 6 V (el de la práctica A11) con su hélice o un pedazo de cinta en la flecha', ficha: null },
    { cantidad: 1, nombre: 'Portapilas de 4 pilas AA (6 V) con sus pilas', ficha: null },
    { cantidad: 3, nombre: 'Cables hembra–macho (pines 5, 7 y 8 a ENA, IN1 e IN2)', ficha: 'cable' },
    { cantidad: 2, nombre: 'Cables macho–macho (5V y GND del Arduino a los tornillos del módulo)', ficha: 'cable' },
    { cantidad: 1, nombre: 'Desarmador chico (para los tornillos de las borneras)', ficha: null },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-72 * MM, 0, 0);
    uno.updateMatrix();
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const puente = M.moduloL298n();
    puente.position.set(32 * MM, 0, 4 * MM);
    puente.updateMatrix();
    const pinH = (n) => puente.userData.pines[n].clone().applyMatrix4(puente.matrix);
    const entra = (n) => puente.userData.entrada[n].clone();

    const motor = M.motorDC();
    motor.position.set(-14 * MM, 0, -38 * MM);
    motor.rotation.y = Math.PI;
    motor.updateMatrix();
    const terminal = (n) => motor.userData.pines[n].clone().applyMatrix4(motor.matrix);

    const pilas = M.portapilas4AA();
    pilas.position.set(14 * MM, 0, 84 * MM); // sus cables salen por atrás, hacia el módulo
    pilas.updateMatrix();
    const polo = (n) => pilas.userData.pines[n].clone().applyMatrix4(pilas.matrix);

    return {
      uno, puente, motor, pilas,
      cableEna: M.cable(pinUno('D5'), pinH('ENA'), 'naranja', { altura: 30 * MM }),
      cableIn1: M.cable(pinUno('D7'), pinH('IN1'), 'amarillo', { altura: 26 * MM }),
      cableIn2: M.cable(pinUno('D8'), pinH('IN2'), 'verde', { altura: 22 * MM }),
      cable5v: M.cable(pinUno('5V'), pinH('V5'), 'rojo', { altura: 18 * MM, entradaHasta: entra('V5') }),
      cableGnd: M.cable(pinUno('GND2'), pinH('GND').add(new THREE.Vector3(0.6 * MM, 0, 0)), 'negro', { altura: 14 * MM, entradaHasta: entra('GND') }),
      motorA: M.cable(terminal('positivo'), pinH('OUT1'), 'rojo', { altura: 16 * MM, entradaHasta: entra('OUT1') }),
      motorB: M.cable(terminal('negativo'), pinH('OUT2'), 'negro', { altura: 12 * MM, entradaHasta: entra('OUT2') }),
      pilaMas: M.cable(polo('positivo'), pinH('V12'), 'rojo', { altura: 12 * MM, entradaHasta: entra('V12') }),
      pilaMenos: M.cable(polo('negativo'), pinH('GND').add(new THREE.Vector3(-0.6 * MM, 0, 0)), 'negro', { altura: 10 * MM, entradaHasta: entra('GND') }),
    };
  },
  // Paso 1: el módulo como viene de la tienda (con sus puentes). Desde el paso 2: sin el de ENA ni el de 5V-EN.
  alMostrarPaso(n, p) {
    const quitados = n >= 1;
    p.puente.userData.setPuente('ENA', !quitados);
    p.puente.userData.setPuente('5V', !quitados);
    p.puente.userData.setEncendido(false);
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y el módulo L298N sobre la mesa. Ubica en el módulo: los tornillos OUT1 y OUT2 (motor A), OUT3 y OUT4 (motor B), los 3 tornillos de abajo (+12V, GND, +5V) y la tira de pines ENA, IN1, IN2, IN3, IN4, ENB.', piezas: ['uno', 'puente'], nuevo: 'Módulo puente H L298N' },
    { texto: 'Quita con los dedos el puente (jumper) negro de ENA y el de 5V-EN, y guárdalos. Sin el de ENA, el Arduino puede cambiar la velocidad (si lo dejas, el motor va siempre a toda velocidad y el pin 5 quedaría unido a 5 V). Sin el de 5V-EN, la parte de "cerebro" del módulo se alimenta con los 5 V del Arduino: con solo 6 V de pilas, el regulador del módulo no alcanza a dar 5 V.', piezas: [], enfoque: ['puente'] },
    { texto: 'Con cables hembra–macho: pin ~5 a ENA, pin 7 a IN1 y pin 8 a IN2. ENA decide la velocidad (por eso va a un pin con ~); IN1 e IN2 deciden hacia dónde gira.', piezas: ['cableEna', 'cableIn1', 'cableIn2'], nuevo: '5 → ENA, 7 → IN1, 8 → IN2' },
    { texto: 'Afloja los tornillos con el desarmador. Cable del 5V del Arduino al tornillo +5V, y cable del GND del Arduino al tornillo GND. Aprieta. Ese GND compartido es obligatorio: sin él, el módulo no "entiende" los HIGH y LOW del Arduino.', piezas: ['cable5v', 'cableGnd'], nuevo: '5V → +5V, GND → GND' },
    { texto: 'Atornilla los dos cables del motor en OUT1 y OUT2. El orden no importa: si al final gira al revés de lo que quieres, los intercambias.', piezas: ['motor', 'motorA', 'motorB'], nuevo: 'Motor en OUT1 y OUT2' },
    { texto: '⚠️ Con el portapilas SIN pilas: cable rojo (+) al tornillo +12V y cable negro (−) al tornillo GND, junto al GND del Arduino. Aunque diga 12V, usamos 6 V: siempre bajo voltaje, nunca la corriente de la casa. Revisa que el rojo NO quede en GND ni en +5V.', piezas: ['pilas', 'pilaMas', 'pilaMenos'], nuevo: '+ pilas → +12V, − pilas → GND' },
    { texto: 'Pon las pilas (se prende el LED rojo del módulo) y sube el programa. El motor gira hacia adelante lento, luego rápido, se para, gira hacia atrás y se para. ¡Cuidado con la hélice! Si el módulo se calienta un poco, es normal: para eso es el disipador.', piezas: [] },
  ],

  codigo: {
    archivo: 'r1_puente_h.ino',
    bloques: [
      {
        titulo: '¿Qué es un puente H?',
        explicacion: 'Son 4 interruptores electrónicos acomodados como la letra H, con el motor en la rayita de en medio. Si se cierran S1 y S4, la corriente cruza el motor en un sentido; si se cierran S3 y S2, lo cruza al revés y el motor gira al otro lado. El chip L298N tiene dos puentes H (motor A y motor B); el Arduino solo le dice cuáles cerrar con IN1 e IN2.',
        figura: { svg: SVG_PUENTE_H, pie: 'Nunca se cierran S1 y S2 a la vez (sería un corto): el chip lo impide solo.' },
        lineas: [
          ['// Práctica R1: puente H L298N, dirección y velocidad de un motor de CD', ''],
          ['// ENA (sin su puente) al pin ~5, IN1 al pin 7, IN2 al pin 8.', ''],
          ['// Motor en OUT1 y OUT2. 4 pilas AA: + a +12V y - a GND.', ''],
          ['// 5V y GND del Arduino a +5V y GND del módulo (puente 5V-EN quitado).', ''],
          ['', ''],
          ['const int ENA = 5;  // velocidad (pin con ~ para PWM)', 'ENA quiere decir "enable A" (habilitar el motor A). Con analogWrite decide cuánta fuerza recibe el motor.'],
          ['const int IN1 = 7;  // dirección', ''],
          ['const int IN2 = 8;  // dirección', 'IN1 e IN2 ("input", entrada) eligen qué interruptores del puente H se cierran.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Los tres pines son salidas: el Arduino da órdenes y el módulo obedece.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(ENA, OUTPUT);', ''],
          ['  pinMode(IN1, OUTPUT);', ''],
          ['  pinMode(IN2, OUTPUT);', ''],
          ['  Serial.begin(9600);', 'Para leer en el monitor serie qué está haciendo el motor.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Un recorrido: loop()',
        explicacion: 'El loop solo llama a tres funciones nuestras: adelante, atras y alto. Así se lee casi como español.',
        lineas: [
          ['void loop() {', ''],
          ['  Serial.println("Adelante, lento");', ''],
          ['  adelante(150);', 'Llama a nuestra función adelante() y le pasa 150: más o menos 60 % de la velocidad.'],
          ['  delay(2000);', ''],
          ['', ''],
          ['  Serial.println("Adelante, rapido");', ''],
          ['  adelante(255);', '255 es el máximo de analogWrite: a toda velocidad.'],
          ['  delay(2000);', ''],
          ['', ''],
          ['  Serial.println("Alto");', ''],
          ['  alto();', 'Antes de cambiar de dirección, siempre hay que parar: cambiar de golpe le pide mucha corriente al motor y a las pilas.'],
          ['  delay(1000);', ''],
          ['', ''],
          ['  Serial.println("Atras");', ''],
          ['  atras(200);', ''],
          ['  delay(2000);', ''],
          ['', ''],
          ['  Serial.println("Alto");', ''],
          ['  alto();', ''],
          ['  delay(1000);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Nuestras funciones: adelante(), atras() y alto()',
        explicacion: 'Cada función pone IN1, IN2 y ENA como en esta tabla. Las usaremos otra vez en el carrito (R2), así que vale la pena entenderlas bien.',
        lineas: [
          ['void adelante(int velocidad) {', 'velocidad es un parámetro: el número que pusimos entre paréntesis al llamarla (150 o 255), como en color(r, g, b) de A9.'],
          ['  digitalWrite(IN1, HIGH);', 'IN1 en HIGH e IN2 en LOW: se cierran S1 y S4 (dibujo de arriba).'],
          ['  digitalWrite(IN2, LOW);', ''],
          ['  analogWrite(ENA, velocidad);', 'PWM en ENA: el módulo prende y apaga el motor muy rápido; mientras más alto el número, más tiempo prendido y más rápido gira.'],
          ['}', ''],
          ['', ''],
          ['void atras(int velocidad) {', ''],
          ['  digitalWrite(IN1, LOW);', 'Al revés que adelante(): IN1 en LOW e IN2 en HIGH. Se cierran S3 y S2 y la corriente cruza el motor en sentido contrario.'],
          ['  digitalWrite(IN2, HIGH);', ''],
          ['  analogWrite(ENA, velocidad);', ''],
          ['}', ''],
          ['', ''],
          ['void alto() {', ''],
          ['  digitalWrite(IN1, LOW);', 'IN1 e IN2 iguales: la corriente de las pilas ya no cruza el motor.'],
          ['  digitalWrite(IN2, LOW);', ''],
          ['  analogWrite(ENA, 0);', 'Con ENA en 0 el módulo "suelta" el motor y este se detiene solo. (Si ENA siguiera prendido con IN1 e IN2 iguales, el motor frenaría de golpe.)'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(ENA, A.OUTPUT);
      A.pinMode(IN1, A.OUTPUT);
      A.pinMode(IN2, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      const adelante = (v) => { A.digitalWrite(IN1, A.HIGH); A.digitalWrite(IN2, A.LOW); A.analogWrite(ENA, v); };
      const atras = (v) => { A.digitalWrite(IN1, A.LOW); A.digitalWrite(IN2, A.HIGH); A.analogWrite(ENA, v); };
      const alto = () => { A.digitalWrite(IN1, A.LOW); A.digitalWrite(IN2, A.LOW); A.analogWrite(ENA, 0); };
      A.Serial.println('Adelante, lento');
      adelante(150);
      yield A.delay(2000);
      A.Serial.println('Adelante, rapido');
      adelante(255);
      yield A.delay(2000);
      A.Serial.println('Alto');
      alto();
      yield A.delay(1000);
      A.Serial.println('Atras');
      atras(200);
      yield A.delay(2000);
      A.Serial.println('Alto');
      alto();
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el motor gira hacia adelante lento y luego rápido, se para, gira hacia atrás y se para. Mira la lista: IN1 e IN2 deciden la dirección y ENA (la gráfica) la velocidad.',
    pines: [[ENA, 'ENA (velocidad)'], [IN1, 'IN1'], [IN2, 'IN2']],
    enfoque: ['puente', 'motor'],
    graficaPwm: { pin: ENA, nombre: 'ENA' },
    seguirPin(pin, valor, tipo, estado) {
      const s = estado._r1 || (estado._r1 = { ena: 0, in1: 0, in2: 0 });
      if (pin === ENA) s.ena = tipo === 'pwm' ? valor : (valor ? 255 : 0);
      if (pin === IN1) s.in1 = valor ? 1 : 0;
      if (pin === IN2) s.in2 = valor ? 1 : 0;
    },
    reiniciarEstado(estado) { delete estado._r1; },
    lineasExtra: (estado) => [['Motor', estado._r1 ? textoMotor(estado._r1) : 'parado (el programa no ha empezado)']],
    alPin(pin, valor, tipo, p, estado) {
      if (![ENA, IN1, IN2].includes(pin)) return;
      p.puente.userData.setEncendido(true);
      p.motor.userData.setVelocidad(estadoMotor(estado?._r1).giro);
    },
    reiniciar(p) {
      p.motor.userData.setVelocidad(0);
      p.puente.userData.setPuente('ENA', false);
      p.puente.userData.setPuente('5V', false);
      p.puente.userData.setEncendido(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Para qué sirve el pin ENA del módulo?',
      opciones: ['Para elegir hacia dónde gira el motor', 'Para elegir qué tan rápido gira, con PWM (analogWrite)', 'Para conectar las pilas'],
      correcta: 1,
      explicacion: 'ENA recibe el PWM: con 0 el motor no se mueve y con 255 va a toda velocidad. La dirección la deciden IN1 e IN2.',
    },
    {
      pregunta: 'Si el motor gira hacia adelante con IN1 = HIGH e IN2 = LOW, ¿qué pasa con IN1 = LOW e IN2 = HIGH?',
      opciones: ['Gira hacia atrás', 'Se para', 'Gira hacia adelante, pero más rápido'],
      correcta: 0,
      explicacion: 'Se cierran los otros dos interruptores del puente H y la corriente cruza el motor al revés. Con IN1 e IN2 iguales, el motor se para.',
    },
    {
      pregunta: '¿Por qué hay que unir el GND del Arduino con el GND del módulo?',
      opciones: ['Para que el motor gire más rápido', 'Porque HIGH y LOW se miden contra GND: si no comparten GND, el módulo no entiende las órdenes del Arduino', 'Para que las pilas carguen al Arduino'],
      correcta: 1,
      explicacion: 'Un voltaje siempre se mide entre dos puntos. El "HIGH = 5 V" del Arduino es contra su GND; el módulo necesita ese mismo punto de referencia.',
    },
  ],
  reto: {
    texto: 'Haz que el motor arranque suave: que acelere poco a poco de 0 a 255 hacia adelante, y luego frene poco a poco hasta 0, como un carrito que sale y llega a una parada.',
    pista: 'Usa for como en A4: for (int v = 0; v <= 255; v = v + 5) { adelante(v); delay(30); } y otro for que baje de 255 a 0 (v = v - 5). Recuerda que con menos de 90 quizá no se mueva: es normal.',
  },
};
