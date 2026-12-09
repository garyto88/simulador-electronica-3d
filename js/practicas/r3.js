// ==========================================================
// Práctica R3. Carrito que evita obstáculos: el carrito de R2 con un sensor ultrasónico HC-SR04 al frente.
// Sensor en un soporte en la orilla de enfrente, mirando hacia adelante (+X):
//   TRIG → pin 12 · ECHO → pin 11 · VCC → tornillo +5V del L298N · GND → GND del Arduino (junto al pin 13)
// La simulación pone el carrito en un corral de 1.2 m con paredes de cartón y 3 cajas. El sensor "ve" con
// 5 rayos (de −15° a 15°, como el cono del HC-SR04) y el carrito no puede atravesar nada.
// ==========================================================

import r2 from './r2.js';
import { estadoMotor } from './r1.js';
import { tiempoEco } from './a8.js';
import { moverCarrito, armarCarrito, crearConduccion, zonaVista, RADIO_CARRITO, PINES_CARRITO } from '../comun/carrito.js';

const { ENA, IN1, IN2, ENB, IN3, IN4 } = PINES_CARRITO;
const TRIG = 12, ECHO = 11;
/** Corral de 1.2 m: centro (el carrito sale del origen, a 32 cm de la pared de atrás) y mitad del lado libre (m). */
const CX = 0.32, MEDIO = 0.59;
/** Cajas de cartón: centro (x, z) y medio lado (m). */
export const CAJAS = [
  { x: CX + 0.28, z: 0.04, m: 0.08 },
  { x: CX - 0.12, z: -0.36, m: 0.07 },
  { x: CX - 0.2, z: 0.32, m: 0.08 },
];
export const POSE_SALIDA = Object.freeze({ x: 0, z: 0, ang: 0 });
/** Distancia del centro del carrito a la cara del sensor (m). */
const FRENTE = 0.113;
/** El HC-SR04 deja de oír ecos más allá de unos 4 m. */
const ALCANCE = 4;

/** Cuánto se encima el carrito (círculo) en (x, z) con las paredes y las cajas (m; 0 = no toca nada). */
export function choca(x, z) {
  const libre = MEDIO - RADIO_CARRITO;
  let total = Math.max(0, Math.abs(x - CX) - libre) + Math.max(0, Math.abs(z) - libre);
  CAJAS.forEach((c) => {
    const dx = Math.max(Math.abs(x - c.x) - c.m, 0), dz = Math.max(Math.abs(z - c.z) - c.m, 0);
    total += Math.max(0, RADIO_CARRITO - Math.hypot(dx, dz));
  });
  return total;
}

/** Distancia (m) de un rayo desde (x, z) con ángulo `a` hasta la caja [x0, x1] × [z0, z1] (método de las "losas"). */
function rayoCaja(x, z, a, x0, x1, z0, z1) {
  const dx = Math.cos(a), dz = -Math.sin(a);
  let tmin = -Infinity, tmax = Infinity;
  for (const [p, d, lo, hi] of [[x, dx, x0, x1], [z, dz, z0, z1]]) {
    if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) return Infinity; continue; }
    let t1 = (lo - p) / d, t2 = (hi - p) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tmin = Math.max(tmin, t1); tmax = Math.min(tmax, t2);
  }
  if (tmax < Math.max(tmin, 0)) return Infinity;
  return tmin >= 0 ? tmin : Infinity; // desde adentro de la caja no cuenta
}

/** Distancia (cm) que mide el sensor con el carrito en `pose`, o 0 si no regresa eco. */
export function distanciaSensor(pose = POSE_SALIDA) {
  const sx = pose.x + FRENTE * Math.cos(pose.ang), sz = pose.z - FRENTE * Math.sin(pose.ang);
  let mejor = Infinity;
  for (const g of [-15, -7, 0, 7, 15]) {
    const a = pose.ang + (g * Math.PI) / 180;
    const dx = Math.cos(a), dz = -Math.sin(a);
    // Paredes (por dentro).
    if (dx > 1e-9) mejor = Math.min(mejor, (CX + MEDIO - sx) / dx);
    if (dx < -1e-9) mejor = Math.min(mejor, (CX - MEDIO - sx) / dx);
    if (dz > 1e-9) mejor = Math.min(mejor, (MEDIO - sz) / dz);
    if (dz < -1e-9) mejor = Math.min(mejor, (-MEDIO - sz) / dz);
    CAJAS.forEach((c) => { mejor = Math.min(mejor, rayoCaja(sx, sz, a, c.x - c.m, c.x + c.m, c.z - c.m, c.z + c.m)); });
  }
  if (!(mejor < ALCANCE)) return 0;
  return Math.max(2, mejor * 100);
}

const motores = (estado) => {
  const s = estado?._r2 || {};
  return { izq: estadoMotor(s.izq), der: estadoMotor(s.der) };
};

export default {
  id: 'r3',
  editable: true, // se puede programar en editor.html?p=r3
  placa: 'arduino',
  seccion: 'robotica',
  numero: 'R3',
  titulo: 'Carrito que evita obstáculos',
  objetivo: 'Agregar un sensor ultrasónico al carrito para que mida qué tan cerca está un obstáculo y lo esquive solo.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'El carrito de la práctica R2, armado y funcionando', ficha: null },
    { cantidad: 1, nombre: 'Sensor ultrasónico HC-SR04 (el de la práctica A8)', ficha: 'ultrasonico' },
    { cantidad: 1, nombre: 'Soporte para el sensor (de plástico, o un pedazo de cartón grueso con cinta)', ficha: null },
    { cantidad: 4, nombre: 'Cables hembra–macho (VCC, TRIG, ECHO y GND del sensor)', ficha: 'cable' },
    { cantidad: 3, nombre: 'Cajas de cartón (de zapatos o de leche) para usarlas como obstáculos', ficha: null },
  ],

  encuadre: [20, 45, 0, 260, 90, 200],
  montaje(ctx) {
    const { THREE, M, MM } = ctx;
    const { piezas, arriba, en, pinH, pinUno } = armarCarrito(ctx);

    // Sensor en su soporte, en la orilla de enfrente, mirando hacia +X; los pines hacia abajo.
    const sensor = M.sensorUltrasonico();
    sensor.rotation.y = Math.PI / 2;
    sensor.position.set(100 * MM, (arriba + 14) * MM, 0);
    sensor.updateMatrix();
    const soporte = new THREE.Group();
    const negro = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.6 });
    const placa = new THREE.Mesh(new THREE.BoxGeometry(2 * MM, 24 * MM, 34 * MM), negro);
    placa.position.set(97.4 * MM, (arriba + 12) * MM, 0);
    const pie = new THREE.Mesh(new THREE.BoxGeometry(8 * MM, 2 * MM, 34 * MM), negro);
    pie.position.set(93.5 * MM, (arriba + 1) * MM, 0);
    soporte.add(placa, pie);
    soporte.userData = { nombre: 'Soporte del sensor', pines: {} };
    const pinS = (n) => en(sensor, n);
    const haciaArriba = new THREE.Vector3(0, 1, 0); // el conector hembra sube hasta el pin

    // "Rayo" del sensor (se ve al simular): va del sensor hasta lo que está midiendo.
    const rayo = new THREE.Group();
    const haz = new THREE.Mesh(new THREE.BoxGeometry(1, 3 * MM, 14 * MM),
      new THREE.MeshBasicMaterial({ color: 0x2f9be6, transparent: true, opacity: 0.35, depthWrite: false }));
    haz.geometry.translate(0.5, 0, 0); // crece desde el sensor hacia adelante
    haz.position.set(113 * MM, (arriba + 24) * MM, 0);
    haz.visible = false;
    rayo.add(haz);
    rayo.userData = {
      nombre: 'Rayo del sensor', pines: {},
      /** cm: lo que mide (0 = sin eco: no se dibuja). */
      setDistancia(cm) { haz.visible = cm > 0; haz.scale.x = Math.max(0.001, cm / 100); },
    };

    const extra = {
      sensor, soporte, rayo,
      cableTrig: M.cable(pinUno('D12'), pinS('TRIG'), 'verde', { altura: 22 * MM, entradaHasta: haciaArriba }),
      cableEcho: M.cable(pinUno('D11'), pinS('ECHO'), 'azul', { altura: 26 * MM, entradaHasta: haciaArriba }),
      cableVcc: M.cable(pinH('V5').add(new THREE.Vector3(0, 0, -0.8 * MM)), pinS('VCC'), 'rojo', { altura: 30 * MM, entradaHasta: haciaArriba }),
      cableGndS: M.cable(pinUno('GND'), pinS('GND'), 'negro', { altura: 18 * MM, entradaHasta: haciaArriba }),
    };
    const delCarrito = { ...piezas, ...extra };

    // Corral de 1.2 m con paredes de cartón y 3 cajas.
    const corral = new THREE.Group();
    const piso = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.001, 1.2), new THREE.MeshStandardMaterial({ color: 0xd9e0e8, roughness: 0.9 }));
    piso.position.set(CX, -0.0005, 0);
    corral.add(piso);
    const carton = new THREE.MeshStandardMaterial({ color: 0xc69c6d, roughness: 0.85 });
    const cartonOscuro = new THREE.MeshStandardMaterial({ color: 0xa47d52, roughness: 0.85 });
    [[1.22, 0.01, CX, -0.6], [1.22, 0.01, CX, 0.6], [0.01, 1.22, CX - 0.6, 0], [0.01, 1.22, CX + 0.6, 0]].forEach(([ax, az, x, z]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(ax, 0.1, az), carton);
      b.position.set(x, 0.05, z);
      corral.add(b);
    });
    CAJAS.forEach((c, i) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(2 * c.m, 0.12, 2 * c.m), i % 2 ? cartonOscuro : carton);
      b.position.set(c.x, 0.06, c.z);
      corral.add(b);
    });
    corral.userData = { nombre: 'Corral con obstáculos', pines: {} };

    const conduccion = crearConduccion(THREE, Object.values(delCarrito));
    const zona = zonaVista(THREE, 1.15);
    zona.position.x = CX;
    return { ...delCarrito, corral, zona, conduccion };
  },
  alMostrarPaso(n, p) {
    ['ENA', 'ENB', '5V'].forEach((k) => p.puente.userData.setPuente(k, false));
    p.puente.userData.setEncendido(false);
  },
  pasos: [
    { texto: 'Empieza con el carrito de R2 armado y funcionando (avanza, regresa y gira). Desconecta la pila de 9 V y quita una pila AA mientras trabajas.', piezas: ['chasis', 'motorIzq', 'motorDer', 'puente', 'uno', 'pilas', 'pila9', 'izqA', 'izqB', 'derA', 'derB', 'cableEna', 'cableIn1', 'cableIn2', 'cableEnb', 'cableIn3', 'cableIn4', 'cable5v', 'cableGnd', 'pilaMas', 'pilaMenos', 'jackMas', 'jackMenos'], nuevo: 'El carrito de R2', enfoque: ['chasis', 'motorIzq', 'motorDer', 'puente'] },
    { texto: 'Pon el sensor HC-SR04 en su soporte, en la orilla de enfrente, con los "ojos" hacia adelante y derechos (si apuntan al piso, medirá el piso). Sus pines quedan hacia abajo.', piezas: ['sensor', 'soporte'], nuevo: 'Sensor al frente' },
    { texto: 'Con cables hembra–macho: TRIG al pin 12 y ECHO al pin 11 (los pines 9 y 10 de A8 ya los usa el motor derecho).', piezas: ['cableTrig', 'cableEcho'], nuevo: 'TRIG → 12, ECHO → 11' },
    { texto: 'VCC del sensor al tornillo +5V del módulo (junto al cable rojo que ya viene del Arduino: afloja, mete los dos y aprieta). GND del sensor al GND del Arduino que está junto al pin 13.', piezas: ['cableVcc', 'cableGndS'], nuevo: 'VCC → +5V, GND → GND' },
    { texto: 'Haz un corral en el piso con paredes de cartón y pon unas cajas adentro. Sube el programa, conecta las pilas y suelta el carrito: debe avanzar, y cuando algo queda a menos de 20 cm, detenerse, regresar un poco y girar.', piezas: ['corral'], nuevo: 'Corral con cajas', enfoque: ['zona'] },
  ],

  codigo: {
    archivo: 'r3_evita_obstaculos.ino',
    bloques: [
      {
        titulo: 'Pines y números para ajustar',
        explicacion: 'Es el carrito de R2 con un sensor más. El programa repite: medir, decidir y mover.',
        lineas: [
          ['// Práctica R3: carrito que evita obstáculos con el sensor ultrasónico HC-SR04', ''],
          ['// Mismo carrito de R2: ENA ~5, IN1 7, IN2 8 (izquierdo) y ENB ~6, IN3 9, IN4 10 (derecho).', ''],
          ['// Sensor al frente: TRIG al pin 12 y ECHO al pin 11.', ''],
          ['', ''],
          ['const int ENA = 5;', ''],
          ['const int IN1 = 7;', ''],
          ['const int IN2 = 8;', ''],
          ['const int ENB = 6;', ''],
          ['const int IN3 = 9;', ''],
          ['const int IN4 = 10;', ''],
          ['const int TRIG = 12;  // el Arduino da la orden de medir', ''],
          ['const int ECHO = 11;  // por aquí regresa el eco', ''],
          ['', ''],
          ['const int VELOCIDAD = 170;  // más lento que en R2: le da tiempo de "ver"', 'Mientras más rápido va, más distancia recorre entre una medida y la siguiente, y puede chocar antes de reaccionar.'],
          ['const int CERCA = 20;       // centímetros: si algo está más cerca, lo esquiva', 'Prueba con 15 o 30 y compara.'],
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
          ['  pinMode(TRIG, OUTPUT);', ''],
          ['  pinMode(ECHO, INPUT);', ''],
          ['  Serial.begin(9600);', ''],
          ['  delay(3000);  // 3 segundos para ponerlo en el piso', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir, decidir y mover: loop()',
        explicacion: 'Si el camino está libre, avanza. Si algo está cerca: se para, regresa un poco y gira a la derecha. Luego vuelve a medir.',
        lineas: [
          ['void loop() {', ''],
          ['  int distancia = medirDistancia();', 'Nuestra función (más abajo) hace lo mismo que el loop de A8 y nos da los centímetros.'],
          ['  Serial.println(distancia);', ''],
          ['', ''],
          ['  if (distancia < CERCA) {', '¿Hay algo a menos de 20 cm?'],
          ['    Serial.println("Obstaculo: esquivar");', ''],
          ['    alto();', ''],
          ['    delay(300);', ''],
          ['    atras(VELOCIDAD);', 'Primero se aleja un poco, para tener espacio para girar sin pegarle a la caja.'],
          ['    delay(400);', ''],
          ['    derecha(VELOCIDAD);', 'Luego gira a la derecha más o menos 70°, y vuelve a medir en la siguiente vuelta del loop.'],
          ['    delay(500);', ''],
          ['    alto();', ''],
          ['    delay(200);', ''],
          ['  } else {', ''],
          ['    adelante(VELOCIDAD);', 'Camino libre: sigue avanzando mientras vuelve a medir.'],
          ['  }', ''],
          ['  delay(60);  // el sensor necesita unos 60 ms entre una medida y otra', 'Si mide muy seguido, puede oír el eco de la medida anterior.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir la distancia',
        explicacion: 'Una función que regresa un número: los centímetros. Es lo que aprendiste en A8, metido en una "caja" con nombre.',
        lineas: [
          ['int medirDistancia() {', 'int antes del nombre dice que la función regresa (return) un número entero.'],
          ['  digitalWrite(TRIG, LOW);', ''],
          ['  delayMicroseconds(2);', ''],
          ['  digitalWrite(TRIG, HIGH);  // la orden: un pulso de 10 microsegundos', ''],
          ['  delayMicroseconds(10);', ''],
          ['  digitalWrite(TRIG, LOW);', ''],
          ['  long tiempo = pulseIn(ECHO, HIGH, 30000);  // espera el eco máximo 30 ms', 'El tercer número es el tiempo máximo que espera (30 000 µs, unos 5 m). Sin él esperaría hasta 1 segundo y el carrito seguiría avanzando a ciegas.'],
          ['  if (tiempo == 0) {', 'pulseIn da 0 si no regresó el eco a tiempo: no hay nada cerca.'],
          ['    return 400;  // nada cerca: decimos "400 cm"', ''],
          ['  }', ''],
          ['  return tiempo / 58;  // 58 microsegundos por cada centímetro', 'El sonido tarda unos 58 µs en ir y regresar 1 cm. Es lo mismo que tiempo × 0.0343 ÷ 2 de A8, pero con números enteros.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Los motores (igual que en R2)',
        explicacion: 'Estas funciones son exactamente las de R2: puedes copiarlas de tu programa anterior.',
        lineas: [
          ['void motorIzquierdo(int velocidad) {', ''],
          ['  if (velocidad >= 0) {', ''],
          ['    digitalWrite(IN1, HIGH);', ''],
          ['    digitalWrite(IN2, LOW);', ''],
          ['  } else {', ''],
          ['    digitalWrite(IN1, LOW);', ''],
          ['    digitalWrite(IN2, HIGH);', ''],
          ['  }', ''],
          ['  analogWrite(ENA, abs(velocidad));', ''],
          ['}', ''],
          ['', ''],
          ['void motorDerecho(int velocidad) {', ''],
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
          ['void adelante(int v) {', ''],
          ['  motorIzquierdo(v);', ''],
          ['  motorDerecho(v);', ''],
          ['}', ''],
          ['', ''],
          ['void atras(int v) {', ''],
          ['  motorIzquierdo(-v);', ''],
          ['  motorDerecho(-v);', ''],
          ['}', ''],
          ['', ''],
          ['void derecha(int v) {', ''],
          ['  motorIzquierdo(v);', ''],
          ['  motorDerecho(-v);', ''],
          ['}', ''],
          ['', ''],
          ['void alto() {', ''],
          ['  motorIzquierdo(0);', ''],
          ['  motorDerecho(0);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      [ENA, IN1, IN2, ENB, IN3, IN4, TRIG].forEach((p) => A.pinMode(p, A.OUTPUT));
      A.pinMode(ECHO, A.INPUT);
      A.Serial.begin(9600);
      yield A.delay(3000);
    },
    *loop(A) {
      const motor = (en, a, b, v) => {
        if (v >= 0) { A.digitalWrite(a, A.HIGH); A.digitalWrite(b, A.LOW); } else { A.digitalWrite(a, A.LOW); A.digitalWrite(b, A.HIGH); }
        A.analogWrite(en, Math.abs(v));
      };
      const mover = (i, d) => { motor(ENA, IN1, IN2, i); motor(ENB, IN3, IN4, d); };
      const V = 170;
      A.digitalWrite(TRIG, A.LOW);
      A.digitalWrite(TRIG, A.HIGH);
      A.digitalWrite(TRIG, A.LOW);
      const tiempo = A.pulseIn(ECHO, A.HIGH);
      const distancia = tiempo === 0 ? 400 : Math.trunc(tiempo / 58);
      A.Serial.println(String(distancia));
      if (distancia < 20) {
        A.Serial.println('Obstaculo: esquivar');
        mover(0, 0); yield A.delay(300);
        mover(-V, -V); yield A.delay(400);
        mover(V, -V); yield A.delay(500);
        mover(0, 0); yield A.delay(200);
      } else {
        mover(V, V);
      }
      yield A.delay(60);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar". Después de 3 segundos el carrito avanza por el corral; la franja azul es lo que "ve" el sensor. Cuando algo queda a menos de 20 cm, se para, regresa y gira. Mira los centímetros en el monitor serie.',
    pines: [[TRIG, 'TRIG'], [ECHO, 'ECHO'], [ENA, 'ENA (vel. izquierda)'], [IN1, 'IN1'], [IN2, 'IN2'], [ENB, 'ENB (vel. derecha)'], [IN3, 'IN3'], [IN4, 'IN4']],
    enfoque: ['zona'],
    seguirPin: r2.simulacion.seguirPin,
    // El eco depende de dónde está el carrito (un poco de variación, como el sensor real).
    pulseIn(pin, nivel, estado) {
      if (pin !== ECHO) return 0;
      const cm = distanciaSensor(estado._pose || POSE_SALIDA);
      return cm ? tiempoEco(cm, (Math.random() - 0.5) * 20) : 0;
    },
    reiniciarEstado(estado) { delete estado._r2; delete estado._pose; },
    lineasExtra(estado) {
      const cm = distanciaSensor(estado._pose || POSE_SALIDA);
      return [
        ...r2.simulacion.lineasExtra(estado),
        ['Sensor', cm ? `lo más cercano enfrente está a ${Math.round(cm)} cm` : 'no regresa eco (nada a menos de 4 m)'],
        ...(estado._pose?.choco ? [['¡Roce!', 'el carrito toca una pared o una caja y se resbala']] : []),
      ];
    },
    alPin: r2.simulacion.alPin,
    alAvanzar(dt, p, estado) {
      const m = motores(estado);
      const s = dt / 1000;
      p.motorIzq.userData.avanzar(s);
      p.motorDer.userData.avanzar(s);
      estado._pose = moverCarrito(estado._pose || POSE_SALIDA, m.izq.giro, m.der.giro, s, choca);
      p.conduccion.userData.ponerPose(estado._pose);
      p.rayo.userData.setDistancia(distanciaSensor(estado._pose));
    },
    reiniciar(p) {
      r2.simulacion.reiniciar(p);
      p.conduccion.userData.ponerPose(POSE_SALIDA);
      p.rayo.userData.setDistancia(0);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué hace el carrito cuando medirDistancia() da 12?',
      opciones: ['Sigue avanzando', 'Se para, regresa un poco y gira a la derecha', 'Se apaga'],
      correcta: 1,
      explicacion: '12 es menor que CERCA (20): entra al if y esquiva. Con 20 o más, avanza.',
    },
    {
      pregunta: '¿Por qué pulseIn(ECHO, HIGH, 30000) lleva el tercer número?',
      opciones: ['Para medir más lejos', 'Para no esperar hasta 1 segundo cuando no regresa el eco: el carrito seguiría avanzando sin medir', 'Porque sin él no compila'],
      correcta: 1,
      explicacion: 'Sin tercer número, pulseIn espera hasta 1 segundo. Con 30000 se rinde a los 30 ms (unos 5 m) y regresa 0.',
    },
    {
      pregunta: 'El carrito a veces choca con una pared cuando llega de lado, en diagonal. ¿Por qué?',
      opciones: ['Porque el sensor solo "ve" en un cono hacia enfrente: una pared muy de lado casi no regresa el eco y las esquinas del carrito sí le pegan', 'Porque las pilas están nuevas', 'Porque el Arduino es muy lento'],
      correcta: 0,
      explicacion: 'El sonido rebota "como pelota": si la pared está muy inclinada, el eco se va hacia otro lado. Por eso muchos robots usan 2 o 3 sensores, o un servo que mueve el sensor para mirar a los lados.',
    },
  ],
  reto: {
    texto: 'Haz que el carrito no siempre gire a la derecha: que después de regresar mida hacia la izquierda y hacia la derecha (girando un poco cada vez) y se vaya por el lado con más espacio.',
    pista: 'Después de atras(): izquierda(VELOCIDAD); delay(250); alto(); int izq = medirDistancia(); derecha(VELOCIDAD); delay(500); alto(); int der = medirDistancia(); y con if (izq > der) regresa hacia la izquierda. Necesitas agregar la función izquierda() de R2.',
  },
};
