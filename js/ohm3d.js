// ==========================================================
// Circuito 3D de la Ley de Ohm, armado en la protoboard:
//   pila + → línea + de abajo → cable rojo → j10 → h10 [resistencia] h14 → g14 [LED] g15 → j15 → cable negro → línea − → pila −
// Muestra las puntas del multímetro donde se está midiendo.
// ==========================================================

import { crearEscena, THREE } from './comun/escena3d.js';
import * as M from './comun/modelos.js';
import { crearLetreros } from './comun/letreros.js';

const MM = M.MM;

/** Cable de la pila (sale de la terminal y entra en un agujero). */
function cablePila(desde, hasta, color) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const arriba = Math.max(desde.y, hasta.y) + 14 * MM;
  const curva = new THREE.CubicBezierCurve3(
    desde, new THREE.Vector3(desde.x, arriba, desde.z),
    new THREE.Vector3(hasta.x, arriba, hasta.z), hasta.clone().setY(hasta.y + 3 * MM));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 40, 0.7 * MM, 8), mat));
  const punta = new THREE.Mesh(new THREE.CylinderGeometry(0.35 * MM, 0.35 * MM, 6 * MM, 8),
    new THREE.MeshStandardMaterial({ color: 0xd9b45a, metalness: 0.5, roughness: 0.35 }));
  punta.position.copy(hasta).setY(hasta.y);
  g.add(punta);
  return g;
}

/** Punta del multímetro: un palito con mango de color, apuntando al agujero. */
function puntaMultimetro(color) {
  const g = new THREE.Group();
  const metal = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * MM, 0.45 * MM, 7 * MM, 10),
    new THREE.MeshStandardMaterial({ color: 0xd0d5db, metalness: 0.6, roughness: 0.3 }));
  metal.position.y = 3.5 * MM;
  const mango = new THREE.Mesh(new THREE.CylinderGeometry(1.1 * MM, 1.1 * MM, 15 * MM, 16),
    new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
  mango.position.y = (7 + 7.5) * MM;
  g.add(metal, mango);
  // Inclinada hacia afuera (la roja a la izquierda y la negra a la derecha), como se sostienen
  // con las dos manos, para no tapar las piezas que quedan entre las dos puntas.
  g.rotation.x = -0.3;
  g.rotation.z = color === 0xd42a1f ? 0.55 : -0.55;
  return g;
}

export function crearCircuito(contenedor) {
  const vista = crearEscena(contenedor, { camara: [-0.08, 0.3, 0.2] });
  if (!vista) return null;
  const circuito = new THREE.Group();
  vista.scene.add(circuito);

  const pb = M.protoboard();
  circuito.add(pb);
  const hoyo = (f, c) => pb.userData.hoyo(f, c); // la protoboard está en el origen del circuito

  // Pila acostada enfrente de la protoboard (etiqueta hacia arriba, terminales hacia la protoboard).
  const pila = M.pila9v();
  pila.rotation.x = -Math.PI / 2;
  pila.position.set(-28 * MM, 8.75 * MM, 84 * MM);
  circuito.add(pila);
  pila.updateMatrix();
  const terminal = (n) => pila.userData.pines[n].clone().applyMatrix4(pila.matrix);
  circuito.add(cablePila(terminal('positivo'), hoyo('inf+', 2), 0xd42a1f));
  circuito.add(cablePila(terminal('negativo'), hoyo('inf-', 3), 0x222222));

  // Cable rojo de la línea + a la columna 10; cable negro de la columna 15 a la línea −.
  const cableRojo = M.cable(hoyo('inf+', 6), hoyo('j', 10), 'rojo', { altura: 8 * MM });
  const cableNegro = M.cable(hoyo('j', 15), hoyo('inf-', 12), 'negro', { altura: 10 * MM });
  circuito.add(cableRojo, cableNegro);

  // Resistencia de h10 a h14 (o un cable en su lugar si se quita).
  const res = M.resistencia({ separacion: 4 });
  M.colocarEn(res, 'a', hoyo('h', 10), 2.5 * MM);
  const puente = M.cable(hoyo('h', 10), hoyo('h', 14), 'amarillo', { altura: 4 * MM });
  puente.visible = false;
  circuito.add(res, puente);

  // LED: ánodo (patita larga) en g14 y cátodo en g15.
  const led = M.led({ color: 'rojo' });
  led.rotation.y = Math.PI; // así el ánodo queda a la izquierda
  M.colocarEn(led, 'anodo', hoyo('g', 14), 3 * MM);
  circuito.add(led);

  // Humo cuando se quema el LED.
  const humo = new THREE.Group();
  const matHumo = new THREE.MeshBasicMaterial({ color: 0x6b6f75, transparent: true, opacity: 0.5, depthWrite: false });
  for (let k = 0; k < 6; k++) humo.add(new THREE.Mesh(new THREE.SphereGeometry(1.6 * MM, 10, 8), matHumo));
  humo.position.copy(hoyo('g', 14)).add(new THREE.Vector3(1.27 * MM, 26 * MM, 0));
  humo.visible = false;
  circuito.add(humo);
  let tHumo = -1;
  vista.animar((dt) => {
    if (tHumo < 0) return;
    tHumo += dt;
    humo.children.forEach((s, k) => {
      const f = ((tHumo * 0.8 + k / 6) % 1);
      s.position.set(Math.sin(k * 2.1 + tHumo) * 2 * MM, f * 18 * MM, Math.cos(k * 1.7) * 2 * MM);
      s.scale.setScalar(0.6 + f * 1.8);
    });
    matHumo.opacity = 0.55 * Math.max(0, 1 - tHumo / 4);
    if (tHumo > 4) { humo.visible = false; tHumo = -1; }
  });

  // Puntas del multímetro y sus letreros.
  const puntaRoja = puntaMultimetro(0xd42a1f);
  const puntaNegra = puntaMultimetro(0x1b1b1b);
  circuito.add(puntaRoja, puntaNegra);
  const letreros = crearLetreros(vista, contenedor);

  // Encuadramos solo la zona de trabajo (columnas 1 a 17 de la mitad de abajo), no toda la protoboard.
  // La pila queda a la orilla de la vista (se ven sus terminales y cables).
  const zona = new THREE.Mesh(new THREE.BoxGeometry(58 * MM, 36 * MM, 46 * MM));
  zona.position.set(-17 * MM, 17 * MM, 10 * MM);
  vista.encuadrar(zona, 0.95);
  zona.geometry.dispose();
  if (vista.piso) vista.piso.position.y = -0.0005;

  // Dónde se ponen las puntas en cada modo del multímetro.
  const PUNTOS = {
    pila: [['inf+', 1], ['inf-', 1]],
    resistencia: [['f', 10], ['f', 14]],
    led: [['i', 14], ['i', 15]],
    corriente: [['inf+', 6], ['j', 10]],
  };

  return {
    vista,
    setResistencia(ohms, bandas) {
      res.visible = ohms > 0;
      puente.visible = ohms === 0;
      if (ohms > 0) res.userData.setBandas(bandas);
    },
    setLed(brillo, quemado) {
      led.userData.setQuemado(quemado);
      if (!quemado) led.userData.setEncendido(brillo);
    },
    humo() { humo.visible = true; tHumo = 0; matHumo.opacity = 0.55; },
    /** Mueve las puntas al modo: 'pila', 'resistencia', 'led' o 'corriente'. */
    medir(modo) {
      const [r, n] = PUNTOS[modo];
      puntaRoja.position.copy(hoyo(...r));
      puntaNegra.position.copy(hoyo(...n));
      // Para medir corriente se quita el cable rojo y el multímetro queda en su lugar (en serie).
      cableRojo.visible = modo !== 'corriente';
      letreros.poner([
        { objeto: puntaRoja, punto: new THREE.Vector3(0, 22 * MM, 0), texto: 'Punta roja' },
        { objeto: puntaNegra, punto: new THREE.Vector3(0, 22 * MM, 0), texto: 'Punta negra (COM)' },
      ]);
    },
  };
}
