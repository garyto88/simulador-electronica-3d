// Escena 3D de la portada: un LED que se enciende y se apaga.
// (Se puede cambiar por los modelos de js/comun/modelos.js cuando existan.)
import { crearEscena, THREE } from './comun/escena3d.js';

const contenedor = document.getElementById('escena-portada');
const vista = crearEscena(contenedor, { autoGiro: true });

if (vista) {
  // Medidas reales en metros: un LED de 5 mm.
  const led = new THREE.Group();
  const matCapsula = new THREE.MeshPhysicalMaterial({
    color: 0xff2a2a, transparent: true, opacity: 0.85, roughness: 0.15,
    emissive: 0xff0000, emissiveIntensity: 0,
  });
  const cuerpo = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.0055, 32), matCapsula);
  cuerpo.position.y = 0.0028 + 0.001;
  const domo = new THREE.Mesh(
    new THREE.SphereGeometry(0.0025, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), matCapsula);
  domo.position.y = cuerpo.position.y + 0.00275; // justo arriba del cuerpo
  const borde = new THREE.Mesh(new THREE.CylinderGeometry(0.0029, 0.0029, 0.001, 32), matCapsula);
  borde.position.y = 0.0005 + 0.001;
  led.add(cuerpo, domo, borde);

  // Patitas: la larga es el ánodo (+), la corta es el cátodo (−).
  const matMetal = new THREE.MeshStandardMaterial({ color: 0xc3cad2, metalness: 0.4, roughness: 0.35 });
  const pataLarga = new THREE.Mesh(new THREE.BoxGeometry(0.0005, 0.02, 0.0005), matMetal);
  pataLarga.position.set(0.00127, -0.009, 0);
  const pataCorta = new THREE.Mesh(new THREE.BoxGeometry(0.0005, 0.017, 0.0005), matMetal);
  pataCorta.position.set(-0.00127, -0.0075, 0);
  led.add(pataLarga, pataCorta);
  led.position.y = 0.019;
  vista.scene.add(led);

  // Luz que sale del LED cuando está encendido.
  const brillo = new THREE.PointLight(0xff3030, 0, 0.08, 2);
  brillo.position.y = 0.026;
  vista.scene.add(brillo);

  vista.encuadrar(led, 1.6);

  // Enciende 1 segundo y apaga 1 segundo, como el primer programa de Arduino.
  vista.animar((dt, t) => {
    const encendido = Math.floor(t) % 2 === 0;
    matCapsula.emissiveIntensity = encendido ? 1.2 : 0;
    brillo.intensity = encendido ? 0.02 : 0;
  });
}
