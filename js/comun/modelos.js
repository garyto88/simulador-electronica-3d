// ==========================================================
// Modelos 3D de componentes, hechos con geometrías de three.js.
//
// Reglas para todos los modelos:
//  - Medidas reales en METROS (1 mm = 0.001). El paso entre agujeros
//    de la protoboard y de los pines es 2.54 mm (PASO).
//  - El eje Y apunta hacia arriba. Las piezas se ven "desde arriba"
//    con X hacia la derecha y Z hacia el que mira.
//  - Cada modelo es un THREE.Group con `userData`:
//      nombre   → nombre para mostrar
//      pines    → { nombrePin: THREE.Vector3 } en coordenadas del modelo.
//                 En piezas con patitas es la PUNTA de la patita;
//                 en tarjetas con conectores hembra (Arduino) es la
//                 ENTRADA del agujero, donde se mete el cable.
//      y funciones para cambiar su estado (setEncendido, setBandas, …).
//  - Para poner una pieza en un agujero usa colocarEn().
//
// Uso:
//   import * as M from './js/comun/modelos.js';
//   const pb  = M.protoboard();
//   const led = M.led({ color: 'rojo' });
//   M.colocarEn(led, 'anodo', pb.userData.hoyo('a', 10), 0.004);
// ==========================================================

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { COLOR_POR_NOMBRE } from './colores-resistencia.js';

export const MM = 0.001;
export const PASO = 2.54 * MM;

// ----------------------------------------------------------
// Materiales compartidos (se crean una sola vez)
// ----------------------------------------------------------
const MAT = {
  metal: new THREE.MeshStandardMaterial({ color: 0xc3cad2, metalness: 0.45, roughness: 0.35 }),
  metalOscuro: new THREE.MeshStandardMaterial({ color: 0x8d969f, metalness: 0.5, roughness: 0.4 }),
  dorado: new THREE.MeshStandardMaterial({ color: 0xd9b45a, metalness: 0.5, roughness: 0.35 }),
  plasticoNegro: new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.6 }),
  plasticoGris: new THREE.MeshStandardMaterial({ color: 0x3a3f46, roughness: 0.55 }),
  agujero: new THREE.MeshBasicMaterial({ color: 0x050607 }),
  blanco: new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7 }),
  chip: new THREE.MeshStandardMaterial({ color: 0x1c1d20, roughness: 0.45 }),
};

// ----------------------------------------------------------
// Ayudantes
// ----------------------------------------------------------

/** Malla con posición en milímetros (más fácil de leer). */
function malla(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x * MM, y * MM, z * MM);
  return m;
}
/** Caja con medidas en mm; (x, y, z) es el centro, también en mm. */
function caja(ax, ay, az, mat, x = 0, y = 0, z = 0) {
  return malla(new THREE.BoxGeometry(ax * MM, ay * MM, az * MM), mat, x, y, z);
}
/** Cilindro vertical con medidas en mm. */
function cilindro(r, alto, mat, x = 0, y = 0, z = 0, lados = 24) {
  return malla(new THREE.CylinderGeometry(r * MM, r * MM, alto * MM, lados), mat, x, y, z);
}
/** Une muchas cajas iguales en una sola malla (más rápido en celulares). */
function cajasUnidas(lista, mat) {
  // lista: [[ax, ay, az, x, y, z], ...] en mm
  const geos = lista.map(([ax, ay, az, x, y, z]) => {
    const g = new THREE.BoxGeometry(ax * MM, ay * MM, az * MM);
    g.translate(x * MM, y * MM, z * MM);
    return g;
  });
  const unida = mergeGeometries(geos);
  geos.forEach((g) => g.dispose());
  return new THREE.Mesh(unida, mat);
}
/** Lienzo para dibujar serigrafías y etiquetas en milímetros. */
function lienzoMM(anchoMM, altoMM, pxPorMM = 20) {
  const c = document.createElement('canvas');
  c.width = Math.round(anchoMM * pxPorMM);
  c.height = Math.round(altoMM * pxPorMM);
  const ctx = c.getContext('2d');
  ctx.scale(c.width / anchoMM, c.height / altoMM);
  return { c, ctx };
}
function texturaDe(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
/** Texto centrado (medidas en mm). */
function texto(ctx, txt, x, y, tam, color = '#fff', peso = '700', alinear = 'center') {
  ctx.fillStyle = color;
  ctx.font = `${peso} ${tam}px Arial, Helvetica, sans-serif`;
  ctx.textAlign = alinear;
  ctx.textBaseline = 'middle';
  ctx.fillText(txt, x, y);
}
/** Placa (PCB) con textura solo en la cara de arriba. */
function placa(anchoMM, largoMM, grosorMM, colorCanto, canvas) {
  const canto = new THREE.MeshStandardMaterial({ color: colorCanto, roughness: 0.7 });
  const arriba = new THREE.MeshStandardMaterial({ map: texturaDe(canvas), roughness: 0.65 });
  // Orden de caras de BoxGeometry: +x, −x, +y (arriba), −y, +z, −z
  const geo = new THREE.BoxGeometry(anchoMM * MM, grosorMM * MM, largoMM * MM);
  return new THREE.Mesh(geo, [canto, canto, arriba, canto, canto, canto]);
}
/** Patita recta vertical (de y=0 hacia arriba), sección cuadrada como las reales. */
function pata(largoMM, x, z, grosor = 0.5) {
  return [grosor, largoMM, grosor, x, largoMM / 2, z];
}

/**
 * Mueve `modelo` para que su pin `nombrePin` quede en `destino`.
 * @param {THREE.Object3D} modelo
 * @param {string} nombrePin
 * @param {THREE.Vector3} destino  punto en el mismo espacio que el padre del modelo
 * @param {number} [profundidad=0] cuánto se hunde la punta (metros), p. ej. en la protoboard
 */
export function colocarEn(modelo, nombrePin, destino, profundidad = 0) {
  const pin = modelo.userData.pines?.[nombrePin];
  if (!pin) throw new Error(`El modelo ${modelo.userData.nombre} no tiene el pin "${nombrePin}"`);
  modelo.updateMatrix();
  const actual = pin.clone().applyMatrix4(modelo.matrix);
  const meta = destino.clone();
  meta.y -= profundidad;
  modelo.position.add(meta.sub(actual));
  return modelo;
}

/** Posición de un pin del modelo en coordenadas del mundo. */
export function posicionPin(modelo, nombrePin) {
  const pin = modelo.userData.pines?.[nombrePin];
  if (!pin) throw new Error(`El modelo ${modelo.userData.nombre} no tiene el pin "${nombrePin}"`);
  modelo.updateWorldMatrix(true, false);
  return pin.clone().applyMatrix4(modelo.matrixWorld);
}

// ==========================================================
// LED de 5 mm
// ==========================================================
export const COLORES_LED = {
  rojo: 0xff2a2a, verde: 0x22dd55, amarillo: 0xffd21f, azul: 0x2f6bff, blanco: 0xf4f7ff,
};

/**
 * @param {object} [op]
 * @param {string} [op.color='rojo'] rojo, verde, amarillo, azul o blanco
 * Pines: anodo (+, patita larga) y catodo (−, patita corta, lado plano).
 */
let texturaHalo = null;
/** Textura circular que se desvanece hacia afuera (se crea una sola vez). */
function texturaResplandor() {
  if (texturaHalo) return texturaHalo;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d');
  const gr = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.3, 'rgba(255,255,255,0.6)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 64, 64);
  texturaHalo = new THREE.CanvasTexture(c);
  texturaHalo.colorSpace = THREE.SRGBColorSpace;
  return texturaHalo;
}

export function led(op = {}) {
  const nombreColor = op.color in COLORES_LED ? op.color : 'rojo';
  const color = COLORES_LED[nombreColor];
  const g = new THREE.Group();
  const LARGA = 19, CORTA = 17, ALTO_PATAS = 17; // mm; la cápsula empieza a 17 mm

  const capsula = new THREE.MeshPhysicalMaterial({
    color, transparent: true, opacity: 0.82, roughness: 0.15,
    emissive: color, emissiveIntensity: 0,
  });

  // Base con el lado plano del cátodo (−x).
  const forma = new THREE.Shape();
  const R = 2.9, CORTE = 2.45;
  const ang = Math.acos(CORTE / R);
  forma.absarc(0, 0, R, Math.PI + ang, Math.PI - ang + Math.PI * 2, false);
  forma.lineTo(-CORTE, R * Math.sin(Math.PI - ang));
  const geoBase = new THREE.ExtrudeGeometry(forma, { depth: 1, bevelEnabled: false, curveSegments: 32 });
  geoBase.rotateX(-Math.PI / 2);
  geoBase.scale(MM, MM, MM);
  const base = new THREE.Mesh(geoBase, capsula);
  base.position.y = ALTO_PATAS * MM;

  const cuerpo = cilindro(2.5, 5.6, capsula, 0, ALTO_PATAS + 1 + 2.8, 0, 32);
  const domo = malla(new THREE.SphereGeometry(2.5 * MM, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    capsula, 0, ALTO_PATAS + 6.6, 0);

  // Dentro del LED: el yunque (cátodo, grande) y el poste (ánodo).
  const interior = cajasUnidas([
    [1.3, 2.2, 0.4, -0.9, ALTO_PATAS + 1.9, 0],
    [0.6, 1.4, 0.4, 0.95, ALTO_PATAS + 1.5, 0],
  ], MAT.metalOscuro);

  // Patitas: el ánodo (+) es más largo; aquí se ven hasta el suelo (y = 0).
  const patas = cajasUnidas([
    [0.5, LARGA, 0.5, 1.27, ALTO_PATAS - LARGA / 2, 0],
    [0.5, CORTA, 0.5, -1.27, ALTO_PATAS - CORTA / 2, 0],
  ], MAT.metal);
  patas.position.y = (LARGA - ALTO_PATAS) * MM;

  const desplazamiento = new THREE.Group();
  desplazamiento.add(base, cuerpo, domo, interior, patas);
  desplazamiento.position.y = (LARGA - ALTO_PATAS) * MM;
  g.add(desplazamiento);

  // Luz que sale del LED encendido (apagada al inicio).
  const luz = new THREE.PointLight(color, 0, 0.06, 2);
  luz.position.y = (LARGA + 6) * MM;
  g.add(luz);

  // Resplandor alrededor de la cápsula: crece con el brillo para que se note "a medias" (PWM).
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaResplandor(), color, transparent: true, opacity: 0,
    depthWrite: false, // mezcla normal: con suma de colores no se ve sobre fondos claros
  }));
  halo.position.y = (LARGA + 3.5) * MM;
  halo.visible = false;
  halo.scale.set(9 * MM, 9 * MM, 1); // (sin esto mediría 1 m y movería el encuadre de la cámara)
  g.add(halo);

  g.userData = {
    nombre: `LED ${nombreColor}`,
    pines: {
      anodo: new THREE.Vector3(1.27 * MM, 0, 0),
      catodo: new THREE.Vector3(-1.27 * MM, (LARGA - CORTA) * MM, 0),
    },
    /** Enciende el LED. `brillo` va de 0 (apagado) a 1 (máximo). */
    setEncendido(brillo) {
      const b = typeof brillo === 'number' ? Math.max(0, Math.min(1, brillo)) : (brillo ? 1 : 0);
      capsula.emissiveIntensity = 1.4 * b;
      capsula.opacity = 0.82 + 0.15 * b;
      luz.intensity = 0.02 * b;
      halo.visible = b > 0.01;
      halo.material.opacity = 0.35 + 0.5 * b;
      const t = (8 + 16 * b) * MM;
      halo.scale.set(t, t, 1);
    },
    /** Muestra el LED "quemado": se oscurece y ya no enciende. */
    setQuemado(quemado) {
      capsula.color.set(quemado ? 0x2a2420 : color);
      capsula.emissiveIntensity = 0;
      luz.intensity = 0;
      halo.visible = false;
    },
  };
  return g;
}

// ==========================================================
// LED RGB de 5 mm, cátodo común (4 patitas)
// ==========================================================
/**
 * Cápsula blanca lechosa con tres LEDs dentro (rojo, verde y azul).
 * Patitas en fila, de izquierda a derecha (−x → +x): rojo, cátodo (la más larga), verde y azul.
 * setColor(r, g, b) con valores de 0 a 1 (por ejemplo, analogWrite ÷ 255).
 */
export function ledRgb() {
  const g = new THREE.Group();
  const LARGA = 19, CORTA = 17, ALTO_PATAS = 17;
  const capsula = new THREE.MeshPhysicalMaterial({
    color: 0xf3f1ea, transparent: true, opacity: 0.9, roughness: 0.55, emissive: 0x000000, emissiveIntensity: 1,
  });
  const desplazamiento = new THREE.Group();
  desplazamiento.add(cilindro(2.9, 1, capsula, 0, ALTO_PATAS + 0.5, 0, 32));
  desplazamiento.add(cilindro(2.5, 5.6, capsula, 0, ALTO_PATAS + 1 + 2.8, 0, 32));
  desplazamiento.add(malla(new THREE.SphereGeometry(2.5 * MM, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), capsula, 0, ALTO_PATAS + 6.6, 0));
  // Tres chips pequeños dentro (de adorno).
  desplazamiento.add(cajasUnidas([[0.5, 0.3, 0.5, -0.8, ALTO_PATAS + 3, 0], [0.5, 0.3, 0.5, 0, ALTO_PATAS + 3, 0], [0.5, 0.3, 0.5, 0.8, ALTO_PATAS + 3, 0]], MAT.metalOscuro));
  const xs = { rojo: -3.81, catodo: -1.27, verde: 1.27, azul: 3.81 };
  const patas = cajasUnidas(Object.entries(xs).map(([n, x]) => {
    const largo = n === 'catodo' ? LARGA : CORTA;
    return [0.5, largo, 0.5, x, ALTO_PATAS - largo / 2, 0];
  }), MAT.metal);
  desplazamiento.add(patas);
  desplazamiento.position.y = (LARGA - ALTO_PATAS) * MM;
  g.add(desplazamiento);

  const luz = new THREE.PointLight(0xffffff, 0, 0.06, 2);
  luz.position.y = (LARGA + 6) * MM;
  g.add(luz);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  halo.position.y = (LARGA + 3.5) * MM;
  halo.visible = false;
  halo.scale.set(9 * MM, 9 * MM, 1);
  g.add(halo);

  const pines = {};
  Object.entries(xs).forEach(([n, x]) => { pines[n] = new THREE.Vector3(x * MM, (n === 'catodo' ? 0 : LARGA - CORTA) * MM, 0); });
  const c = new THREE.Color();
  g.userData = {
    nombre: 'LED RGB',
    pines,
    /** Mezcla de luz: r, g y b de 0 a 1. */
    setColor(r, gr, b) {
      const v = [r, gr, b].map((x) => Math.max(0, Math.min(1, x || 0)));
      const brillo = Math.max(...v);
      // El color de la luz: cada componente relativo al más brillante (así el amarillo sale amarillo).
      c.setRGB(...(brillo > 0 ? v.map((x) => x / brillo) : [0, 0, 0]), THREE.SRGBColorSpace);
      capsula.emissive.copy(c);
      capsula.emissiveIntensity = 1.1 * brillo;
      luz.color.copy(c);
      luz.intensity = 0.02 * brillo;
      halo.material.color.copy(c);
      halo.visible = brillo > 0.01;
      halo.material.opacity = 0.35 + 0.5 * brillo;
      const t = (8 + 16 * brillo) * MM;
      halo.scale.set(t, t, 1);
    },
  };
  return g;
}

// ==========================================================
// Diodo rectificador 1N4007 (cuerpo negro con franja plateada del lado del cátodo)
// ==========================================================
/**
 * Acostado como la resistencia. Pines: anodo (−x) y catodo (+x, del lado de la franja).
 * @param {object} [op]
 * @param {number} [op.separacion=4] agujeros entre patitas
 */
export function diodo(op = {}) {
  const sep = (op.separacion || 4) * 2.54;
  const ALTO = 8, LARGO = 5.2, R = 1.35;
  const g = new THREE.Group();
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(R * MM, R * MM, LARGO * MM, 24),
    new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: 0.45 }));
  cuerpo.rotation.z = Math.PI / 2;
  cuerpo.position.y = ALTO * MM;
  g.add(cuerpo);
  const franja = new THREE.Mesh(new THREE.CylinderGeometry((R + 0.03) * MM, (R + 0.03) * MM, 0.8 * MM, 24, 1, true),
    new THREE.MeshStandardMaterial({ color: 0xd0d4d8, metalness: 0.4, roughness: 0.35 }));
  franja.rotation.z = Math.PI / 2;
  franja.position.set((LARGO / 2 - 0.7) * MM, ALTO * MM, 0);
  g.add(franja);
  const r = 0.4 * MM;
  const geos = [];
  [-1, 1].forEach((s) => {
    const horiz = new THREE.CylinderGeometry(r, r, (sep / 2 - LARGO / 2 + 0.3) * MM, 10);
    horiz.rotateZ(Math.PI / 2);
    horiz.translate(s * ((sep / 2 + LARGO / 2 - 0.3) / 2) * MM, ALTO * MM, 0);
    const vert = new THREE.CylinderGeometry(r, r, ALTO * MM, 10);
    vert.translate(s * (sep / 2) * MM, (ALTO / 2) * MM, 0);
    geos.push(horiz.toNonIndexed(), vert.toNonIndexed());
  });
  g.add(new THREE.Mesh(mergeGeometries(geos), MAT.metal));
  g.userData = {
    nombre: 'Diodo 1N4007',
    pines: { anodo: new THREE.Vector3((-sep / 2) * MM, 0, 0), catodo: new THREE.Vector3((sep / 2) * MM, 0, 0) },
  };
  return g;
}

// ==========================================================
// Transistor TIP120 (encapsulado TO-220)
// ==========================================================
/**
 * De pie, con las letras hacia enfrente (+z). Patitas de izquierda a derecha: B (base), C (colector), E (emisor).
 */
export function transistorTip120() {
  const g = new THREE.Group();
  const PATA = 12, ANCHO = 10, ALTO = 9, GROSOR = 4.5;
  const { c, ctx } = lienzoMM(ANCHO, ALTO, 24);
  ctx.fillStyle = '#18191b'; ctx.fillRect(0, 0, ANCHO, ALTO);
  texto(ctx, 'TIP120', ANCHO / 2, 3.2, 1.9, '#d8dde3');
  texto(ctx, 'B  C  E', ANCHO / 2, 6.6, 1.5, '#9aa3ad');
  const negro = new THREE.MeshStandardMaterial({ color: 0x18191b, roughness: 0.5 });
  const cara = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.5 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(ANCHO * MM, ALTO * MM, GROSOR * MM), [negro, negro, negro, negro, cara, negro]);
  cuerpo.position.set(0, (PATA + ALTO / 2) * MM, 0);
  g.add(cuerpo);
  // Aleta de metal (atrás) con su agujero para tornillo.
  const aleta = new THREE.Shape();
  aleta.moveTo(-ANCHO / 2 * MM, 0); aleta.lineTo(ANCHO / 2 * MM, 0); aleta.lineTo(ANCHO / 2 * MM, 15 * MM); aleta.lineTo(-ANCHO / 2 * MM, 15 * MM); aleta.closePath();
  const hoyo = new THREE.Path(); hoyo.absarc(0, 11.5 * MM, 1.8 * MM, 0, Math.PI * 2, true);
  aleta.holes.push(hoyo);
  const geoAleta = new THREE.ExtrudeGeometry(aleta, { depth: 1.3 * MM, bevelEnabled: false, curveSegments: 20 });
  const mAleta = new THREE.Mesh(geoAleta, MAT.metal);
  mAleta.position.set(0, PATA * MM, -(GROSOR / 2 + 1.3) * MM + 0.01 * MM);
  g.add(mAleta);
  g.add(cajasUnidas([-2.54, 0, 2.54].map((x) => [0.8, PATA, 0.5, x, PATA / 2, 0]), MAT.metal));
  g.userData = {
    nombre: 'Transistor TIP120',
    pines: { B: new THREE.Vector3(-2.54 * MM, 0, 0), C: new THREE.Vector3(0, 0, 0), E: new THREE.Vector3(2.54 * MM, 0, 0) },
  };
  return g;
}

// ==========================================================
// Motor de CD pequeño (tipo 130) con hélice
// ==========================================================
/**
 * Acostado sobre la mesa a lo largo de x: la flecha y la hélice miran a +x; las dos terminales
 * están atrás (−x), arriba. Pines: positivo (terminal con punto rojo) y negativo.
 * setVelocidad(0..1) y actualizar(dt) giran la hélice.
 */
export function motorDC() {
  const g = new THREE.Group();
  const R = 10, LARGO = 25, Y = R + 2; // el motor descansa sobre dos soportes
  const lata = cilindro(R, LARGO, MAT.metal, 0, 0, 0, 32);
  lata.rotation.z = Math.PI / 2;
  lata.position.set(0, Y * MM, 0);
  g.add(lata);
  const tapa = cilindro(R * 0.92, 3, new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 }), 0, 0, 0, 32);
  tapa.rotation.z = Math.PI / 2;
  tapa.position.set(-(LARGO / 2 + 1.2) * MM, Y * MM, 0);
  g.add(tapa);
  // Soportes (para que no ruede) y terminales.
  g.add(caja(16, 2, 14, MAT.plasticoGris, 0, 1, 0));
  g.add(cajasUnidas([[0.4, 4, 2.2, -(LARGO / 2 + 2.9), Y + 5, -4], [0.4, 4, 2.2, -(LARGO / 2 + 2.9), Y + 5, 4]], MAT.dorado));
  g.add(malla(new THREE.SphereGeometry(0.9 * MM, 12, 8), new THREE.MeshStandardMaterial({ color: 0xd42a1f }), -(LARGO / 2 + 2.9), Y + 8.2, -4));
  // Flecha y hélice.
  const flecha = cilindro(1, 8, MAT.metal, 0, 0, 0, 12);
  flecha.rotation.z = Math.PI / 2;
  flecha.position.set((LARGO / 2 + 4) * MM, Y * MM, 0);
  g.add(flecha);
  const helice = new THREE.Group();
  helice.position.set((LARGO / 2 + 7.5) * MM, Y * MM, 0);
  const matAspa = new THREE.MeshStandardMaterial({ color: 0xf2a900, roughness: 0.5, side: THREE.DoubleSide });
  [0, Math.PI].forEach((a) => {
    const aspa = new THREE.Mesh(new THREE.BoxGeometry(1.2 * MM, 22 * MM, 7 * MM), matAspa);
    aspa.position.y = 11 * MM;
    aspa.rotation.y = 0.35;
    const brazo = new THREE.Group();
    brazo.rotation.x = a;
    brazo.add(aspa);
    helice.add(brazo);
  });
  helice.add(cilindro(3, 4, matAspa, 0, 0, 0, 16).rotateZ(Math.PI / 2));
  g.add(helice);

  let velocidad = 0;
  g.userData = {
    nombre: 'Motor de CD',
    pines: {
      positivo: new THREE.Vector3(-(LARGO / 2 + 2.9) * MM, (Y + 7) * MM, -4 * MM),
      negativo: new THREE.Vector3(-(LARGO / 2 + 2.9) * MM, (Y + 7) * MM, 4 * MM),
    },
    get velocidad() { return velocidad; },
    /** 0 = quieto, 1 = a toda velocidad; con número negativo gira al revés (−1 = a toda velocidad hacia atrás). */
    setVelocidad(v) { velocidad = Math.max(-1, Math.min(1, v)); },
    actualizar(dt) {
      // A toda velocidad se dibuja a unas 4 vueltas por segundo (el real da miles: el ojo vería un borrón).
      helice.rotation.x += dt * velocidad * Math.PI * 2 * 4;
    },
  };
  return g;
}

// ==========================================================
// Sensor de temperatura LM35 (encapsulado TO-92, como un transistor pequeño)
// ==========================================================
/**
 * De pie, con la cara plana (las letras) hacia enfrente (+z).
 * Patitas de izquierda a derecha: VS (+5 V), VOUT (salida) y GND.
 * setCalor(0..1) muestra un resplandor naranja (por ejemplo, cuando lo tocas con los dedos).
 */
export function lm35() {
  const g = new THREE.Group();
  const PATA = 11, R = 2.4, ALTO = 5, DOBLEZ = 2;
  const negro = new THREE.MeshStandardMaterial({ color: 0x1a1b1e, roughness: 0.5 });
  // Medio cilindro: la parte curva mira hacia atrás (−z) y la cara plana queda en z = 0.
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(R * MM, R * MM, ALTO * MM, 24, 1, false, Math.PI / 2, Math.PI), negro);
  cuerpo.position.y = (PATA + ALTO / 2) * MM;
  g.add(cuerpo);
  const { c, ctx } = lienzoMM(2 * R, ALTO, 40);
  ctx.fillStyle = '#1a1b1e'; ctx.fillRect(0, 0, 2 * R, ALTO);
  texto(ctx, 'LM35', R, 1.6, 1.35, '#d8dde3');
  texto(ctx, 'DZ', R, 3.2, 1.1, '#9aa3ad');
  const cara = new THREE.Mesh(new THREE.PlaneGeometry(2 * R * MM, ALTO * MM), new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.5 }));
  cara.position.set(0, (PATA + ALTO / 2) * MM, 0.01 * MM);
  g.add(cara);
  // Patitas: rectas hasta el doblez y luego se juntan hacia el cuerpo (salen a 1.27 mm entre sí).
  const r = 0.25 * MM;
  const geos = [];
  const tramo = (a, b) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const geo = new THREE.CylinderGeometry(r, r, dir.length(), 8);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()));
    geo.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
    geos.push(geo.toNonIndexed());
  };
  [-1, 0, 1].forEach((i) => {
    const abajo = new THREE.Vector3(i * 2.54 * MM, 0, 0);
    const codo = new THREE.Vector3(i * 2.54 * MM, (PATA - DOBLEZ) * MM, 0);
    const arriba = new THREE.Vector3(i * 1.27 * MM, (PATA + 0.2) * MM, -0.6 * MM);
    tramo(abajo, codo);
    tramo(codo, arriba);
  });
  g.add(new THREE.Mesh(mergeGeometries(geos), MAT.metal));
  geos.forEach((geo) => geo.dispose());
  // Resplandor de "calor" (se ve cuando el sensor está más caliente que el cuarto).
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texturaResplandor(), color: 0xff7a1a, transparent: true, opacity: 0, depthWrite: false,
  }));
  halo.position.set(0, (PATA + ALTO / 2) * MM, 0);
  halo.scale.set(10 * MM, 10 * MM, 1);
  halo.visible = false;
  g.add(halo);

  g.userData = {
    nombre: 'Sensor de temperatura LM35',
    pines: {
      VS: new THREE.Vector3(-2.54 * MM, 0, 0),
      VOUT: new THREE.Vector3(0, 0, 0),
      GND: new THREE.Vector3(2.54 * MM, 0, 0),
    },
    /** 0 = a la temperatura del cuarto; 1 = bastante más caliente (resplandor naranja). */
    setCalor(calor) {
      const k = Math.max(0, Math.min(1, calor));
      halo.visible = k > 0.03;
      halo.material.opacity = 0.75 * k;
      const t = (8 + 8 * k) * MM;
      halo.scale.set(t, t, 1);
    },
  };
  return g;
}

// ==========================================================
// Driver ULN2003 (plaquita para el motor paso a paso 28BYJ-48)
// ==========================================================
/**
 * Acostado sobre la mesa. Tira de pines IN1–IN4 en el lado izquierdo (−x; IN1 atrás),
 * pines de alimentación − y + adelante a la izquierda (con su puente o "jumper" al lado),
 * conector blanco del motor en el lado derecho (+x, abre hacia +x) y 4 LEDs rojos A, B, C, D adelante.
 * Pines: IN1, IN2, IN3, IN4, GND (−), VCC (+): base de cada pin, donde entra el cable hembra.
 *        conector: centro de la boca del conector blanco.
 * setLeds([a, b, c, d]) prende los LEDs (true/false).
 */
export function driverUln2003() {
  const g = new THREE.Group();
  const ANCHO = 35, LARGO = 32, GROSOR = 1.6, SEPARA = 1.5;
  const yArriba = SEPARA + GROSOR;
  const xIn = -ANCHO / 2 + 2.2;
  const zIn = (i) => -8 + i * 2.54;
  const xPot = (i) => -ANCHO / 2 + 3 + i * 2.54; // −, +, puente, puente
  const zPot = LARGO / 2 - 2.4;
  const xLed = (i) => 4 + i * 3.6;
  const zLed = LARGO / 2 - 6;

  const { c, ctx } = lienzoMM(ANCHO, LARGO, 18);
  ctx.fillStyle = '#1f7a45'; ctx.fillRect(0, 0, ANCHO, LARGO);
  const ox = ANCHO / 2, oz = LARGO / 2;
  ['IN1', 'IN2', 'IN3', 'IN4'].forEach((t, i) => texto(ctx, t, ox + xIn + 3.6, oz + zIn(i), 1.3, '#fff', '700', 'left'));
  texto(ctx, '−', ox + xPot(0), oz + zPot - 2.6, 2, '#fff');
  texto(ctx, '+', ox + xPot(1), oz + zPot - 2.6, 2, '#fff');
  texto(ctx, '5-12V', ox + xPot(0.5), oz + zPot - 4.8, 1.2, '#fff');
  ['A', 'B', 'C', 'D'].forEach((t, i) => texto(ctx, t, ox + xLed(i), oz + zLed + 3.2, 1.5, '#fff'));
  texto(ctx, 'ULN2003', ox - 1, oz - 12.5, 1.6, '#fff');
  const pcb = placa(ANCHO, LARGO, GROSOR, 0x175c34, c);
  pcb.position.y = (SEPARA + GROSOR / 2) * MM;
  g.add(pcb);

  // Chip ULN2003 (DIP de 16 patitas), a lo largo de z.
  const xChip = -4;
  g.add(caja(6.4, 3.2, 19.5, MAT.chip, xChip, yArriba + 0.5 + 1.6, -1));
  const patas = [];
  for (let i = 0; i < 8; i++) {
    [-1, 1].forEach((s) => patas.push([1, 1.2, 0.5, xChip + s * 3.6, yArriba + 0.6, -1 + (i - 3.5) * 2.54]));
  }
  g.add(cajasUnidas(patas, MAT.metal));
  const { c: cc, ctx: cx } = lienzoMM(6.4, 19.5, 24);
  cx.fillStyle = '#1c1d20'; cx.fillRect(0, 0, 6.4, 19.5);
  cx.save(); cx.translate(3.2, 9.75); cx.rotate(Math.PI / 2);
  texto(cx, 'ULN2003A', 0, 0, 1.8, '#c9ced6');
  cx.restore();
  const rotulo = new THREE.Mesh(new THREE.PlaneGeometry(6.4 * MM, 19.5 * MM), new THREE.MeshStandardMaterial({ map: texturaDe(cc), roughness: 0.5 }));
  rotulo.rotation.x = -Math.PI / 2;
  rotulo.position.set(xChip * MM, (yArriba + 3.72) * MM, -1 * MM);
  g.add(rotulo);

  // Conector blanco de 5 hilos (lado derecho, la boca mira hacia +x).
  const xCon = ANCHO / 2 - 3;
  const blanco = new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.6 });
  g.add(caja(6, 7, 14, blanco, xCon, yArriba + 3.5, -2));
  g.add(caja(0.3, 4.6, 11.5, MAT.agujero, xCon + 3.01, yArriba + 3.8, -2));

  // Tiras de pines: IN1–IN4 y alimentación (− + y los dos del puente).
  const BASE = 2.5, LARGO_PIN = 6;
  g.add(caja(2.54, BASE, 4 * 2.54, MAT.plasticoNegro, xIn, yArriba + BASE / 2, zIn(1.5)));
  g.add(caja(4 * 2.54, BASE, 2.54, MAT.plasticoNegro, xPot(1.5), yArriba + BASE / 2, zPot));
  const lista = [];
  for (let i = 0; i < 4; i++) lista.push([0.64, LARGO_PIN + BASE, 0.64, xIn, yArriba + (LARGO_PIN + BASE) / 2, zIn(i)]);
  for (let i = 0; i < 4; i++) lista.push([0.64, LARGO_PIN + BASE, 0.64, xPot(i), yArriba + (LARGO_PIN + BASE) / 2, zPot]);
  g.add(cajasUnidas(lista, MAT.dorado));
  // Puente (jumper) negro: une los dos pines de la derecha para que el motor reciba corriente.
  g.add(caja(5, 6, 2.5, MAT.plasticoNegro, xPot(2.5), yArriba + BASE + 3.2, zPot));

  // 4 LEDs rojos (se prenden cuando su entrada está en HIGH).
  const leds = [];
  for (let i = 0; i < 4; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: 0xb3261e, emissive: 0xff2a1a, emissiveIntensity: 0, transparent: true, opacity: 0.85, roughness: 0.3 });
    const m = cilindro(1.5, 3, mat, xLed(i), yArriba + 1.5, zLed, 16);
    const domo = malla(new THREE.SphereGeometry(1.5 * MM, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat, xLed(i), yArriba + 3, zLed);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xff3b2a, transparent: true, opacity: 0.8, depthWrite: false }));
    halo.position.set(xLed(i) * MM, (yArriba + 3) * MM, zLed * MM);
    halo.scale.set(7 * MM, 7 * MM, 1);
    halo.visible = false;
    g.add(m, domo, halo);
    leds.push({ mat, halo });
  }
  // Resistencias pequeñas (de adorno) junto a los LEDs.
  const cafe = new THREE.MeshStandardMaterial({ color: 0x3b6fb6, roughness: 0.5 });
  for (let i = 0; i < 4; i++) g.add(caja(1.2, 1.2, 3.2, cafe, xLed(i), yArriba + 0.6, zLed - 5));

  const pines = {};
  ['IN1', 'IN2', 'IN3', 'IN4'].forEach((n, i) => { pines[n] = new THREE.Vector3(xIn * MM, (yArriba + BASE) * MM, zIn(i) * MM); });
  pines.GND = new THREE.Vector3(xPot(0) * MM, (yArriba + BASE) * MM, zPot * MM);
  pines.VCC = new THREE.Vector3(xPot(1) * MM, (yArriba + BASE) * MM, zPot * MM);
  pines.conector = new THREE.Vector3((xCon + 3) * MM, (yArriba + 3.8) * MM, -2 * MM);
  g.userData = {
    nombre: 'Driver ULN2003',
    pines,
    setLeds(lista) {
      leds.forEach((l, i) => {
        const si = !!lista[i];
        l.mat.emissiveIntensity = si ? 1.6 : 0;
        l.halo.visible = si;
      });
    },
  };
  return g;
}

// ==========================================================
// Motor paso a paso 28BYJ-48 (5 V)
// ==========================================================
/**
 * Parado sobre su tapa de atrás, con la flecha hacia arriba. La tapa azul con los 5 cables mira a −x;
 * la flecha está corrida hacia +x (no está en el centro, como en el motor real). Lleva una "manecilla"
 * roja en la flecha para ver cuánto gira.
 * Pines: cable → donde salen los 5 hilos (hacia −x).
 * setAngulo(grados): gira la manecilla (positivo = como las manecillas del reloj, visto desde arriba).
 */
export function motorPasos() {
  const g = new THREE.Group();
  const R = 14, H = 19, XEJE = 8;
  g.add(cilindro(R, H, MAT.metal, 0, H / 2, 0, 40));
  // Orejas para atornillarlo (a lo largo de z) con sus agujeros.
  const oreja = new THREE.Shape();
  oreja.absarc(0, -17.5, 3.5, Math.PI, 0, false);
  oreja.lineTo(3.5, 17.5);
  oreja.absarc(0, 17.5, 3.5, 0, Math.PI, false);
  oreja.closePath();
  [-17.5, 17.5].forEach((z) => { const h = new THREE.Path(); h.absarc(0, z, 2.1, 0, Math.PI * 2, true); oreja.holes.push(h); });
  const geoOreja = new THREE.ExtrudeGeometry(oreja, { depth: 0.8, bevelEnabled: false, curveSegments: 20 });
  geoOreja.rotateX(Math.PI / 2);
  geoOreja.scale(MM, MM, MM);
  const mOreja = new THREE.Mesh(geoOreja, MAT.metal);
  mOreja.position.y = (H + 0.8) * MM;
  g.add(mOreja);
  // Tapa azul (de lado, hacia −x) y caja de reducción arriba.
  const azul = new THREE.MeshStandardMaterial({ color: 0x2f62c9, roughness: 0.5 });
  g.add(caja(7, 15, 16, azul, -R + 1, 8, 0));
  g.add(cilindro(9, 1.4, MAT.metalOscuro, XEJE * 0.4, H + 1.5, 0, 32));
  g.add(cilindro(4.5, 1.6, MAT.metal, XEJE, H + 2.4, 0, 24));
  // Flecha (con sus dos caras planas) y la manecilla.
  const flecha = cilindro(2.5, 8, MAT.dorado, XEJE, H + 3.2 + 4, 0, 20);
  g.add(flecha);
  const giro = new THREE.Group();
  giro.position.set(XEJE * MM, (H + 3.2 + 6.5) * MM, 0);
  const rojo = new THREE.MeshStandardMaterial({ color: 0xd42a1f, roughness: 0.45 });
  giro.add(cilindro(3.6, 2.2, rojo, 0, 0, 0, 24));
  const forma = new THREE.Shape();
  forma.moveTo(0, -1.6); forma.lineTo(12, -1.6); forma.lineTo(12, -3.2); forma.lineTo(17, 0); forma.lineTo(12, 3.2); forma.lineTo(12, 1.6); forma.lineTo(0, 1.6); forma.closePath();
  const geoAguja = new THREE.ExtrudeGeometry(forma, { depth: 1.6, bevelEnabled: false });
  geoAguja.rotateX(-Math.PI / 2);
  geoAguja.scale(MM, MM, MM);
  const aguja = new THREE.Mesh(geoAguja, rojo);
  aguja.position.y = -0.8 * MM;
  giro.add(aguja);
  g.add(giro);
  // Disco transparente con marcas cada cuarto de vuelta (0°, 90°, 180° y 270°) para medir el giro.
  g.add(cilindro(21, 0.4, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, roughness: 0.8 }), XEJE, H + 0.9, 0, 48));
  g.add(cajasUnidas([
    [4, 0.5, 1.2, XEJE + 19, H + 1.1, 0], [4, 0.5, 1.2, XEJE - 19, H + 1.1, 0],
    [1.2, 0.5, 4, XEJE, H + 1.1, 19], [1.2, 0.5, 4, XEJE, H + 1.1, -19],
  ], new THREE.MeshStandardMaterial({ color: 0x1d2a38 })));
  // Inicio de los 5 cables (salen de la tapa azul hacia −x).
  const xSale = -R - 2.5;
  g.userData = {
    nombre: 'Motor paso a paso 28BYJ-48',
    pines: { cable: new THREE.Vector3(xSale * MM, 4 * MM, 0) },
    angulo: 0,
    setAngulo(grados) {
      g.userData.angulo = grados;
      giro.rotation.y = -THREE.MathUtils.degToRad(grados);
    },
  };
  return g;
}

/**
 * Cable plano de varios hilos (como el del motor paso a paso) que termina en un conector blanco.
 * @param {THREE.Vector3} desde   de dónde sale
 * @param {THREE.Vector3} dirDesde  hacia dónde sale (vector)
 * @param {THREE.Vector3} hasta   boca del conector donde entra
 * @param {THREE.Vector3} dirHasta  dirección en que entra
 * @param {number[]} [colores]  un color por hilo
 */
export function cablePlano(desde, dirDesde, hasta, dirHasta, colores = [0x1f5fd1, 0xf29bb8, 0xf2c418, 0xf07d12, 0xd42a1f]) {
  const g = new THREE.Group();
  const da = dirDesde.clone().normalize();
  const db = dirHasta.clone().normalize();
  const largo = desde.distanceTo(hasta);
  // Los hilos van uno junto a otro, a lo ancho (perpendicular a la dirección y a "arriba").
  const lado = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), db).normalize();
  if (lado.lengthSq() < 0.5) lado.set(0, 0, 1);
  const PASO_HILO = 1.25 * MM;
  const n = colores.length;
  const tapon = 5 * MM;
  const fin = hasta.clone().addScaledVector(db, -tapon);
  colores.forEach((col, i) => {
    const off = lado.clone().multiplyScalar((i - (n - 1) / 2) * PASO_HILO);
    const a = desde.clone().add(off);
    const b = fin.clone().add(off);
    const curva = new THREE.CubicBezierCurve3(a, a.clone().addScaledVector(da, largo * 0.35).setY(a.y + 4 * MM),
      b.clone().addScaledVector(db, -largo * 0.35).setY(b.y + 4 * MM), b);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.5 * MM, 8), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 })));
  });
  // Conector blanco que entra en la boca.
  const caja5 = new THREE.Mesh(new THREE.BoxGeometry(tapon + 1 * MM, 4.2 * MM, n * 2.5 * MM),
    new THREE.MeshStandardMaterial({ color: 0xf6f4ee, roughness: 0.6 }));
  caja5.position.copy(hasta).addScaledVector(db, -(tapon - 1 * MM) / 2);
  caja5.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), db);
  g.add(caja5);
  g.userData = { nombre: 'Cable del motor', pines: {} };
  return g;
}

// ==========================================================
// Sensor de humedad de suelo capacitivo (v1.2)
// ==========================================================
/**
 * De pie, como cuando está clavado en la tierra: la punta hacia abajo, la parte con los componentes
 * hacia enfrente (+z) y el conector blanco de 3 pines arriba (los cables entran desde arriba).
 * Mide 98 × 23 mm. La línea blanca marca hasta dónde se puede enterrar.
 * Pines (de izquierda a derecha, como dice la plaquita): AOUT, VCC, GND.
 */
export function sensorHumedadSuelo() {
  const g = new THREE.Group();
  const ANCHO = 23, LARGO = 98, GROSOR = 1.6, PUNTA = 8;
  const negro = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.55 });
  const forma = new THREE.Shape();
  forma.moveTo(-ANCHO / 2, PUNTA);
  forma.lineTo(0, 0);
  forma.lineTo(ANCHO / 2, PUNTA);
  forma.lineTo(ANCHO / 2, LARGO);
  forma.lineTo(-ANCHO / 2, LARGO);
  forma.closePath();
  const geo = new THREE.ExtrudeGeometry(forma, { depth: GROSOR, bevelEnabled: false });
  geo.translate(0, 0, -GROSOR / 2);
  geo.scale(MM, MM, MM);
  g.add(new THREE.Mesh(geo, negro));
  // Serigrafía (parte de arriba): letras de los pines, nombre y la línea de "hasta aquí".
  const ALTO_TXT = 36;
  const { c, ctx } = lienzoMM(ANCHO, ALTO_TXT, 20);
  ctx.fillStyle = '#1b1d21'; ctx.fillRect(0, 0, ANCHO, ALTO_TXT);
  ['AOUT', 'VCC', 'GND'].forEach((t, i) => texto(ctx, t, ANCHO / 2 + (i - 1) * 6, 9.3, 1.5, '#fff'));
  texto(ctx, 'Capacitive Soil', ANCHO / 2, 25, 1.7, '#e8e8e8', '600');
  texto(ctx, 'Moisture Sensor v1.2', ANCHO / 2, 27.6, 1.5, '#e8e8e8', '400');
  ctx.fillStyle = '#f2f2f2'; ctx.fillRect(0, ALTO_TXT - 1.2, ANCHO, 0.8);
  const serigrafia = new THREE.Mesh(new THREE.PlaneGeometry(ANCHO * MM, ALTO_TXT * MM), new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.55 }));
  serigrafia.position.set(0, (LARGO - ALTO_TXT / 2) * MM, (GROSOR / 2 + 0.02) * MM);
  g.add(serigrafia);
  // Componentes: chip 555, regulador, resistencias y capacitores pequeños.
  const zFrente = GROSOR / 2;
  g.add(caja(5, 4, 1.6, MAT.chip, -3, LARGO - 17, zFrente + 0.8));
  g.add(caja(3, 1.6, 1.2, MAT.chip, 6, LARGO - 15, zFrente + 0.6));
  const cafe = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.6 });
  [[-8, 15], [5, 19], [7, 12], [-8, 20]].forEach(([x, y]) => g.add(caja(1.6, 0.8, 0.6, cafe, x, LARGO - y, zFrente + 0.3)));
  // Conector blanco de 3 pines arriba (la boca mira hacia arriba).
  const blanco = new THREE.MeshStandardMaterial({ color: 0xf1efe8, roughness: 0.6 });
  const yCon = LARGO - 3;
  g.add(caja(9, 6, 4.5, blanco, 0, yCon, zFrente + 2.25));
  g.add(caja(7.6, 0.2, 2.6, MAT.agujero, 0, yCon + 3.01, zFrente + 2.25));
  const pines = {};
  ['AOUT', 'VCC', 'GND'].forEach((n, i) => { pines[n] = new THREE.Vector3((i - 1) * 2.54 * MM, (yCon + 3) * MM, (zFrente + 2.25) * MM); });
  g.userData = { nombre: 'Sensor de humedad de suelo capacitivo', pines, largo: LARGO * MM };
  return g;
}

// ==========================================================
// Maceta de barro con tierra y una planta
// ==========================================================
/**
 * El fondo de la maceta está en y = 0. userData.alturaTierra = altura de la tierra (metros).
 * setHumedad(0..1): con poca humedad la tierra se ve clara y las hojas se caen y se ponen amarillas;
 * con mucha, la tierra se ve oscura y las hojas paradas.
 */
export function maceta() {
  const g = new THREE.Group();
  const R_ABAJO = 30, R_ARRIBA = 40, ALTO = 62, TIERRA = 56;
  const barro = new THREE.MeshStandardMaterial({ color: 0xb8643a, roughness: 0.8, side: THREE.DoubleSide });
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(R_ARRIBA * MM, R_ABAJO * MM, ALTO * MM, 40, 1, true), barro);
  cuerpo.position.y = (ALTO / 2) * MM;
  g.add(cuerpo);
  g.add(cilindro(R_ABAJO, 2, barro, 0, 1, 0, 40));
  const borde = new THREE.Mesh(new THREE.TorusGeometry((R_ARRIBA + 0.5) * MM, 2.2 * MM, 10, 48), barro);
  borde.rotation.x = Math.PI / 2;
  borde.position.y = ALTO * MM;
  g.add(borde);
  const radioTierra = R_ABAJO + (R_ARRIBA - R_ABAJO) * (TIERRA / ALTO) - 0.4;
  const matTierra = new THREE.MeshStandardMaterial({ color: 0x6b4a2e, roughness: 0.95 });
  g.add(cilindro(radioTierra, 1, matTierra, 0, TIERRA - 0.5, 0, 40));

  // Planta: tallo y hojas (cada hoja gira sobre su base para "caerse").
  const planta = new THREE.Group();
  planta.position.set(12 * MM, TIERRA * MM, 4 * MM);
  const verde = new THREE.MeshStandardMaterial({ color: 0x3f9a3a, roughness: 0.6 });
  planta.add(cilindro(1.6, 40, verde, 0, 20, 0, 10));
  const hojas = [];
  const matHoja = new THREE.MeshStandardMaterial({ color: 0x4caf50, roughness: 0.55, side: THREE.DoubleSide });
  [[12, 0], [20, 2.1], [27, 4.2], [33, 1.0], [38, 3.1]].forEach(([y, ang]) => {
    const base = new THREE.Group();
    base.position.y = y * MM;
    base.rotation.y = ang;
    const bisagra = new THREE.Group();
    const hoja = malla(new THREE.SphereGeometry(1, 16, 10), matHoja, 9, 0, 0);
    hoja.scale.set(10 * MM, 1.2 * MM, 4.5 * MM);
    bisagra.add(hoja);
    base.add(bisagra);
    planta.add(base);
    hojas.push({ bisagra });
  });
  g.add(planta);

  const seca = new THREE.Color(0xb59266), mojada = new THREE.Color(0x3e2a1a);
  const hojaSana = new THREE.Color(0x4caf50), hojaSeca = new THREE.Color(0xb8b04a);
  g.userData = {
    nombre: 'Maceta con planta',
    alturaTierra: TIERRA * MM,
    radioTierra: radioTierra * MM,
    setHumedad(h) {
      const k = Math.max(0, Math.min(1, h));
      matTierra.color.copy(seca).lerp(mojada, k);
      // Hojas: un poco hacia arriba (0.35 rad) con humedad; caídas (−0.9 rad) cuando la tierra está seca.
      const triste = Math.max(0, Math.min(1, (0.45 - k) / 0.35));
      hojas.forEach((h2) => { h2.bisagra.rotation.z = 0.35 - 1.25 * triste; });
      matHoja.color.copy(hojaSana).lerp(hojaSeca, triste * 0.8);
    },
  };
  g.userData.setHumedad(0.6);
  return g;
}

// ==========================================================
// Sensor de fuerza FSR 402 (película delgada con un círculo sensible)
// ==========================================================
/**
 * De pie, con la cara sensible hacia enfrente (+z): el círculo arriba, la "colita" y abajo las dos patitas.
 * No tiene polaridad. Pines: a (izquierda) y b (derecha), separadas 2.54 mm.
 * setPresion(0..1) acerca un dedo y lo aplasta contra el círculo (0 = nadie lo toca).
 */
export function fsr() {
  const g = new THREE.Group();
  const PATA = 7, COLA = 22, R = 9.2, GROSOR = 0.4;
  const yCirculo = PATA + COLA + R - 1;
  // Película: un círculo y una tira, en una sola forma.
  const forma = new THREE.Shape();
  const anchoCola = 6;
  forma.moveTo(-anchoCola / 2, PATA);
  forma.lineTo(anchoCola / 2, PATA);
  forma.lineTo(anchoCola / 2, yCirculo - R + 1.2);
  forma.absarc(0, yCirculo, R, -Math.PI / 2 + 0.33, Math.PI * 1.5 - 0.33, false);
  forma.lineTo(-anchoCola / 2, PATA);
  const geo = new THREE.ExtrudeGeometry(forma, { depth: GROSOR, bevelEnabled: false, curveSegments: 40 });
  geo.translate(0, 0, -GROSOR / 2);
  geo.scale(MM, MM, MM);
  g.add(new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xd9cfb8, roughness: 0.5 })));
  // Cara de enfrente: círculo negro sensible con el anillo claro y las pistas plateadas de la cola.
  const { c, ctx } = lienzoMM(2 * R, 2 * R, 30);
  ctx.fillStyle = '#d9cfb8'; ctx.fillRect(0, 0, 2 * R, 2 * R);
  ctx.fillStyle = '#26282c'; ctx.beginPath(); ctx.arc(R, R, R - 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a4e55'; ctx.lineWidth = 0.35;
  for (let r = 2; r < R - 1.5; r += 1.6) { ctx.beginPath(); ctx.arc(R, R, r, 0, Math.PI * 2); ctx.stroke(); }
  const matCara = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.45, transparent: true });
  const cara = new THREE.Mesh(new THREE.CircleGeometry((R - 0.05) * MM, 48), matCara);
  // CircleGeometry tiene UV de 0 a 1 sobre su cuadrado: coincide con el lienzo.
  cara.position.set(0, yCirculo * MM, (GROSOR / 2 + 0.02) * MM);
  g.add(cara);
  const pistas = cajasUnidas([[0.9, COLA, 0.05, -1.27, PATA + COLA / 2, GROSOR / 2 + 0.03], [0.9, COLA, 0.05, 1.27, PATA + COLA / 2, GROSOR / 2 + 0.03]], MAT.metal);
  g.add(pistas);
  // Patitas metálicas (terminales engargolados).
  g.add(cajasUnidas([pata(PATA + 1, -1.27, 0, 0.6), pata(PATA + 1, 1.27, 0, 0.6)], MAT.metal));
  g.add(cajasUnidas([[1.6, 3, 0.8, -1.27, PATA, 0], [1.6, 3, 0.8, 1.27, PATA, 0]], MAT.metal));

  // Dedo que aprieta (una cápsula color piel que llega desde enfrente).
  const dedo = new THREE.Group();
  const piel = new THREE.MeshStandardMaterial({ color: 0xe0a882, roughness: 0.75 });
  const RD = 7.5;
  const capsula = new THREE.Mesh(new THREE.CapsuleGeometry(RD * MM, 26 * MM, 8, 20), piel);
  capsula.rotation.x = Math.PI / 2 - 0.35; // casi acostado, apuntando hacia el círculo
  capsula.position.set(0, 4 * MM, (RD + 13) * MM);
  dedo.add(capsula);
  const una = new THREE.Mesh(new THREE.SphereGeometry(5 * MM, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xf1d2c2, roughness: 0.35 }));
  una.scale.set(1, 0.35, 1.3);
  una.position.set(0, 9.5 * MM, 10 * MM);
  una.rotation.x = -0.35;
  dedo.add(una);
  dedo.position.set(0, yCirculo * MM, 0);
  dedo.visible = false;
  g.add(dedo);

  g.userData = {
    nombre: 'Sensor de fuerza FSR 402',
    pines: { a: new THREE.Vector3(-1.27 * MM, 0, 0), b: new THREE.Vector3(1.27 * MM, 0, 0) },
    setPresion(p) {
      const k = Math.max(0, Math.min(1, p));
      dedo.visible = k > 0.001;
      // Sin fuerza el dedo apenas toca; con más fuerza se acerca y se aplasta un poco.
      dedo.position.z = (GROSOR / 2 + RD * 0.18 * (1 - k) - 1.2 * k) * MM;
      dedo.scale.set(1 + 0.08 * k, 1, 1 - 0.1 * k);
    },
  };
  return g;
}

// ==========================================================
// Sensor de movimiento PIR HC-SR501
// ==========================================================
/**
 * Placa verde de 32 × 24 mm con la cúpula blanca (lente de Fresnel) hacia arriba. Por debajo
 * tiene la tira de 3 pines (VCC, OUT y GND), las dos perillas (T = tiempo, S = sensibilidad)
 * y el puente (jumper) H/L. Los pines están en la orilla de atrás (z = 0) y la placa crece hacia
 * enfrente (+Z), como si se pusiera en la fila j de la protoboard y saliera por la orilla.
 * setMovimiento(si) muestra una mano que se mueve sobre la cúpula con su "calor" (infrarrojo).
 */
export function sensorPir() {
  const g = new THREE.Group();
  const ANCHO = 32, LARGO = 24, GROSOR = 1.2;
  const Y0 = 11;                 // altura de la cara de abajo de la placa (sobre la punta de los pines)
  const ZC = LARGO / 2 - 2.5;    // centro de la placa en Z (los pines quedan a 2.5 mm de la orilla)
  const yArriba = Y0 + GROSOR;

  // Cara de abajo con las letras (se ven al girar la escena).
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 24);
  ctx.fillStyle = '#1f7a3e'; ctx.fillRect(0, 0, ANCHO, LARGO);
  // En la cara de abajo de BoxGeometry, la orilla izquierda del lienzo es x = −ANCHO/2 y la de arriba es la
  // orilla de enfrente (+Z): así las letras se leen bien al voltear la placa sobre el eje X.
  const xa = (x) => ANCHO / 2 + x;
  const za = (z) => ZC + LARGO / 2 - z;
  ['VCC', 'OUT', 'GND'].forEach((t, i) => texto(ctx, t, xa((i - 1) * 2.54), za(3.4), 1.05, '#fff'));
  texto(ctx, 'T', xa(-8), za(20.5), 1.5, '#fff');
  texto(ctx, 'S', xa(3), za(20.5), 1.5, '#fff');
  texto(ctx, 'H  L', xa(12), za(20.8), 1.1, '#fff');
  const canto = new THREE.MeshStandardMaterial({ color: 0x1b6b36, roughness: 0.7 });
  const verde = new THREE.MeshStandardMaterial({ color: 0x1f7a3e, roughness: 0.65 });
  const abajo = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.65 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(ANCHO * MM, GROSOR * MM, LARGO * MM), [canto, canto, verde, abajo, canto, canto]);
  pcb.position.set(0, (Y0 + GROSOR / 2) * MM, ZC * MM);
  g.add(pcb);

  // Marco cuadrado y cúpula de Fresnel (facetas: pocas divisiones y sombreado plano).
  const blanco = new THREE.MeshStandardMaterial({ color: 0xf4f4ef, roughness: 0.55, flatShading: true });
  g.add(caja(24, 1.6, 24, blanco, 0, yArriba + 0.8, ZC));
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(11.5 * MM, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), blanco);
  cupula.position.set(0, (yArriba + 1.6) * MM, ZC * MM);
  cupula.scale.set(1, 0.95, 1);
  g.add(cupula);
  // Aro de la cúpula (donde se une al marco).
  const aro = new THREE.Mesh(new THREE.TorusGeometry(11.5 * MM, 0.5 * MM, 6, 36), blanco);
  aro.rotation.x = Math.PI / 2;
  aro.position.set(0, (yArriba + 1.7) * MM, ZC * MM);
  g.add(aro);

  // Debajo: perillas T y S (naranjas, con su ranura en cruz) y el puente H/L.
  const naranja = new THREE.MeshStandardMaterial({ color: 0xe8892b, roughness: 0.5 });
  [-8, 3].forEach((x) => {
    g.add(caja(6.5, 4, 6.5, naranja, x, Y0 - 2, 16));
    g.add(cajasUnidas([[4.5, 0.3, 0.8, x, Y0 - 4.1, 16], [0.8, 0.3, 4.5, x, Y0 - 4.1, 16]], MAT.plasticoNegro));
  });
  g.add(caja(7.6, 2.4, 2.5, MAT.plasticoNegro, 12, Y0 - 1.2, 17.5));
  g.add(caja(5.2, 3.2, 2.8, new THREE.MeshStandardMaterial({ color: 0xffd23f, roughness: 0.5 }), 10.7, Y0 - 3.3, 17.5));
  // Chip (BISS0001) y un regulador, de adorno.
  g.add(caja(9, 1.6, 4, MAT.chip, -3, Y0 - 0.8, 9));
  g.add(caja(4, 1.4, 3, MAT.chip, 10, Y0 - 0.7, 7));

  // Tira de 3 pines hacia abajo.
  g.add(caja(7.62, 2.5, 2.5, MAT.plasticoNegro, 0, Y0 - 1.25, 0));
  const lista = [];
  for (let i = 0; i < 3; i++) lista.push(pata(Y0 + 0.5, (i - 1) * 2.54, 0, 0.64));
  g.add(cajasUnidas(lista, MAT.dorado));

  // Mano que se mueve sobre la cúpula (palma hacia abajo).
  const yCupula = yArriba + 1.6 + 11;
  const mano = new THREE.Group();
  const piel = new THREE.MeshStandardMaterial({ color: 0xe0a882, roughness: 0.75 });
  const palma = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), piel);
  palma.scale.set(9.5 * MM, 3.4 * MM, 10.5 * MM);
  mano.add(palma);
  [-6, -2, 2, 6].forEach((x, i) => {
    const largo = [6.5, 9, 9.5, 8][i];
    const dedo = new THREE.Mesh(new THREE.CapsuleGeometry(1.9 * MM, largo * MM, 4, 10), piel);
    dedo.rotation.x = Math.PI / 2;
    dedo.position.set(x * MM, 0, (-9 - largo / 2) * MM);
    mano.add(dedo);
  });
  const pulgar = new THREE.Mesh(new THREE.CapsuleGeometry(2.1 * MM, 7 * MM, 4, 10), piel);
  pulgar.rotation.set(Math.PI / 2, 0, 0);
  pulgar.rotation.y = 0.9;
  pulgar.position.set(11 * MM, -0.5 * MM, -2 * MM);
  mano.add(pulgar);
  const yMano = yCupula + 26;
  mano.position.set(0, yMano * MM, (ZC + 4) * MM);
  mano.visible = false;
  g.add(mano);

  // "Calor" de la mano (luz infrarroja que no vemos): ondas rojizas que bajan hacia la cúpula.
  const calor = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.TorusGeometry(6 * MM, 0.45 * MM, 6, 28),
      new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: 0.6, depthWrite: false }));
    m.rotation.x = Math.PI / 2;
    calor.add(m);
  }
  calor.visible = false;
  g.add(calor);

  g.userData = {
    nombre: 'Sensor de movimiento PIR HC-SR501',
    pines: {
      VCC: new THREE.Vector3(-2.54 * MM, 0, 0),
      OUT: new THREE.Vector3(0, 0, 0),
      GND: new THREE.Vector3(2.54 * MM, 0, 0),
    },
    moviendo: false,
    setMovimiento(si) {
      g.userData.moviendo = !!si;
      mano.visible = !!si;
      calor.visible = !!si;
      if (!si) mano.position.x = 0;
    },
    /** Llamar en cada cuadro: la mano va de un lado a otro y las ondas bajan. */
    actualizar(dt, t) {
      if (!mano.visible) return;
      mano.position.x = Math.sin(t * 4.5) * 16 * MM;
      mano.rotation.z = Math.sin(t * 4.5) * 0.25;
      calor.children.forEach((o, i) => {
        const fase = (t * 1.2 + i / 3) % 1;
        o.position.set(mano.position.x * (1 - fase), (yMano - 5 - fase * (yMano - 5 - yCupula)) * MM, (ZC + 4 * (1 - fase)) * MM);
        o.scale.setScalar(1 - 0.5 * fase);
        o.material.opacity = 0.7 * Math.sin(Math.PI * fase);
      });
    },
  };
  return g;
}

// ==========================================================
// Pantalla LCD 16x2 (1602) con módulo I2C (PCF8574) soldado por detrás
// ==========================================================
/**
 * Acostada sobre la mesa con la pantalla hacia arriba: las letras se leen desde enfrente (+Z).
 * El módulo I2C (plaquita negra con la perilla azul de contraste) va debajo, a lo largo de la orilla
 * de atrás, y sus 4 pines salen hacia la IZQUIERDA (−X), de atrás hacia enfrente: GND, VCC, SDA, SCL.
 * userData.pines[n] es la punta de cada pin (ahí se pone el cable hembra).
 * setPantalla(lienzo) copia el dibujo de lcd-sim.js a la pantalla (null = apagada).
 */
export function lcd1602I2c() {
  const g = new THREE.Group();
  const ANCHO = 80, LARGO = 36, GROSOR = 1.6;
  const YB = 11; // altura de la cara de abajo de la placa (el módulo I2C queda debajo)
  const yArriba = YB + GROSOR;

  // Placa verde con sus 4 agujeros de tornillo.
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 12);
  ctx.fillStyle = '#1f7a3e'; ctx.fillRect(0, 0, ANCHO, LARGO);
  ctx.fillStyle = '#d9b45a';
  [[2.5, 2.5], [ANCHO - 2.5, 2.5], [2.5, LARGO - 2.5], [ANCHO - 2.5, LARGO - 2.5]].forEach(([x, z]) => {
    ctx.beginPath(); ctx.arc(x, z, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0d2b17'; ctx.beginPath(); ctx.arc(x, z, 1, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#d9b45a';
  });
  for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.arc(8 + i * 2.54, 1.8, 0.7, 0, Math.PI * 2); ctx.fill(); }
  g.add(placa(ANCHO, LARGO, GROSOR, 0x1b6b36, c));
  g.children[g.children.length - 1].position.y = (YB + GROSOR / 2) * MM;

  // Marco negro de metal y vidrio con la pantalla.
  g.add(caja(71.2, 6.5, 24.2, MAT.plasticoNegro, 0, yArriba + 3.25, 0.5));
  const vidrio = caja(66, 0.4, 16.5, new THREE.MeshStandardMaterial({ color: 0x0b1a3a, roughness: 0.2, metalness: 0.1 }), 0, yArriba + 6.6, 0.5);
  g.add(vidrio);
  const pantallaCanvas = document.createElement('canvas');
  pantallaCanvas.width = 465; pantallaCanvas.height = 104; // mismo tamaño que el lienzo de lcd-sim.js
  const pctx = pantallaCanvas.getContext('2d');
  pctx.fillStyle = '#1c2638'; pctx.fillRect(0, 0, pantallaCanvas.width, pantallaCanvas.height);
  const tex = new THREE.CanvasTexture(pantallaCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const zona = new THREE.Mesh(new THREE.PlaneGeometry(64.5 * MM, 14.4 * MM), new THREE.MeshBasicMaterial({ map: tex }));
  zona.rotation.x = -Math.PI / 2;
  zona.position.set(0, (yArriba + 6.85) * MM, 0.5 * MM);
  g.add(zona);

  // Módulo I2C debajo (placa negra), con chip, perilla azul de contraste y puente de la luz.
  const yModulo = YB - 4.2;
  g.add(caja(41.5, 1.6, 19, MAT.plasticoNegro, -18.5, yModulo, -6.5));
  g.add(caja(10, 1.8, 7.5, MAT.chip, -12, yModulo - 1.7, -4));
  const azul = new THREE.MeshStandardMaterial({ color: 0x2f6fd8, roughness: 0.45 });
  g.add(caja(6.6, 4.6, 6.6, azul, -28, yModulo - 3.1, -9));
  g.add(cajasUnidas([[3.2, 0.4, 0.7, -28, yModulo - 5.5, -9], [0.7, 0.4, 3.2, -28, yModulo - 5.5, -9]], MAT.blanco));
  g.add(caja(5, 2.5, 2.5, MAT.plasticoNegro, -2, yModulo - 2, -13));
  // Patitas del LCD que bajan al módulo (16 pines de la orilla de atrás).
  g.add(caja(40.6, 4.2, 2.5, MAT.metalOscuro, -7, yModulo + 2.1 + 0.8, -15.7));

  // 4 pines del módulo, acostados hacia la izquierda.
  const NOMBRES = ['GND', 'VCC', 'SDA', 'SCL'];
  const zPin = (i) => -12.5 + i * 2.54;
  const yPin = yModulo + 1.3;
  g.add(caja(2.5, 2.5, 4 * 2.54, MAT.plasticoNegro, -40.5, yPin, zPin(1.5)));
  g.add(cajasUnidas(NOMBRES.map((_, i) => [8, 0.64, 0.64, -43.5, yPin, zPin(i)]), MAT.dorado));

  const pines = {};
  NOMBRES.forEach((n, i) => { pines[n] = new THREE.Vector3(-47.5 * MM, yPin * MM, zPin(i) * MM); });
  g.userData = {
    nombre: 'Pantalla LCD 16x2 con módulo I2C',
    pines,
    setPantalla(lienzo) {
      if (lienzo) pctx.drawImage(lienzo, 0, 0, pantallaCanvas.width, pantallaCanvas.height);
      else { pctx.fillStyle = '#1c2638'; pctx.fillRect(0, 0, pantallaCanvas.width, pantallaCanvas.height); }
      tex.needsUpdate = true;
    },
  };
  return g;
}

// ==========================================================
// Módulo joystick KY-023 (palanca analógica de 2 ejes con botón)
// ==========================================================
/**
 * Acostado sobre la mesa con la palanca hacia arriba. Placa de 34 × 26 mm; sus 5 pines (en escuadra)
 * salen hacia la IZQUIERDA (−X), de atrás hacia enfrente: GND, +5V, VRx, VRy, SW.
 * Por dentro son 2 potenciómetros de 10 kΩ (uno por eje) y un botón que se aprieta al empujar la palanca.
 * setPalanca(x, y): x de −1 (izquierda) a 1 (derecha); y de −1 (hacia ti, abajo) a 1 (hacia atrás, arriba).
 * setPresionado(si): la palanca se hunde (botón SW).
 */
export function joystickKy023() {
  const g = new THREE.Group();
  const ANCHO = 34, LARGO = 26, GROSOR = 1.6;
  const Y0 = 2.4;                // la placa descansa sobre las soldaduras de abajo
  const yArriba = Y0 + GROSOR;
  const NOMBRES = ['GND', '+5V', 'VRx', 'VRy', 'SW'];
  const zPin = (i) => (i - 2) * 2.54;
  const xBorde = -ANCHO / 2;

  // Placa negra con las letras de los pines y las flechas de los ejes.
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 24);
  ctx.fillStyle = '#20242a'; ctx.fillRect(0, 0, ANCHO, LARGO);
  const xa = (x) => ANCHO / 2 + x;
  const za = (z) => LARGO / 2 + z;
  ctx.fillStyle = '#d9b45a';
  NOMBRES.forEach((_, i) => { ctx.beginPath(); ctx.arc(xa(xBorde + 2.2), za(zPin(i)), 0.75, 0, Math.PI * 2); ctx.fill(); });
  NOMBRES.forEach((n, i) => texto(ctx, n, xa(xBorde + 4.1), za(zPin(i)), 1.25, '#f2f2f2', '700', 'left'));
  [[ANCHO - 3, 3], [ANCHO - 3, LARGO - 3]].forEach(([x, z]) => {
    ctx.fillStyle = '#c9ced6'; ctx.beginPath(); ctx.arc(x, z, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b0c0e'; ctx.beginPath(); ctx.arc(x, z, 1.1, 0, Math.PI * 2); ctx.fill();
  });
  texto(ctx, 'KY-023', xa(10.5), za(-11), 1.3, '#c9ced6', '600');
  const pcb = placa(ANCHO, LARGO, GROSOR, 0x15181c, c);
  pcb.position.y = (Y0 + GROSOR / 2) * MM;
  g.add(pcb);
  // Soldaduras de abajo (la placa se apoya en ellas).
  g.add(cajasUnidas([[1.6, Y0, 1.6, -12, Y0 / 2, -9], [1.6, Y0, 1.6, -12, Y0 / 2, 9], [1.6, Y0, 1.6, 13, Y0 / 2, -9], [1.6, Y0, 1.6, 13, Y0 / 2, 9]], MAT.metal));

  // 5 pines en escuadra hacia la izquierda.
  const yPin = yArriba + 1.3;
  g.add(caja(2.5, 2.5, 5 * 2.54, MAT.plasticoNegro, xBorde + 2.2, yPin, 0));
  g.add(cajasUnidas(NOMBRES.map((_, i) => [8.5, 0.64, 0.64, xBorde - 2.05, yPin, zPin(i)]), MAT.dorado));
  g.add(cajasUnidas(NOMBRES.map((_, i) => [0.64, 1.6, 0.64, xBorde + 2.2, yArriba + 0.8, zPin(i)]), MAT.dorado));

  // Cuerpo de la palanca (como la de un control de videojuego): base negra y dos potenciómetros.
  const XC = 3, ZC = 0;
  g.add(caja(16, 9, 16, MAT.plasticoNegro, XC, yArriba + 4.5, ZC));
  const potMat = new THREE.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.5 });
  g.add(caja(4, 7, 10, potMat, XC + 10, yArriba + 3.5, ZC));      // potenciómetro del eje X (a la derecha)
  g.add(caja(10, 7, 4, potMat, XC, yArriba + 3.5, ZC - 10));      // potenciómetro del eje Y (atrás)
  g.add(caja(6, 3.5, 6, MAT.metalOscuro, XC + 9, yArriba + 1.75, ZC + 9)); // botón (debajo de la palanca)
  // Domo metálico del mecanismo.
  const domo = new THREE.Mesh(new THREE.SphereGeometry(7 * MM, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), MAT.metal);
  domo.position.set(XC * MM, (yArriba + 9) * MM, ZC * MM);
  g.add(domo);

  // Palanca: gira alrededor del centro del domo.
  const pivote = new THREE.Group();
  pivote.position.set(XC * MM, (yArriba + 9) * MM, ZC * MM);
  g.add(pivote);
  const palo = cilindro(1.8, 12, MAT.plasticoNegro, 0, 6, 0, 16);
  const capuchon = new THREE.Group();
  const gorro = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.8 });
  capuchon.add(cilindro(10, 4.5, gorro, 0, 0, 0, 36));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(9 * MM, 1.1 * MM, 8, 36), gorro);
  aro.rotation.x = Math.PI / 2;
  aro.position.y = 2.3 * MM;
  capuchon.add(aro);
  // Estrías del capuchón (para que se note cuando la palanca se inclina).
  const estrias = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    estrias.push([1.2, 0.5, 1.2, Math.cos(a) * 6.5, 2.4, Math.sin(a) * 6.5]);
  }
  capuchon.add(cajasUnidas(estrias, new THREE.MeshStandardMaterial({ color: 0x2e3238, roughness: 0.7 })));
  capuchon.position.y = 10.5 * MM;
  pivote.add(palo, capuchon);

  const INCLINA = (24 * Math.PI) / 180;
  const yPivote = pivote.position.y;
  const pines = {};
  NOMBRES.forEach((n, i) => { pines[n] = new THREE.Vector3((xBorde - 6.3) * MM, yPin * MM, zPin(i) * MM); });
  g.userData = {
    nombre: 'Joystick KY-023',
    pines,
    palanca: { x: 0, y: 0 },
    presionado: false,
    setPalanca(x, y) {
      const fx = Math.max(-1, Math.min(1, Number(x) || 0));
      const fy = Math.max(-1, Math.min(1, Number(y) || 0));
      g.userData.palanca = { x: fx, y: fy };
      pivote.rotation.set(-fy * INCLINA, 0, -fx * INCLINA);
    },
    setPresionado(si) {
      g.userData.presionado = !!si;
      pivote.position.y = yPivote - (si ? 1.2 * MM : 0);
    },
  };
  return g;
}

// ==========================================================
// Receptor infrarrojo KY-022 (sensor VS1838B en una plaquita)
// ==========================================================
/**
 * De pie, con el sensor mirando hacia enfrente (+Z) y sus 3 pines hacia abajo, de izquierda a derecha:
 * S (señal), + (5V, el de en medio) y − (GND). userData.pines: S, VCC, GND (puntas de los pines).
 * setRecibiendo(si): se prende el LED rojo de la plaquita (parpadea cuando llega una señal).
 */
export function receptorIr() {
  const g = new THREE.Group();
  const ANCHO = 15, ALTO = 18.5, GROSOR = 1.6;
  const Y0 = 10.5; // orilla de abajo de la placa (arriba de la tira negra de los pines)
  const ZP = -0.8; // la placa queda un poco atrás de los pines
  // Cara de enfrente con letras.
  const { c, ctx } = lienzoMM(ANCHO, ALTO, 24);
  ctx.fillStyle = '#1f5fa8'; ctx.fillRect(0, 0, ANCHO, ALTO);
  texto(ctx, 'S', ANCHO / 2 - 2.54, ALTO - 1.6, 1.6, '#fff');
  texto(ctx, '−', ANCHO / 2 + 2.54, ALTO - 1.6, 2, '#fff');
  ctx.fillStyle = '#d9b45a';
  ctx.beginPath(); ctx.arc(ANCHO - 2.4, 2.4, 1.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b1a33'; ctx.beginPath(); ctx.arc(ANCHO - 2.4, 2.4, 0.8, 0, Math.PI * 2); ctx.fill();
  const canto = new THREE.MeshStandardMaterial({ color: 0x1a5292, roughness: 0.7 });
  const frente = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.65 });
  // Orden de caras: +x, −x, +y, −y, +z (frente), −z
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(ANCHO * MM, ALTO * MM, GROSOR * MM), [canto, canto, canto, canto, frente, canto]);
  pcb.position.set(0, (Y0 + ALTO / 2) * MM, ZP * MM);
  g.add(pcb);
  const zFrente = ZP + GROSOR / 2;

  // Sensor VS1838B: cuerpo negro con su "ventana" redonda que mira hacia enfrente.
  const negro = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.35 });
  const yS = Y0 + ALTO - 6.5;
  g.add(caja(6, 7, 3.2, negro, 0, yS, zFrente + 1.6));
  const ventana = new THREE.Mesh(new THREE.SphereGeometry(2.6 * MM, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), negro);
  ventana.rotation.x = Math.PI / 2;
  ventana.position.set(0, yS * MM, (zFrente + 3.2) * MM);
  g.add(ventana);
  // Patitas del sensor que bajan a la placa.
  g.add(cajasUnidas([-1.8, 0, 1.8].map((x) => [0.45, 3, 0.45, x, yS - 5, zFrente + 1.2]), MAT.metal));
  // Resistencia y LED (SMD) de la plaquita.
  g.add(caja(2, 0.6, 1.2, MAT.chip, -3.5, Y0 + 3.5, zFrente + 0.3));
  const ledApagado = new THREE.MeshStandardMaterial({ color: 0x7a1d1d, roughness: 0.4, emissive: 0xff2a1a, emissiveIntensity: 0 });
  g.add(caja(1.6, 1, 0.8, ledApagado, 3.5, Y0 + 3.5, zFrente + 0.4));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xff3a2a, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(7 * MM, 7 * MM, 1);
  halo.position.set(3.5 * MM, (Y0 + 3.5) * MM, (zFrente + 3) * MM);
  g.add(halo);

  // Tira negra y 3 pines hacia abajo.
  g.add(caja(7.62, 2.5, 2.5, MAT.plasticoNegro, 0, Y0 - 1.25, 0));
  g.add(cajasUnidas([-2.54, 0, 2.54].map((x) => pata(Y0 + 0.5, x, 0, 0.64)), MAT.dorado));

  g.userData = {
    nombre: 'Receptor infrarrojo KY-022',
    pines: {
      S: new THREE.Vector3(-2.54 * MM, 0, 0),
      VCC: new THREE.Vector3(0, 0, 0),
      GND: new THREE.Vector3(2.54 * MM, 0, 0),
    },
    recibiendo: false,
    setRecibiendo(si) {
      g.userData.recibiendo = !!si;
      ledApagado.emissiveIntensity = si ? 1.4 : 0;
      halo.material.opacity = si ? 0.85 : 0;
    },
  };
  return g;
}

// ==========================================================
// Control remoto infrarrojo de 17 teclas (el que viene en muchos kits de Arduino)
// ==========================================================
/** Teclas del control, de arriba hacia abajo: [nombre, fila, columna]. */
export const TECLAS_CONTROL = [
  ['▲', 0, 1], ['◀', 1, 0], ['OK', 1, 1], ['▶', 1, 2], ['▼', 2, 1],
  ['1', 3, 0], ['2', 3, 1], ['3', 3, 2], ['4', 4, 0], ['5', 4, 1], ['6', 4, 2],
  ['7', 5, 0], ['8', 5, 1], ['9', 5, 2], ['*', 6, 0], ['0', 6, 1], ['#', 6, 2],
];
/**
 * Acostado sobre la mesa con las teclas hacia arriba. Su punta (con el LED infrarrojo) apunta hacia −Z.
 * setTecla(nombre | null): esa tecla se hunde y el LED manda luz infrarroja (se dibuja morada: así la
 * ven muchas cámaras de celular, aunque el ojo no la ve).
 */
export function controlRemoto() {
  const g = new THREE.Group();
  const ANCHO = 40, LARGO = 86, ALTO = 6.5;
  const negro = new THREE.MeshStandardMaterial({ color: 0x1a1b1f, roughness: 0.55 });
  // Cuerpo con orillas redondeadas (caja + cilindros en las esquinas).
  const R = 4;
  g.add(caja(ANCHO - 2 * R, ALTO, LARGO, negro, 0, ALTO / 2, 0));
  g.add(caja(ANCHO, ALTO, LARGO - 2 * R, negro, 0, ALTO / 2, 0));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => g.add(cilindro(R, ALTO, negro, sx * (ANCHO / 2 - R), ALTO / 2, sz * (LARGO / 2 - R), 16)));
  // Cara de arriba: letrero y marcas de las teclas.
  const { c, ctx } = lienzoMM(ANCHO - 2, LARGO - 2, 16);
  ctx.fillStyle = '#1a1b1f'; ctx.fillRect(0, 0, ANCHO - 2, LARGO - 2);
  const xT = (col) => (col - 1) * 11;
  const zT = (fila) => -27 + fila * 10.5;
  ctx.strokeStyle = '#3a3d44'; ctx.lineWidth = 0.5;
  ctx.beginPath(); ctx.arc((ANCHO - 2) / 2, (LARGO - 2) / 2 + zT(1), 13.5, 0, Math.PI * 2); ctx.stroke();
  const arriba = new THREE.Mesh(new THREE.PlaneGeometry((ANCHO - 2) * MM, (LARGO - 2) * MM), new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.6 }));
  arriba.rotation.x = -Math.PI / 2;
  arriba.position.y = (ALTO + 0.02) * MM;
  g.add(arriba);
  // Teclas de hule gris con su letra (cada tecla es un cilindro con su propia etiqueta arriba).
  const teclas = {};
  const gris = new THREE.MeshStandardMaterial({ color: 0x8c9098, roughness: 0.7 });
  TECLAS_CONTROL.forEach(([nombre, fila, col]) => {
    const t = new THREE.Group();
    const flecha = nombre.length === 1 && '▲▼◀▶'.includes(nombre);
    t.add(cilindro(flecha || nombre === 'OK' ? 3.6 : 4, 1.6, nombre === 'OK' ? new THREE.MeshStandardMaterial({ color: 0xc23a3a, roughness: 0.6 }) : gris, 0, 0.8, 0, 20));
    const { c: cl, ctx: cx } = lienzoMM(8, 8, 24);
    cx.fillStyle = nombre === 'OK' ? '#c23a3a' : '#8c9098'; cx.fillRect(0, 0, 8, 8);
    texto(cx, nombre, 4, 4.2, nombre === 'OK' ? 3 : 4.4, '#111', '800');
    const etiqueta = new THREE.Mesh(new THREE.CircleGeometry(3.4 * MM, 20), new THREE.MeshBasicMaterial({ map: texturaDe(cl) }));
    etiqueta.rotation.x = -Math.PI / 2;
    etiqueta.position.y = 1.62 * MM;
    t.add(etiqueta);
    t.position.set(xT(col) * MM, ALTO * MM, zT(fila) * MM);
    t.userData.y0 = t.position.y;
    g.add(t);
    teclas[nombre] = t;
  });
  // LED infrarrojo en la punta (−Z) y su luz "morada".
  const led = new THREE.Mesh(new THREE.SphereGeometry(2.2 * MM, 16, 10), new THREE.MeshStandardMaterial({ color: 0x9fb4c8, roughness: 0.15, transparent: true, opacity: 0.85 }));
  led.position.set(0, (ALTO / 2) * MM, (-LARGO / 2 - 0.6) * MM);
  g.add(led);
  const luz = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xb04cff, transparent: true, opacity: 0, depthWrite: false }));
  luz.scale.set(16 * MM, 16 * MM, 1);
  luz.position.copy(led.position);
  g.add(luz);
  // Ondas que salen hacia enfrente mientras una tecla está presionada.
  const ondas = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const o = new THREE.Mesh(new THREE.TorusGeometry(5 * MM, 0.5 * MM, 6, 28, Math.PI),
      new THREE.MeshBasicMaterial({ color: 0xb04cff, transparent: true, opacity: 0, depthWrite: false }));
    o.rotation.x = Math.PI / 2;
    ondas.add(o);
  }
  ondas.visible = false;
  g.add(ondas);

  g.userData = {
    nombre: 'Control remoto infrarrojo',
    pines: {},
    tecla: null,
    teclas: TECLAS_CONTROL.map((t) => t[0]),
    setTecla(nombre) {
      Object.values(teclas).forEach((t) => { t.position.y = t.userData.y0; });
      const t = nombre ? teclas[nombre] : null;
      if (t) t.position.y = t.userData.y0 - 1 * MM;
      g.userData.tecla = t ? nombre : null;
      luz.material.opacity = t ? 0.9 : 0;
      ondas.visible = !!t;
    },
    /** Llamar en cada cuadro: las ondas avanzan mientras se presiona una tecla. */
    actualizar(dt, tiempo) {
      if (!ondas.visible) return;
      ondas.children.forEach((o, i) => {
        const fase = (tiempo * 1.6 + i / 3) % 1;
        o.position.set(0, (ALTO / 2) * MM, (-LARGO / 2 - 4 - fase * 30) * MM);
        o.scale.setScalar(0.6 + fase * 1.6);
        o.material.opacity = 0.75 * (1 - fase);
      });
      luz.material.opacity = 0.6 + 0.35 * Math.abs(Math.sin(tiempo * 25));
    },
  };
  return g;
}

// ==========================================================
// Teclado matricial 4x4 de membrana
// ==========================================================
/** Teclas del teclado 4x4, por filas (como en el programa de la práctica A21). */
export const TECLAS_4X4 = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
/**
 * Acostado sobre la mesa, con las teclas hacia arriba (se leen desde enfrente, +Z) y la cinta saliendo por la
 * orilla de abajo del teclado (la de "* 0 # D", hacia +Z), como los reales. La cinta termina en un conector de
 * 8 hoyos que mira hacia +Z: de izquierda a derecha F1, F2, F3, F4 (filas) y C1, C2, C3, C4 (columnas).
 * userData.pines[n] es la boca de cada hoyo (ahí entra el cable macho, hacia −Z).
 * setTecla(letra | null): esa tecla se ve apretada.
 */
export function tecladoMatricial() {
  const g = new THREE.Group();
  const ANCHO = 69, LARGO = 77, GROSOR = 0.9;
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 14);
  const COLOR = { A: '#c8352f', B: '#c8352f', C: '#c8352f', D: '#c8352f', '*': '#2f63c8', '#': '#2f63c8' };
  const xT = (col) => 9.5 + col * 16.7;
  const zT = (fila) => 13 + fila * 17;
  function dibujar(apretada) {
    ctx.fillStyle = '#16171a'; ctx.fillRect(0, 0, ANCHO, LARGO);
    TECLAS_4X4.forEach((fila, f) => fila.forEach((t, k) => {
      const x = xT(k) - 6.5, z = zT(f) - 6.5;
      ctx.fillStyle = COLOR[t] || '#e9ebee';
      if (t === apretada) ctx.fillStyle = '#6b7078';
      if (ctx.roundRect) { ctx.beginPath(); ctx.roundRect(x, z, 13, 13, 2); ctx.fill(); } else ctx.fillRect(x, z, 13, 13);
      texto(ctx, t, xT(k), zT(f) + 0.4, 7, COLOR[t] ? '#fff' : '#111', '800');
    }));
  }
  dibujar(null);
  const tex = texturaDe(c);
  const pcb = placa(ANCHO, LARGO, GROSOR, 0x16171a, c);
  pcb.material[2].map = tex;
  pcb.position.y = (GROSOR / 2) * MM;
  g.add(pcb);

  // Cinta de 8 hilos que sale de la orilla de atrás y llega al conector.
  const LARGO_CINTA = 30;
  const cinta = caja(20.5, 0.3, LARGO_CINTA, new THREE.MeshStandardMaterial({ color: 0xd7dbe0, roughness: 0.5 }), 0, 0.3, LARGO / 2 + LARGO_CINTA / 2);
  g.add(cinta);
  // Conector negro de 8 hoyos (mira hacia +Z).
  const zCon = LARGO / 2 + LARGO_CINTA + 3;
  g.add(caja(21, 2.6, 6, MAT.plasticoNegro, 0, 1.3, zCon));
  const xPin = (i) => (i - 3.5) * 2.54;
  g.add(cajasUnidas(Array.from({ length: 8 }, (_, i) => [1, 1, 0.3, xPin(i), 1.3, zCon + 3.05]), MAT.agujero));
  const NOMBRES = ['F1', 'F2', 'F3', 'F4', 'C1', 'C2', 'C3', 'C4'];
  const pines = {};
  NOMBRES.forEach((n, i) => { pines[n] = new THREE.Vector3(xPin(i) * MM, 1.3 * MM, (zCon + 3.1) * MM); });

  g.userData = {
    nombre: 'Teclado matricial 4x4',
    pines,
    tecla: null,
    setTecla(t) {
      if (t === g.userData.tecla) return;
      g.userData.tecla = t || null;
      dibujar(t || null);
      tex.needsUpdate = true;
    },
  };
  return g;
}

// ==========================================================
// Módulo de relevador de 1 canal (5 V), como el KY-019
// ==========================================================
/**
 * Acostado, con 3 pines hacia abajo en la orilla de atrás (−Z), de izquierda a derecha: S (señal), + (5V) y − (GND),
 * para ponerlo en la protoboard. El relevador azul va en medio y la bornera de 3 tornillos en la orilla de enfrente
 * (+Z), de izquierda a derecha: NO (normalmente abierto), COM (común) y NC (normalmente cerrado).
 * userData.pines: S, VCC, GND (puntas de los pines) y NO, COM, NC (boca de cada tornillo: el cable entra hacia −Z).
 * setActivo(si): se prende el LED rojo y se mueve la palanquita de adentro (el "clic").
 */
export function moduloRelevador() {
  const g = new THREE.Group();
  const ANCHO = 27, LARGO = 34, GROSOR = 1.6;
  const Y0 = 11;                // altura de la cara de abajo de la placa
  const ZC = LARGO / 2 - 2.5;   // centro de la placa (los pines a 2.5 mm de la orilla de atrás)
  const yArriba = Y0 + GROSOR;
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 20);
  ctx.fillStyle = '#1f5fa8'; ctx.fillRect(0, 0, ANCHO, LARGO);
  const xa = (x) => ANCHO / 2 + x;
  const za = (z) => LARGO / 2 + (z - ZC);
  ['S', '+', '−'].forEach((t, i) => texto(ctx, t, xa((i - 1) * 2.54), za(3.6), 1.6, '#fff'));
  ['NO', 'COM', 'NC'].forEach((t, i) => texto(ctx, t, xa((i - 1) * 8.5), za(LARGO - 10.8), 1.5, '#fff'));
  texto(ctx, 'KY-019', xa(-9), za(7.5), 1.3, '#e8eefc', '600');
  const pcb = placa(ANCHO, LARGO, GROSOR, 0x1a5292, c);
  pcb.position.set(0, (Y0 + GROSOR / 2) * MM, ZC * MM);
  g.add(pcb);

  // Relevador azul (19 × 15.5 × 15 mm) con sus letras.
  const { c: cr, ctx: xr } = lienzoMM(19, 15.5, 20);
  xr.fillStyle = '#2a6fd8'; xr.fillRect(0, 0, 19, 15.5);
  texto(xr, 'SRD-05VDC-SL-C', 9.5, 4, 1.6, '#fff');
  texto(xr, '10A 250VAC', 9.5, 7.5, 1.4, '#e8eefc', '600');
  texto(xr, 'bobina: 5 V', 9.5, 11, 1.4, '#e8eefc', '600');
  const azul = new THREE.MeshStandardMaterial({ color: 0x2a6fd8, roughness: 0.4 });
  const arriba = new THREE.MeshStandardMaterial({ map: texturaDe(cr), roughness: 0.4 });
  const relevador = new THREE.Mesh(new THREE.BoxGeometry(19 * MM, 15 * MM, 15.5 * MM), [azul, azul, arriba, azul, azul, azul]);
  relevador.position.set(1 * MM, (yArriba + 7.5) * MM, (ZC + 1) * MM);
  g.add(relevador);
  // Palanquita interna (se ve por un lado, como si la caja fuera un poco transparente).
  const palanca = caja(0.6, 6, 0.6, MAT.metal, -9.2, yArriba + 7, ZC + 1);
  g.add(palanca);
  // Transistor, diodo y LED.
  g.add(caja(4.5, 3.5, 1.6, MAT.chip, -9, yArriba + 1.75, ZC - 8));
  g.add(caja(3.5, 1.8, 1.8, MAT.chip, -3, yArriba + 0.9, ZC - 9));
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x7a1d1d, roughness: 0.4, emissive: 0xff2a1a, emissiveIntensity: 0 });
  g.add(caja(1.6, 1, 0.8, ledMat, 9, yArriba + 0.5, ZC - 8));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xff3a2a, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(7 * MM, 7 * MM, 1);
  halo.position.set(9 * MM, (yArriba + 2) * MM, (ZC - 8) * MM);
  g.add(halo);

  // Bornera azul de 3 tornillos en la orilla de enfrente.
  const zB = ZC + LARGO / 2 - 4;
  const verde = new THREE.MeshStandardMaterial({ color: 0x2b6fb8, roughness: 0.5 });
  g.add(caja(25.5, 10, 7.5, verde, 0, yArriba + 5, zB));
  // Letras de los tornillos (en la orilla de arriba de la bornera, enfrente de los tornillos).
  const { c: cb, ctx: xb } = lienzoMM(25, 2.8, 24);
  xb.fillStyle = '#2b6fb8'; xb.fillRect(0, 0, 25, 2.8);
  ['NO', 'COM', 'NC'].forEach((t, i) => texto(xb, t, 12.5 + (i - 1) * 8.5, 1.5, 2, '#fff'));
  const letrero = new THREE.Mesh(new THREE.PlaneGeometry(25 * MM, 2.8 * MM), new THREE.MeshBasicMaterial({ map: texturaDe(cb) }));
  letrero.rotation.x = -Math.PI / 2;
  letrero.position.set(0, (yArriba + 10.02) * MM, (zB + 2.2) * MM);
  g.add(letrero);
  const pines = {};
  ['NO', 'COM', 'NC'].forEach((n, i) => {
    const x = (i - 1) * 8.5;
    g.add(cilindro(1.8, 0.8, MAT.metal, x, yArriba + 10.3, zB - 1, 16));
    g.add(caja(3, 0.4, 0.6, MAT.metalOscuro, x, yArriba + 10.8, zB - 1));
    g.add(caja(3.2, 3.2, 0.2, MAT.agujero, x, yArriba + 3.5, zB + 3.76));
    pines[n] = new THREE.Vector3(x * MM, (yArriba + 3.5) * MM, (zB + 3.8) * MM);
  });

  // Tira de 3 pines hacia abajo (en la orilla de atrás).
  g.add(caja(7.62, 2.5, 2.5, MAT.plasticoNegro, 0, Y0 - 1.25, 0));
  g.add(cajasUnidas([-2.54, 0, 2.54].map((x) => pata(Y0 + 0.5, x, 0, 0.64)), MAT.dorado));
  pines.S = new THREE.Vector3(-2.54 * MM, 0, 0);
  pines.VCC = new THREE.Vector3(0, 0, 0);
  pines.GND = new THREE.Vector3(2.54 * MM, 0, 0);

  g.userData = {
    nombre: 'Módulo de relevador de 1 canal (5 V)',
    pines,
    activo: false,
    setActivo(si) {
      g.userData.activo = !!si;
      ledMat.emissiveIntensity = si ? 1.4 : 0;
      halo.material.opacity = si ? 0.85 : 0;
      palanca.rotation.z = si ? -0.35 : 0;
    },
  };
  return g;
}

// ==========================================================
// Portapilas de 4 pilas AA (6 V)
// ==========================================================
/** Acostado, con las pilas a la vista. Sus cables rojo (+) y negro (−) salen por la orilla de atrás (−Z). */
export function portapilas4AA() {
  const g = new THREE.Group();
  const ANCHO = 62, LARGO = 58, ALTO = 15;
  g.add(caja(ANCHO, ALTO - 4, LARGO, MAT.plasticoNegro, 0, (ALTO - 4) / 2, 0));
  const piel = new THREE.MeshStandardMaterial({ color: 0x2c8a3e, roughness: 0.5 });
  const banda = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.5 });
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 14.6;
    const pila = new THREE.Mesh(new THREE.CylinderGeometry(7.2 * MM, 7.2 * MM, 50 * MM, 20), piel);
    pila.rotation.x = Math.PI / 2;
    pila.position.set(x * MM, (ALTO - 4) * MM, 0);
    g.add(pila);
    const tira = new THREE.Mesh(new THREE.CylinderGeometry(7.25 * MM, 7.25 * MM, 8 * MM, 20), banda);
    tira.rotation.x = Math.PI / 2;
    tira.position.set(x * MM, (ALTO - 4) * MM, (i % 2 ? 16 : -16) * MM);
    g.add(tira);
    // Polo + de cada pila (alternado, como en el portapilas real).
    const polo = cilindro(2.5, 1.5, MAT.metal, x, ALTO - 4, i % 2 ? -25.5 : 25.5, 12);
    polo.rotation.x = Math.PI / 2;
    g.add(polo);
  }
  // Cables con punta pelada.
  const rojo = new THREE.MeshStandardMaterial({ color: 0xd42a1f, roughness: 0.5 });
  const negro = new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.5 });
  const pines = {};
  [['positivo', -6, rojo], ['negativo', 6, negro]].forEach(([n, x, mat]) => {
    g.add(caja(1.6, 1.6, 14, mat, x, 2, -LARGO / 2 - 7));
    g.add(caja(0.8, 0.8, 4, MAT.dorado, x, 2, -LARGO / 2 - 16));
    pines[n] = new THREE.Vector3(x * MM, 2 * MM, (-LARGO / 2 - 18) * MM);
  });
  g.userData = { nombre: 'Portapilas de 4 pilas AA (6 V)', pines };
  return g;
}

// ==========================================================
// Módulo puente H L298N (placa roja de 43 × 43 mm con disipador negro)
// ==========================================================
/**
 * Acostado, visto desde arriba: disipador atrás (−Z); bornera de 2 tornillos a la izquierda (OUT1, OUT2: motor A)
 * y a la derecha (OUT3, OUT4: motor B), cuyos hoyos miran hacia afuera (−X y +X); bornera de 3 tornillos
 * (+12V, GND, +5V) en la orilla de enfrente, con los hoyos hacia +Z; tira de pines ENA, IN1, IN2, IN3, IN4, ENB
 * en la orilla de enfrente a la derecha. ENA y ENB tienen detrás un pin de 5 V para su puente (jumper).
 * Pines: ENA, IN1..IN4, ENB (arriba de la base de plástico, para cables hembra), OUT1..OUT4, V12, GND, V5
 * (en el hoyo de cada tornillo). Para meter un cable a un tornillo usa `entradaHasta: userData.entrada[nombre]`
 * (girada con el módulo si lo giras).
 * setPuente('ENA' | 'ENB' | '5V', si): pone o quita cada puente. setEncendido(si): LED rojo de "encendido".
 */
export function moduloL298n() {
  const g = new THREE.Group();
  const L = 43, GROSOR = 1.6, Y0 = 2; // la placa descansa en 4 postes de 2 mm
  const yArriba = Y0 + GROSOR;
  const xHead = (i) => 3.5 + i * 2.54; // ENA, IN1, IN2, IN3, IN4, ENB
  const zHead = 19.5, zHead5v = zHead - 2.54;
  const zOut = [-11.5, -6.5];          // tornillos de los lados (atrás y adelante)
  const xPot = [-15, -10, -5];         // +12V, GND, +5V
  const zPot = 17.75;
  const x5v = [-18.27, -15.73], z5v = 8.5;

  // Placa con sus letras.
  const { c, ctx } = lienzoMM(L, L, 20);
  ctx.fillStyle = '#b8232a'; ctx.fillRect(0, 0, L, L);
  const X = (x) => L / 2 + x, Z = (z) => L / 2 + z;
  ctx.strokeStyle = '#e9d9a0'; ctx.lineWidth = 0.25; ctx.strokeRect(0.6, 0.6, L - 1.2, L - 1.2);
  [['OUT1', zOut[0]], ['OUT2', zOut[1]]].forEach(([t, z]) => texto(ctx, t, X(-13.2), Z(z), 1.35, '#fff', '700', 'left'));
  [['OUT3', zOut[0]], ['OUT4', zOut[1]]].forEach(([t, z]) => texto(ctx, t, X(13.2), Z(z), 1.35, '#fff', '700', 'right'));
  ['+12V', 'GND', '+5V'].forEach((t, i) => texto(ctx, t, X(xPot[i]), Z(12.6), 1.35, '#fff'));
  ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].forEach((t, i) => {
    ctx.save(); ctx.translate(X(xHead(i)), Z(13.4)); ctx.rotate(-Math.PI / 2);
    texto(ctx, t, 0, 0, 1.15, '#fff', '700'); ctx.restore();
  });
  texto(ctx, '5V-EN', X(-17), Z(5.6), 1.2, '#fff');
  texto(ctx, 'L298N', X(9), Z(1.5), 2, '#fff');
  texto(ctx, 'MOTOR A', X(-13.2), Z(-15), 1.1, '#f6e7b4', '700', 'left');
  texto(ctx, 'MOTOR B', X(13.2), Z(-15), 1.1, '#f6e7b4', '700', 'right');
  const pcb = placa(L, L, GROSOR, 0x8f1b20, c);
  pcb.position.y = (Y0 + GROSOR / 2) * MM;
  g.add(pcb);
  g.add(cajasUnidas([[-18.5, -18.5], [18.5, -18.5], [-18.5, 18.5], [18.5, 18.5]].map(([x, z]) => [2.5, Y0, 2.5, x, Y0 / 2, z]), MAT.metalOscuro));

  // Disipador negro con aletas y el chip L298N pegado enfrente.
  const negro = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, metalness: 0.3, roughness: 0.55 });
  const aletas = [[23, 25, 2, 0, yArriba + 12.5, -6.5]];
  for (let i = 0; i < 8; i++) aletas.push([1.1, 25, 12, -10.5 + i * 3, yArriba + 12.5, -13.5]);
  g.add(cajasUnidas(aletas, negro));
  g.add(caja(20, 10, 3, MAT.chip, 0, yArriba + 7, -4));
  const patasChip = [];
  for (let i = 0; i < 15; i++) patasChip.push([0.6, 4, 0.5, -8.4 + i * 1.2, yArriba + 2, -3 + (i % 2) * 1.5]);
  g.add(cajasUnidas(patasChip, MAT.metal));
  const { c: cc, ctx: cx } = lienzoMM(20, 10, 24);
  cx.fillStyle = '#1c1d20'; cx.fillRect(0, 0, 20, 10);
  texto(cx, 'L298N', 10, 4, 3, '#c9ced6');
  const rotuloChip = new THREE.Mesh(new THREE.PlaneGeometry(20 * MM, 10 * MM), new THREE.MeshStandardMaterial({ map: texturaDe(cc), roughness: 0.5 }));
  rotuloChip.position.set(0, (yArriba + 7) * MM, -2.49 * MM);
  g.add(rotuloChip);

  // Regulador 78M05, dos capacitores y el LED de encendido.
  g.add(caja(6.5, 2.3, 6, MAT.chip, -8, yArriba + 1.15, 5.5));
  g.add(caja(6.5, 0.5, 2, MAT.metal, -8, yArriba + 0.25, 2));
  const matCap = new THREE.MeshStandardMaterial({ color: 0x1d3f8f, roughness: 0.45 });
  [[9, 7], [15, 7]].forEach(([x, z]) => {
    g.add(cilindro(3.2, 8, matCap, x, yArriba + 4, z, 20));
    g.add(cilindro(3, 0.3, MAT.metal, x, yArriba + 8.1, z, 20));
  });
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x7a1d1d, roughness: 0.4, emissive: 0xff2a1a, emissiveIntensity: 0 });
  g.add(caja(1.6, 1, 0.8, ledMat, 1, yArriba + 0.5, 10));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xff3a2a, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(7 * MM, 7 * MM, 1);
  halo.position.set(1 * MM, (yArriba + 2) * MM, 10 * MM);
  g.add(halo);

  // Borneras azules con tornillos.
  const azul = new THREE.MeshStandardMaterial({ color: 0x2b6fb8, roughness: 0.5 });
  const pines = {};
  const entrada = {};
  const tornillo = (x, z) => {
    g.add(cilindro(1.8, 0.8, MAT.metal, x, yArriba + 10.3, z, 16));
    g.add(caja(3, 0.4, 0.6, MAT.metalOscuro, x, yArriba + 10.8, z));
  };
  [[-1, ['OUT1', 'OUT2']], [1, ['OUT3', 'OUT4']]].forEach(([lado, nombres]) => {
    const xb = lado * (L / 2 - 3.75);
    g.add(caja(7.5, 10, 10.2, azul, xb, yArriba + 5, -9));
    nombres.forEach((n, i) => {
      tornillo(xb, zOut[i]);
      g.add(caja(0.2, 3.2, 3.2, MAT.agujero, xb + lado * 3.76, yArriba + 3.5, zOut[i]));
      pines[n] = new THREE.Vector3((xb + lado * 3.8) * MM, (yArriba + 3.5) * MM, zOut[i] * MM);
      entrada[n] = new THREE.Vector3(-lado, 0, 0);
    });
  });
  g.add(caja(15.2, 10, 7.5, azul, xPot[1], yArriba + 5, zPot));
  ['V12', 'GND', 'V5'].forEach((n, i) => {
    tornillo(xPot[i], zPot - 1);
    g.add(caja(3.2, 3.2, 0.2, MAT.agujero, xPot[i], yArriba + 3.5, zPot + 3.76));
    pines[n] = new THREE.Vector3(xPot[i] * MM, (yArriba + 3.5) * MM, (zPot + 3.8) * MM);
    entrada[n] = new THREE.Vector3(0, 0, -1);
  });

  // Tiras de pines (6 en la orilla, 2 de 5 V detrás de ENA y ENB, 2 del puente 5V-EN).
  const BASE = 2.5, LARGO_PIN = 6;
  g.add(caja(6 * 2.54, BASE, 2.54, MAT.plasticoNegro, xHead(2.5), yArriba + BASE / 2, zHead));
  [0, 5].forEach((i) => g.add(caja(2.54, BASE, 2.54, MAT.plasticoNegro, xHead(i), yArriba + BASE / 2, zHead5v)));
  g.add(caja(2 * 2.54, BASE, 2.54, MAT.plasticoNegro, (x5v[0] + x5v[1]) / 2, yArriba + BASE / 2, z5v));
  const lista = [];
  const pinV = (x, z) => lista.push([0.64, LARGO_PIN + BASE, 0.64, x, yArriba + (LARGO_PIN + BASE) / 2, z]);
  for (let i = 0; i < 6; i++) pinV(xHead(i), zHead);
  [0, 5].forEach((i) => pinV(xHead(i), zHead5v));
  x5v.forEach((x) => pinV(x, z5v));
  g.add(cajasUnidas(lista, MAT.dorado));
  ['ENA', 'IN1', 'IN2', 'IN3', 'IN4', 'ENB'].forEach((n, i) => {
    pines[n] = new THREE.Vector3(xHead(i) * MM, (yArriba + BASE) * MM, zHead * MM);
  });
  // Puentes (jumpers) negros: cada uno une 2 pines.
  const puentes = {
    ENA: caja(2.5, 6, 5.1, MAT.plasticoNegro, xHead(0), yArriba + BASE + 3.2, (zHead + zHead5v) / 2),
    ENB: caja(2.5, 6, 5.1, MAT.plasticoNegro, xHead(5), yArriba + BASE + 3.2, (zHead + zHead5v) / 2),
    '5V': caja(5.1, 6, 2.5, MAT.plasticoNegro, (x5v[0] + x5v[1]) / 2, yArriba + BASE + 3.2, z5v),
  };
  Object.values(puentes).forEach((m) => g.add(m));

  g.userData = {
    nombre: 'Módulo puente H L298N',
    pines,
    entrada,
    setPuente(cual, si) { if (puentes[cual]) puentes[cual].visible = !!si; },
    setEncendido(si) {
      ledMat.emissiveIntensity = si ? 1.4 : 0;
      halo.material.opacity = si ? 0.85 : 0;
    },
  };
  return g;
}

// ==========================================================
// Motor amarillo con reductor (motor "TT" de los carritos) y su llanta de 65 mm
// ==========================================================
/**
 * Acostado, con la flecha a lo largo de Z y el centro de la llanta en (0, 33 mm, −16 mm). La caja amarilla
 * va hacia +Z (hacia dentro del carrito) y el motor de lata hacia −X; sus 2 terminales quedan en la punta (−X).
 * op.lado = 'der' lo voltea (llanta hacia +Z, terminales hacia −X igual) para el lado derecho del carrito.
 * Pines: positivo y negativo (las 2 terminales).
 * setVelocidad(v): −1..1; positivo = la llanta rueda hacia +X (hacia adelante del carrito).
 * avanzar(dtSeg): gira la llanta (lo llama la simulación, así se detiene en pausa).
 */
export function motorTT(op = {}) {
  const der = op.lado === 'der';
  const g = new THREE.Group();
  const R = 33, ANCHO_LLANTA = 26, ZL = -16; // radio y ancho de la llanta, centro de la llanta en z
  const Y = R;
  const amarillo = new THREE.MeshStandardMaterial({ color: 0xf2c418, roughness: 0.55 });
  const interior = new THREE.Group();
  if (der) interior.scale.z = -1; // espejo: la llanta queda en +Z
  g.add(interior);
  // Caja del reductor (37 × 22 × 18.5 mm) y su orejita para atornillar.
  interior.add(caja(37, 22, 18.5, amarillo, -8.5, Y, 12.25));
  interior.add(caja(6, 3, 18.5, amarillo, 12.5, Y + 9.5, 12.25));
  // Motor de lata con tapa blanca hacia −X.
  const lata = cilindro(10, 25, MAT.metal, 0, 0, 0, 24);
  lata.rotation.z = Math.PI / 2;
  lata.position.set(-39.5 * MM, Y * MM, 12.25 * MM);
  interior.add(lata);
  const tapa = cilindro(9, 2.5, new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.6 }), 0, 0, 0, 24);
  tapa.rotation.z = Math.PI / 2;
  tapa.position.set(-53 * MM, Y * MM, 12.25 * MM);
  interior.add(tapa);
  interior.add(cajasUnidas([[0.4, 4, 2.2, -54.5, Y + 4.5, 12.25], [0.4, 4, 2.2, -54.5, Y - 4.5, 12.25]], MAT.dorado));
  // Flecha que sale por los dos lados.
  const flecha = cilindro(2.7, 30, new THREE.MeshStandardMaterial({ color: 0xf6f6f2, roughness: 0.5 }), 0, 0, 0, 12);
  flecha.rotation.x = Math.PI / 2;
  flecha.position.set(0, Y * MM, 8 * MM);
  interior.add(flecha);
  // Llanta: hule negro, rin amarillo y 6 rayos (para ver que gira).
  const rueda = new THREE.Group();
  rueda.position.set(0, Y * MM, ZL * MM);
  const hule = cilindro(R, ANCHO_LLANTA, new THREE.MeshStandardMaterial({ color: 0x1e1f22, roughness: 0.9 }), 0, 0, 0, 40);
  hule.rotation.x = Math.PI / 2;
  const rin = cilindro(R - 7, ANCHO_LLANTA + 0.6, amarillo, 0, 0, 0, 32);
  rin.rotation.x = Math.PI / 2;
  rueda.add(hule, rin);
  const rayos = [];
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    rayos.push([2 * (R - 8), 3.5, 1, 0, 0, 0, a]);
  }
  const matRayo = new THREE.MeshStandardMaterial({ color: 0xc79c00, roughness: 0.5 });
  rayos.forEach(([ax, ay, az, , , , a]) => {
    [-1, 1].forEach((lado) => {
      const r = caja(ax, ay, az, matRayo, 0, 0, lado * (ANCHO_LLANTA / 2 + 0.5));
      r.rotation.z = a;
      rueda.add(r);
    });
  });
  // Dibujo en el hule (cuadritos) para que se note el giro de lado.
  const matDibujo = new THREE.MeshStandardMaterial({ color: 0x3a3c41, roughness: 0.9 });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const d = caja(4, 1.2, ANCHO_LLANTA - 4, matDibujo, Math.cos(a) * (R + 0.3), Math.sin(a) * (R + 0.3), 0);
    d.rotation.z = a + Math.PI / 2;
    rueda.add(d);
  }
  interior.add(rueda);

  let velocidad = 0;
  const pines = {
    positivo: new THREE.Vector3(-54.5 * MM, (Y + 6.5) * MM, 12.25 * MM),
    negativo: new THREE.Vector3(-54.5 * MM, (Y - 2.5) * MM, 12.25 * MM),
  };
  if (der) Object.values(pines).forEach((v) => { v.z = -v.z; });
  g.userData = {
    nombre: `Motor con reductor (TT) ${der ? 'derecho' : 'izquierdo'}`,
    pines,
    radio: R * MM,
    get velocidad() { return velocidad; },
    setVelocidad(v) { velocidad = Math.max(-1, Math.min(1, v)); },
    /** La llanta gira; a toda velocidad, unas 2 vueltas por segundo (como un motor TT con 4 pilas). */
    avanzar(dt) {
      // Rodar hacia +X es girar alrededor de −Z; en el lado derecho el espejo ya invierte el giro.
      rueda.rotation.z -= dt * velocidad * Math.PI * 2 * 2 * (der ? -1 : 1);
    },
  };
  return g;
}

// ==========================================================
// Chasis de carrito 2WD: placa de acrílico de 200 × 130 mm con rueda loca atrás
// ==========================================================
/**
 * Adelante = +X. La cara de arriba de la placa está a 49.5 mm del piso (`userData.arriba`).
 * Ranuras para los cables (x de −12 a 6 mm, z = ±52 mm, arriba de las terminales de los motores puestos con la
 * flecha en x = 50 mm) y una rueda loca (de bolita) en la parte de atrás (−X).
 */
export function chasisCarrito() {
  const g = new THREE.Group();
  const L = 200, A = 130, G = 3, Y0 = 46.5;
  const acrilico = new THREE.MeshStandardMaterial({ color: 0x9fd3ea, roughness: 0.15, metalness: 0.05, transparent: true, opacity: 0.55 });
  // Placa con las esquinas de adelante recortadas (forma de carrito).
  const forma = new THREE.Shape();
  const m = (x) => x * MM;
  forma.moveTo(m(-L / 2), m(-A / 2));
  forma.lineTo(m(L / 2 - 25), m(-A / 2));
  forma.lineTo(m(L / 2), m(-A / 2 + 25));
  forma.lineTo(m(L / 2), m(A / 2 - 25));
  forma.lineTo(m(L / 2 - 25), m(A / 2));
  forma.lineTo(m(-L / 2), m(A / 2));
  forma.closePath();
  // Ranuras para pasar los cables de los motores.
  [-1, 1].forEach((s) => {
    const h = new THREE.Path();
    h.moveTo(m(-12), m(s * 52 - 5)); h.lineTo(m(6), m(s * 52 - 5)); h.lineTo(m(6), m(s * 52 + 5)); h.lineTo(m(-12), m(s * 52 + 5)); h.closePath();
    forma.holes.push(h);
  });
  const geo = new THREE.ExtrudeGeometry(forma, { depth: m(G), bevelEnabled: false });
  geo.rotateX(Math.PI / 2); // la forma se dibujó en XY: ahora queda acostada (Y de la forma → Z)
  const placa3d = new THREE.Mesh(geo, acrilico);
  placa3d.position.y = m(Y0 + G);
  g.add(placa3d);
  // Rueda loca de bolita (atrás): base metálica y bolita.
  g.add(caja(22, 3, 22, MAT.metalOscuro, -80, Y0 - 1.5, 0));
  g.add(cilindro(8, Y0 - 13, MAT.metal, -80, (Y0 - 3 + 13) / 2, 0, 16));
  g.add(malla(new THREE.SphereGeometry(m(9), 20, 14), MAT.metal, -80, 9, 0));
  g.userData = { nombre: 'Chasis de carrito 2WD', pines: {}, arriba: m(Y0 + G) };
  return g;
}

// ==========================================================
// Sensor infrarrojo de línea (módulo TCRT5000 con LM393, 3 pines)
// ==========================================================
/**
 * Acostado, con el sensor (emisor azul y receptor negro) en la punta +X mirando HACIA ABAJO, y los 3 pines doblados
 * hacia arriba en la punta −X (de −Z a +Z: VCC, GND, OUT; la punta de cada pin es su posición).
 * El LED verde "de señal" se prende cuando el sensor ve una superficie que refleja (blanco): ahí OUT = LOW.
 * setLinea(si): true = abajo hay línea negra (no refleja: LED apagado, OUT = HIGH).
 */
export function sensorLinea() {
  const g = new THREE.Group();
  const L = 32, A = 14, G = 1.6, Y0 = 8; // la cara de abajo de la placa está a 8 mm de la base del modelo
  const { c, ctx } = lienzoMM(L, A, 22);
  ctx.fillStyle = '#1f5fa8'; ctx.fillRect(0, 0, L, A);
  const X = (x) => L / 2 + x, Z = (z) => A / 2 + z;
  ['VCC', 'GND', 'OUT'].forEach((t, i) => {
    ctx.save(); ctx.translate(X(-11.5), Z((i - 1) * 2.54)); texto(ctx, t, 0, 0, 1.2, '#fff', '700', 'left'); ctx.restore();
  });
  texto(ctx, 'TCRT5000', X(4), Z(-5), 1.2, '#e8eefc', '600');
  const pcb = placa(L, A, G, 0x174d88, c);
  pcb.position.y = (Y0 + G / 2) * MM;
  g.add(pcb);
  // Sensor TCRT5000 debajo de la punta +X: cuerpo negro con el emisor (azul) y el receptor (negro).
  const xs = L / 2 - 5;
  g.add(caja(10, 6, 5.8, MAT.plasticoNegro, xs, Y0 - 3, 0));
  const azul = new THREE.MeshStandardMaterial({ color: 0x3a6fd8, roughness: 0.3 });
  g.add(cilindro(1.6, 1, azul, xs - 2.5, Y0 - 6.4, 0, 12));
  g.add(cilindro(1.6, 1, MAT.chip, xs + 2.5, Y0 - 6.4, 0, 12));
  // Chip LM393, potenciómetro azul y 2 LEDs (rojo = encendido, verde = señal).
  g.add(caja(5, 1.6, 4, MAT.chip, 1, Y0 + G + 0.8, 3));
  g.add(caja(6.5, 4.5, 6.5, new THREE.MeshStandardMaterial({ color: 0x2b6fd6, roughness: 0.5 }), -4, Y0 + G + 2.25, -2.5));
  g.add(cilindro(1.8, 0.6, MAT.metal, -4, Y0 + G + 4.8, -2.5, 16));
  const ledRojo = new THREE.MeshStandardMaterial({ color: 0x7a1d1d, emissive: 0xff2a1a, emissiveIntensity: 1.2, roughness: 0.4 });
  const ledVerde = new THREE.MeshStandardMaterial({ color: 0x1d5a2a, emissive: 0x33ff66, emissiveIntensity: 0, roughness: 0.4 });
  g.add(caja(1.6, 0.8, 0.8, ledRojo, 6, Y0 + G + 0.4, 4.5));
  g.add(caja(1.6, 0.8, 0.8, ledVerde, 9, Y0 + G + 0.4, 4.5));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0x44ff77, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(6 * MM, 6 * MM, 1);
  halo.position.set(9 * MM, (Y0 + G + 1.5) * MM, 4.5 * MM);
  g.add(halo);
  // 3 pines doblados hacia arriba en la punta −X, con su base de plástico.
  const xp = -L / 2 + 2;
  g.add(caja(2.5, 2.5, 3 * 2.54, MAT.plasticoNegro, xp, Y0 + G + 1.25, 0));
  g.add(cajasUnidas([-1, 0, 1].map((i) => [0.64, 8, 0.64, xp, Y0 + G + 4, i * 2.54]), MAT.dorado));
  const pines = {};
  ['VCC', 'GND', 'OUT'].forEach((n, i) => { pines[n] = new THREE.Vector3(xp * MM, (Y0 + G + 2.5) * MM, (i - 1) * 2.54 * MM); });
  pines.ojo = new THREE.Vector3(xs * MM, (Y0 - 6.9) * MM, 0); // de aquí "mira" hacia el piso
  g.userData = {
    nombre: 'Sensor de línea TCRT5000',
    pines,
    setLinea(si) {
      ledVerde.emissiveIntensity = si ? 0 : 1.6;
      halo.material.opacity = si ? 0 : 0.85;
    },
    setEncendido(si) { ledRojo.emissiveIntensity = si ? 1.2 : 0; if (!si) { ledVerde.emissiveIntensity = 0; halo.material.opacity = 0; } },
  };
  return g;
}

// ==========================================================
// Herramientas de soldadura (lección S1 y simulador S2)
// ==========================================================
/** Tubo entre dos puntos (mm), para mangos, cables y espirales. */
function tuboEntre(a, b, r, mat, lados = 16) {
  const A = new THREE.Vector3(...a).multiplyScalar(MM), B = new THREE.Vector3(...b).multiplyScalar(MM);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * MM, r * MM, A.distanceTo(B), lados), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

/**
 * Cautín de lápiz (30 W): acostado a lo largo de X, con la punta en +X (en x = 0) y el mango hacia −X.
 * Pines: punta. setCaliente(f): 0 = frío, 1 = a temperatura de trabajo (la punta brilla un poco naranja).
 */
export function cautin() {
  const g = new THREE.Group();
  const Y = 6;
  const acero = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: 0.7, roughness: 0.3, emissive: 0xff5a00, emissiveIntensity: 0 });
  const punta = new THREE.Mesh(new THREE.ConeGeometry(2.2 * MM, 18 * MM, 16), acero);
  punta.rotation.z = -Math.PI / 2;
  punta.position.set(-9 * MM, Y * MM, 0);
  g.add(punta);
  g.add(tuboEntre([-18, Y, 0], [-75, Y, 0], 3.2, MAT.metal));
  g.add(tuboEntre([-75, Y, 0], [-85, Y, 0], 5.5, MAT.metalOscuro));
  const mango = new THREE.MeshStandardMaterial({ color: 0x1f5fa8, roughness: 0.7 });
  g.add(tuboEntre([-85, Y, 0], [-170, Y, 0], 7, mango, 20));
  const hule = new THREE.MeshStandardMaterial({ color: 0x1b1d21, roughness: 0.9 });
  for (let i = 0; i < 6; i++) g.add(tuboEntre([-95 - i * 9, Y, 0], [-99 - i * 9, Y, 0], 7.4, hule, 20));
  g.add(tuboEntre([-170, Y, 0], [-190, Y, 0], 3, hule));
  // Cable que sale por atrás y baja a la mesa.
  const cable = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(
    new THREE.Vector3(-190 * MM, Y * MM, 0), new THREE.Vector3(-230 * MM, Y * MM, 0),
    new THREE.Vector3(-250 * MM, 1.5 * MM, 30 * MM), new THREE.Vector3(-300 * MM, 1.5 * MM, 60 * MM)), 24, 2 * MM, 8), hule);
  g.add(cable);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaResplandor(), color: 0xff7a2a, transparent: true, opacity: 0, depthWrite: false }));
  halo.scale.set(14 * MM, 14 * MM, 1);
  halo.position.set(-3 * MM, Y * MM, 0);
  g.add(halo);
  g.userData = {
    nombre: 'Cautín de lápiz',
    pines: { punta: new THREE.Vector3(0, Y * MM, 0) },
    setCaliente(f) {
      const k = Math.max(0, Math.min(1, f));
      acero.emissiveIntensity = 0.5 * k;
      halo.material.opacity = 0.6 * k;
    },
  };
  return g;
}

/** Base para cautín: pie metálico, espiral donde se guarda el cautín y charola con esponja amarilla. */
export function baseCautin() {
  const g = new THREE.Group();
  const gris = new THREE.MeshStandardMaterial({ color: 0x4a4f57, metalness: 0.4, roughness: 0.5 });
  g.add(caja(110, 8, 70, gris, 0, 4, 0));
  g.add(caja(50, 4, 50, gris, 25, 10, 0));
  g.add(caja(46, 4, 46, new THREE.MeshStandardMaterial({ color: 0xf2c418, roughness: 0.95 }), 25, 13, 0)); // esponja húmeda
  // Espiral inclinada (sube hacia −X).
  const puntos = [];
  for (let i = 0; i <= 200; i++) {
    const t = i / 200, a = t * Math.PI * 2 * 7;
    puntos.push(new THREE.Vector3((-20 - t * 50) * MM, (22 + t * 30) * MM + Math.sin(a) * 9 * MM, Math.cos(a) * 9 * MM));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(puntos), 400, 0.9 * MM, 6), MAT.metal));
  g.add(tuboEntre([-20, 8, 0], [-20, 22, 0], 2, MAT.metal));
  g.add(tuboEntre([-45, 8, 0], [-45, 37, 0], 2, MAT.metal));
  g.userData = { nombre: 'Base con esponja', pines: { espiral: new THREE.Vector3(-45 * MM, 37 * MM, 0) } };
  return g;
}

/** Carrete de soldadura de 0.8 mm (sin plomo) con la punta del alambre afuera. */
export function carreteSoldadura() {
  const g = new THREE.Group();
  const plastico = new THREE.MeshStandardMaterial({ color: 0x2b6fd6, roughness: 0.5 });
  const estano = new THREE.MeshStandardMaterial({ color: 0xd4d8dc, metalness: 0.8, roughness: 0.25 });
  const tapa = (z) => { const t = cilindro(25, 3, plastico, 0, 25, z, 32); t.rotation.x = Math.PI / 2; t.position.set(0, 25 * MM, z * MM); return t; };
  g.add(tapa(-12), tapa(12));
  const rollo = cilindro(19, 21, estano, 0, 25, 0, 32); rollo.rotation.x = Math.PI / 2; rollo.position.set(0, 25 * MM, 0);
  g.add(rollo);
  const { c, ctx } = lienzoMM(40, 40, 16);
  ctx.fillStyle = '#2b6fd6'; ctx.fillRect(0, 0, 40, 40);
  texto(ctx, 'SIN PLOMO', 20, 15, 5, '#fff');
  texto(ctx, 'Sn99.3 Cu0.7', 20, 23, 4, '#e8eefc', '600');
  texto(ctx, '0.8 mm', 20, 30, 4.5, '#fff');
  const etiqueta = new THREE.Mesh(new THREE.CircleGeometry(16 * MM, 32), new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.6 }));
  etiqueta.position.set(0, 25 * MM, 13.6 * MM);
  g.add(etiqueta);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CubicBezierCurve3(
    new THREE.Vector3(19 * MM, 25 * MM, 0), new THREE.Vector3(40 * MM, 25 * MM, 0),
    new THREE.Vector3(55 * MM, 8 * MM, 0), new THREE.Vector3(70 * MM, 2 * MM, 10 * MM)), 20, 0.4 * MM, 6), estano));
  g.userData = { nombre: 'Soldadura sin plomo', pines: { punta: new THREE.Vector3(70 * MM, 2 * MM, 10 * MM) } };
  return g;
}

/** Extractor de humo de mesa: caja negra con rejilla, ventilador y filtro de carbón. setPrendido(si) gira las aspas. */
export function extractorHumo() {
  const g = new THREE.Group();
  g.add(caja(130, 130, 60, MAT.plasticoNegro, 0, 75, 0));
  g.add(caja(80, 10, 50, MAT.plasticoNegro, 0, 5, 0));
  g.add(caja(16, 30, 16, MAT.plasticoNegro, 0, 22, -5));
  g.add(caja(112, 112, 2, new THREE.MeshStandardMaterial({ color: 0x2f3d33, roughness: 1 }), 0, 75, -31)); // filtro de carbón
  const aspas = new THREE.Group();
  aspas.position.set(0, 75 * MM, 22 * MM);
  for (let i = 0; i < 5; i++) {
    const a = new THREE.Mesh(new THREE.BoxGeometry(14 * MM, 48 * MM, 2 * MM), MAT.plasticoGris);
    a.position.y = 26 * MM;
    const brazo = new THREE.Group(); brazo.rotation.z = (i / 5) * Math.PI * 2; brazo.add(a); aspas.add(brazo);
  }
  g.add(aspas);
  const rejilla = [];
  for (let i = -5; i <= 5; i++) { rejilla.push([1.4, 118, 1.4, i * 11, 75, 31]); rejilla.push([118, 1.4, 1.4, 0, 75 + i * 11, 31]); }
  g.add(cajasUnidas(rejilla, MAT.metalOscuro));
  let prendido = false;
  g.userData = {
    nombre: 'Extractor de humo', pines: {},
    setPrendido(si) { prendido = !!si; },
    actualizar(dt) { if (prendido) aspas.rotation.z -= dt * 20; },
  };
  return g;
}

/** Lentes de seguridad transparentes, apoyados en la mesa con las patas abiertas. */
export function lentesSeguridad() {
  const g = new THREE.Group();
  const mica = new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.4, roughness: 0.05, side: THREE.DoubleSide });
  const marco = new THREE.MeshStandardMaterial({ color: 0x2b6fd6, roughness: 0.5 });
  // Mica curva (un pedazo de cilindro de 70 mm de radio) centrada hacia +Z, con su marco arriba y 2 patas hacia −Z.
  const R = 70, ABRE = 0.7;
  const frente = new THREE.Mesh(new THREE.CylinderGeometry(R * MM, R * MM, 40 * MM, 32, 1, true, -ABRE, 2 * ABRE), mica);
  frente.position.set(0, 25 * MM, -R * MM);
  g.add(frente);
  const borde = new THREE.Mesh(new THREE.TorusGeometry(R * MM, 2 * MM, 6, 40, 2 * ABRE), marco);
  borde.rotation.set(Math.PI / 2, 0, Math.PI / 2 - ABRE);
  borde.position.set(0, 45 * MM, -R * MM);
  g.add(borde);
  const xL = R * Math.sin(ABRE), zL = -R + R * Math.cos(ABRE);
  [-1, 1].forEach((s) => g.add(tuboEntre([s * xL, 42, zL], [s * (xL + 6), 36, zL - 120], 2.5, marco)));
  g.userData = { nombre: 'Lentes de seguridad', pines: {} };
  return g;
}

/** Desoldador (bomba de vacío): tubo de aluminio, punta de teflón blanca y botón para disparar. */
export function desoldador() {
  const g = new THREE.Group();
  const aluminio = new THREE.MeshStandardMaterial({ color: 0x3a8fd6, metalness: 0.6, roughness: 0.35 });
  g.add(tuboEntre([0, 10, 0], [150, 10, 0], 9, aluminio, 24));
  g.add(tuboEntre([-30, 10, 0], [0, 10, 0], 4, new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.4 }), 16));
  g.add(tuboEntre([150, 10, 0], [175, 10, 0], 4, MAT.metal, 12));
  g.add(tuboEntre([175, 10, 0], [182, 10, 0], 8, MAT.plasticoNegro, 16));
  g.add(tuboEntre([20, 18, 0], [20, 24, 0], 4, MAT.plasticoNegro, 12));
  g.userData = { nombre: 'Desoldador', pines: { punta: new THREE.Vector3(-30 * MM, 10 * MM, 0) } };
  return g;
}

// ==========================================================
// Ejemplos de uniones soldadas (galería de S3): un pedazo de placa con 1 o 2 pistas y su soldadura.
// ==========================================================
/**
 * tipo: 'buena' | 'fria' | 'puente' | 'exceso' | 'poca'. Placa de 14 × 10 mm vista de su cara de abajo (la de soldar),
 * con la patita cortada a 2.5 mm. En 'puente' hay dos pistas vecinas (2.54 mm) unidas por soldadura.
 */
export function ejemploSoldadura(tipo = 'buena') {
  const g = new THREE.Group();
  const placaVerde = new THREE.MeshStandardMaterial({ color: 0x1f6b3a, roughness: 0.6 });
  const cobre = new THREE.MeshStandardMaterial({ color: 0xc98a3c, metalness: 0.6, roughness: 0.35 });
  // Sin un mapa de reflejos, un metal muy metálico se ve negro: se usa poco metalness para que se vea plateado.
  const brillante = new THREE.MeshStandardMaterial({ color: 0xe6eaee, metalness: 0.35, roughness: 0.2 });
  const opaca = new THREE.MeshStandardMaterial({ color: 0x8f9499, metalness: 0.1, roughness: 0.95, flatShading: true });
  const patita = new THREE.MeshStandardMaterial({ color: 0xb9bec4, metalness: 0.7, roughness: 0.3 });
  g.add(caja(14, 1.6, 10, placaVerde, 0, 0.8, 0));
  const xs = tipo === 'puente' ? [-1.27, 1.27] : [0];
  const torno = (perfil, mat) => new THREE.Mesh(new THREE.LatheGeometry(perfil.map(([r, y]) => new THREE.Vector2(r * MM, y * MM)), 32), mat);
  xs.forEach((x) => {
    const pista = cilindro(1.0, 0.1, cobre, x, 1.65, 0, 24);
    g.add(pista);
    const pata = cilindro(0.3, 2.5, patita, x, 1.6 + 1.25, 0, 10);
    g.add(pata);
    let union = null;
    if (tipo === 'buena' || tipo === 'puente') union = torno([[0.31, 2.3], [0.4, 1.7], [0.55, 1.0], [0.78, 0.45], [1.0, 0.1], [1.02, 0]], brillante);
    if (tipo === 'poca') union = torno([[0.31, 0.55], [0.42, 0.2], [0.55, 0.05], [0.58, 0]], brillante);
    if (union) { union.position.set(x * MM, 1.7 * MM, 0); g.add(union); }
    if (tipo === 'fria') {
      const bola = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0 * MM, 1), opaca);
      bola.scale.set(1, 0.9, 1);
      bola.position.set(x * MM, 2.6 * MM, 0);
      g.add(bola);
    }
    if (tipo === 'exceso') {
      const bola = new THREE.Mesh(new THREE.SphereGeometry(1.7 * MM, 24, 16), brillante);
      bola.scale.set(1, 0.85, 1);
      bola.position.set(x * MM, 2.9 * MM, 0);
      g.add(bola);
    }
  });
  if (tipo === 'puente') {
    // Soldadura de más que une las dos pistas (corto).
    const puente = new THREE.Mesh(new THREE.CapsuleGeometry(0.55 * MM, 2.2 * MM, 6, 12), brillante);
    puente.rotation.z = Math.PI / 2;
    puente.scale.set(1, 1, 0.8);
    puente.position.set(0, 2.0 * MM, 0);
    g.add(puente);
  }
  g.userData = { nombre: `Soldadura: ${tipo}`, pines: {} };
  return g;
}

// ==========================================================
// Resistencia de 1/4 W con bandas de color
// ==========================================================
// La tabla de colores vive en colores-resistencia.js (sin three.js) y se comparte aquí.
export { COLORES_RESISTENCIA, valorResistencia } from './colores-resistencia.js';

/**
 * @param {object} [op]
 * @param {string[]} [op.bandas=['café','negro','rojo','dorado']] 4 bandas (1 kΩ)
 * @param {number} [op.separacion=4] distancia entre patitas, en agujeros de protoboard
 * Pines: a (izquierda) y b (derecha). La resistencia no tiene polaridad.
 */
export function resistencia(op = {}) {
  const bandas = op.bandas || ['café', 'negro', 'rojo', 'dorado'];
  const sep = (op.separacion || 4) * 2.54; // mm
  const ALTO = 9; // altura del centro del cuerpo sobre la punta de las patitas (mm)
  const LARGO = 6.3; // largo del cuerpo (mm)
  const g = new THREE.Group();

  // Perfil del cuerpo: más grueso en los extremos, como las reales.
  const radio = (y) => {
    const a = Math.abs(y);
    let r = 0.95 + 0.27 * Math.exp(-(((a - 2.35) / 0.55) ** 2));
    if (a > 2.55) r *= Math.sqrt(Math.max(0, 1 - ((a - 2.55) / 0.62) ** 2)) * 0.75 + 0.25;
    return r;
  };
  const puntos = [];
  for (let i = 0; i <= 60; i++) {
    const y = -LARGO / 2 + (LARGO * i) / 60;
    puntos.push(new THREE.Vector2(Math.max(0.3, radio(y)) * MM, y * MM));
  }
  const geoCuerpo = new THREE.LatheGeometry(puntos, 32);
  geoCuerpo.rotateZ(Math.PI / 2);
  const cuerpo = new THREE.Mesh(geoCuerpo,
    new THREE.MeshStandardMaterial({ color: 0xdcc796, roughness: 0.6 }));
  cuerpo.position.y = ALTO * MM;
  g.add(cuerpo);

  // Bandas de color: anillos un poco más gruesos que el cuerpo.
  const posBandas = [-1.95, -1.05, -0.15, 1.95];
  const matBandas = posBandas.map(() => new THREE.MeshStandardMaterial({ roughness: 0.5 }));
  posBandas.forEach((x, i) => {
    const r = radio(x) + 0.03;
    const geo = new THREE.CylinderGeometry(r * MM, r * MM, 0.55 * MM, 32, 1, true);
    geo.rotateZ(Math.PI / 2);
    const b = new THREE.Mesh(geo, matBandas[i]);
    b.position.set(x * MM, ALTO * MM, 0);
    g.add(b);
  });

  // Patitas dobladas hacia abajo (alambre redondo de 0.6 mm).
  const r = 0.3 * MM;
  const geosPata = [];
  [-1, 1].forEach((s) => {
    const horiz = new THREE.CylinderGeometry(r, r, (sep / 2 - LARGO / 2 + 0.3) * MM, 10);
    horiz.rotateZ(Math.PI / 2);
    horiz.translate(s * ((sep / 2 + LARGO / 2 - 0.3) / 2) * MM, ALTO * MM, 0);
    const vert = new THREE.CylinderGeometry(r, r, ALTO * MM, 10);
    vert.translate(s * (sep / 2) * MM, (ALTO / 2) * MM, 0);
    const codo = new THREE.SphereGeometry(r, 10, 8);
    codo.translate(s * (sep / 2) * MM, ALTO * MM, 0);
    geosPata.push(horiz, vert, codo);
  });
  // Las esferas no tienen el mismo índice de atributos que los cilindros abiertos; se unen igual.
  const geoPatas = mergeGeometries(geosPata.map((x) => x.toNonIndexed()));
  g.add(new THREE.Mesh(geoPatas, MAT.metal));

  g.userData = {
    nombre: 'Resistencia',
    bandas: [],
    pines: {
      a: new THREE.Vector3((-sep / 2) * MM, 0, 0),
      b: new THREE.Vector3((sep / 2) * MM, 0, 0),
    },
    /** Cambia los colores: ['café','negro','rojo','dorado'] */
    setBandas(lista) {
      lista.forEach((nombre, i) => {
        const c = COLOR_POR_NOMBRE[nombre];
        if (!c || !matBandas[i]) return;
        matBandas[i].color.set(c.hex);
        const brillante = nombre === 'dorado' || nombre === 'plateado';
        matBandas[i].metalness = brillante ? 0.6 : 0;
        matBandas[i].roughness = brillante ? 0.3 : 0.5;
      });
      g.userData.bandas = lista.slice(0, 4);
    },
    /** Centro de cada banda (arriba del cuerpo), para poner letreros. */
    posBandas: posBandas.map((x) => new THREE.Vector3(x * MM, (ALTO + radio(x)) * MM, 0)),
  };
  g.userData.setBandas(bandas);
  return g;
}

// ==========================================================
// Botón (push button de 6 × 6 mm)
// ==========================================================
/**
 * Las patitas a1–a2 están unidas por dentro, igual que b1–b2.
 * Al presionar, el lado "a" se une con el lado "b".
 * Las patitas a1 y a2 están separadas 3 agujeros (7.62 mm, en Z),
 * para que el botón cruce el canal central de la protoboard.
 */
export function boton(op = {}) {
  const g = new THREE.Group();
  const H = 3.5; // altura de las patitas bajo el cuerpo (mm)
  g.add(caja(6, 3.4, 6, MAT.plasticoNegro, 0, H + 1.7, 0));
  g.add(caja(6.1, 0.3, 6.1, MAT.metal, 0, H + 3.55, 0));
  // Las patitas salen por los lados del cuerpo y bajan.
  const listaPatas = [];
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => {
    listaPatas.push(pata(H + 0.6, sx * 2.54, sz * 3.81, 0.6));
    listaPatas.push([0.6, 0.4, 0.9, sx * 2.54, H + 0.4, sz * 3.45]);
  }));
  g.add(cajasUnidas(listaPatas, MAT.metal));

  const colorTapa = op.colorTapa ?? 0x1f1f1f;
  const tapa = cilindro(1.75, 1.6, new THREE.MeshStandardMaterial({ color: colorTapa, roughness: 0.5 }),
    0, H + 3.7 + 0.8, 0, 28);
  g.add(tapa);
  const yTapa = tapa.position.y;

  g.userData = {
    nombre: 'Botón',
    presionado: false,
    pines: {
      a1: new THREE.Vector3(-2.54 * MM, 0, -3.81 * MM),
      a2: new THREE.Vector3(-2.54 * MM, 0, 3.81 * MM),
      b1: new THREE.Vector3(2.54 * MM, 0, -3.81 * MM),
      b2: new THREE.Vector3(2.54 * MM, 0, 3.81 * MM),
    },
    setPresionado(si) {
      g.userData.presionado = !!si;
      tapa.position.y = yTapa - (si ? 0.5 * MM : 0);
    },
  };
  return g;
}

// ==========================================================
// Potenciómetro de 10 kΩ con perilla
// ==========================================================
/** Pines: izquierda, centro (el cursor, la señal) y derecha. */
export function potenciometro() {
  const g = new THREE.Group();
  const H = 3.5;
  const azul = new THREE.MeshStandardMaterial({ color: 0x2457b8, roughness: 0.55 });
  g.add(caja(9.8, 5, 9.8, azul, 0, H + 2.5, 0));
  g.add(cilindro(4.2, 0.8, MAT.metal, 0, H + 5.4, 0, 32));

  // Perilla con estrías y una marca blanca.
  const perilla = new THREE.Group();
  perilla.position.y = (H + 5.8) * MM;
  const geoP = new THREE.CylinderGeometry(3 * MM, 3.2 * MM, 7 * MM, 18);
  const p = new THREE.Mesh(geoP, new THREE.MeshStandardMaterial({ color: 0x2b2b2b, roughness: 0.6, flatShading: true }));
  p.position.y = 3.5 * MM;
  perilla.add(p, caja(0.7, 0.3, 2.6, MAT.blanco, 0, 7.05, -1.4));
  g.add(perilla);

  g.add(cajasUnidas([
    pata(H + 0.5, -5.08, 3.0), pata(H + 0.5, 0, 3.0), pata(H + 0.5, 5.08, 3.0),
  ], MAT.metal));

  const GIRO = (300 * Math.PI) / 180;
  g.userData = {
    nombre: 'Potenciómetro',
    pines: {
      izquierda: new THREE.Vector3(-5.08 * MM, 0, 3.0 * MM),
      centro: new THREE.Vector3(0, 0, 3.0 * MM),
      derecha: new THREE.Vector3(5.08 * MM, 0, 3.0 * MM),
    },
    /** Gira la perilla: 0 = todo a la izquierda, 1 = todo a la derecha. */
    setGiro(fraccion) {
      const f = Math.max(0, Math.min(1, fraccion));
      perilla.rotation.y = GIRO / 2 - f * GIRO;
      g.userData.giro = f;
    },
  };
  g.userData.setGiro(0.5);
  return g;
}

// ==========================================================
// Buzzer (zumbador) de 12 mm
// ==========================================================
/** Pines: positivo (patita larga, marcada con +) y negativo. */
export function buzzer() {
  const g = new THREE.Group();
  const H = 10; // altura de las patitas bajo el cuerpo (mm)
  const { c, ctx } = lienzoMM(24, 24, 20);
  ctx.fillStyle = '#18191b';
  ctx.fillRect(0, 0, 24, 24);
  ctx.fillStyle = '#060606';
  ctx.beginPath(); ctx.arc(12, 12, 1.6, 0, Math.PI * 2); ctx.fill();
  texto(ctx, '+', 19, 12, 6, '#e8e8e8', '400');
  const tapa = new THREE.Mesh(new THREE.CircleGeometry(6 * MM, 40),
    new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.6 }));
  tapa.rotation.x = -Math.PI / 2;
  tapa.position.y = (H + 9.5 + 0.01) * MM;
  g.add(cilindro(6, 9.5, MAT.plasticoNegro, 0, H + 4.75, 0, 40), tapa);
  // Patitas: la positiva (+) es 4 mm más larga.
  const CORTA = 4;
  g.add(cajasUnidas([
    pata(H + 0.5, 3.81, 0),
    [0.5, H + 0.5 - CORTA, 0.5, -3.81, CORTA + (H + 0.5 - CORTA) / 2, 0],
  ], MAT.metal));

  // Ondas de sonido (se ven solo cuando suena).
  const ondas = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: 0x1f6fd1, transparent: true, opacity: 0.6 });
    const o = new THREE.Mesh(new THREE.TorusGeometry(7 * MM, 0.3 * MM, 6, 48), mat);
    o.rotation.x = Math.PI / 2;
    o.position.y = (H + 11) * MM;
    ondas.add(o);
  }
  ondas.visible = false;
  g.add(ondas);

  g.userData = {
    nombre: 'Buzzer',
    sonando: false,
    pines: {
      positivo: new THREE.Vector3(3.81 * MM, 0, 0),
      negativo: new THREE.Vector3(-3.81 * MM, CORTA * MM, 0),
    },
    setSonando(si) { g.userData.sonando = !!si; ondas.visible = !!si; },
    /** Llamar en cada cuadro para animar las ondas: actualizar(dt, t). */
    actualizar(dt, t) {
      if (!ondas.visible) return;
      ondas.children.forEach((o, i) => {
        const fase = (t * 1.5 + i / 3) % 1;
        o.scale.setScalar(1 + fase * 1.6);
        o.position.y = (H + 11 + fase * 4) * MM;
        o.material.opacity = 0.75 * (1 - fase);
      });
    },
  };
  return g;
}

// ==========================================================
// LDR (fotorresistencia) de 5 mm
// ==========================================================
/**
 * Pines: a y b (no tiene polaridad).
 * @param {object} [op]
 * @param {number} [op.separacion=3.4] distancia entre patitas en mm (2.54 = hoyos vecinos de la protoboard)
 */
export function ldr(op = {}) {
  const S = (op.separacion ?? 3.4) / 2;
  const g = new THREE.Group();
  const H = 14;
  // Cara de arriba con la pista en zigzag (material sensible a la luz).
  const { c, ctx } = lienzoMM(10, 10, 60);
  ctx.fillStyle = '#e9dcc4';
  ctx.fillRect(0, 0, 10, 10);
  ctx.strokeStyle = '#b5431f';
  ctx.lineWidth = 0.42;
  ctx.beginPath();
  const filas = 7;
  for (let i = 0; i < filas; i++) {
    const y = 1.6 + (i * 6.8) / (filas - 1);
    const izq = i % 2 === 0;
    if (i === 0) ctx.moveTo(1.3, y);
    ctx.lineTo(izq ? 8.7 : 1.3, y);
    if (i < filas - 1) ctx.lineTo(izq ? 8.7 : 1.3, y + 6.8 / (filas - 1));
  }
  ctx.stroke();
  ctx.fillStyle = '#c8c2b2';
  ctx.fillRect(0, 0, 10, 1); ctx.fillRect(0, 9, 10, 1);
  const cara = new THREE.Mesh(new THREE.CircleGeometry(2.45 * MM, 40),
    new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.4 }));
  cara.rotation.x = -Math.PI / 2;
  cara.position.y = (H + 2 + 0.01) * MM;
  const cuerpo = cilindro(2.5, 2, new THREE.MeshStandardMaterial({ color: 0xe6dcc9, roughness: 0.5 }), 0, H + 1, 0, 40);
  // Recubrimiento transparente.
  const resina = cilindro(2.6, 2.3, new THREE.MeshPhysicalMaterial({
    color: 0xffffff, transparent: true, opacity: 0.25, roughness: 0.05,
  }), 0, H + 1.1, 0, 40);
  g.add(cuerpo, cara, resina);
  g.add(cajasUnidas([pata(H, -S, 0, 0.45), pata(H, S, 0, 0.45)], MAT.metal));
  g.userData = {
    nombre: 'Fotorresistencia (LDR)',
    pines: { a: new THREE.Vector3(-S * MM, 0, 0), b: new THREE.Vector3(S * MM, 0, 0) },
  };
  return g;
}

// ==========================================================
// Servomotor SG90
// ==========================================================
/**
 * Pines (en el conector del cable): gnd (café), vcc (rojo, 5 V) y senal (naranja).
 * setAngulo(0..180) mueve el brazo.
 */
export function servomotor() {
  const g = new THREE.Group();
  const azul = new THREE.MeshPhysicalMaterial({ color: 0x2c6fd6, transparent: true, opacity: 0.92, roughness: 0.35 });
  // Cuerpo: 22.5 × 12 × 22.7 mm; orejas a 15.9 mm de altura.
  g.add(caja(22.5, 15.9, 12, azul, 0, 15.9 / 2, 0));
  g.add(caja(32.2, 2.5, 12, azul, 0, 15.9 + 1.25, 0));
  g.add(caja(22.5, 4.3, 12, azul, 0, 18.4 + 2.15, 0));
  // Agujeros de las orejas.
  g.add(cilindro(1, 2.6, MAT.agujero, -14, 17.15, 0, 12), cilindro(1, 2.6, MAT.agujero, 14, 17.15, 0, 12));
  // Torre de engranes y eje (el eje está cerca de un extremo).
  const xEje = 22.5 / 2 - 5.9;
  g.add(cilindro(5.9, 4, azul, xEje, 22.7 + 2, 0, 32));
  g.add(cilindro(2.4, 3.5, azul, xEje - 8, 22.7 + 1.75, 0, 20));
  g.add(cilindro(2.3, 3.2, MAT.blanco, xEje, 26.7 + 1.6, 0, 20));

  // Brazo (horn) blanco de un solo lado.
  const brazo = new THREE.Group();
  brazo.position.set(xEje * MM, 29.9 * MM, 0);
  const formaBrazo = new THREE.Shape();
  formaBrazo.absarc(0, 0, 3.5, Math.PI / 2, Math.PI * 1.5, false);
  formaBrazo.lineTo(16, -1.8);
  formaBrazo.absarc(16, 0, 1.8, -Math.PI / 2, Math.PI / 2, false);
  formaBrazo.lineTo(0, 3.5);
  const geoBrazo = new THREE.ExtrudeGeometry(formaBrazo, { depth: 1.6, bevelEnabled: false, curveSegments: 16 });
  geoBrazo.rotateX(-Math.PI / 2);
  geoBrazo.scale(MM, MM, MM);
  brazo.add(new THREE.Mesh(geoBrazo, MAT.blanco));
  // Agujeritos del brazo.
  [7, 10, 13, 16].forEach((x) => brazo.add(cilindro(0.5, 1.8, MAT.agujero, x, 0.8, 0, 8)));
  g.add(brazo);

  // Cable plano de 3 hilos que sale por un lado hasta el conector hembra.
  const colores = { gnd: 0x6b3d1f, vcc: 0xd42a1f, senal: 0xf08a12 };
  const desdeX = -11.25, hastaX = -60, yCable = 3.2;
  const pines = {};
  ['gnd', 'vcc', 'senal'].forEach((nombre, i) => {
    const z = (i - 1) * 1.1;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(desdeX * MM, yCable * MM, z * MM),
      new THREE.Vector3((desdeX - 12) * MM, 2.2 * MM, z * MM),
      new THREE.Vector3((desdeX - 28) * MM, 1.4 * MM, (z + 4) * MM),
      new THREE.Vector3((hastaX + 14) * MM, 1.4 * MM, (z + 6) * MM),
    ]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 30, 0.55 * MM, 8),
      new THREE.MeshStandardMaterial({ color: colores[nombre], roughness: 0.5 })));
    pines[nombre] = new THREE.Vector3(hastaX * MM, 1.4 * MM, (z + 6) * MM);
  });
  // Conector negro de 3 agujeros (los cables entran por la cara −x).
  g.add(caja(14, 2.6, 7.6, MAT.plasticoNegro, hastaX + 7, 1.4, 6));
  ['gnd', 'vcc', 'senal'].forEach((n, i) => {
    const h = caja(0.2, 1, 1, MAT.agujero, hastaX - 0.05, 1.4, 6 + (i - 1) * 2.54);
    g.add(h);
    pines[n] = new THREE.Vector3((hastaX - 0.1) * MM, 1.4 * MM, (6 + (i - 1) * 2.54) * MM);
  });

  g.userData = {
    nombre: 'Servomotor SG90',
    angulo: 90,
    pines,
    /** Mueve el brazo: 0° a 180°. */
    setAngulo(grados) {
      const a = Math.max(0, Math.min(180, grados));
      g.userData.angulo = a;
      brazo.rotation.y = THREE.MathUtils.degToRad(a - 90);
    },
  };
  g.userData.setAngulo(90);
  return g;
}

// ==========================================================
// Sensor ultrasónico HC-SR04
// ==========================================================
/** De pie, con los "ojos" hacia +Z. Pines: VCC, TRIG, ECHO, GND (de izquierda a derecha). */
export function sensorUltrasonico() {
  const g = new THREE.Group();
  const yPcb = 7.5; // la placa empieza 7.5 mm arriba de la punta de los pines
  const { c, ctx } = lienzoMM(45, 20, 24);
  ctx.fillStyle = '#1d5fa8';
  ctx.fillRect(0, 0, 45, 20);
  texto(ctx, 'HC-SR04', 22.5, 9, 1.5, '#fff');
  ['Vcc', 'Trig', 'Echo', 'Gnd'].forEach((t, i) => texto(ctx, t, 22.5 + (i - 1.5) * 2.54, 16.7, 0.85, '#fff'));
  texto(ctx, 'T', 9.5, 19.2, 1.2, '#fff');
  texto(ctx, 'R', 35.5, 19.2, 1.2, '#fff');
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#d9b45a';
    ctx.beginPath(); ctx.arc(22.5 + (i - 1.5) * 2.54, 18.6, 0.75, 0, Math.PI * 2); ctx.fill();
  }
  const azulCanto = new THREE.MeshStandardMaterial({ color: 0x174d88, roughness: 0.7 });
  const frente = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.6 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(45 * MM, 20 * MM, 1.6 * MM),
    [azulCanto, azulCanto, azulCanto, azulCanto, frente, azulCanto]);
  pcb.position.y = (yPcb + 10) * MM;
  g.add(pcb);

  // Transductores (emisor y receptor).
  const { c: c2, ctx: ctx2 } = lienzoMM(16, 16, 24);
  ctx2.fillStyle = '#4a4f55'; ctx2.fillRect(0, 0, 16, 16);
  ctx2.strokeStyle = '#2c3035'; ctx2.lineWidth = 0.25;
  for (let i = 0; i < 16; i += 0.7) {
    ctx2.beginPath(); ctx2.moveTo(i, 0); ctx2.lineTo(i, 16); ctx2.stroke();
    ctx2.beginPath(); ctx2.moveTo(0, i); ctx2.lineTo(16, i); ctx2.stroke();
  }
  const malla2 = new THREE.MeshStandardMaterial({ map: texturaDe(c2), roughness: 0.8 });
  [-13, 13].forEach((x) => {
    const lata = new THREE.CylinderGeometry(8 * MM, 8 * MM, 12 * MM, 40, 1, true);
    lata.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(lata, MAT.metal);
    m.position.set(x * MM, (yPcb + 9.5) * MM, (0.8 + 6) * MM);
    const tapa = new THREE.Mesh(new THREE.CircleGeometry(7.6 * MM, 40), malla2);
    tapa.position.set(x * MM, (yPcb + 9.5) * MM, (0.8 + 11.5) * MM);
    const aro = new THREE.Mesh(new THREE.RingGeometry(7.5 * MM, 8 * MM, 40), MAT.metalOscuro);
    aro.position.set(x * MM, (yPcb + 9.5) * MM, (0.8 + 12) * MM);
    g.add(m, tapa, aro);
  });
  // Cristal (oscilador) entre los dos.
  const cristal = caja(10, 3.6, 3.4, MAT.metal, 0, yPcb + 16, 2.5);
  g.add(cristal);

  // Pines: tira negra de plástico y 4 pines hacia abajo.
  g.add(caja(10.2, 2.5, 2.5, MAT.plasticoNegro, 0, yPcb - 1.25, -2.1));
  const pinesGeo = [];
  for (let i = 0; i < 4; i++) pinesGeo.push(pata(yPcb + 2, (i - 1.5) * 2.54, -2.1, 0.64));
  g.add(cajasUnidas(pinesGeo, MAT.dorado));

  const nombres = ['VCC', 'TRIG', 'ECHO', 'GND'];
  const pines = {};
  nombres.forEach((n, i) => { pines[n] = new THREE.Vector3((i - 1.5) * 2.54 * MM, 0, -2.1 * MM); });
  g.userData = { nombre: 'Sensor ultrasónico HC-SR04', pines };
  return g;
}

// ==========================================================
// Protoboard de 400 puntos
// ==========================================================
/**
 * 30 columnas (1 a 30), filas a–e y f–j separadas por el canal central,
 * y dos pares de líneas de alimentación (arriba y abajo) de 25 agujeros.
 *
 * userData.hoyo(fila, columna) → THREE.Vector3 en la superficie.
 *    fila: 'a'..'j'  o  'sup+', 'sup-', 'inf+', 'inf-' (líneas de alimentación)
 *    columna: 1..30 (filas a–j)  o  1..25 (líneas de alimentación)
 * userData.conexion(fila, columna) → nombre del grupo de agujeros unidos por dentro.
 */
export function protoboard() {
  const g = new THREE.Group();
  const ANCHO = 83.5, LARGO = 54.5, ALTO = 8.5;
  const P = 2.54;
  const FILAS = 'abcdefghij';
  const zFila = (f) => {
    const i = FILAS.indexOf(f);
    return i < 5 ? (-5.5 + i) * P : (1.5 + (i - 5)) * P;
  };
  const zRiel = { 'sup-': -9 * P, 'sup+': -8 * P, 'inf-': 8 * P, 'inf+': 9 * P };
  const xCol = (n) => (n - 15.5) * P;
  const xRiel = (n) => { const i = n - 1; return (i + Math.floor(i / 5) - 14) * P; };

  // Serigrafía de la cara de arriba (dibujada en mm, origen en la esquina).
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 22);
  const ox = ANCHO / 2, oz = LARGO / 2;
  ctx.fillStyle = '#f4f3ee'; ctx.fillRect(0, 0, ANCHO, LARGO);
  // Canal central.
  ctx.fillStyle = '#d6d4cc'; ctx.fillRect(0, oz - 1.2, ANCHO, 2.4);
  ctx.fillStyle = '#c4c2b9'; ctx.fillRect(0, oz - 0.5, ANCHO, 1);
  // Líneas rojas y azules de las líneas de alimentación.
  const linea = (z, color) => { ctx.fillStyle = color; ctx.fillRect(ox - 14.5 * P, oz + z - 0.3, 29 * P, 0.6); };
  linea(zRiel['sup-'] - 1.45, '#1f5fd1');
  linea(zRiel['sup+'] + 1.45, '#d42a1f');
  linea(zRiel['inf-'] - 1.45, '#1f5fd1');
  linea(zRiel['inf+'] + 1.45, '#d42a1f');
  texto(ctx, '−', ox - 15.6 * P, oz + zRiel['sup-'], 3, '#1f5fd1');
  texto(ctx, '+', ox - 15.6 * P, oz + zRiel['sup+'], 3, '#d42a1f');
  texto(ctx, '−', ox - 15.6 * P, oz + zRiel['inf-'], 3, '#1f5fd1');
  texto(ctx, '+', ox - 15.6 * P, oz + zRiel['inf+'], 3, '#d42a1f');
  texto(ctx, '−', ox + 15.6 * P, oz + zRiel['sup-'], 3, '#1f5fd1');
  texto(ctx, '+', ox + 15.6 * P, oz + zRiel['sup+'], 3, '#d42a1f');
  texto(ctx, '−', ox + 15.6 * P, oz + zRiel['inf-'], 3, '#1f5fd1');
  texto(ctx, '+', ox + 15.6 * P, oz + zRiel['inf+'], 3, '#d42a1f');
  // Agujeros.
  ctx.fillStyle = '#2b2d30';
  const hoyoDib = (x, z) => ctx.fillRect(ox + x - 0.55, oz + z - 0.55, 1.1, 1.1);
  for (let n = 1; n <= 30; n++) for (const f of FILAS) hoyoDib(xCol(n), zFila(f));
  for (let n = 1; n <= 25; n++) for (const r of Object.keys(zRiel)) hoyoDib(xRiel(n), zRiel[r]);
  // Letras de las filas y números de las columnas.
  for (const f of FILAS) {
    texto(ctx, f, ox - 16.4 * P, oz + zFila(f), 1.7, '#55595f', '400');
    texto(ctx, f, ox + 16.4 * P, oz + zFila(f), 1.7, '#55595f', '400');
  }
  for (let n = 1; n <= 30; n++) {
    if (n === 1 || n % 5 === 0) {
      texto(ctx, String(n), ox + xCol(n), oz + zFila('a') - 1.55, 1.5, '#55595f', '400');
      texto(ctx, String(n), ox + xCol(n), oz + zFila('j') + 1.55, 1.5, '#55595f', '400');
    }
  }
  const tablero = placa(ANCHO, LARGO, ALTO, 0xe4e2da, c);
  tablero.position.y = (ALTO / 2) * MM;
  g.add(tablero);

  const y = ALTO * MM;

  // --- Por dentro: laminitas de metal que unen los agujeros ---
  // Se crean hasta que se piden (verPorDentro) para no gastar memoria.
  const RIELES = Object.keys(zRiel);
  const nombreGrupo = (fila, col) => (fila in zRiel ? `linea ${fila}`
    : `columna ${col} ${FILAS.indexOf(fila) < 5 ? 'a-e' : 'f-j'}`);
  let laminas = null; // { grupo: THREE.Mesh }
  const matLamina = new THREE.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0.6, roughness: 0.35 });
  const matResaltada = new THREE.MeshStandardMaterial({
    color: 0xffc21a, emissive: 0xffa000, emissiveIntensity: 0.9, metalness: 0.3, roughness: 0.4,
  });
  function crearLaminas() {
    laminas = {};
    const capa = new THREE.Group();
    const yL = (ALTO - 2.6) * MM; // centro de la laminita, debajo de la superficie
    const lamina = (ax, az, x, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ax * MM, 2.2 * MM, az * MM), matLamina);
      m.position.set(x * MM, yL, z * MM);
      capa.add(m);
      return m;
    };
    for (let n = 1; n <= 30; n++) {
      laminas[nombreGrupo('a', n)] = lamina(1.5, 4 * P + 1.6, xCol(n), (zFila('a') + zFila('e')) / 2);
      laminas[nombreGrupo('f', n)] = lamina(1.5, 4 * P + 1.6, xCol(n), (zFila('f') + zFila('j')) / 2);
    }
    RIELES.forEach((r) => {
      laminas[nombreGrupo(r, 1)] = lamina(xRiel(25) - xRiel(1) + 1.6, 1.5, (xRiel(1) + xRiel(25)) / 2, zRiel[r]);
    });
    capa.visible = false;
    g.add(capa);
    laminas._capa = capa;
  }
  const materialesTablero = Array.isArray(tablero.material) ? tablero.material : [tablero.material];

  g.userData = {
    nombre: 'Protoboard (400 puntos)',
    pines: {},
    alto: y,
    hoyo(fila, col) {
      if (fila in zRiel) {
        if (col < 1 || col > 25) throw new Error(`Columna fuera de rango en ${fila}: ${col}`);
        return new THREE.Vector3(xRiel(col) * MM, y, zRiel[fila] * MM);
      }
      if (!FILAS.includes(fila) || col < 1 || col > 30) throw new Error(`Agujero inválido: ${fila}${col}`);
      return new THREE.Vector3(xCol(col) * MM, y, zFila(fila) * MM);
    },
    conexion(fila, col) {
      return nombreGrupo(fila, col);
    },
    /** Lista de los agujeros [fila, columna] que están unidos con (fila, col), incluido él mismo. */
    unidosCon(fila, col) {
      if (fila in zRiel) return Array.from({ length: 25 }, (_, i) => [fila, i + 1]);
      const lado = FILAS.indexOf(fila) < 5 ? 'abcde' : 'fghij';
      return lado.split('').map((f) => [f, col]);
    },
    /** Todos los agujeros: [[fila, columna], ...] (300 de las columnas y 100 de las líneas). */
    agujeros() {
      const lista = [];
      for (let n = 1; n <= 30; n++) for (const f of FILAS) lista.push([f, n]);
      RIELES.forEach((r) => { for (let n = 1; n <= 25; n++) lista.push([r, n]); });
      return lista;
    },
    /**
     * Agujero más cercano a un punto (en coordenadas de la protoboard).
     * Regresa [fila, columna] o null si está a más de `radio` metros.
     */
    agujeroCercano(punto, radio = 1.4 * MM) {
      let mejor = null, dMin = radio;
      g.userData.agujeros().forEach(([f, n]) => {
        const h = g.userData.hoyo(f, n);
        const d = Math.hypot(h.x - punto.x, h.z - punto.z);
        if (d < dMin) { dMin = d; mejor = [f, n]; }
      });
      return mejor;
    },
    /** Hace la protoboard transparente y muestra las laminitas de metal de adentro. */
    verPorDentro(si) {
      if (!laminas) crearLaminas();
      laminas._capa.visible = !!si;
      materialesTablero.forEach((m) => {
        m.transparent = !!si;
        m.opacity = si ? 0.35 : 1;
        m.depthWrite = !si;
        m.needsUpdate = true;
      });
      g.userData.porDentro = !!si;
    },
    /** Pinta de amarillo las laminitas de los grupos dados (lista de nombres de conexion()). */
    resaltar(grupos = []) {
      if (!laminas) crearLaminas();
      Object.entries(laminas).forEach(([nombre, m]) => {
        if (nombre === '_capa') return;
        m.material = grupos.includes(nombre) ? matResaltada : matLamina;
      });
    },
  };
  return g;
}

// ==========================================================
// Cable dupont macho-macho entre dos puntos
// ==========================================================
export const COLORES_CABLE = {
  rojo: 0xd42a1f, negro: 0x222222, azul: 0x1f5fd1, verde: 0x1f9a3a, amarillo: 0xf2c418,
  naranja: 0xf07d12, blanco: 0xf0f0f0, cafe: 0x6b3d1f, morado: 0x7b2fbf, gris: 0x8a8a8a,
};
/**
 * @param {THREE.Vector3} desde  entrada del agujero (p. ej. pb.userData.hoyo('a', 3))
 * (op.entradaHasta: dirección en que entra la punta de `hasta`; por omisión, hacia abajo)
 * @param {THREE.Vector3} hasta
 * @param {string|number} [color='rojo']
 * @param {object} [op]
 * @param {number} [op.altura]  qué tan alto sube el arco (metros)
 * @param {number} [op.profundidad=0.003] cuánto entra la punta en el agujero
 */
export function cable(desde, hasta, color = 'rojo', op = {}) {
  const g = new THREE.Group();
  const hex = typeof color === 'number' ? color : (COLORES_CABLE[color] ?? COLORES_CABLE.rojo);
  const matForro = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.5 });
  const prof = op.profundidad ?? 3 * MM;
  const CARCASA = 12 * MM;
  const distancia = desde.distanceTo(hasta);
  const altura = op.altura ?? Math.max(10 * MM, distancia * 0.35);
  const ABAJO = new THREE.Vector3(0, -1, 0);
  // Dirección en que entra cada punta: hacia abajo (protoboard, pines del Arduino)
  // o la que diga op.entradaHasta (p. ej. el conector del servo, que tiene los hoyos de lado).
  const dirHasta = op.entradaHasta ? op.entradaHasta.clone().normalize() : ABAJO;

  // Carcasas negras y puntas metálicas en cada extremo; regresa de dónde sale el alambre.
  const extremo = (p, d) => {
    const carcasa = new THREE.Mesh(new THREE.BoxGeometry(2.5 * MM, CARCASA, 2.5 * MM), MAT.plasticoNegro);
    const punta = new THREE.Mesh(new THREE.BoxGeometry(0.64 * MM, prof + 0.6 * MM, 0.64 * MM), MAT.dorado);
    const giro = new THREE.Quaternion().setFromUnitVectors(ABAJO, d);
    carcasa.quaternion.copy(giro);
    punta.quaternion.copy(giro);
    carcasa.position.copy(p).addScaledVector(d, -(0.4 * MM + CARCASA / 2));
    punta.position.copy(p).addScaledVector(d, prof / 2 - 0.3 * MM);
    g.add(carcasa, punta);
    return p.clone().addScaledVector(d, -(0.4 * MM + CARCASA));
  };
  // Alambre forrado: sale de atrás de cada carcasa y hace un arco.
  const a = extremo(desde, ABAJO);
  const b = extremo(hasta, dirHasta);
  const arriba = Math.max(a.y, b.y) + altura;
  const controlB = dirHasta === ABAJO
    ? new THREE.Vector3(b.x, arriba, b.z)
    : b.clone().addScaledVector(dirHasta, -altura).setY(b.y + (arriba - b.y) * 0.6);
  const curva = new THREE.CubicBezierCurve3(a, new THREE.Vector3(a.x, arriba, a.z), controlB, b);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 48, 0.8 * MM, 10), matForro));
  g.userData = { nombre: 'Cable', pines: {} };
  return g;
}

// ==========================================================
// Arduino UNO (modelo genérico, sin logotipos)
// ==========================================================
/**
 * Visto desde arriba: conector USB y de corriente a la izquierda,
 * pines digitales arriba (−Z), pines de corriente y analógicos abajo (+Z).
 * Pines: D0..D13, GND (arriba), AREF, SDA, SCL, IOREF, RESET, 3.3V, 5V,
 *        GND1, GND2 (abajo), VIN, A0..A5.
 * setLedL(si) enciende el LED "L" de la placa (conectado al pin 13).
 */
export function arduinoUno() {
  const g = new THREE.Group();
  const ANCHO = 68.6, LARGO = 53.3, GROSOR = 1.6;
  const PATAS = 2.5; // separadores de goma bajo la placa
  const yArriba = PATAS + GROSOR; // cara superior de la placa (mm)
  const ALTO_HEMBRA = 8.5;
  const mil = (m) => m * 0.0254; // milésimas de pulgada → mm
  // Posiciones oficiales (en mils, origen abajo a la izquierda) → mm centrados.
  const px = (m) => mil(m) - ANCHO / 2;
  const pz = (m) => LARGO / 2 - mil(m);

  const arriba = [ // fila de arriba, y = 2000 mils
    ['SCL', 840], ['SDA', 940], ['AREF', 1040], ['GND', 1140],
    ['D13', 1240], ['D12', 1340], ['D11', 1440], ['D10', 1540], ['D9', 1640], ['D8', 1740],
    ['D7', 1900], ['D6', 2000], ['D5', 2100], ['D4', 2200], ['D3', 2300], ['D2', 2400], ['D1', 2500], ['D0', 2600],
  ];
  const abajo = [ // fila de abajo, y = 100 mils
    ['NC', 900], ['IOREF', 1000], ['RESET', 1100], ['3.3V', 1200], ['5V', 1300], ['GND1', 1400], ['GND2', 1500], ['VIN', 1600],
    ['A0', 1800], ['A1', 1900], ['A2', 2000], ['A3', 2100], ['A4', 2200], ['A5', 2300],
  ];
  const etiquetaCorta = {
    SCL: 'SCL', SDA: 'SDA', AREF: 'AREF', GND: 'GND', GND1: 'GND', GND2: 'GND', NC: '',
    D13: '13', D12: '12', D11: '~11', D10: '~10', D9: '~9', D8: '8', D7: '7', D6: '~6', D5: '~5', D4: '4',
    D3: '~3', D2: '2', D1: 'TX 1', D0: 'RX 0',
  };

  // --- Serigrafía ---
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 22);
  ctx.fillStyle = '#0a7f86'; ctx.fillRect(0, 0, ANCHO, LARGO);
  ctx.strokeStyle = '#3aa2a8'; ctx.lineWidth = 0.25; // pistas decorativas
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.moveTo(20 + i * 3, 12); ctx.lineTo(24 + i * 3, 20); ctx.lineTo(24 + i * 3, 30); ctx.stroke();
  }
  const X = (m) => mil(m), Zs = (m) => LARGO - mil(m);
  arriba.forEach(([n, m]) => {
    const t = etiquetaCorta[n] ?? n;
    ctx.save(); ctx.translate(X(m), Zs(2000) + 2.6); ctx.rotate(-Math.PI / 2);
    texto(ctx, t, 0, 0, 1.1, '#fff', '700', 'right'); ctx.restore();
  });
  abajo.forEach(([n, m]) => {
    const t = etiquetaCorta[n] ?? n;
    ctx.save(); ctx.translate(X(m), Zs(100) - 2.6); ctx.rotate(-Math.PI / 2);
    texto(ctx, t, 0, 0, 1.1, '#fff', '700', 'left'); ctx.restore();
  });
  texto(ctx, 'DIGITAL (PWM ~)', X(1900), Zs(2000) + 10, 1.8, '#fff');
  texto(ctx, 'POWER', X(1250), LARGO - 10.6, 1.8, '#fff');
  texto(ctx, 'ANALOG IN', X(2050), LARGO - 10.6, 1.8, '#fff');
  texto(ctx, 'UNO', 41, LARGO - 25, 6, '#fff', '700');
  texto(ctx, 'L', X(1000) - 2.4, Zs(1650), 1.3, '#fff');
  texto(ctx, 'TX', X(1000) - 2.4, Zs(1500), 1.3, '#fff');
  texto(ctx, 'RX', X(1000) - 2.4, Zs(1400), 1.3, '#fff');
  texto(ctx, 'ON', X(2450) + 2.6, Zs(1450), 1.3, '#fff');
  texto(ctx, 'RESET', X(250), Zs(1900) + 5, 1.2, '#fff');
  // Contorno: la esquina superior derecha de la placa real es recortada; aquí solo se insinúa.
  const pcb = placa(ANCHO, LARGO, GROSOR, 0x08666c, c);
  pcb.position.y = (PATAS + GROSOR / 2) * MM;
  g.add(pcb);
  // Patitas de goma.
  [[-30, -22], [30, -22], [-30, 22], [30, 22]].forEach(([x, z]) =>
    g.add(cilindro(1.6, PATAS, MAT.plasticoGris, x, PATAS / 2, z, 12)));

  // --- Conectores hembra (negros) ---
  const tiras = [
    [arriba.slice(0, 10), 2000], [arriba.slice(10), 2000],
    [abajo.slice(0, 8), 100], [abajo.slice(8), 100],
  ];
  const cuerposHembra = [], hoyos = [];
  tiras.forEach(([lista, my]) => {
    const x1 = px(lista[0][1]), x2 = px(lista[lista.length - 1][1]);
    cuerposHembra.push([Math.abs(x2 - x1) + 2.54, ALTO_HEMBRA, 2.54, (x1 + x2) / 2, yArriba + ALTO_HEMBRA / 2, pz(my)]);
    lista.forEach(([, m]) => hoyos.push([1, 0.1, 1, px(m), yArriba + ALTO_HEMBRA + 0.02, pz(my)]));
  });
  g.add(cajasUnidas(cuerposHembra, MAT.plasticoNegro));
  g.add(cajasUnidas(hoyos, MAT.agujero));

  const pines = {};
  [...arriba.map((p) => [...p, 2000]), ...abajo.map((p) => [...p, 100])].forEach(([n, m, my]) => {
    if (n === 'NC') return;
    pines[n] = new THREE.Vector3(px(m) * MM, (yArriba + ALTO_HEMBRA) * MM, pz(my) * MM);
  });

  // --- Conector USB tipo B y conector de corriente (jack) ---
  g.add(caja(16, 11, 12, MAT.metal, -ANCHO / 2 + 16 / 2 - 6.2, yArriba + 5.5, pz(1500)));
  g.add(caja(0.2, 6, 8, MAT.agujero, -ANCHO / 2 - 6.25, yArriba + 5.5, pz(1500)));
  g.add(caja(14, 11, 9, MAT.plasticoNegro, -ANCHO / 2 + 7 - 1.8, yArriba + 5.5, pz(330)));
  g.add(cilindro(3, 0.3, MAT.agujero, -ANCHO / 2 - 1.9, yArriba + 5.5, pz(330), 20).rotateZ(Math.PI / 2));

  // --- Microcontrolador (chip grande de 28 patitas en su base) ---
  const xChip = px(1950), zChip = pz(680);
  g.add(caja(36.5, 1.5, 8.6, MAT.plasticoGris, xChip, yArriba + 0.75, zChip));
  g.add(caja(35.6, 3.3, 7.4, MAT.chip, xChip, yArriba + 1.5 + 1.65, zChip));
  const patasChip = [];
  for (let i = 0; i < 14; i++) {
    const x = xChip + (i - 6.5) * 2.54;
    patasChip.push([0.5, 2, 0.3, x, yArriba + 2.4, zChip - 3.85], [0.5, 2, 0.3, x, yArriba + 2.4, zChip + 3.85]);
  }
  g.add(cajasUnidas(patasChip, MAT.metal));
  g.add(cilindro(0.8, 0.1, MAT.plasticoGris, xChip - 16.2, yArriba + 4.85, zChip, 12)); // muesca

  // --- Otros componentes de la placa ---
  g.add(caja(7, 1.2, 7, MAT.chip, px(1050), yArriba + 0.6, pz(1150)));          // chip USB
  g.add(caja(11.5, 3.5, 4.6, MAT.metal, px(1600), yArriba + 1.75, pz(1250)));    // cristal
  g.add(caja(6, 3.5, 6, MAT.metal, px(220), yArriba + 1.75, pz(1880)));           // botón RESET
  g.add(cilindro(1.6, 1, new THREE.MeshStandardMaterial({ color: 0xc6372e, roughness: 0.4 }), px(220), yArriba + 4, pz(1880), 16));
  g.add(cilindro(3.2, 6, MAT.plasticoGris, px(620), yArriba + 3, pz(250), 20));     // capacitores
  g.add(cilindro(3.2, 6, MAT.plasticoGris, px(300), yArriba + 3, pz(650), 20));
  g.add(caja(6.5, 2.3, 7, MAT.chip, px(700), yArriba + 1.15, pz(700)));           // regulador
  // Cabezales ICSP (2 × 3 pines macho).
  const icsp = [];
  [[2550, 1050], [700, 1650]].forEach(([mx, my]) => {
    icsp.push([5.1, 2.5, 7.6, px(mx), yArriba + 1.25, pz(my)]);
  });
  g.add(cajasUnidas(icsp, MAT.plasticoNegro));
  const pinesIcsp = [];
  [[2550, 1050], [700, 1650]].forEach(([mx, my]) => {
    for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) {
      pinesIcsp.push([0.64, 6, 0.64, px(mx) + (i - 0.5) * 2.54, yArriba + 3, pz(my) + (j - 1) * 2.54]);
    }
  });
  g.add(cajasUnidas(pinesIcsp, MAT.dorado));

  // --- LEDs de la placa (L, TX, RX, ON) ---
  const ledPlaca = (color, mx, my) => {
    const m = new THREE.MeshStandardMaterial({ color: 0xf3f0e0, emissive: color, emissiveIntensity: 0, roughness: 0.3 });
    g.add(caja(1.6, 0.8, 0.9, m, px(mx), yArriba + 0.4, pz(my)));
    return m;
  };
  const matL = ledPlaca(0xffa21a, 1000, 1650);
  ledPlaca(0xffd21a, 1000, 1500);
  ledPlaca(0xffd21a, 1000, 1400);
  const matOn = ledPlaca(0x2bff5a, 2450, 1450);
  matOn.emissiveIntensity = 1.2; // encendido siempre que la placa tiene corriente

  g.userData = {
    nombre: 'Arduino UNO',
    pines,
    /** LED "L" de la placa (está conectado al pin 13). */
    setLedL(si) { matL.emissiveIntensity = si ? 1.6 : 0; },
    /** LED "ON": prendido cuando la placa tiene corriente. */
    setEncendida(si) { matOn.emissiveIntensity = si ? 1.2 : 0; },
  };
  return g;
}

// ==========================================================
// ESP32 DevKit V1 (30 pines)
// ==========================================================
/**
 * Acostado con la antena a la derecha (+X) y el USB a la izquierda.
 * Las dos filas de pines están separadas 22.86 mm (9 agujeros):
 * en la protoboard caben en las filas b e i, cruzando el canal central.
 * Pines (punta, hacia abajo): EN, VP, VN, D34, D35, D32, D33, D25, D26, D27,
 *   D14, D12, D13, GND, VIN (fila de atrás) y D23, D22, TX0, RX0, D21, D19,
 *   D18, D5, TX2, RX2, D4, D2, D15, GND2, 3V3 (fila de enfrente).
 * setLedAzul(si) enciende el LED azul de la placa (GPIO 2).
 */
export function esp32DevKit() {
  const g = new THREE.Group();
  const LARGO = 51.5, ANCHO = 28.3, GROSOR = 1.6;
  const PIN = 6, PLASTICO = 2.5;
  const yBajo = PIN + PLASTICO;      // cara de abajo de la placa (mm)
  const yArriba = yBajo + GROSOR;
  const filaAtras = ['EN', 'VP', 'VN', 'D34', 'D35', 'D32', 'D33', 'D25', 'D26', 'D27', 'D14', 'D12', 'D13', 'GND', 'VIN'];
  const filaFrente = ['D23', 'D22', 'TX0', 'RX0', 'D21', 'D19', 'D18', 'D5', 'TX2', 'RX2', 'D4', 'D2', 'D15', 'GND2', '3V3'];
  const xPin = (i) => (7 - i) * 2.54 - 0.5; // i = 0 junto a la antena (derecha)
  const zAtras = -4.5 * 2.54, zFrente = 4.5 * 2.54;

  // --- Serigrafía ---
  const { c, ctx } = lienzoMM(LARGO, ANCHO, 22);
  ctx.fillStyle = '#1b1d22'; ctx.fillRect(0, 0, LARGO, ANCHO);
  const ox = LARGO / 2, oz = ANCHO / 2;
  const circuloPin = (x, z) => {
    ctx.fillStyle = '#d9b45a'; ctx.beginPath(); ctx.arc(ox + x, oz + z, 0.95, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#16171a'; ctx.beginPath(); ctx.arc(ox + x, oz + z, 0.45, 0, Math.PI * 2); ctx.fill();
  };
  filaAtras.forEach((n, i) => {
    circuloPin(xPin(i), zAtras);
    texto(ctx, n, ox + xPin(i), oz + zAtras - 1.75, 0.9, '#fff');
  });
  filaFrente.forEach((n, i) => {
    circuloPin(xPin(i), zFrente);
    texto(ctx, n === 'GND2' ? 'GND' : n, ox + xPin(i), oz + zFrente + 1.75, 0.9, '#fff');
  });
  texto(ctx, 'EN', 4.5, oz - 8.7, 1.1, '#fff');
  texto(ctx, 'BOOT', 4.5, oz + 8.7, 1.1, '#fff');
  texto(ctx, 'ESP32 DEVKIT', ox - 4.5, oz, 1.3, '#fff');
  const pcb = placa(LARGO, ANCHO, GROSOR, 0x101114, c);
  pcb.position.y = (yBajo + GROSOR / 2) * MM;
  g.add(pcb);

  // --- Módulo ESP32 (blindaje metálico + antena) ---
  const xMod = LARGO / 2 - 25.5 / 2 + 1.5;
  g.add(caja(25.5, 0.8, 18, MAT.plasticoNegro, xMod, yArriba + 0.4, 0));
  g.add(caja(17.6, 2.3, 16, MAT.metal, xMod - 3.3, yArriba + 0.8 + 1.15, 0));
  // Antena en zigzag (dorada) en la punta del módulo.
  const zig = [];
  for (let i = 0; i < 6; i++) zig.push([0.4, 0.05, 12, xMod + 7.5 + i * 0.9, yArriba + 0.83, 0]);
  g.add(cajasUnidas(zig, MAT.dorado));
  // Texto del blindaje.
  const { c: c3, ctx: ctx3 } = lienzoMM(17.6, 16, 24);
  ctx3.fillStyle = '#c7ccd2'; ctx3.fillRect(0, 0, 17.6, 16);
  texto(ctx3, 'ESP32', 8.8, 6.2, 2.6, '#3c4148');
  texto(ctx3, 'WiFi + Bluetooth', 8.8, 9.8, 1.5, '#3c4148', '400');
  const etiqueta = new THREE.Mesh(new THREE.PlaneGeometry(17.6 * MM, 16 * MM),
    new THREE.MeshStandardMaterial({ map: texturaDe(c3), metalness: 0.3, roughness: 0.4 }));
  etiqueta.rotation.x = -Math.PI / 2;
  etiqueta.position.set((xMod - 3.3) * MM, (yArriba + 3.12) * MM, 0);
  g.add(etiqueta);

  // --- USB, botones y otros chips ---
  g.add(caja(5.6, 2.6, 7.6, MAT.metal, -LARGO / 2 + 2.3, yArriba + 1.3, 0));
  g.add(caja(3.5, 1.5, 3, MAT.metal, -LARGO / 2 + 4.5, yArriba + 0.75, -6.5));
  g.add(caja(3.5, 1.5, 3, MAT.metal, -LARGO / 2 + 4.5, yArriba + 0.75, 6.5));
  g.add(cilindro(0.8, 0.6, MAT.plasticoNegro, -LARGO / 2 + 4.5, yArriba + 1.8, -6.5, 12));
  g.add(cilindro(0.8, 0.6, MAT.plasticoNegro, -LARGO / 2 + 4.5, yArriba + 1.8, 6.5, 12));
  g.add(caja(5, 1, 5, MAT.chip, -LARGO / 2 + 13, yArriba + 0.5, 0));     // convertidor USB
  g.add(caja(6.5, 1.6, 3.5, MAT.chip, -LARGO / 2 + 13, yArriba + 0.8, -6.6)); // regulador 3.3 V

  // LEDs de la placa: rojo (encendido) y azul (GPIO 2).
  const matRojo = new THREE.MeshStandardMaterial({ color: 0xf3e8e0, emissive: 0xff2a1a, emissiveIntensity: 1.2 });
  const matAzul = new THREE.MeshStandardMaterial({ color: 0xe8eef8, emissive: 0x2a6bff, emissiveIntensity: 0 });
  g.add(caja(1.6, 0.7, 0.9, matRojo, -LARGO / 2 + 19.5, yArriba + 0.35, 6.2));
  g.add(caja(1.6, 0.7, 0.9, matAzul, -LARGO / 2 + 19.5, yArriba + 0.35, -6.2));

  // --- Pines macho hacia abajo ---
  g.add(cajasUnidas([
    [15 * 2.54, PLASTICO, 2.54, xPin(7), PIN + PLASTICO / 2, zAtras],
    [15 * 2.54, PLASTICO, 2.54, xPin(7), PIN + PLASTICO / 2, zFrente],
  ], MAT.plasticoNegro));
  const lista = [];
  for (let i = 0; i < 15; i++) {
    lista.push(pata(yArriba + 1, xPin(i), zAtras, 0.64), pata(yArriba + 1, xPin(i), zFrente, 0.64));
  }
  g.add(cajasUnidas(lista, MAT.dorado));

  const pines = {};
  filaAtras.forEach((n, i) => { pines[n] = new THREE.Vector3(xPin(i) * MM, 0, zAtras * MM); });
  filaFrente.forEach((n, i) => { pines[n] = new THREE.Vector3(xPin(i) * MM, 0, zFrente * MM); });

  g.userData = {
    nombre: 'ESP32 DevKit V1',
    pines,
    setLedAzul(si) { matAzul.emissiveIntensity = si ? 1.6 : 0; },
  };
  return g;
}

// ==========================================================
// Pila de 9 V (de pie, con las terminales arriba)
// ==========================================================
/**
 * Medidas reales: 26.5 × 48.5 × 17.5 mm. Terminales separadas 12.7 mm:
 * la positiva (+) es la redonda pequeña y la negativa (−) la hexagonal grande.
 * Pines (encima de cada terminal): positivo y negativo.
 */
export function pila9v() {
  const g = new THREE.Group();
  const AN = 26.5, AL = 48.5, PR = 17.5;
  // Etiqueta del frente (+z) dibujada en un lienzo.
  const { c, ctx } = lienzoMM(AN, AL, 16);
  ctx.fillStyle = '#1d5fa8'; ctx.fillRect(0, 0, AN, AL);
  ctx.fillStyle = '#f2c418'; ctx.fillRect(0, AL * 0.55, AN, AL * 0.45);
  texto(ctx, '9V', AN / 2, AL * 0.3, 11, '#ffffff', '800');
  texto(ctx, 'PILA', AN / 2, AL * 0.72, 5, '#1d2a38', '700');
  texto(ctx, '+', AN * 0.28, 4, 5, '#ffffff', '700');
  texto(ctx, '−', AN * 0.75, 4, 5, '#ffffff', '700');
  const frente = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.5 });
  const lado = new THREE.MeshStandardMaterial({ color: 0x1d5fa8, roughness: 0.5 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(AN * MM, AL * MM, PR * MM),
    [lado, lado, MAT.metalOscuro, lado, frente, lado]);
  cuerpo.position.y = (AL / 2) * MM;
  g.add(cuerpo);
  // Terminales.
  const xMas = -6.35, xMenos = 6.35;
  g.add(cilindro(2.8, 3.2, MAT.metal, xMas, AL + 1.6, 0, 24));
  g.add(cilindro(4.2, 3.2, MAT.metal, xMenos, AL + 1.6, 0, 6));
  g.add(cilindro(2.6, 3.3, MAT.agujero, xMenos, AL + 1.6, 0, 6));
  g.userData = {
    nombre: 'Pila de 9 V',
    pines: {
      positivo: new THREE.Vector3(xMas * MM, (AL + 3.2) * MM, 0),
      negativo: new THREE.Vector3(xMenos * MM, (AL + 3.2) * MM, 0),
    },
  };
  return g;
}

// ==========================================================
// Sensor DHT11 en módulo de 3 pines (trae su resistencia de 10 kΩ)
// ==========================================================
/**
 * De pie, con la rejilla azul hacia +Z (como el HC-SR04).
 * Pines (de izquierda a derecha, vistos de frente): S (datos), + (VCC) y − (GND).
 */
export function dht11Modulo() {
  const g = new THREE.Group();
  const yPcb = 7.5;
  // Placa (PCB) con letras.
  const { c, ctx } = lienzoMM(22, 16, 24);
  ctx.fillStyle = '#1d5fa8'; ctx.fillRect(0, 0, 22, 16);
  texto(ctx, 'S', 11 - 2.54, 14.6, 1.6, '#fff');
  texto(ctx, '+', 11, 14.6, 1.8, '#fff');
  texto(ctx, '−', 11 + 2.54, 14.6, 1.8, '#fff');
  texto(ctx, 'DHT11', 18.2, 2.2, 1.3, '#fff');
  const canto = new THREE.MeshStandardMaterial({ color: 0x174d88, roughness: 0.7 });
  const frente = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.6 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(22 * MM, 16 * MM, 1.6 * MM), [canto, canto, canto, canto, frente, canto]);
  pcb.position.y = (yPcb + 8) * MM;
  g.add(pcb);

  // Sensor azul claro con rejilla de ventanitas.
  const { c: c2, ctx: ctx2 } = lienzoMM(12, 15.5, 24);
  ctx2.fillStyle = '#4fa3e0'; ctx2.fillRect(0, 0, 12, 15.5);
  ctx2.fillStyle = '#1b3f66';
  for (let fila = 0; fila < 6; fila++) {
    for (let col = 0; col < 4; col++) ctx2.fillRect(1.6 + col * 2.4, 1.6 + fila * 2.2, 1.5, 1.3);
  }
  const azul = new THREE.MeshStandardMaterial({ color: 0x4fa3e0, roughness: 0.55 });
  const cara = new THREE.MeshStandardMaterial({ map: texturaDe(c2), roughness: 0.55 });
  const sensor = new THREE.Mesh(new THREE.BoxGeometry(12 * MM, 15.5 * MM, 5.5 * MM), [azul, azul, azul, azul, cara, azul]);
  sensor.position.set(-3.5 * MM, (yPcb + 7.5) * MM, (0.8 + 2.75) * MM);
  g.add(sensor);
  // LED de encendido y la resistencia de 10 kΩ (pequeñitos, de adorno).
  g.add(caja(1.6, 0.8, 0.8, new THREE.MeshStandardMaterial({ color: 0xffeeee, emissive: 0xff2a1a, emissiveIntensity: 1 }), 6.5, yPcb + 12.5, 1.2));
  g.add(caja(2, 1.2, 0.8, MAT.plasticoNegro, 6.5, yPcb + 9, 1.2));

  // Tira de 3 pines hacia abajo.
  g.add(caja(7.62, 2.5, 2.5, MAT.plasticoNegro, 0, yPcb - 1.25, -2.1));
  const lista = [];
  for (let i = 0; i < 3; i++) lista.push(pata(yPcb + 2, (i - 1) * 2.54, -2.1, 0.64));
  g.add(cajasUnidas(lista, MAT.dorado));

  const pines = {};
  ['S', 'VCC', 'GND'].forEach((n, i) => { pines[n] = new THREE.Vector3((i - 1) * 2.54 * MM, 0, -2.1 * MM); });
  g.userData = { nombre: 'Sensor DHT11 (módulo)', pines };
  return g;
}

// ==========================================================
// Pantalla OLED de 0.96" (128 × 64, I2C, chip SSD1306)
// ==========================================================
/**
 * Acostada con la pantalla hacia arriba; los 4 pines salen hacia abajo en la orilla de atrás (−Z)
 * y el resto de la plaquita queda hacia enfrente (+Z).
 * Pines (de izquierda a derecha): GND, VCC, SCL y SDA.
 * setPantalla(canvas) copia un lienzo de 128 × 64 a la pantalla; setPantalla(null) la apaga.
 */
export function oledModulo() {
  const g = new THREE.Group();
  const ANCHO = 27.3, LARGO = 27.8, PIN = 6, PLASTICO = 2.5;
  const zPines = -LARGO / 2 + 1.6;
  const yPcb = PIN + PLASTICO;
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 24);
  ctx.fillStyle = '#16365e'; ctx.fillRect(0, 0, ANCHO, LARGO);
  ['GND', 'VCC', 'SCL', 'SDA'].forEach((t, i) => texto(ctx, t, ANCHO / 2 + (i - 1.5) * 2.54, 3.6, 0.85, '#fff'));
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = '#d9b45a';
    ctx.beginPath(); ctx.arc(ANCHO / 2 + (i - 1.5) * 2.54, 1.6, 0.7, 0, Math.PI * 2); ctx.fill();
  }
  const canto = new THREE.MeshStandardMaterial({ color: 0x102844, roughness: 0.7 });
  const cara = new THREE.MeshStandardMaterial({ map: texturaDe(c), roughness: 0.6 });
  const pcb = new THREE.Mesh(new THREE.BoxGeometry(ANCHO * MM, 1.2 * MM, LARGO * MM), [canto, canto, cara, canto, canto, canto]);
  pcb.position.y = (yPcb + 0.6) * MM;
  g.add(pcb);
  // Vidrio negro y, encima, la zona que se ilumina (21.7 × 10.9 mm).
  g.add(caja(26.7, 1.4, 19.3, new THREE.MeshStandardMaterial({ color: 0x0b0d10, roughness: 0.15, metalness: 0.2 }), 0, yPcb + 1.9, 3.4));
  const pantallaCanvas = document.createElement('canvas');
  pantallaCanvas.width = 128; pantallaCanvas.height = 64;
  const pctx = pantallaCanvas.getContext('2d');
  pctx.fillStyle = '#000'; pctx.fillRect(0, 0, 128, 64);
  const tex = new THREE.CanvasTexture(pantallaCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter; tex.minFilter = THREE.LinearFilter;
  const zonaActiva = new THREE.Mesh(new THREE.PlaneGeometry(21.7 * MM, 10.9 * MM),
    new THREE.MeshBasicMaterial({ map: tex }));
  zonaActiva.rotation.x = -Math.PI / 2;
  zonaActiva.position.set(0, (yPcb + 2.62) * MM, 4.4 * MM);
  g.add(zonaActiva);

  // Tira de pines hacia abajo.
  g.add(caja(4 * 2.54, PLASTICO, 2.54, MAT.plasticoNegro, 0, PIN + PLASTICO / 2, zPines));
  const lista = [];
  for (let i = 0; i < 4; i++) lista.push(pata(yPcb, (i - 1.5) * 2.54, zPines, 0.64));
  g.add(cajasUnidas(lista, MAT.dorado));

  const pines = {};
  ['GND', 'VCC', 'SCL', 'SDA'].forEach((n, i) => { pines[n] = new THREE.Vector3((i - 1.5) * 2.54 * MM, 0, zPines * MM); });
  g.userData = {
    nombre: 'Pantalla OLED 0.96"',
    pines,
    /** Copia el lienzo (128 × 64) a la pantalla, o la apaga con null. */
    setPantalla(lienzo) {
      pctx.fillStyle = '#000'; pctx.fillRect(0, 0, 128, 64);
      if (lienzo) pctx.drawImage(lienzo, 0, 0);
      tex.needsUpdate = true;
    },
  };
  return g;
}

// ==========================================================
// Lector RFID RC522 (módulo azul de 60 × 40 mm, 13.56 MHz, chip MFRC522)
// ==========================================================
/**
 * Acostado sobre la mesa con la antena hacia arriba. Los 8 pines salen hacia ARRIBA en la orilla
 * de atrás (−Z); de izquierda a derecha: SDA, SCK, MOSI, MISO, IRQ, GND, RST, 3.3V.
 * userData.pines[n] es la entrada del cable hembra: la base de plástico de la tira de pines.
 * setLeyendo(si) prende el resplandor de la antena (cuando lee una tarjeta).
 */
export function rc522Modulo() {
  const g = new THREE.Group();
  const ANCHO = 40, LARGO = 60, GROSOR = 1.6, SEPARA = 1.5; // se apoya en la mesa sobre bolitas de soldadura
  const yArriba = SEPARA + GROSOR;
  const NOMBRES = ['SDA', 'SCK', 'MOSI', 'MISO', 'IRQ', 'GND', 'RST', '3.3V'];
  const zPines = -LARGO / 2 + 2.2;
  const xPin = (i) => (i - 3.5) * 2.54;

  // Placa azul con la antena (espiras de cobre) y las letras de los pines.
  const { c, ctx } = lienzoMM(ANCHO, LARGO, 16);
  ctx.fillStyle = '#1b4fa0'; ctx.fillRect(0, 0, ANCHO, LARGO);
  ctx.strokeStyle = '#5d8fd6'; ctx.lineWidth = 0.7;
  for (let k = 0; k < 4; k++) {
    const m = 3 + k * 1.6;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(m, 18 + m - 3, ANCHO - 2 * m, LARGO - 18 - 2 * (m - 3) - 3, 3) : ctx.rect(m, 18 + m - 3, ANCHO - 2 * m, LARGO - 18 - 2 * (m - 3) - 3);
    ctx.stroke();
  }
  NOMBRES.forEach((n, i) => {
    ctx.fillStyle = '#d9b45a';
    ctx.beginPath(); ctx.arc(ANCHO / 2 + xPin(i), 2.2, 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.save();
    ctx.translate(ANCHO / 2 + xPin(i), 6.2);
    ctx.rotate(-Math.PI / 2);
    texto(ctx, n, 0, 0, 1.25, '#fff', '700', 'center');
    ctx.restore();
  });
  texto(ctx, 'RFID-RC522', ANCHO / 2, LARGO - 6, 2.6, '#e8eefc');
  const pcb = placa(ANCHO, LARGO, GROSOR, 0x163f80, c);
  pcb.position.y = (SEPARA + GROSOR / 2) * MM;
  g.add(pcb);
  // Chip, cristal y componentes pequeños (de adorno).
  g.add(caja(5, 0.9, 5, MAT.chip, 0, yArriba + 0.45, -LARGO / 2 + 14));
  g.add(caja(3.5, 1.2, 1.6, MAT.metal, 7, yArriba + 0.6, -LARGO / 2 + 13));
  const cafe = new THREE.MeshStandardMaterial({ color: 0x8a6a3a, roughness: 0.6 });
  [[-8, 12], [-6, 16], [9, 17], [-10, 18]].forEach(([x, z]) => g.add(caja(1.6, 0.8, 0.8, cafe, x, yArriba + 0.4, -LARGO / 2 + z)));
  // Resplandor de la antena cuando lee (un rectángulo azul claro casi transparente).
  const brillo = new THREE.Mesh(new THREE.PlaneGeometry(30 * MM, 36 * MM),
    new THREE.MeshBasicMaterial({ color: 0x8fd3ff, transparent: true, opacity: 0, depthWrite: false }));
  brillo.rotation.x = -Math.PI / 2;
  brillo.position.set(0, (yArriba + 0.05) * MM, 8 * MM);
  g.add(brillo);
  // Tira de 8 pines hacia arriba.
  const BASE = 2.5, LARGO_PIN = 6;
  g.add(caja(8 * 2.54, BASE, 2.54, MAT.plasticoNegro, 0, yArriba + BASE / 2, zPines));
  const lista = [];
  for (let i = 0; i < 8; i++) lista.push([0.64, LARGO_PIN + BASE, 0.64, xPin(i), yArriba + (LARGO_PIN + BASE) / 2, zPines]);
  g.add(cajasUnidas(lista, MAT.dorado));

  const pines = {};
  NOMBRES.forEach((n, i) => { pines[n] = new THREE.Vector3(xPin(i) * MM, (yArriba + BASE) * MM, zPines * MM); });
  g.userData = {
    nombre: 'Lector RFID RC522',
    pines,
    alturaAntena: yArriba * MM,
    setLeyendo(si) { brillo.material.opacity = si ? 0.45 : 0; },
  };
  return g;
}

/**
 * Tarjeta RFID: 'tarjeta' (blanca, 85.6 × 54 mm) o 'llavero' (gota azul).
 * Acostada; su centro está en el origen.
 */
export function tarjetaRfid(tipo = 'tarjeta') {
  const g = new THREE.Group();
  if (tipo === 'llavero') {
    const forma = new THREE.Shape();
    forma.absarc(0, 0, 15 * MM, Math.PI * 0.15, Math.PI * 0.85, true);
    forma.lineTo(0, 22 * MM);
    forma.closePath();
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 4 * MM, bevelEnabled: true, bevelSize: 0.8 * MM, bevelThickness: 0.8 * MM, curveSegments: 24 });
    geo.rotateX(-Math.PI / 2); // la punta de la gota (y = 22 mm del dibujo) queda hacia −z
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2f6bd6, roughness: 0.45 }));
    g.add(m);
    // Hoyito para el aro del llavero.
    const aro = new THREE.Mesh(new THREE.TorusGeometry(4 * MM, 0.8 * MM, 8, 24), MAT.metal);
    aro.rotation.x = Math.PI / 2;
    aro.position.set(0, 2.5 * MM, -22 * MM);
    g.add(aro);
    g.userData = { nombre: 'Llavero RFID' };
    return g;
  }
  const { c, ctx } = lienzoMM(85.6, 54, 8);
  ctx.fillStyle = '#f4f6f8'; ctx.fillRect(0, 0, 85.6, 54);
  ctx.strokeStyle = '#c7ced8'; ctx.lineWidth = 0.6;
  ctx.strokeRect(8, 8, 69.6, 38);
  texto(ctx, 'TARJETA RFID', 42.8, 27, 5.5, '#8a96a6');
  const t = placa(85.6, 54, 0.8, 0xe8ebef, c);
  t.position.y = 0.4 * MM;
  g.add(t);
  g.userData = { nombre: 'Tarjeta RFID' };
  return g;
}

/** Catálogo de todos los modelos (útil para el banco de componentes). */
export const CATALOGO = {
  led, resistencia, boton, potenciometro, buzzer, ldr, servomotor,
  sensorUltrasonico, protoboard, arduinoUno, esp32DevKit, pila9v, dht11Modulo, oledModulo, rc522Modulo, tarjetaRfid, ledRgb, diodo, transistorTip120, motorDC,
  lm35, driverUln2003, motorPasos, sensorHumedadSuelo, maceta, fsr, sensorPir, lcd1602I2c, joystickKy023, receptorIr, controlRemoto, tecladoMatricial, moduloRelevador, portapilas4AA,
};
