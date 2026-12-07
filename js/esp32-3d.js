// ==========================================================
// Vista 3D de "Conoce el ESP32": la placa DevKit V1 y letreros sobre los pines de cada grupo.
// ==========================================================
import { crearEscena, THREE } from './comun/escena3d.js';
import * as M from './comun/modelos.js';
import { crearLetreros } from './comun/letreros.js';

const ALTO_PLACA = 10.1; // mm: cara de arriba de la placa (ahí se ven los nombres de los pines)

export function crearVistaEsp32(contenedor) {
  const vista = crearEscena(contenedor, { camara: [0, 0.2, 0.06] });
  if (!vista) return null;
  const placa = M.esp32DevKit();
  // De pie, como un diagrama de pines: antena arriba, USB abajo y una fila de pines a cada lado.
  // Así los letreros quedan a la izquierda y a la derecha sin encimarse.
  placa.rotation.y = Math.PI / 2;
  vista.scene.add(placa);
  vista.encuadrar(placa, 1.12);
  const letreros = crearLetreros(vista, contenedor);

  let parpadeo = null;
  return {
    /**
     * Pone un letrero en cada pin de la lista.
     * @param {{pin: string, texto: string}[]} lista
     * @param {string} [clase] clase CSS del color del grupo
     */
    marcar(lista, clase) {
      letreros.poner(lista.map(({ pin, texto }) => {
        const p = placa.userData.pines[pin];
        const punto = new THREE.Vector3(p.x, ALTO_PLACA * M.MM, p.z);
        // Cada fila manda sus letreros hacia su lado (izquierda o derecha en la pantalla).
        const fin = punto.clone().add(new THREE.Vector3(0, 2 * M.MM, Math.sign(p.z) * 12 * M.MM));
        return { objeto: placa, punto, fin, texto, clase: `pin-esp32 ${clase || ''}` };
      }));
    },
    quitar() { letreros.quitar(); },
    /** Hace parpadear el LED azul (GPIO 2) o lo apaga. */
    parpadear(si) {
      if (parpadeo) { parpadeo(); parpadeo = null; }
      placa.userData.setLedAzul(false);
      if (si) parpadeo = vista.animar((dt, t) => placa.userData.setLedAzul(Math.floor(t * 2) % 2 === 0));
    },
  };
}
