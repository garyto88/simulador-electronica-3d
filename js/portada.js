// Escena 3D de la portada: un LED que se enciende y se apaga cada segundo,
// como el primer programa de Arduino. Usa el modelo compartido de js/comun/modelos.js.
import { crearEscena } from './comun/escena3d.js';
import { led } from './comun/modelos.js';

const contenedor = document.getElementById('escena-portada');
const vista = crearEscena(contenedor, { autoGiro: true });

if (vista) {
  const ledRojo = led({ color: 'rojo' });
  vista.scene.add(ledRojo);
  vista.encuadrar(ledRojo, 1.6);

  // Encendido 1 segundo y apagado 1 segundo.
  vista.animar((dt, t) => {
    ledRojo.userData.setEncendido(Math.floor(t) % 2 === 0);
  });
}
