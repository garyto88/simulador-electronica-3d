// ==========================================================
// Visor 3D del banco de componentes.
// Muestra un modelo de js/comun/modelos.js, dibuja letreros
// junto a sus patitas y lo pone a funcionar con "Probar".
// Se carga aparte (import dinámico) para que la ficha funcione
// aunque three.js no cargue.
// ==========================================================

import { crearEscena, THREE } from './comun/escena3d.js';
import * as M from './comun/modelos.js';

const VALORES_RESISTENCIA = [
  ['rojo', 'rojo', 'café', 'dorado'],
  ['café', 'negro', 'rojo', 'dorado'],
  ['café', 'negro', 'naranja', 'dorado'],
  ['naranja', 'naranja', 'café', 'dorado'],
];
const POSICIONES_POT = [0, 0.25, 0.5, 0.75, 1];
const ANGULOS_SERVO = [0, 90, 180];

/** Escribe un valor en ohms como lo dice el maestro: 220 Ω, 1 kΩ, 10 kΩ. */
export function textoOhms(ohms) {
  if (ohms >= 1e6) return `${+(ohms / 1e6).toFixed(2)} MΩ`;
  if (ohms >= 1e3) return `${+(ohms / 1e3).toFixed(2)} kΩ`;
  return `${+ohms.toFixed(2)} Ω`;
}

/** Tres cables dupont acostados, para mostrar en el banco. */
function juegoDeCables() {
  const g = new THREE.Group();
  const v = (x, z) => new THREE.Vector3(x * M.MM, 0, z * M.MM);
  g.add(M.cable(v(-22, -6), v(22, -6), 'rojo', { altura: 14 * M.MM }));
  g.add(M.cable(v(-22, 0), v(22, 0), 'negro', { altura: 11 * M.MM }));
  g.add(M.cable(v(-22, 6), v(22, 6), 'amarillo', { altura: 8 * M.MM }));
  g.userData = { nombre: 'Cables dupont', pines: {} };
  return g;
}

function crearModelo(ficha) {
  switch (ficha.modelo) {
    case 'led': return M.led({ color: 'rojo' });
    case 'resistencia': return M.resistencia({ bandas: VALORES_RESISTENCIA[0] });
    case 'cable': return juegoDeCables();
    default: return M.CATALOGO[ficha.modelo]();
  }
}

function liberar(objeto) {
  objeto.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
        if (m.map) m.map.dispose();
      });
    }
  });
}

/**
 * Crea el visor dentro de `contenedor`.
 * @returns {object|null} null si el equipo no puede dibujar 3D
 */
export function crearVisor(contenedor) {
  const vista = crearEscena(contenedor, { autoGiro: true });
  if (!vista) return null;

  // --- Letreros HTML encima del 3D (nítidos y más grandes en modo proyector) ---
  // Cada cuadro se calcula dónde cae cada patita en la pantalla y, si dos
  // letreros se enciman, se separan. Una línea une cada letrero con su patita.
  const SVG = 'http://www.w3.org/2000/svg';
  const capa = document.createElement('div');
  capa.className = 'capa-letreros';
  const lienzoLineas = document.createElementNS(SVG, 'svg');
  lienzoLineas.setAttribute('aria-hidden', 'true');
  capa.append(lienzoLineas);
  contenedor.append(capa);
  const punto = new THREE.Vector3();

  function acomodarLetreros() {
    if (!letreros.length || !letrerosVisibles) { capa.hidden = true; return; }
    capa.hidden = false;
    const W = contenedor.clientWidth, H = contenedor.clientHeight;
    modelo.updateWorldMatrix(true, false);
    const aPantalla = (v) => {
      punto.copy(v).applyMatrix4(modelo.matrixWorld).project(vista.camera);
      return { x: (punto.x + 1) / 2 * W, y: (1 - punto.y) / 2 * H, atras: punto.z > 1 };
    };
    // Posición deseada de cada letrero.
    letreros.forEach((l) => {
      l.p = aPantalla(l.pin);
      const q = aPantalla(l.fin);
      l.w = l.div.offsetWidth; l.h = l.div.offsetHeight;
      l.x = q.x - l.w / 2; l.y = q.y - l.h / 2;
    });
    // Separar los que se enciman (empujando hacia arriba y hacia abajo).
    for (let vuelta = 0; vuelta < 12; vuelta++) {
      let movido = false;
      for (let i = 0; i < letreros.length; i++) {
        for (let j = i + 1; j < letreros.length; j++) {
          const a = letreros[i], b = letreros[j];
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
    // Dibujar: letreros dentro de la escena y líneas hasta las patitas.
    let lineas = '';
    letreros.forEach((l) => {
      const x = Math.max(2, Math.min(W - l.w - 2, l.x));
      // Abajo se deja libre el botón "Centrar vista".
      const y = Math.max(2, Math.min(H - l.h - 58, l.y));
      l.div.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      l.div.hidden = l.p.atras;
      if (l.p.atras) return;
      const cx = Math.max(x, Math.min(x + l.w, l.p.x));
      const cy = Math.max(y, Math.min(y + l.h, l.p.y));
      lineas += `<line x1="${l.p.x.toFixed(1)}" y1="${l.p.y.toFixed(1)}" x2="${cx.toFixed(1)}" y2="${cy.toFixed(1)}"/>`
        + `<circle cx="${l.p.x.toFixed(1)}" cy="${l.p.y.toFixed(1)}" r="2.5"/>`;
    });
    lienzoLineas.setAttribute('viewBox', `0 0 ${W} ${H}`);
    lienzoLineas.innerHTML = lineas;
  }

  // Los letreros se acomodan justo después de dibujar el 3D, con la misma cámara.
  const dibujar = vista.renderer.render.bind(vista.renderer);
  vista.renderer.render = (escena, camara) => {
    dibujar(escena, camara);
    if (modelo) acomodarLetreros();
  };

  let modelo = null;
  let letreros = [];
  let fichaActual = null;
  let quitarAnimacion = null;
  let paso = 0;
  let letrerosVisibles = true;

  function detener() {
    if (quitarAnimacion) quitarAnimacion();
    quitarAnimacion = null;
  }

  function hacerLetreros(ficha) {
    capa.querySelectorAll('.letrero-3d').forEach((d) => d.remove());
    letreros = [];
    (ficha.letreros || []).forEach((l) => {
      let pin;
      if (l.hoyo) pin = modelo.userData.hoyo(l.hoyo[0], l.hoyo[1]);
      else if (modelo.userData.pines?.[l.pin]) pin = modelo.userData.pines[l.pin].clone();
      if (!pin) return;
      const div = document.createElement('div');
      div.className = 'letrero-3d';
      div.textContent = l.texto;
      capa.append(div);
      letreros.push({ pin, fin: pin.clone().add(new THREE.Vector3(...l.d).multiplyScalar(M.MM)), div });
    });
  }

  function quitarModelo() {
    detener();
    if (!modelo) return;
    vista.scene.remove(modelo);
    liberar(modelo);
    modelo = null;
  }

  return {
    vista,

    /** Cambia el modelo por el de la ficha. */
    mostrar(ficha) {
      quitarModelo();
      fichaActual = ficha;
      paso = 0;
      modelo = crearModelo(ficha);
      vista.scene.add(modelo);
      hacerLetreros(ficha);
      vista.controls.autoRotate = true;
      // El encuadre incluye los letreros, para que no se salgan de la escena.
      const cajaPieza = new THREE.Box3().setFromObject(modelo);
      let guia = null;
      if (letreros.length) {
        guia = new THREE.Points(new THREE.BufferGeometry().setFromPoints(letreros.map((l) => l.fin)));
        guia.visible = false;
        modelo.add(guia);
      }
      vista.encuadrar(modelo, letreros.length ? 1.25 : 1.2);
      if (guia) { modelo.remove(guia); guia.geometry.dispose(); }
      // El piso queda debajo de la pieza (no debajo de los letreros).
      if (vista.piso) vista.piso.position.y = cajaPieza.min.y - 0.0005;
      contenedor.querySelector('canvas')?.setAttribute('aria-label', `Modelo 3D: ${ficha.nombre}`);
    },

    /** Muestra u oculta los nombres de las patitas. */
    setLetreros(si) {
      letrerosVisibles = !!si;
    },

    /**
     * Pone a funcionar el componente.
     * @returns {string} texto que explica lo que pasó
     */
    probar() {
      if (!modelo || !fichaActual) return '';
      const u = modelo.userData;
      detener();
      paso += 1;
      switch (fichaActual.id) {
        case 'led': {
          const enc = paso % 2 === 1;
          u.setEncendido(enc);
          return enc ? 'LED encendido: la corriente entra por el ánodo (+) y sale por el cátodo (−).'
            : 'LED apagado.';
        }
        case 'resistencia': {
          const bandas = VALORES_RESISTENCIA[paso % VALORES_RESISTENCIA.length];
          u.setBandas(bandas);
          const v = M.valorResistencia(bandas);
          return `${textoOhms(v.ohms)} ±${v.tolerancia}% → ${bandas.join(', ')}.`;
        }
        case 'boton': {
          const si = paso % 2 === 1;
          u.setPresionado(si);
          return si ? 'Presionado: el lado A queda unido con el lado B.'
            : 'Suelto: A y B están separados.';
        }
        case 'potenciometro': {
          const desde = u.giro;
          const hasta = POSICIONES_POT[paso % POSICIONES_POT.length];
          let t0 = null;
          quitarAnimacion = vista.animar((dt, t) => {
            if (t0 === null) t0 = t;
            const f = Math.min(1, (t - t0) / 0.6);
            u.setGiro(desde + (hasta - desde) * f);
            if (f >= 1) detener();
          });
          return `Perilla al ${Math.round(hasta * 100)}% → analogRead(A0) da cerca de ${Math.round(hasta * 1023)}.`;
        }
        case 'buzzer': {
          const si = paso % 2 === 1;
          u.setSonando(si);
          if (si) quitarAnimacion = vista.animar((dt, t) => u.actualizar(dt, t));
          return si ? 'Sonando (en el 3D ves las ondas de sonido).' : 'En silencio.';
        }
        case 'servo': {
          const desde = u.angulo;
          const hasta = ANGULOS_SERVO[paso % ANGULOS_SERVO.length];
          let t0 = null;
          quitarAnimacion = vista.animar((dt, t) => {
            if (t0 === null) t0 = t;
            const f = Math.min(1, (t - t0) / 0.8);
            u.setAngulo(desde + (hasta - desde) * f);
            if (f >= 1) detener();
          });
          return `miServo.write(${hasta}); → el brazo va a ${hasta}°.`;
        }
        case 'arduino':
        case 'esp32': {
          const fijar = fichaActual.id === 'arduino' ? u.setLedL : u.setLedAzul;
          if (paso % 2 === 0) { fijar(false); return 'Parpadeo detenido.'; }
          quitarAnimacion = vista.animar((dt, t) => fijar(Math.floor(t * 2) % 2 === 0));
          return fichaActual.id === 'arduino'
            ? 'El LED "L" (pin 13) parpadea, como en el programa Blink.'
            : 'El LED azul (GPIO 2) parpadea, como en el programa Blink.';
        }
        default:
          return '';
      }
    },
  };
}
