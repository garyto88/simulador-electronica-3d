// ==========================================================
// Visor 3D de la plantilla de práctica: arma el circuito completo
// (montaje) y en cada paso muestra solo las piezas que ya se pusieron.
// Las piezas nuevas del paso llevan un letrero amarillo y la cámara
// vuela hacia ellas. Campos opcionales de la práctica:
//   pasos[i].enfoque = ['pieza', ...]   qué mostrar en ese paso
//   simulacion.enfoque = ['pieza', ...] qué mostrar al simular
//   pasos[i].direccion / simulacion.direccion = [x, y, z]  desde dónde mira la cámara (si no, no cambia el ángulo)
//   encuadre = [cx, cy, cz, ancho, alto, fondo] (mm) vista inicial
// Los controles de la simulación reciben este visor como tercer dato:
//   alCambiar(valor, piezas, visor) → visor.iluminacion(0..1) oscurece el cuarto.
// ==========================================================

import { crearEscena, THREE } from './escena3d.js';
import * as M from './modelos.js';
import { crearLetreros } from './letreros.js';

export function crearVisorPractica(contenedor, def) {
  const vista = crearEscena(contenedor, { camara: def.camara || [0.02, 0.26, 0.2] });
  if (!vista) return null;

  const grupo = new THREE.Group();
  vista.scene.add(grupo);
  const piezas = def.montaje({ THREE, M, MM: M.MM });
  Object.values(piezas).forEach((p) => grupo.add(p));

  // ¿En qué paso aparece cada pieza? Las que no están en ningún paso se ven siempre.
  const aparece = {};
  def.pasos.forEach((p, i) => (p.piezas || []).forEach((n) => {
    if (!(n in piezas)) console.warn(`Paso ${i + 1}: no existe la pieza "${n}"`);
    if (!(n in aparece)) aparece[n] = i;
  }));

  // Encuadre: todo el circuito armado (o la zona que pida la práctica).
  if (def.encuadre) {
    const [cx, cy, cz, ax, ay, az] = def.encuadre; // en mm
    const zona = new THREE.Mesh(new THREE.BoxGeometry(ax * M.MM, ay * M.MM, az * M.MM));
    zona.position.set(cx * M.MM, cy * M.MM, cz * M.MM);
    vista.encuadrar(zona, 1);
    zona.geometry.dispose();
    if (vista.piso) vista.piso.position.y = new THREE.Box3().setFromObject(grupo).min.y - 0.0005;
  } else {
    vista.encuadrar(grupo, 1.05);
  }

  const letreros = crearLetreros(vista, contenedor);

  // --- Vuelo suave de la cámara hacia una zona ---
  const cajaTodo = new THREE.Box3().setFromObject(grupo);
  let quitarVuelo = null;
  /**
   * Mueve la cámara (en 0.7 s) para ver la caja completa, sin cambiar el ángulo (o desde `direccion`).
   * @param {THREE.Box3} caja
   * @param {number} [radioMin] radio mínimo en metros (para que no se acerque demasiado)
   * @param {number[]} [direccion] [x, y, z] hacia dónde queda la cámara vista desde la caja
   */
  function volarA(caja, radioMin = 0.022, direccion = null) {
    if (quitarVuelo) quitarVuelo();
    const centro = caja.getCenter(new THREE.Vector3());
    const radio = Math.max(radioMin, caja.getBoundingSphere(new THREE.Sphere()).radius);
    const fovV = THREE.MathUtils.degToRad(vista.camera.fov);
    const fovH = 2 * Math.atan(Math.tan(fovV / 2) * vista.camera.aspect);
    const dir = direccion
      ? new THREE.Vector3(...direccion).normalize()
      : vista.camera.position.clone().sub(vista.controls.target).normalize();
    let distancia = (radio * 1.25) / Math.sin(Math.min(fovV, fovH) / 2);
    if (direccion) {
      // Con dirección fija se ajusta a lo que mide la zona vista desde ahí (mejor para zonas largas y delgadas).
      const derecha = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
      const arriba = new THREE.Vector3().crossVectors(dir, derecha);
      let ancho = 0, alto = 0, fondo = 0;
      for (let i = 0; i < 8; i++) {
        const esquina = new THREE.Vector3(
          i & 1 ? caja.max.x : caja.min.x, i & 2 ? caja.max.y : caja.min.y, i & 4 ? caja.max.z : caja.min.z).sub(centro);
        ancho = Math.max(ancho, Math.abs(esquina.dot(derecha)));
        alto = Math.max(alto, Math.abs(esquina.dot(arriba)));
        fondo = Math.max(fondo, esquina.dot(dir));
      }
      distancia = fondo + 1.15 * Math.max(radioMin, ancho / Math.tan(fovH / 2), alto / Math.tan(fovV / 2));
    }
    const posFinal = centro.clone().add(dir.multiplyScalar(distancia));
    const posInicial = vista.camera.position.clone();
    const objInicial = vista.controls.target.clone();
    let t = 0;
    quitarVuelo = vista.animar((dt) => {
      t = Math.min(1, t + dt / 0.7);
      const f = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2; // suave al empezar y al terminar
      vista.camera.position.lerpVectors(posInicial, posFinal, f);
      vista.controls.target.lerpVectors(objInicial, centro, f);
      if (t >= 1) { quitarVuelo(); quitarVuelo = null; }
    });
  }
  // Si el alumno toca la escena, el vuelo se detiene.
  vista.controls.addEventListener('start', () => { if (quitarVuelo) { quitarVuelo(); quitarVuelo = null; } });
  function cajaDe(nombres) {
    const caja = new THREE.Box3();
    nombres.map((k) => piezas[k]).filter(Boolean).forEach((o) => caja.expandByObject(o));
    return caja;
  }

  // Luces de la escena (no las de los LEDs) para simular un cuarto oscuro.
  const lucesEscena = vista.scene.children.filter((o) => o.isLight).map((l) => [l, l.intensity]);
  const fondoOriginal = vista.renderer.getClearColor(new THREE.Color());
  const fondoNoche = new THREE.Color(0x0b1420);
  const fondo = new THREE.Color();
  /** f = 1: luz normal; f = 0: casi oscuro (los LEDs encendidos se notan más). */
  function iluminacion(f) {
    const k = Math.max(0, Math.min(1, f));
    lucesEscena.forEach(([l, base]) => { l.intensity = base * (0.08 + 0.92 * k * k); });
    vista.renderer.setClearColor(fondo.copy(fondoNoche).lerp(fondoOriginal, k), 1);
  }

  // Piezas con animación propia (las ondas del buzzer, por ejemplo): se llaman en cada cuadro.
  const animadas = Object.values(piezas).filter((o) => typeof o.userData?.actualizar === 'function');
  if (animadas.length) vista.animar((dt, t) => animadas.forEach((o) => o.userData.actualizar(dt, t)));

  return {
    vista,
    piezas,
    iluminacion,
    /** Vista para simular: lo que diga `simulacion.enfoque` (o todo el circuito). */
    mostrarSimulacion() {
      Object.values(piezas).forEach((o) => { o.visible = true; });
      if (def.alMostrarPaso) def.alMostrarPaso(def.pasos.length - 1, piezas); // como quedó armado
      letreros.quitar();
      const zona = def.simulacion?.enfoque ? cajaDe(def.simulacion.enfoque) : cajaTodo;
      volarA(zona.isEmpty() ? cajaTodo : zona, 0.03, def.simulacion?.direccion);
    },
    /**
     * Muestra el circuito hasta el paso `n`.
     * @param {number} n
     * @param {boolean} [conLetrero=true] poner el letrero de lo nuevo
     */
    mostrarPaso(n, conLetrero = true) {
      iluminacion(1);
      Object.entries(piezas).forEach(([nombre, obj]) => {
        obj.visible = (aparece[nombre] ?? 0) <= n;
      });
      // (Opcional) la práctica cambia algo de las piezas según el paso (p. ej. quitar un puente o jumper).
      if (def.alMostrarPaso) def.alMostrarPaso(n, piezas);
      const p = def.pasos[n];
      const nuevas = (p?.piezas || []).map((k) => piezas[k]).filter(Boolean);
      // La cámara va a lo nuevo (o a lo que diga el paso con `enfoque`); si no hay nada nuevo, a todo.
      const zona = p?.enfoque ? cajaDe(p.enfoque) : (nuevas.length && n > 0 ? cajaDe(p.piezas) : cajaTodo);
      volarA(zona.isEmpty() ? cajaTodo : zona, undefined, p?.direccion);
      if (!conLetrero || !nuevas.length || !p.nuevo) { letreros.quitar(); return; }
      const caja = new THREE.Box3();
      nuevas.forEach((o) => caja.expandByObject(o));
      const arriba = new THREE.Vector3((caja.min.x + caja.max.x) / 2, caja.max.y, (caja.min.z + caja.max.z) / 2);
      letreros.poner([{ objeto: vista.scene, punto: arriba, texto: p.nuevo, clase: 'nuevo' }]);
    },
  };
}
