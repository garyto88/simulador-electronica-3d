// ==========================================================
// Resistencia grande en 3D para la página del código de colores.
// Letreros arriba de cada banda: 1, 2, × y ±.
// ==========================================================

import { crearEscena, THREE } from './comun/escena3d.js';
import { resistencia, MM } from './comun/modelos.js';
import { crearLetreros } from './comun/letreros.js';
import { CORTO_BANDA } from './resistencias-logica.js';

export function crearResistencia3D(contenedor, bandas) {
  const vista = crearEscena(contenedor, { camara: [0, 0.06, 0.3] });
  if (!vista) return null;
  // Resistencia vista de frente: bandas de izquierda a derecha, patitas hacia abajo.
  const r = resistencia({ bandas, separacion: 5 });
  vista.scene.add(r);
  // Encuadramos el cuerpo y los letreros (no las patitas) para que las bandas se vean grandes.
  const caja = new THREE.Box3().setFromObject(r);
  const yBandas = r.userData.posBandas[0].y;
  const guia = new THREE.Mesh(new THREE.BoxGeometry(6.8 * MM, 6.5 * MM, 3 * MM));
  guia.position.set(0, yBandas + 0.6 * MM, 0);
  vista.encuadrar(guia, 1.0);
  guia.geometry.dispose();
  if (vista.piso) vista.piso.position.y = caja.min.y - 0.0005;

  const letreros = crearLetreros(vista, contenedor);
  let seleccion = 0;
  function ponerLetreros() {
    letreros.poner(r.userData.posBandas.map((p, i) => ({
      objeto: r,
      punto: p,
      fin: p.clone().setY(p.y + 3.2 * MM),
      texto: CORTO_BANDA[i],
      clase: i === seleccion ? 'banda-sel' : 'banda',
    })));
  }
  ponerLetreros();

  return {
    vista,
    setBandas(lista) { r.userData.setBandas(lista); },
    seleccionar(i) { seleccion = i; ponerLetreros(); },
  };
}
