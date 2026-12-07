// ==========================================================
// Utilidades 3D compartidas (three.js)
// Crea una escena lista para usar: cámara, luces, controles
// para girar y acercar con el dedo o con el ratón, y ajuste
// automático al tamaño de la pantalla.
//
// Uso:
//   import { crearEscena } from './js/comun/escena3d.js';
//   const vista = crearEscena(document.getElementById('mi-escena'));
//   if (vista) {
//     vista.scene.add(miModelo);
//     vista.encuadrar(miModelo);
//   }
//
// three.js se carga con el "importmap" de cada página
// (versión fija 0.170.0 desde cdn.jsdelivr.net).
// ==========================================================

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export { THREE };

/** Revisa si el navegador puede dibujar 3D (WebGL). */
export function hayWebGL() {
  try {
    const lienzo = document.createElement('canvas');
    return !!(window.WebGLRenderingContext &&
      (lienzo.getContext('webgl2') || lienzo.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

/** Muestra un aviso dentro del contenedor cuando no se puede dibujar 3D. */
function mostrarAviso(contenedor, texto) {
  const aviso = document.createElement('div');
  aviso.className = 'escena-aviso';
  aviso.textContent = texto;
  contenedor.appendChild(aviso);
}

/**
 * Crea una escena 3D dentro de `contenedor`.
 * @param {HTMLElement} contenedor  elemento (con clase .escena-3d) donde va el dibujo
 * @param {object} [op]
 * @param {number} [op.fondo=0xe9eef5]   color de fondo
 * @param {number[]} [op.camara=[0.25,0.2,0.3]] posición inicial de la cámara (metros)
 * @param {boolean} [op.autoGiro=false]  la pieza gira sola hasta que el alumno la toca
 * @param {boolean} [op.piso=true]       dibuja un piso con cuadrícula suave
 * @param {string} [op.ayuda]            texto de ayuda en la esquina (null para ocultar)
 * @param {boolean} [op.botonCentrar=true] agrega botón "Centrar vista"
 * @returns {object|null} la vista, o null si no hay WebGL
 */
export function crearEscena(contenedor, op = {}) {
  const opciones = Object.assign({
    fondo: 0xe9eef5,
    camara: [0.25, 0.2, 0.3],
    autoGiro: false,
    piso: true,
    // Texto corto según el aparato: pantalla táctil o ratón.
    ayuda: (window.matchMedia && matchMedia('(pointer: coarse)').matches)
      ? 'Gira con 1 dedo · acerca con 2'
      : 'Arrastra para girar · rueda para acercar',
    botonCentrar: true,
  }, op);

  if (!hayWebGL()) {
    mostrarAviso(contenedor,
      'Tu navegador no puede mostrar el modelo 3D. Prueba con Chrome o Firefox actualizados.');
    return null;
  }

  // --- Dibujador (renderer) ---
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  } catch (e) {
    mostrarAviso(contenedor, 'No se pudo iniciar el dibujo 3D en este equipo.');
    return null;
  }
  // En celulares modestos limitamos la resolución para que no se trabe.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(opciones.fondo, 1);
  contenedor.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('role', 'img');
  renderer.domElement.setAttribute('aria-label', contenedor.dataset.descripcion || 'Modelo 3D');

  // --- Escena y cámara ---
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.005, 50);
  camera.position.set(...opciones.camara);

  // --- Luces: una general suave y dos direccionales ---
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.6));
  const sol = new THREE.DirectionalLight(0xffffff, 1.8);
  sol.position.set(1, 2, 1.5);
  scene.add(sol);
  const relleno = new THREE.DirectionalLight(0xffffff, 0.6);
  relleno.position.set(-1.5, 1, -1);
  scene.add(relleno);

  // --- Piso con cuadrícula (da sensación de profundidad) ---
  let piso = null;
  if (opciones.piso) {
    piso = new THREE.GridHelper(1, 20, 0xb8c4d2, 0xd3dbe5);
    piso.material.transparent = true;
    piso.material.opacity = 0.8;
    scene.add(piso);
  }

  // --- Controles: girar, acercar y mover ---
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 0.03;
  controls.maxDistance = 3;
  controls.maxPolarAngle = Math.PI * 0.95;
  controls.autoRotate = opciones.autoGiro;
  controls.autoRotateSpeed = 1.5;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
  // Cuando el alumno toca la pieza, deja de girar sola.
  controls.addEventListener('start', () => { controls.autoRotate = false; });

  // Vista inicial para el botón "Centrar vista".
  const vistaInicial = { pos: camera.position.clone(), obj: controls.target.clone() };

  // --- Texto de ayuda y botón para centrar ---
  if (opciones.ayuda) {
    const ayuda = document.createElement('p');
    ayuda.className = 'escena-ayuda';
    ayuda.textContent = opciones.ayuda;
    contenedor.appendChild(ayuda);
    // Cuando el alumno ya tocó la escena, la ayuda se desvanece.
    controls.addEventListener('start', () => ayuda.classList.add('oculta'));
  }
  if (opciones.botonCentrar) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = 'boton secundario escena-boton';
    boton.textContent = 'Centrar vista';
    boton.addEventListener('click', () => vista.centrar());
    contenedor.appendChild(boton);
  }

  // --- Ajuste al tamaño del contenedor ---
  function ajustarTamano() {
    const ancho = Math.max(1, contenedor.clientWidth);
    const alto = Math.max(1, contenedor.clientHeight);
    renderer.setSize(ancho, alto, false);
    camera.aspect = ancho / alto;
    camera.updateProjectionMatrix();
  }
  const observador = new ResizeObserver(ajustarTamano);
  observador.observe(contenedor);
  ajustarTamano();

  // --- Ciclo de animación ---
  // Solo se dibuja cuando la escena se ve en pantalla (ahorra batería).
  const tareas = new Set();
  const reloj = new THREE.Clock();
  let visible = true;
  const observadorVista = new IntersectionObserver((entradas) => {
    visible = entradas[0].isIntersecting;
  });
  observadorVista.observe(contenedor);

  function cuadro() {
    if (!visible || document.hidden) return;
    const dt = Math.min(reloj.getDelta(), 0.1);
    const t = reloj.elapsedTime;
    tareas.forEach((fn) => fn(dt, t));
    controls.update(dt);
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(cuadro);

  const vista = {
    THREE, scene, camera, renderer, controls, piso,

    /** Agrega una función que se llama en cada cuadro: fn(dt, t). Regresa otra para quitarla. */
    animar(fn) {
      tareas.add(fn);
      return () => tareas.delete(fn);
    },

    /**
     * Acomoda la cámara para que el objeto se vea completo.
     * @param {THREE.Object3D} objeto
     * @param {number} [margen=1.3] mayor que 1 deja espacio alrededor
     */
    encuadrar(objeto, margen = 1.3) {
      const caja = new THREE.Box3().setFromObject(objeto);
      if (caja.isEmpty()) return;
      const centro = caja.getCenter(new THREE.Vector3());
      const radio = caja.getBoundingSphere(new THREE.Sphere()).radius || 0.05;
      const fovV = THREE.MathUtils.degToRad(camera.fov);
      const fovH = 2 * Math.atan(Math.tan(fovV / 2) * camera.aspect);
      const distancia = (radio * margen) / Math.sin(Math.min(fovV, fovH) / 2);
      const direccion = camera.position.clone().sub(controls.target);
      if (direccion.lengthSq() === 0) direccion.set(0.6, 0.5, 0.8);
      direccion.normalize();
      controls.target.copy(centro);
      camera.position.copy(centro).add(direccion.multiplyScalar(distancia));
      camera.near = Math.max(0.001, distancia / 100);
      camera.far = distancia * 100;
      camera.updateProjectionMatrix();
      controls.minDistance = radio * 0.5;
      controls.maxDistance = distancia * 4;
      if (piso) {
        piso.position.y = caja.min.y - 0.0005;
        piso.position.x = centro.x;
        piso.position.z = centro.z;
        const tam = Math.max(0.2, radio * 6);
        piso.scale.setScalar(tam);
      }
      controls.update();
      vistaInicial.pos.copy(camera.position);
      vistaInicial.obj.copy(controls.target);
    },

    /** Regresa la cámara a la vista inicial. */
    centrar() {
      camera.position.copy(vistaInicial.pos);
      controls.target.copy(vistaInicial.obj);
      controls.update();
    },

    /** Libera la memoria de la escena (al salir o cambiar de modelo). */
    destruir() {
      renderer.setAnimationLoop(null);
      observador.disconnect();
      observadorVista.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      renderer.forceContextLoss(); // libera el contexto WebGL (el navegador solo permite unos cuantos a la vez)
      contenedor.innerHTML = '';
    },
  };

  return vista;
}
