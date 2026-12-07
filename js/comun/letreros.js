// ==========================================================
// Letreros HTML encima de una escena 3D.
// Cada letrero apunta a un punto de un objeto 3D (por ejemplo,
// la punta de una patita) y se une a él con una línea.
// En cada cuadro se calcula dónde cae ese punto en la pantalla y,
// si dos letreros se enciman, se separan hacia arriba y abajo.
//
// Uso:
//   import { crearLetreros } from './js/comun/letreros.js';
//   const letreros = crearLetreros(vista, contenedor);
//   letreros.poner([
//     { objeto: led, punto: led.userData.pines.anodo, fin: otroPunto, texto: 'Ánodo (+)' },
//   ]);
//   letreros.setVisible(false);
//
// `punto` y `fin` están en coordenadas del `objeto`.
// Si no hay `fin`, el letrero va encima del punto.
// `clase` (opcional) agrega una clase CSS al letrero (p. ej. 'marca-1').
// ==========================================================

import * as THREE from 'three';

const SVG = 'http://www.w3.org/2000/svg';

/**
 * @param {object} vista       la vista que regresa crearEscena()
 * @param {HTMLElement} contenedor el mismo contenedor de la escena
 * @param {object} [op]
 * @param {number} [op.margenAbajo=58] espacio libre abajo (para el botón "Centrar vista")
 */
export function crearLetreros(vista, contenedor, op = {}) {
  const margenAbajo = op.margenAbajo ?? 58;
  const capa = document.createElement('div');
  capa.className = 'capa-letreros';
  const lienzo = document.createElementNS(SVG, 'svg');
  lienzo.setAttribute('aria-hidden', 'true');
  capa.append(lienzo);
  contenedor.append(capa);

  let lista = [];
  let visibles = true;
  const v = new THREE.Vector3();

  function aPantalla(objeto, p, W, H) {
    v.copy(p).applyMatrix4(objeto.matrixWorld).project(vista.camera);
    return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H, atras: v.z > 1 };
  }

  function acomodar() {
    if (!lista.length || !visibles) { capa.hidden = true; return; }
    capa.hidden = false;
    const W = contenedor.clientWidth, H = contenedor.clientHeight;
    lista.forEach((l) => {
      l.objeto.updateWorldMatrix(true, false);
      l.p = aPantalla(l.objeto, l.punto, W, H);
      const q = l.fin ? aPantalla(l.objeto, l.fin, W, H) : { x: l.p.x, y: l.p.y - 26 };
      l.w = l.div.offsetWidth; l.h = l.div.offsetHeight;
      l.x = q.x - l.w / 2; l.y = q.y - l.h / 2;
    });
    // Separar los que se enciman.
    for (let vuelta = 0; vuelta < 12; vuelta++) {
      let movido = false;
      for (let i = 0; i < lista.length; i++) {
        for (let j = i + 1; j < lista.length; j++) {
          const a = lista[i], b = lista[j];
          const sx = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const sy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (sx > -4 && sy > -3) {
            const empuje = (sy + 3) / 2;
            if (a.y <= b.y) { a.y -= empuje; b.y += empuje; } else { a.y += empuje; b.y -= empuje; }
            movido = true;
          }
        }
      }
      if (!movido) break;
    }
    // Dibujar letreros (dentro de la escena) y líneas hasta su punto.
    let lineas = '';
    lista.forEach((l) => {
      const x = Math.max(2, Math.min(W - l.w - 2, l.x));
      const y = Math.max(2, Math.min(H - l.h - margenAbajo, l.y));
      l.div.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      l.div.hidden = l.p.atras;
      if (l.p.atras) return;
      const cx = Math.max(x, Math.min(x + l.w, l.p.x));
      const cy = Math.max(y, Math.min(y + l.h, l.p.y));
      lineas += `<line x1="${l.p.x.toFixed(1)}" y1="${l.p.y.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}"/>`
        + `<circle cx="${l.p.x.toFixed(1)}" cy="${l.p.y.toFixed(1)}" r="2.5"/>`;
    });
    lienzo.setAttribute('viewBox', `0 0 ${W} ${H}`);
    lienzo.innerHTML = lineas;
  }

  // Se acomodan justo después de dibujar el 3D, con la misma cámara.
  const dibujar = vista.renderer.render.bind(vista.renderer);
  vista.renderer.render = (escena, camara) => {
    dibujar(escena, camara);
    acomodar();
  };

  return {
    /** Cambia todos los letreros. */
    poner(nuevos) {
      lista.forEach((l) => l.div.remove());
      lista = nuevos.map((n) => {
        const div = document.createElement('div');
        div.className = 'letrero-3d' + (n.clase ? ` ${n.clase}` : '');
        div.textContent = n.texto;
        capa.append(div);
        return { objeto: n.objeto, punto: n.punto.clone(), fin: n.fin ? n.fin.clone() : null, div };
      });
    },
    /** Quita todos los letreros. */
    quitar() { this.poner([]); },
    setVisible(si) { visibles = !!si; },
  };
}
