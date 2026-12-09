// ==========================================================
// Práctica R4. Robot seguidor de línea: el carrito de R2 con 2 sensores infrarrojos TCRT5000 al frente,
// mirando al piso, uno a cada lado de una línea de cinta negra.
//   OUT izquierdo → pin 2 · OUT derecho → pin 3 · VCC de los dos → tornillo +5V del L298N
//   GND izquierdo → GND del Arduino junto al pin 13 · GND derecho → GND del Arduino de abajo (el que está junto a 5V)
// En blanco el sensor recibe su luz infrarroja de regreso: OUT = LOW y su LED verde prende.
// En la cinta negra la luz no regresa: OUT = HIGH.
// La simulación usa una pista ovalada de cinta (dos rectas de 50 cm y dos medias vueltas de 25 cm de radio).
// ==========================================================

import r2 from './r2.js';
import { estadoMotor } from './r1.js';
import { moverCarrito, armarCarrito, crearConduccion, zonaVista, PINES_CARRITO } from '../comun/carrito.js';

const { ENA, IN1, IN2, ENB, IN3, IN4 } = PINES_CARRITO;
const S_IZQ = 2, S_DER = 3;
/** Pista: rectas de x = −0.25 a 0.25 en z = 0 (abajo) y z = −0.5 (arriba); medias vueltas con centro (±0.25, −0.25). */
const R = 0.25, MEDIO_RECTA = 0.25, ANCHO_CINTA = 0.019;
/** Dónde "mira" cada sensor en el carrito (m, adelante = +X, izquierda = −Z). */
export const OJOS = { izq: { x: 0.129, z: -0.015 }, der: { x: 0.129, z: 0.015 } };

/** Distancia (m) de un punto a la línea del centro de la cinta. */
export function distanciaALinea(x, z) {
  const enRecta = (zr) => {
    const cx = Math.max(-MEDIO_RECTA, Math.min(MEDIO_RECTA, x));
    return Math.hypot(x - cx, z - zr);
  };
  const enVuelta = (cx, lado) => {
    // Media vuelta del lado `lado` (+1 derecha, −1 izquierda): solo la mitad que queda hacia afuera.
    if ((x - cx) * lado >= 0) return Math.abs(Math.hypot(x - cx, z + R) - R);
    return Math.min(Math.hypot(x - cx, z), Math.hypot(x - cx, z + 2 * R)); // a sus puntas
  };
  return Math.min(enRecta(0), enRecta(-2 * R), enVuelta(MEDIO_RECTA, 1), enVuelta(-MEDIO_RECTA, -1));
}

/** Lo que ve cada sensor con el carrito en `pose`: true = está sobre la cinta negra. */
export function sensoresSobreLinea(pose = { x: 0, z: 0, ang: 0 }) {
  const c = Math.cos(pose.ang), s = Math.sin(pose.ang);
  const ver = (o) => {
    // Del carrito al piso: x' = x·cos + z·sin; z' = −x·sin + z·cos (giro alrededor de Y).
    const wx = pose.x + o.x * c + o.z * s;
    const wz = pose.z - o.x * s + o.z * c;
    return distanciaALinea(wx, wz) <= ANCHO_CINTA / 2;
  };
  return { izq: ver(OJOS.izq), der: ver(OJOS.der) };
}

const motores = (estado) => {
  const s = estado?._r2 || {};
  return { izq: estadoMotor(s.izq), der: estadoMotor(s.der) };
};

export default {
  id: 'r4',
  editable: false, // el editor de código para R4 se agrega en S51b
  placa: 'arduino',
  seccion: 'robotica',
  numero: 'R4',
  titulo: 'Robot seguidor de línea',
  objetivo: 'Agregar dos sensores infrarrojos al carrito para que siga una línea negra en el piso sin ayuda.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'El carrito de la práctica R2, armado y funcionando', ficha: null },
    { cantidad: 2, nombre: 'Sensores infrarrojos de línea (módulo TCRT5000 de 3 pines: VCC, GND y OUT)', ficha: null },
    { cantidad: 1, nombre: 'Soporte para los sensores (una tira de acrílico o de cartón grueso con 2 tornillos y separadores)', ficha: null },
    { cantidad: 6, nombre: 'Cables hembra–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Cinta de aislar negra (de 19 mm) y un piso o cartulina blanca para la pista', ficha: null },
    { cantidad: 1, nombre: 'Desarmador chico (para el tornillito azul de cada sensor)', ficha: null },
  ],

  encuadre: [30, 40, 0, 260, 90, 200],
  montaje(ctx) {
    const { THREE, M, MM } = ctx;
    const { piezas, en, entra, pinH, pinUno } = armarCarrito(ctx);

    // 2 sensores al frente, 7 mm arriba del piso, mirando hacia abajo; izquierdo en −Z y derecho en +Z.
    const crearSensor = (zSensor) => {
      const s = M.sensorLinea();
      s.position.set(118 * MM, 6 * MM, zSensor * MM);
      s.updateMatrix();
      return s;
    };
    const sensorIzq = crearSensor(-15);
    const sensorDer = crearSensor(15);
    const soporte = new THREE.Group();
    const acrilico = new THREE.MeshStandardMaterial({ color: 0x2b2e33, roughness: 0.6 });
    const barra = new THREE.Mesh(new THREE.BoxGeometry(24 * MM, 3 * MM, 56 * MM), acrilico);
    barra.position.set(105 * MM, 45 * MM, 0);
    soporte.add(barra);
    [-15, 15].forEach((z) => {
      const poste = new THREE.Mesh(new THREE.BoxGeometry(3 * MM, 22 * MM, 5 * MM), acrilico);
      poste.position.set(110 * MM, 32.5 * MM, z * MM);
      soporte.add(poste);
    });
    soporte.userData = { nombre: 'Soporte de los sensores', pines: {} };
    const pIzq = (n) => en(sensorIzq, n);
    const pDer = (n) => en(sensorDer, n);

    const extra = {
      sensorIzq, sensorDer, soporte,
      outIzq: M.cable(pinUno('D2'), pIzq('OUT'), 'amarillo', { altura: 34 * MM }),
      outDer: M.cable(pinUno('D3'), pDer('OUT'), 'verde', { altura: 30 * MM }),
      vccIzq: M.cable(pIzq('VCC'), pinH('V5').add(new THREE.Vector3(0, 0.8 * MM, -0.8 * MM)), 'rojo', { altura: 40 * MM, entradaHasta: entra('V5') }),
      vccDer: M.cable(pDer('VCC'), pinH('V5').add(new THREE.Vector3(0, -0.8 * MM, -0.8 * MM)), 'rojo', { altura: 36 * MM, entradaHasta: entra('V5') }),
      gndIzq: M.cable(pinUno('GND'), pIzq('GND'), 'negro', { altura: 38 * MM }),
      gndDer: M.cable(pinUno('GND1'), pDer('GND'), 'negro', { altura: 42 * MM }),
    };
    const delCarrito = { ...piezas, ...extra };

    // Pista: cartulina blanca con un óvalo de cinta negra.
    const pista = new THREE.Group();
    const carton = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.001, 0.85), new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.9 }));
    carton.position.set(0, -0.0005, -0.25);
    pista.add(carton);
    const contorno = (r) => {
      const f = new THREE.Shape();
      f.moveTo(-MEDIO_RECTA, R - r);           // (en la forma, "y" es −z del piso)
      f.lineTo(MEDIO_RECTA, R - r);
      f.absarc(MEDIO_RECTA, R, r, -Math.PI / 2, Math.PI / 2, false);
      f.lineTo(-MEDIO_RECTA, R + r);
      f.absarc(-MEDIO_RECTA, R, r, Math.PI / 2, (3 * Math.PI) / 2, false);
      return f;
    };
    const forma = contorno(R + ANCHO_CINTA / 2);
    forma.holes.push(contorno(R - ANCHO_CINTA / 2));
    const cinta = new THREE.Mesh(new THREE.ShapeGeometry(forma, 32), new THREE.MeshStandardMaterial({ color: 0x15171a, roughness: 0.6 }));
    cinta.rotation.x = -Math.PI / 2; // la forma (x, y) queda en el piso como (x, −y)
    cinta.position.y = 0.0003;
    pista.add(cinta);
    pista.userData = { nombre: 'Pista de cinta negra', pines: {} };

    const zona = zonaVista(THREE, 1.05);
    zona.position.z = -0.25;
    const conduccion = crearConduccion(THREE, Object.values(delCarrito));
    return { ...delCarrito, pista, zona, conduccion };
  },
  alMostrarPaso(n, p) {
    ['ENA', 'ENB', '5V'].forEach((k) => p.puente.userData.setPuente(k, false));
    p.puente.userData.setEncendido(false);
    [p.sensorIzq, p.sensorDer].forEach((s) => s.userData.setEncendido(false));
  },
  pasos: [
    { texto: 'Empieza con el carrito de R2 armado y funcionando. Desconecta la pila de 9 V y quita una pila AA mientras trabajas.', piezas: ['chasis', 'motorIzq', 'motorDer', 'puente', 'uno', 'pilas', 'pila9', 'izqA', 'izqB', 'derA', 'derB', 'cableEna', 'cableIn1', 'cableIn2', 'cableEnb', 'cableIn3', 'cableIn4', 'cable5v', 'cableGnd', 'pilaMas', 'pilaMenos', 'jackMas', 'jackMenos'], nuevo: 'El carrito de R2', enfoque: ['chasis', 'motorIzq', 'motorDer', 'puente'] },
    { texto: 'Atornilla el soporte debajo de la orilla de enfrente y pon los 2 sensores con su "ojo" (el bloquecito negro y azul) hacia el piso, a más o menos 1 cm de altura. Sepáralos 3 cm: la cinta debe caber entre los dos.', piezas: ['soporte', 'sensorIzq', 'sensorDer'], nuevo: '2 sensores mirando al piso' },
    { texto: 'Con cables hembra–macho: OUT del sensor izquierdo al pin 2 y OUT del derecho al pin 3. (El izquierdo es el que queda a tu izquierda si miras hacia donde avanza el carrito.)', piezas: ['outIzq', 'outDer'], nuevo: 'Izquierdo → 2, derecho → 3' },
    { texto: 'VCC de los dos sensores al tornillo +5V del módulo, junto con el cable que ya viene del Arduino (tuerce las 3 puntas juntas). GND del izquierdo al GND del Arduino junto al pin 13 y GND del derecho al GND de abajo que está junto a 5V (el otro GND ya lo usa el módulo).', piezas: ['vccIzq', 'vccDer', 'gndIzq', 'gndDer'], nuevo: 'VCC → +5V, GND → GND' },
    { texto: 'Calibra: conecta el USB y pon el carrito sobre la cartulina blanca. El LED verde de cada sensor debe prender; sobre la cinta negra, apagarse. Si no, gira el tornillito azul del sensor con el desarmador, poco a poco.', piezas: [], enfoque: ['sensorIzq', 'sensorDer', 'soporte'] },
    { texto: 'Haz una pista con cinta de aislar negra sobre piso o cartulina blanca: curvas suaves (no esquinas). Pon el carrito con la cinta en medio de los dos sensores, sube el programa, conecta las pilas y suéltalo.', piezas: ['pista'], nuevo: 'Pista de cinta negra', enfoque: ['zona'] },
  ],

  codigo: {
    archivo: 'r4_seguidor_linea.ino',
    bloques: [
      {
        titulo: 'Pines',
        explicacion: 'Cada sensor tiene un LED infrarrojo (luz que no vemos) y un receptor. El blanco regresa la luz y el negro se la "come". El módulo nos da HIGH o LOW, como un botón.',
        lineas: [
          ['// Práctica R4: robot seguidor de línea con 2 sensores infrarrojos (TCRT5000)', ''],
          ['// Mismo carrito de R2: ENA ~5, IN1 7, IN2 8 (izquierdo) y ENB ~6, IN3 9, IN4 10 (derecho).', ''],
          ['// Sensores al frente, mirando al piso: OUT izquierdo al pin 2 y OUT derecho al pin 3.', ''],
          ['', ''],
          ['const int ENA = 5;', ''],
          ['const int IN1 = 7;', ''],
          ['const int IN2 = 8;', ''],
          ['const int ENB = 6;', ''],
          ['const int IN3 = 9;', ''],
          ['const int IN4 = 10;', ''],
          ['const int SENSOR_IZQ = 2;  // HIGH = ve la línea negra', 'En blanco el módulo da LOW (y prende su LED verde). En negro da HIGH. Algunos módulos son al revés: revísalo con el LED.'],
          ['const int SENSOR_DER = 3;', ''],
          ['', ''],
          ['const int VELOCIDAD = 150;  // de frente', 'Despacio: si va muy rápido, se sale en las curvas antes de corregir.'],
          ['const int GIRO = 150;       // para corregir', ''],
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
          ['  pinMode(SENSOR_IZQ, INPUT);', 'Entradas: el Arduino solo "escucha" a los sensores.'],
          ['  pinMode(SENSOR_DER, INPUT);', ''],
          ['  delay(3000);  // 3 segundos para ponerlo sobre la línea', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Leer y corregir: loop()',
        explicacion: 'La línea debe quedar ENTRE los dos sensores. Si un sensor la toca, el carrito se está saliendo hacia el otro lado: gira hacia el sensor que la ve.',
        lineas: [
          ['void loop() {', ''],
          ['  int izq = digitalRead(SENSOR_IZQ);', ''],
          ['  int der = digitalRead(SENSOR_DER);', ''],
          ['', ''],
          ['  if (izq == LOW && der == LOW) {', 'Los dos ven blanco: la línea va en medio.'],
          ['    adelante(VELOCIDAD);', ''],
          ['  } else if (izq == HIGH && der == LOW) {', 'El izquierdo ve la línea: el carrito se fue hacia la derecha…'],
          ['    izquierda(GIRO);  // la línea quedó a la izquierda', '…así que gira a la izquierda hasta que la línea vuelva al centro.'],
          ['  } else if (izq == LOW && der == HIGH) {', ''],
          ['    derecha(GIRO);    // la línea quedó a la derecha', ''],
          ['  } else {', 'Los dos ven negro: puede ser el final de la pista o una línea que cruza.'],
          ['    alto();', ''],
          ['  }', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Los motores (igual que en R2)',
        explicacion: 'Las mismas funciones de R2. El loop no tiene delay: el carrito revisa los sensores miles de veces por segundo, y por eso corrige a tiempo.',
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
          ['void izquierda(int v) {', ''],
          ['  motorIzquierdo(-v);', ''],
          ['  motorDerecho(v);', ''],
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
      [ENA, IN1, IN2, ENB, IN3, IN4].forEach((p) => A.pinMode(p, A.OUTPUT));
      A.pinMode(S_IZQ, A.INPUT);
      A.pinMode(S_DER, A.INPUT);
      yield A.delay(3000);
    },
    *loop(A) {
      const motor = (en, a, b, v) => {
        if (v >= 0) { A.digitalWrite(a, A.HIGH); A.digitalWrite(b, A.LOW); } else { A.digitalWrite(a, A.LOW); A.digitalWrite(b, A.HIGH); }
        A.analogWrite(en, Math.abs(v));
      };
      const mover = (i, d) => { motor(ENA, IN1, IN2, i); motor(ENB, IN3, IN4, d); };
      const izq = A.digitalRead(S_IZQ), der = A.digitalRead(S_DER);
      if (!izq && !der) mover(150, 150);
      else if (izq && !der) mover(-150, 150);
      else if (!izq && der) mover(150, -150);
      else mover(0, 0);
      yield A.delay(1); // (la traducción descansa 1 ms por vuelta para no trabar el navegador)
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar". Después de 3 segundos el carrito sigue la cinta. Mira los LEDs verdes de los sensores y la lista: cuando un sensor toca la línea, el carrito gira hacia ese lado para regresarla al centro.',
    pines: [[S_IZQ, 'sensor izquierdo'], [S_DER, 'sensor derecho'], [ENA, 'ENA (vel. izquierda)'], [IN1, 'IN1'], [IN2, 'IN2'], [ENB, 'ENB (vel. derecha)'], [IN3, 'IN3'], [IN4, 'IN4']],
    enfoque: ['zona'],
    seguirPin: r2.simulacion.seguirPin,
    // HIGH = el sensor está sobre la cinta negra.
    leerDigital(pin, estado) {
      if (pin !== S_IZQ && pin !== S_DER) return undefined;
      const v = sensoresSobreLinea(estado._pose);
      return (pin === S_IZQ ? v.izq : v.der) ? 1 : 0;
    },
    textoPin(pin, estado) {
      if (pin !== S_IZQ && pin !== S_DER) return null;
      const v = sensoresSobreLinea(estado._pose);
      const negro = pin === S_IZQ ? v.izq : v.der;
      return negro ? 'HIGH: ve la línea negra (LED apagado)' : 'LOW: ve blanco (LED verde prendido)';
    },
    reiniciarEstado(estado) { delete estado._r2; delete estado._pose; },
    lineasExtra: (estado) => r2.simulacion.lineasExtra(estado),
    alPin: r2.simulacion.alPin,
    alAvanzar(dt, p, estado) {
      const m = motores(estado);
      const s = dt / 1000;
      p.motorIzq.userData.avanzar(s);
      p.motorDer.userData.avanzar(s);
      estado._pose = moverCarrito(estado._pose, m.izq.giro, m.der.giro, s);
      p.conduccion.userData.ponerPose(estado._pose);
      const v = sensoresSobreLinea(estado._pose);
      p.sensorIzq.userData.setEncendido(true);
      p.sensorDer.userData.setEncendido(true);
      p.sensorIzq.userData.setLinea(v.izq);
      p.sensorDer.userData.setLinea(v.der);
    },
    reiniciar(p) {
      r2.simulacion.reiniciar(p);
      [p.sensorIzq, p.sensorDer].forEach((s) => s.userData.setEncendido(false));
    },
  },

  preguntas: [
    {
      pregunta: 'El sensor derecho da HIGH y el izquierdo LOW. ¿Qué hace el carrito?',
      opciones: ['Gira a la derecha, hacia donde está la línea', 'Gira a la izquierda', 'Se detiene'],
      correcta: 0,
      explicacion: 'HIGH en el derecho quiere decir que la línea quedó de ese lado: gira a la derecha para regresarla al centro.',
    },
    {
      pregunta: '¿Por qué el sensor da diferente en la cinta negra que en la cartulina blanca?',
      opciones: ['Porque la cinta está más fría', 'Porque el blanco refleja la luz infrarroja del sensor y el negro casi no', 'Porque la cinta es de plástico'],
      correcta: 1,
      explicacion: 'El sensor manda luz infrarroja (no la vemos) y mide cuánta regresa. Los colores oscuros la absorben. Por la misma razón la ropa negra se calienta más al sol.',
    },
    {
      pregunta: 'En una curva cerrada el carrito se sale de la pista. ¿Qué es lo primero que conviene probar?',
      opciones: ['Subir VELOCIDAD a 255', 'Bajar VELOCIDAD para que le dé tiempo de corregir (y hacer curvas más suaves)', 'Quitar un sensor'],
      correcta: 1,
      explicacion: 'Mientras más rápido va, más se aleja de la línea antes de que el sensor la note. Más lento, corrige a tiempo.',
    },
  ],
  reto: {
    texto: 'Haz que el carrito se detenga 3 segundos al llegar a una línea que cruza la pista (los dos sensores en negro) y luego siga su camino.',
    pista: 'En el else de "los dos ven negro": alto(); delay(3000); adelante(VELOCIDAD); delay(300); — el último delay es para que pase la línea antes de volver a leer los sensores.',
  },
};
