// ==========================================================
// Visor 3D del banco de componentes.
// Muestra un modelo de js/comun/modelos.js, dibuja letreros
// junto a sus patitas y lo pone a funcionar con "Probar".
// Se carga aparte (import dinámico) para que la ficha funcione
// aunque three.js no cargue.
// ==========================================================

import { crearEscena, THREE } from './comun/escena3d.js';
import * as M from './comun/modelos.js';
import { crearLetreros } from './comun/letreros.js';
import { textoOhms } from './comun/colores-resistencia.js';

const VALORES_RESISTENCIA = [
  ['rojo', 'rojo', 'café', 'dorado'],
  ['café', 'negro', 'rojo', 'dorado'],
  ['café', 'negro', 'naranja', 'dorado'],
  ['naranja', 'naranja', 'café', 'dorado'],
];
const POSICIONES_POT = [0, 0.25, 0.5, 0.75, 1];
const ANGULOS_SERVO = [0, 90, 180];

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

  // Letreros de las patitas (js/comun/letreros.js).
  const capaLetreros = crearLetreros(vista, contenedor);

  let modelo = null;
  let letreros = [];
  let fichaActual = null;
  let quitarAnimacion = null;
  let paso = 0;
  let marcas = [];          // aros de la pestaña Pines
  let conLetreros = true;   // botón "Nombres de patitas"
  let quitarLatido = null;

  function quitarMarcas() {
    if (quitarLatido) quitarLatido();
    quitarLatido = null;
    marcas.forEach((m) => { m.parent?.remove(m); m.geometry.dispose(); m.material.dispose(); });
    marcas = [];
  }

  function detener() {
    if (quitarAnimacion) quitarAnimacion();
    quitarAnimacion = null;
  }

  function hacerLetreros(ficha) {
    letreros = [];
    (ficha.letreros || []).forEach((l) => {
      let pin;
      if (l.hoyo) pin = modelo.userData.hoyo(l.hoyo[0], l.hoyo[1]);
      else if (modelo.userData.pines?.[l.pin]) pin = modelo.userData.pines[l.pin].clone();
      if (!pin) return;
      letreros.push({
        objeto: modelo, punto: pin, texto: l.texto,
        fin: pin.clone().add(new THREE.Vector3(...l.d).multiplyScalar(M.MM)),
      });
    });
    capaLetreros.poner(letreros);
  }

  function quitarModelo() {
    detener();
    quitarMarcas();
    if (!modelo) return;
    vista.scene.remove(modelo);
    liberar(modelo);
    modelo = null;
    capaLetreros.quitar();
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

    /**
     * Marca unos pines del modelo (pestaña Pines): un aro que late en cada uno y su letrero resaltado.
     * @param {Array<string|{hoyo: [string, number]}>|null} pines  null = quitar la marca y volver a todos los letreros
     * @param {string} [nombre]  texto del letrero si la ficha no trae uno para ese pin
     */
    resaltar(pines, nombre = '') {
      quitarMarcas();
      if (!modelo) return;
      if (!pines) { capaLetreros.poner(letreros); capaLetreros.setVisible(conLetreros); return; }
      const puntos = pines.map((p) => {
        if (p && p.hoyo) return { punto: modelo.userData.hoyo(p.hoyo[0], p.hoyo[1]), clave: p.hoyo.join('') };
        const v = modelo.userData.pines?.[p];
        return v ? { punto: v.clone(), clave: p } : null;
      }).filter(Boolean);
      if (!puntos.length) { capaLetreros.poner(letreros); capaLetreros.setVisible(conLetreros); return; }
      // Aro que late en cada pin (crece y se desvanece).
      const tam = 1.5; // mm: más o menos medio paso entre pines (2.54 mm), para no tapar a los vecinos
      puntos.forEach(({ punto }) => {
        const aro = new THREE.Mesh(new THREE.TorusGeometry(tam * M.MM, 0.45 * M.MM, 8, 32),
          new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, depthTest: false }));
        aro.rotation.x = Math.PI / 2;
        aro.position.copy(punto);
        aro.renderOrder = 10;
        modelo.add(aro);
        marcas.push(aro);
      });
      quitarLatido = vista.animar((dt, t) => {
        const f = (t * 1.5) % 1;
        marcas.forEach((m) => { m.scale.setScalar(1 + f * 0.8); m.material.opacity = 1 - f * 0.7; });
      });
      // Letrero: con un solo pin, el de la ficha (si hay) o el nombre; con varios, uno solo con el nombre del grupo.
      const { punto, clave } = puntos[0];
      const l = puntos.length === 1
        ? (fichaActual.letreros || []).find((x) => (x.pin && x.pin === clave) || (x.hoyo && x.hoyo.join('') === clave))
        : null;
      const d = l ? l.d : [0, 12, 0];
      const elegidos = [{ objeto: modelo, punto, texto: l ? l.texto : nombre, clase: 'resaltado', fin: punto.clone().add(new THREE.Vector3(...d).multiplyScalar(M.MM)) }];
      capaLetreros.poner(elegidos);
      capaLetreros.setVisible(true);
    },

    /** Muestra u oculta los nombres de las patitas. */
    setLetreros(si) {
      conLetreros = si;
      capaLetreros.setVisible(si);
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
