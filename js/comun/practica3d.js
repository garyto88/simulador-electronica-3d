// ==========================================================
// Visor 3D de la plantilla de práctica: arma el circuito completo
// (montaje) y en cada paso muestra solo las piezas que ya se pusieron.
// Las piezas nuevas del paso llevan un letrero amarillo.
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

  return {
    vista,
    piezas,
    /**
     * Muestra el circuito hasta el paso `n`.
     * @param {number} n
     * @param {boolean} [conLetrero=true] poner el letrero de lo nuevo
     */
    mostrarPaso(n, conLetrero = true) {
      Object.entries(piezas).forEach(([nombre, obj]) => {
        obj.visible = (aparece[nombre] ?? 0) <= n;
      });
      const p = def.pasos[n];
      const nuevas = (p?.piezas || []).map((k) => piezas[k]).filter(Boolean);
      if (!conLetrero || !nuevas.length || !p.nuevo) { letreros.quitar(); return; }
      const caja = new THREE.Box3();
      nuevas.forEach((o) => caja.expandByObject(o));
      const arriba = new THREE.Vector3((caja.min.x + caja.max.x) / 2, caja.max.y, (caja.min.z + caja.max.z) / 2);
      letreros.poner([{ objeto: vista.scene, punto: arriba, texto: p.nuevo, clase: 'nuevo' }]);
    },
  };
}
