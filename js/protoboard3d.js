// ==========================================================
// Protoboard 3D para "La protoboard por dentro".
// Se puede tocar un agujero, ver la protoboard transparente
// con sus laminitas de metal y marcar puntos 1 y 2.
// ==========================================================

import { crearEscena, THREE } from './comun/escena3d.js';
import { protoboard, MM } from './comun/modelos.js';
import { crearLetreros } from './comun/letreros.js';

const MAT_PUNTO = new THREE.MeshBasicMaterial({ color: 0xffb000 });
const MAT_MARCA = {
  1: new THREE.MeshStandardMaterial({ color: 0x1f6fd1, emissive: 0x0b3d8a, emissiveIntensity: 0.6 }),
  2: new THREE.MeshStandardMaterial({ color: 0xd42a1f, emissive: 0x7a1008, emissiveIntensity: 0.6 }),
  sel: new THREE.MeshStandardMaterial({ color: 0x14202e }),
};
const GEO_PUNTO = new THREE.CylinderGeometry(1.1 * MM, 1.1 * MM, 0.5 * MM, 20);
const GEO_MARCA = new THREE.CylinderGeometry(0.55 * MM, 0.55 * MM, 9 * MM, 12);

/**
 * @param {HTMLElement} contenedor
 * @param {(agujero: [string, number] | null) => void} alTocar se llama al tocar la protoboard
 * @returns {object|null}
 */
export function crearTablero(contenedor, alTocar) {
  const vista = crearEscena(contenedor, { camara: [0, 0.32, 0.2] });
  if (!vista) return null;

  const pb = protoboard();
  vista.scene.add(pb);
  vista.encuadrar(pb, 1.02);

  const letreros = crearLetreros(vista, contenedor);
  const puntos = new THREE.Group();   // puntos amarillos: agujeros unidos
  const marcas = new THREE.Group();   // "patitas" 1 y 2 o el agujero tocado
  pb.add(puntos, marcas);

  // --- Tocar un agujero (un toque corto; arrastrar sigue girando la vista) ---
  const raycaster = new THREE.Raycaster();
  const lienzo = vista.renderer.domElement;
  let inicio = null;
  lienzo.addEventListener('pointerdown', (e) => {
    inicio = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  lienzo.addEventListener('pointerup', (e) => {
    if (!inicio) return;
    const movio = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y);
    const tardo = performance.now() - inicio.t;
    inicio = null;
    if (movio > 8 || tardo > 600 || !alTocar) return;
    const r = lienzo.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, vista.camera);
    const golpe = raycaster.intersectObject(pb, true).find((g) => !puntos.children.includes(g.object));
    if (!golpe) { alTocar(null); return; }
    const local = pb.worldToLocal(golpe.point.clone());
    // 1.8 mm cubre todo el espacio entre agujeros; en celular el dedo es grande: 2.2 mm.
    const radio = (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 2.2 * MM : 1.8 * MM;
    alTocar(pb.userData.agujeroCercano(local, radio));
  });

  function vaciar(grupo) {
    while (grupo.children.length) grupo.remove(grupo.children[0]);
  }

  /** Pone puntos amarillos en todos los agujeros de los grupos dados. */
  function ponerPuntos(agujeros) {
    vaciar(puntos);
    agujeros.forEach(([f, n]) => {
      const m = new THREE.Mesh(GEO_PUNTO, MAT_PUNTO);
      m.position.copy(pb.userData.hoyo(f, n));
      m.position.y += 0.3 * MM;
      puntos.add(m);
    });
  }

  /** Clava una "patita" (barrita de color) en un agujero. */
  function ponerMarca(f, n, tipo) {
    const m = new THREE.Mesh(GEO_MARCA, MAT_MARCA[tipo]);
    m.position.copy(pb.userData.hoyo(f, n));
    m.position.y += 2.5 * MM; // 2 mm adentro y el resto afuera
    marcas.add(m);
    return m;
  }

  return {
    vista,
    protoboard: pb,

    verPorDentro(si) { pb.userData.verPorDentro(si); },

    /** Modo Explorar: marca el agujero tocado y todos los que están unidos con él. */
    seleccionar(agujero) {
      vaciar(marcas);
      letreros.quitar();
      if (!agujero) { ponerPuntos([]); pb.userData.resaltar([]); return; }
      const [f, n] = agujero;
      ponerPuntos(pb.userData.unidosCon(f, n));
      pb.userData.resaltar([pb.userData.conexion(f, n)]);
      ponerMarca(f, n, 'sel');
      const h = pb.userData.hoyo(f, n);
      letreros.poner([{ objeto: pb, punto: h.clone().setY(h.y + 7 * MM), texto: 'Aquí' }]);
    },

    /** Modo Ejercicio: clava las patitas 1 y 2 y les pone su número. */
    marcarPuntos(par) {
      vaciar(marcas);
      ponerPuntos([]);
      pb.userData.resaltar([]);
      const lista = par.map(([f, n], i) => {
        ponerMarca(f, n, i + 1);
        const h = pb.userData.hoyo(f, n);
        return { objeto: pb, punto: h.clone().setY(h.y + 7 * MM), texto: String(i + 1), clase: `marca-${i + 1}` };
      });
      letreros.poner(lista);
    },

    /** Después de contestar: enseña las laminitas y los agujeros unidos a cada punto. */
    revelar(par) {
      const agujeros = [];
      const grupos = [];
      par.forEach(([f, n]) => {
        agujeros.push(...pb.userData.unidosCon(f, n));
        grupos.push(pb.userData.conexion(f, n));
      });
      ponerPuntos(agujeros);
      pb.userData.resaltar(grupos);
    },
  };
}
