// ==========================================================
// Práctica R2. Carrito con dos motores: un puente H L298N mueve el motor izquierdo (canal A) y el derecho (canal B).
// Adelante = +X. Todo va sobre un chasis de acrílico: L298N al frente, Arduino en medio, 4 pilas AA atrás (motores)
// y una pila de 9 V para el Arduino (jack).
//   Motor izquierdo → OUT1, OUT2 · ENA → ~5 · IN1 → 7 · IN2 → 8
//   Motor derecho   → OUT3, OUT4 · ENB → ~6 · IN3 → 9 · IN4 → 10
//   5V y GND del Arduino → +5V y GND del módulo (puentes ENA, ENB y 5V-EN quitados) · 4 AA → +12V y GND
// La simulación mueve el carrito en una pista de 1 m con la velocidad de cada llanta (tracción diferencial).
// ==========================================================

import { estadoMotor, textoMotor } from './r1.js';

const ENA = 5, IN1 = 7, IN2 = 8;   // motor izquierdo
const ENB = 6, IN3 = 9, IN4 = 10;  // motor derecho
/** Velocidad del carrito a toda potencia (m/s): un motor TT con 4 pilas AA y llantas de 65 mm, más o menos. */
export const VMAX = 0.3;
/** Distancia entre las dos llantas (m). */
export const VIA = 0.162;
/** Medio lado de la zona donde puede andar el carrito (la pista mide 1 m). */
const LIMITE = 0.5 - 0.11;

/** Qué hace el carrito según cómo giran sus dos llantas (−1..1 cada una). */
export function textoCarrito(gI, gD) {
  const q = (g) => (Math.abs(g) < 0.01 ? 0 : Math.sign(g));
  const [i, d] = [q(gI), q(gD)];
  if (!i && !d) return 'parado';
  if (i > 0 && d > 0) return Math.abs(gI - gD) < 0.05 ? 'avanza derecho' : `avanza dando vuelta a la ${gI > gD ? 'derecha' : 'izquierda'}`;
  if (i < 0 && d < 0) return Math.abs(gI - gD) < 0.05 ? 'retrocede derecho' : 'retrocede dando vuelta';
  if (i < 0 && d > 0) return 'gira a la izquierda en su lugar';
  if (i > 0 && d < 0) return 'gira a la derecha en su lugar';
  return `da vuelta a la ${i === 0 ? 'izquierda' : 'derecha'} sobre una llanta (la otra está parada)`;
}

/** Estado de los dos motores a partir de los 6 pines. */
const motores = (estado) => {
  const s = estado?._r2 || {};
  return { izq: estadoMotor(s.izq), der: estadoMotor(s.der) };
};

export default {
  id: 'r2',
  editable: false, // el editor de código para R2 se agrega en S49b
  placa: 'arduino',
  seccion: 'robotica',
  numero: 'R2',
  titulo: 'Carrito con dos motores',
  objetivo: 'Armar un carrito con dos motores y un puente H, y programarlo para avanzar, retroceder y girar.',
  tiempo: '3 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Chasis de carrito 2WD (placa de acrílico, rueda loca y tornillos)', ficha: null },
    { cantidad: 2, nombre: 'Motores amarillos con reductor (TT) de 3 a 6 V, con sus llantas', ficha: null },
    { cantidad: 1, nombre: 'Módulo puente H L298N (el de la práctica R1)', ficha: null },
    { cantidad: 1, nombre: 'Portapilas de 4 pilas AA (6 V) con sus pilas, para los motores', ficha: null },
    { cantidad: 1, nombre: 'Pila de 9 V con su broche con plug (conector redondo), para el Arduino', ficha: null },
    { cantidad: 6, nombre: 'Cables hembra–macho (pines 5 a 10 a ENA, IN1, IN2, ENB, IN3 e IN4)', ficha: 'cable' },
    { cantidad: 2, nombre: 'Cables macho–macho (5V y GND del Arduino a los tornillos del módulo)', ficha: 'cable' },
    { cantidad: 1, nombre: 'Desarmador chico y cinta doble cara (o tornillos con separadores) para fijar las placas', ficha: null },
  ],

  // Al empezar se ve el carrito de cerca (la pista de 1 m aparece en el último paso).
  encuadre: [0, 45, 0, 240, 90, 200],
  montaje({ THREE, M, MM }) {
    const chasis = M.chasisCarrito();
    const arriba = chasis.userData.arriba / MM; // 49.5 mm

    const motorIzq = M.motorTT({ lado: 'izq' });
    motorIzq.position.set(50 * MM, 0, -65 * MM);
    const motorDer = M.motorTT({ lado: 'der' });
    motorDer.position.set(50 * MM, 0, 65 * MM);

    const puente = M.moduloL298n();
    puente.position.set(75 * MM, arriba * MM, 0);
    puente.rotation.y = -Math.PI / 2; // la tira de pines mira hacia el Arduino; OUT1-OUT2 a la izquierda (−Z)
    const uno = M.arduinoUno();
    uno.position.set(8 * MM, arriba * MM, 0);
    const pilas = M.portapilas4AA();
    pilas.position.set(-62 * MM, arriba * MM, 0);
    pilas.rotation.y = -Math.PI / 2; // sus cables salen hacia adelante
    const pila9 = M.pila9v();
    pila9.rotation.z = Math.PI / 2; // acostada, con las terminales hacia atrás
    pila9.position.set(40 * MM, (arriba + 13.25) * MM, 48 * MM);
    [motorIzq, motorDer, puente, uno, pilas, pila9].forEach((o) => o.updateMatrix());

    const en = (o, n) => o.userData.pines[n].clone().applyMatrix4(o.matrix);
    const entra = (n) => puente.userData.entrada[n].clone().applyQuaternion(puente.quaternion);
    const pinH = (n) => en(puente, n);
    const pinUno = (n) => en(uno, n);
    // Conector redondo (jack) del Arduino: en su orilla de atrás.
    const jack = new THREE.Vector3(-34.3 - 1.9, 2.5 + 1.6 + 5.5, 26.65 - 330 * 0.0254).multiplyScalar(MM).applyMatrix4(uno.matrix);
    const alJack = new THREE.Vector3(1, 0, 0);

    const piezas = {
      chasis, motorIzq, motorDer, puente, uno, pilas, pila9,
      izqA: M.cable(en(motorIzq, 'positivo'), pinH('OUT1'), 'rojo', { altura: 22 * MM, entradaHasta: entra('OUT1') }),
      izqB: M.cable(en(motorIzq, 'negativo'), pinH('OUT2'), 'negro', { altura: 18 * MM, entradaHasta: entra('OUT2') }),
      derA: M.cable(en(motorDer, 'positivo'), pinH('OUT3'), 'rojo', { altura: 22 * MM, entradaHasta: entra('OUT3') }),
      derB: M.cable(en(motorDer, 'negativo'), pinH('OUT4'), 'negro', { altura: 18 * MM, entradaHasta: entra('OUT4') }),
      cableEna: M.cable(pinUno('D5'), pinH('ENA'), 'naranja', { altura: 30 * MM }),
      cableIn1: M.cable(pinUno('D7'), pinH('IN1'), 'amarillo', { altura: 27 * MM }),
      cableIn2: M.cable(pinUno('D8'), pinH('IN2'), 'verde', { altura: 24 * MM }),
      cableEnb: M.cable(pinUno('D6'), pinH('ENB'), 'morado', { altura: 21 * MM }),
      cableIn3: M.cable(pinUno('D9'), pinH('IN3'), 'azul', { altura: 18 * MM }),
      cableIn4: M.cable(pinUno('D10'), pinH('IN4'), 'blanco', { altura: 15 * MM }),
      cable5v: M.cable(pinUno('5V'), pinH('V5'), 'rojo', { altura: 16 * MM, entradaHasta: entra('V5') }),
      cableGnd: M.cable(pinUno('GND2'), pinH('GND').add(new THREE.Vector3(0, 0, 0.6 * MM)), 'negro', { altura: 13 * MM, entradaHasta: entra('GND') }),
      pilaMas: M.cable(en(pilas, 'positivo'), pinH('V12'), 'rojo', { altura: 20 * MM, entradaHasta: entra('V12') }),
      pilaMenos: M.cable(en(pilas, 'negativo'), pinH('GND').add(new THREE.Vector3(0, 0, -0.6 * MM)), 'negro', { altura: 17 * MM, entradaHasta: entra('GND') }),
      jackMas: M.cable(en(pila9, 'positivo'), jack.clone().add(new THREE.Vector3(0, 0.8 * MM, 0)), 'rojo', { altura: 10 * MM, entradaHasta: alJack }),
      jackMenos: M.cable(en(pila9, 'negativo'), jack.clone().add(new THREE.Vector3(0, -0.8 * MM, 0)), 'negro', { altura: 8 * MM, entradaHasta: alJack }),
    };

    // Pista de 1 m × 1 m con orilla y una marca de salida.
    const pista = new THREE.Group();
    const tapete = new THREE.Mesh(new THREE.BoxGeometry(1, 0.001, 1), new THREE.MeshStandardMaterial({ color: 0xd9e0e8, roughness: 0.9 }));
    tapete.position.y = -0.0005;
    const orilla = new THREE.MeshStandardMaterial({ color: 0x0b6e4f, roughness: 0.7 });
    [[1, 0.01, 0, -0.495], [1, 0.01, 0, 0.495], [0.01, 1, -0.495, 0], [0.01, 1, 0.495, 0]].forEach(([ax, az, x, z]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(ax, 0.012, az), orilla);
      b.position.set(x, 0.006, z);
      pista.add(b);
    });
    const salida = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.0004, 0.2), new THREE.MeshStandardMaterial({ color: 0xf2a900 }));
    salida.position.set(0.11, 0.0002, 0);
    pista.add(tapete, salida);
    pista.userData = { nombre: 'Pista', pines: {} };
    // Zona invisible de 60 cm donde anda el carrito: la cámara la usa para verlo de cerca al simular.
    const zona = new THREE.Group();
    const caja = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.6), new THREE.MeshBasicMaterial());
    caja.visible = false;
    zona.add(caja);
    zona.userData = { nombre: 'Zona', pines: {} };

    // "Conducción": mueve todas las piezas del carrito juntas (posición y vuelta en la pista).
    const conduccion = new THREE.Group();
    const delCarrito = Object.values(piezas);
    const base = new Map();
    delCarrito.forEach((o) => { o.updateMatrix(); base.set(o, o.matrix.clone()); o.matrixAutoUpdate = false; });
    let x = 0, z = 0, ang = 0;
    const pose = new THREE.Matrix4();
    const giro = new THREE.Quaternion();
    const EJE = new THREE.Vector3(0, 1, 0), UNO = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
    const aplicar = () => {
      giro.setFromAxisAngle(EJE, ang);
      pose.compose(pos.set(x, 0, z), giro, UNO);
      base.forEach((b, o) => { o.matrix.multiplyMatrices(pose, b); o.matrixWorldNeedsUpdate = true; });
    };
    conduccion.userData = {
      nombre: 'Conducción del carrito', pines: {},
      get pose() { return { x, z, ang }; },
      /** dt en segundos; gI y gD de −1 a 1 (cómo gira cada llanta; positivo = hacia adelante). */
      avanzar(dt, gI, gD) {
        const vI = gI * VMAX, vD = gD * VMAX;
        const v = (vI + vD) / 2;
        ang += ((vD - vI) / VIA) * dt; // llanta derecha más rápida → gira a la izquierda
        x = Math.max(-LIMITE, Math.min(LIMITE, x + v * Math.cos(ang) * dt));
        z = Math.max(-LIMITE, Math.min(LIMITE, z - v * Math.sin(ang) * dt));
        aplicar();
      },
      reiniciar() { x = 0; z = 0; ang = 0; aplicar(); },
    };
    return { ...piezas, pista, zona, conduccion };
  },
  // Del paso 2 en adelante el módulo ya no tiene los puentes de ENA, ENB ni 5V-EN.
  alMostrarPaso(n, p) {
    ['ENA', 'ENB', '5V'].forEach((k) => p.puente.userData.setPuente(k, n < 1));
    p.puente.userData.setEncendido(false);
  },
  pasos: [
    { texto: 'Atornilla los dos motores amarillos debajo del chasis, con las llantas hacia afuera y los motores de lata hacia atrás. Pon las llantas. La rueda loca (de bolita) va atrás. Adelante del carrito es donde están las llantas.', piezas: ['chasis', 'motorIzq', 'motorDer'], nuevo: 'Chasis, 2 motores y llantas', enfoque: ['chasis', 'motorIzq', 'motorDer'] },
    { texto: 'Pega el módulo L298N al frente con cinta doble cara (o tornillos con separadores), con su tira de pines mirando hacia atrás. Antes, quita los puentes (jumpers) de ENA, ENB y 5V-EN, como en R1, y guárdalos.', piezas: ['puente'], nuevo: 'L298N sin puentes ENA, ENB y 5V-EN' },
    { texto: 'Pega el Arduino en medio, con su conector USB hacia atrás. La parte de abajo del Arduino tiene soldaduras: usa sus patitas de hule o cinta gruesa para que no toquen nada de metal.', piezas: ['uno'], nuevo: 'Arduino en medio' },
    { texto: 'Pega el portapilas de 4 AA atrás (todavía SIN pilas) y la pila de 9 V a un lado del Arduino. Así el peso queda repartido entre las llantas y la rueda loca.', piezas: ['pilas', 'pila9'], nuevo: 'Portapilas atrás y pila de 9 V' },
    { texto: 'Pasa los cables de cada motor por su ranura. Motor izquierdo: a OUT1 y OUT2. Motor derecho: a OUT3 y OUT4. Aprieta bien los tornillos (un cable flojo hace que una llanta falle a ratos).', piezas: ['izqA', 'izqB', 'derA', 'derB'], nuevo: 'Izquierdo → OUT1, OUT2 · derecho → OUT3, OUT4' },
    { texto: 'Con cables hembra–macho: pin ~5 a ENA, 7 a IN1 y 8 a IN2 (motor izquierdo); pin ~6 a ENB, 9 a IN3 y 10 a IN4 (motor derecho). Los dos EN van a pines con ~ para poder cambiar la velocidad.', piezas: ['cableEna', 'cableIn1', 'cableIn2', 'cableEnb', 'cableIn3', 'cableIn4'], nuevo: '5, 7, 8 → ENA, IN1, IN2 · 6, 9, 10 → ENB, IN3, IN4' },
    { texto: 'El 5V del Arduino al tornillo +5V y el GND del Arduino al tornillo GND del módulo (GND compartido, como en R1).', piezas: ['cable5v', 'cableGnd'], nuevo: '5V → +5V, GND → GND' },
    { texto: '⚠️ Con el portapilas SIN pilas: rojo (+) al tornillo +12V y negro (−) al tornillo GND. Revisa que el rojo no quede en GND ni en +5V. Son 6 V: bajo voltaje.', piezas: ['pilaMas', 'pilaMenos'], nuevo: '+ pilas → +12V, − pilas → GND' },
    { texto: 'Sube el programa con el cable USB, con el carrito "de cabeza" o sobre un vaso para que las llantas giren en el aire. Luego quita el USB y conecta la pila de 9 V al conector redondo (jack) del Arduino. Pon las pilas AA.', piezas: ['jackMas', 'jackMenos'], nuevo: 'Pila de 9 V al jack' },
    { texto: 'Pon el carrito en el piso: tiene 3 segundos para que lo sueltes. Debe avanzar, regresar, girar a la izquierda y a la derecha. Si una llanta gira al revés, intercambia los 2 cables de ese motor en sus tornillos. Si gira de más o de menos, cambia los tiempos de giro en el programa.', piezas: ['pista'], nuevo: 'A rodar', enfoque: ['zona'] },
  ],

  codigo: {
    archivo: 'r2_carrito.ino',
    bloques: [
      {
        titulo: 'Pines de los dos motores',
        explicacion: 'El L298N tiene dos puentes H: el canal A (ENA, IN1, IN2) mueve el motor izquierdo y el canal B (ENB, IN3, IN4) el derecho.',
        lineas: [
          ['// Práctica R2: carrito con dos motores y puente H L298N', ''],
          ['// Motor izquierdo en OUT1-OUT2: ENA al pin ~5, IN1 al 7, IN2 al 8.', ''],
          ['// Motor derecho en OUT3-OUT4: ENB al pin ~6, IN3 al 9, IN4 al 10.', ''],
          ['// Motores con 4 pilas AA. Arduino con pila de 9 V en el jack (o con el USB).', ''],
          ['', ''],
          ['const int ENA = 5;   // velocidad del motor izquierdo', ''],
          ['const int IN1 = 7;', ''],
          ['const int IN2 = 8;', ''],
          ['const int ENB = 6;   // velocidad del motor derecho', 'Los pines 5 y 6 tienen ~ (PWM). No usamos 9 y 10 para velocidad porque la biblioteca Servo les quita el PWM, y quizá luego quieras ponerle un servo al carrito.'],
          ['const int IN3 = 9;', ''],
          ['const int IN4 = 10;', ''],
          ['', ''],
          ['const int VELOCIDAD = 200;  // de 0 a 255', 'Una constante: si el carrito va muy rápido, cambias el número solo aquí.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(ENA, OUTPUT);', ''],
          ['  pinMode(IN1, OUTPUT);', ''],
          ['  pinMode(IN2, OUTPUT);', ''],
          ['  pinMode(ENB, OUTPUT);', ''],
          ['  pinMode(IN3, OUTPUT);', ''],
          ['  pinMode(IN4, OUTPUT);', ''],
          ['  Serial.begin(9600);', ''],
          ['  delay(3000);  // 3 segundos para ponerlo en el piso', 'Así no sale corriendo de tus manos al conectar la pila.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Un paseo: loop()',
        explicacion: 'Igual que en R1, el loop se lee casi como español. Siempre hay un alto() entre un movimiento y otro.',
        lineas: [
          ['void loop() {', ''],
          ['  Serial.println("Adelante");', ''],
          ['  adelante(VELOCIDAD);', ''],
          ['  delay(1500);', ''],
          ['  alto();', ''],
          ['  delay(500);', ''],
          ['', ''],
          ['  Serial.println("Atras");', ''],
          ['  atras(VELOCIDAD);', ''],
          ['  delay(1500);', ''],
          ['  alto();', ''],
          ['  delay(500);', ''],
          ['', ''],
          ['  Serial.println("Gira a la izquierda");', ''],
          ['  izquierda(VELOCIDAD);', ''],
          ['  delay(600);  // más o menos un cuarto de vuelta', 'Cuánto gira depende de las pilas, de las llantas y del piso: prueba y ajusta este número en tu carrito.'],
          ['  alto();', ''],
          ['  delay(500);', ''],
          ['', ''],
          ['  Serial.println("Gira a la derecha");', ''],
          ['  derecha(VELOCIDAD);', ''],
          ['  delay(600);', ''],
          ['  alto();', ''],
          ['  delay(2000);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Cada motor por separado',
        explicacion: 'Una sola función por motor: con un número positivo gira hacia adelante y con uno negativo hacia atrás. Así no repetimos lo mismo en cada movimiento.',
        lineas: [
          ['// velocidad: de -255 (atrás) a 255 (adelante); 0 = parado', ''],
          ['void motorIzquierdo(int velocidad) {', ''],
          ['  if (velocidad >= 0) {', '¿Es positivo (o cero)? Entonces hacia adelante, como adelante() de R1.'],
          ['    digitalWrite(IN1, HIGH);', ''],
          ['    digitalWrite(IN2, LOW);', ''],
          ['  } else {', ''],
          ['    digitalWrite(IN1, LOW);', 'Negativo: los IN al revés y el motor gira hacia atrás.'],
          ['    digitalWrite(IN2, HIGH);', ''],
          ['  }', ''],
          ['  analogWrite(ENA, abs(velocidad));', 'abs() quita el signo ("valor absoluto"): abs(-200) = 200. analogWrite solo acepta de 0 a 255.'],
          ['}', ''],
          ['', ''],
          ['void motorDerecho(int velocidad) {', 'Lo mismo, con los pines del canal B.'],
          ['  if (velocidad >= 0) {', ''],
          ['    digitalWrite(IN3, HIGH);', ''],
          ['    digitalWrite(IN4, LOW);', ''],
          ['  } else {', ''],
          ['    digitalWrite(IN3, LOW);', ''],
          ['    digitalWrite(IN4, HIGH);', ''],
          ['  }', ''],
          ['  analogWrite(ENB, abs(velocidad));', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Los movimientos del carrito',
        explicacion: 'Para girar, las dos llantas van en sentidos contrarios: el carrito da vuelta en su lugar, como un tanque.',
        lineas: [
          ['void adelante(int v) {', ''],
          ['  motorIzquierdo(v);', ''],
          ['  motorDerecho(v);', ''],
          ['}', ''],
          ['', ''],
          ['void atras(int v) {', ''],
          ['  motorIzquierdo(-v);', 'El signo menos (−) vuelve negativa la velocidad: hacia atrás.'],
          ['  motorDerecho(-v);', ''],
          ['}', ''],
          ['', ''],
          ['void izquierda(int v) {', ''],
          ['  motorIzquierdo(-v);  // la llanta izquierda hacia atrás', 'Llanta izquierda hacia atrás y derecha hacia adelante: el carrito gira a la izquierda sin avanzar.'],
          ['  motorDerecho(v);     // la derecha hacia adelante', ''],
          ['}', ''],
          ['', ''],
          ['void derecha(int v) {', ''],
          ['  motorIzquierdo(v);', ''],
          ['  motorDerecho(-v);', ''],
          ['}', ''],
          ['', ''],
          ['void alto() {', ''],
          ['  motorIzquierdo(0);', 'Con velocidad 0, ENA y ENB quedan en 0: los motores se sueltan y el carrito se detiene.'],
          ['  motorDerecho(0);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      [ENA, IN1, IN2, ENB, IN3, IN4].forEach((p) => A.pinMode(p, A.OUTPUT));
      A.Serial.begin(9600);
      yield A.delay(3000);
    },
    *loop(A) {
      const motor = (en, a, b, v) => {
        if (v >= 0) { A.digitalWrite(a, A.HIGH); A.digitalWrite(b, A.LOW); } else { A.digitalWrite(a, A.LOW); A.digitalWrite(b, A.HIGH); }
        A.analogWrite(en, Math.abs(v));
      };
      const mover = (i, d) => { motor(ENA, IN1, IN2, i); motor(ENB, IN3, IN4, d); };
      const V = 200;
      const pasos = [
        ['Adelante', V, V, 1500, 500], ['Atras', -V, -V, 1500, 500],
        ['Gira a la izquierda', -V, V, 600, 500], ['Gira a la derecha', V, -V, 600, 2000],
      ];
      for (const [texto, i, d, t, pausa] of pasos) {
        A.Serial.println(texto);
        mover(i, d);
        yield A.delay(t);
        mover(0, 0);
        yield A.delay(pausa);
      }
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar". Después de 3 segundos, el carrito avanza, regresa, gira a la izquierda y luego a la derecha en la pista. Mira cómo cambian IN1–IN4 en cada movimiento.',
    pines: [[ENA, 'ENA (vel. izquierda)'], [IN1, 'IN1'], [IN2, 'IN2'], [ENB, 'ENB (vel. derecha)'], [IN3, 'IN3'], [IN4, 'IN4']],
    enfoque: ['zona'],
    seguirPin(pin, valor, tipo, estado) {
      const s = estado._r2 || (estado._r2 = { izq: { ena: 0, in1: 0, in2: 0 }, der: { ena: 0, in1: 0, in2: 0 } });
      const pwm = tipo === 'pwm' ? valor : (valor ? 255 : 0);
      if (pin === ENA) s.izq.ena = pwm;
      if (pin === IN1) s.izq.in1 = valor ? 1 : 0;
      if (pin === IN2) s.izq.in2 = valor ? 1 : 0;
      if (pin === ENB) s.der.ena = pwm;
      if (pin === IN3) s.der.in1 = valor ? 1 : 0;
      if (pin === IN4) s.der.in2 = valor ? 1 : 0;
    },
    reiniciarEstado(estado) { delete estado._r2; },
    lineasExtra(estado) {
      const m = motores(estado);
      const s = estado._r2 || {};
      return [
        ['Motor izquierdo', textoMotor(s.izq || {})],
        ['Motor derecho', textoMotor(s.der || {}, 'ENB', 'IN3 e IN4')],
        ['Carrito', textoCarrito(m.izq.giro, m.der.giro)],
      ];
    },
    alPin(pin, valor, tipo, p, estado) {
      if (![ENA, IN1, IN2, ENB, IN3, IN4].includes(pin)) return;
      const m = motores(estado);
      p.puente.userData.setEncendido(true);
      p.motorIzq.userData.setVelocidad(m.izq.giro);
      p.motorDer.userData.setVelocidad(m.der.giro);
    },
    alAvanzar(dt, p, estado) {
      const m = motores(estado);
      const s = dt / 1000;
      p.motorIzq.userData.avanzar(s);
      p.motorDer.userData.avanzar(s);
      p.conduccion.userData.avanzar(s, m.izq.giro, m.der.giro);
    },
    reiniciar(p) {
      p.conduccion.userData.reiniciar();
      p.motorIzq.userData.setVelocidad(0);
      p.motorDer.userData.setVelocidad(0);
      ['ENA', 'ENB', '5V'].forEach((k) => p.puente.userData.setPuente(k, false));
      p.puente.userData.setEncendido(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Cómo gira el carrito en su lugar hacia la izquierda?',
      opciones: ['Las dos llantas hacia adelante, rápido', 'La llanta izquierda hacia atrás y la derecha hacia adelante', 'Apagando los dos motores'],
      correcta: 1,
      explicacion: 'Si las llantas giran en sentidos contrarios, el carrito da vuelta sin avanzar, como un tanque. Al revés, gira a la derecha.',
    },
    {
      pregunta: '¿Qué hace motorIzquierdo(-150)?',
      opciones: ['Gira hacia atrás con velocidad 150', 'No hace nada porque los números negativos no sirven', 'Gira hacia adelante muy rápido'],
      correcta: 0,
      explicacion: 'El signo menos elige la dirección (IN1 en LOW e IN2 en HIGH) y abs(-150) = 150 va a ENA para la velocidad.',
    },
    {
      pregunta: 'Al probar, el carrito da vueltas en círculo en lugar de avanzar derecho. ¿Qué revisas primero?',
      opciones: ['Que una llanta no esté girando al revés: si es así, intercambia los 2 cables de ese motor', 'Que la pila de 9 V sea nueva', 'Que el monitor serie esté abierto'],
      correcta: 0,
      explicacion: 'Si una llanta va hacia adelante y la otra hacia atrás, el carrito gira en su lugar. Se arregla volteando los cables de ese motor (o cambiando HIGH y LOW en su función).',
    },
  ],
  reto: {
    texto: 'Haz que el carrito dibuje un cuadrado: 4 veces avanzar 1 segundo y girar un cuarto de vuelta a la derecha.',
    pista: 'Usa un for de 4 vueltas: for (int i = 0; i < 4; i++) { adelante(VELOCIDAD); delay(1000); alto(); delay(300); derecha(VELOCIDAD); delay(600); alto(); delay(300); } y ajusta el 600 hasta que las esquinas te queden de 90°.',
  },
};
