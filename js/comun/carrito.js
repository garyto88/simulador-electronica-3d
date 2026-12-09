// ==========================================================
// Carrito 2WD de las prácticas de robótica (R2, R3…): armado 3D, física y frases.
//
// - armarCarrito(ctx): las piezas del carrito de R2 (chasis, 2 motores TT, L298N al frente, Arduino en medio,
//   4 AA atrás, pila de 9 V y todos sus cables), con adelante = +X. Regresa ayudas para agregar más piezas.
// - crearConduccion(THREE, piezas): pieza invisible que mueve juntas todas las piezas del carrito (ponerPose).
// - moverCarrito(pose, gI, gD, dt, choca): física sin 3D (tracción diferencial). La posición vive en el
//   estado de la simulación, así la pueden usar también los sensores (por ejemplo, el ultrasónico de R3).
// Pines (los mismos en R2, R3 y R4): izquierdo ENA ~5, IN1 7, IN2 8; derecho ENB ~6, IN3 9, IN4 10.
// ==========================================================

/** Velocidad del carrito a toda potencia (m/s): un motor TT con 4 pilas AA y llantas de 65 mm, más o menos. */
export const VMAX = 0.3;
/** Distancia entre las dos llantas (m). */
export const VIA = 0.162;
/** Radio de un círculo que cubre el carrito visto desde arriba (m), para los choques. */
export const RADIO_CARRITO = 0.11;
/** Pines del L298N en el Arduino. */
export const PINES_CARRITO = { ENA: 5, IN1: 7, IN2: 8, ENB: 6, IN3: 9, IN4: 10 };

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

export const POSE_INICIAL = Object.freeze({ x: 0, z: 0, ang: 0 });

/**
 * Un paso de la física. pose = { x, z, ang } (m y radianes; ang = 0 mira hacia +X; positivo = vuelta a la izquierda).
 * gI y gD: −1..1 (cómo gira cada llanta; positivo = hacia adelante). dt en segundos.
 * choca(x, z): cuánto se encima el carrito con una pared u obstáculo en (x, z): un número (0 = libre) o
 * true/false. Un movimiento se acepta si no lo encima más que antes; si no, se desliza a lo largo de la orilla
 * (solo en x o solo en z) o, si tampoco puede, gira sin avanzar.
 * Regresa una pose nueva (y `choco: true` si se detuvo contra algo).
 */
export function moverCarrito(pose = POSE_INICIAL, gI = 0, gD = 0, dt = 0, choca = null) {
  const vI = gI * VMAX, vD = gD * VMAX;
  const v = (vI + vD) / 2;
  const ang = pose.ang + ((vD - vI) / VIA) * dt; // llanta derecha más rápida → gira a la izquierda
  const x = pose.x + v * Math.cos(ang) * dt;
  const z = pose.z - v * Math.sin(ang) * dt;
  if (choca && v !== 0) {
    const encima = (a, b) => { const r = choca(a, b); return r === true ? 1 : (r || 0); };
    const ahora = encima(pose.x, pose.z) + 1e-9;
    if (encima(x, z) > ahora) {
      // Roza algo: se desliza a lo largo de la orilla (como cuando las llantas patinan). Se quita la parte del
      // movimiento que va "hacia adentro" (según hacia dónde crece lo encimado) y se corrige el pequeño exceso.
      const h = 1e-4;
      const gx = (encima(x + h, z) - encima(x - h, z)) / (2 * h);
      const gz = (encima(x, z + h) - encima(x, z - h)) / (2 * h);
      const g2 = gx * gx + gz * gz;
      if (g2 > 1e-12) {
        let dx = x - pose.x, dz = z - pose.z;
        const adentro = (dx * gx + dz * gz) / g2;
        if (adentro > 0) { dx -= adentro * gx; dz -= adentro * gz; }
        let nx = pose.x + dx, nz = pose.z + dz;
        const exceso = encima(nx, nz) - ahora;
        if (exceso > 0) { nx -= (exceso * gx) / g2; nz -= (exceso * gz) / g2; }
        if (encima(nx, nz) <= ahora + 1e-7) return { x: nx, z: nz, ang, choco: true };
      }
      if (encima(x, pose.z) <= ahora) return { x, z: pose.z, ang, choco: true };
      if (encima(pose.x, z) <= ahora) return { x: pose.x, z, ang, choco: true };
      return { x: pose.x, z: pose.z, ang, choco: true };
    }
    return { x, z, ang, choco: encima(x, z) > 1e-9 };
  }
  return { x, z, ang, choco: false };
}

/** choca() para una zona cuadrada sin obstáculos de ±medio metros (el centro del carrito no sale de ahí). */
export const dentroDeCuadro = (medio) => (x, z) => Math.abs(x) > medio || Math.abs(z) > medio;

/** Arma las piezas del carrito. ctx = { THREE, M, MM } (el de montaje). */
export function armarCarrito({ THREE, M, MM }) {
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
  return { piezas, arriba, en, entra, pinH, pinUno };
}

/** Zona invisible (lado en metros) para que la cámara muestre de cerca dónde anda el carrito. */
export function zonaVista(THREE, lado) {
  const zona = new THREE.Group();
  const caja = new THREE.Mesh(new THREE.BoxGeometry(lado, 0.06, lado), new THREE.MeshBasicMaterial());
  caja.visible = false;
  zona.add(caja);
  zona.userData = { nombre: 'Zona', pines: {} };
  return zona;
}

/**
 * Pieza invisible que mueve juntas las piezas del carrito.
 * userData.ponerPose({ x, z, ang }) las pone en esa posición (sin pose: en el centro).
 */
export function crearConduccion(THREE, delCarrito) {
  const conduccion = new THREE.Group();
  const base = new Map();
  delCarrito.forEach((o) => { o.updateMatrix(); base.set(o, o.matrix.clone()); o.matrixAutoUpdate = false; });
  const pose = new THREE.Matrix4();
  const giro = new THREE.Quaternion();
  const EJE = new THREE.Vector3(0, 1, 0), UNO = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3();
  conduccion.userData = {
    nombre: 'Conducción del carrito', pines: {},
    ponerPose(p = POSE_INICIAL) {
      giro.setFromAxisAngle(EJE, p.ang);
      pose.compose(pos.set(p.x, 0, p.z), giro, UNO);
      base.forEach((b, o) => { o.matrix.multiplyMatrices(pose, b); o.matrixWorldNeedsUpdate = true; });
    },
  };
  return conduccion;
}
