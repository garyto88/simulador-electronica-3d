// ==========================================================
// Service worker: guarda el simulador en el equipo para que
// funcione SIN INTERNET después de abrirlo una vez con internet.
//
// Cómo decide de dónde sacar cada archivo:
// - Páginas, estilos, JavaScript y .ino del sitio: primero la copia
//   guardada (abre rápido aunque el internet de la escuela sea lento) y,
//   si hay conexión, se trae la versión nueva por detrás para la próxima vez.
//   Cuando cambia la VERSION, el equipo guarda todo el sitio nuevo de una vez
//   y la página muestra el aviso "Hay una versión nueva" (ver js/comun/ui.js).
// - three.js (versión fija 0.170.0, nunca cambia): primero la copia guardada.
// - Fotos de Wikimedia Commons: se guardan las que ya se vieron
//   (máximo MAX_FOTOS) y se usan sin internet.
//
// La lista ARCHIVOS y la VERSION se generan con:
//   node herramientas/generar-sw.mjs            → actualiza este archivo
//   node herramientas/generar-sw.mjs --revisar  → solo revisa (falla si no está al día)
// Hay que correrlo cada vez que se agregue, quite o cambie un archivo del sitio.
// ==========================================================

// --- INICIO LISTA (generado: no editar a mano) ---
const VERSION = '273225dab269';
const ARCHIVOS = [
  './',
  'arduino.html',
  'banco.html',
  'codigos/arduino/a10_mini_piano.ino',
  'codigos/arduino/a11_motor_transistor.ino',
  'codigos/arduino/a12_sensor_temperatura.ino',
  'codigos/arduino/a13_motor_paso_a_paso.ino',
  'codigos/arduino/a14_planta_inteligente.ino',
  'codigos/arduino/a15_sensor_fuerza.ino',
  'codigos/arduino/a16_alarma_estacionamiento.ino',
  'codigos/arduino/a17_sensor_movimiento_pir.ino',
  'codigos/arduino/a18_pantalla_lcd_i2c.ino',
  'codigos/arduino/a19_joystick.ino',
  'codigos/arduino/a1_parpadeo.ino',
  'codigos/arduino/a20_control_remoto.ino',
  'codigos/arduino/a21_cerradura_teclado.ino',
  'codigos/arduino/a22_relevador_motor.ino',
  'codigos/arduino/a2_semaforo.ino',
  'codigos/arduino/a3_boton_led.ino',
  'codigos/arduino/a4_potenciometro_brillo.ino',
  'codigos/arduino/a5_alarma_buzzer.ino',
  'codigos/arduino/a6_luz_automatica_ldr.ino',
  'codigos/arduino/a7_servomotor.ino',
  'codigos/arduino/a8_distancia_ultrasonico.ino',
  'codigos/arduino/a9_led_rgb.ino',
  'codigos/arduino/r1_puente_h.ino',
  'codigos/arduino/r2_carrito.ino',
  'codigos/arduino/r3_evita_obstaculos.ino',
  'codigos/arduino/r4_seguidor_linea.ino',
  'codigos/esp32/e11_datos_a_internet.ino',
  'codigos/esp32/e12_led_por_internet.ino',
  'codigos/esp32/e1_parpadeo_esp32.ino',
  'codigos/esp32/e2_sensor_tactil.ino',
  'codigos/esp32/e3_dht11_monitor.ino',
  'codigos/esp32/e4_oled_dht11.ino',
  'codigos/esp32/e5_control_wifi.ino',
  'codigos/esp32/e6_clima_wifi.ino',
  'codigos/esp32/e7_control_bluetooth.ino',
  'codigos/esp32/e8_servo_pwm.ino',
  'codigos/esp32/e9_lector_rfid.ino',
  'css/estilos.css',
  'editor.html',
  'esp32.html',
  'guia.html',
  'iconos/icono-192.png',
  'iconos/icono-512.png',
  'iconos/icono.svg',
  'index.html',
  'js/banco.js',
  'js/banco3d.js',
  'js/comun/arduino-sim.js',
  'js/comun/avance.js',
  'js/comun/carrito.js',
  'js/comun/celular-bt.js',
  'js/comun/celular-sim.js',
  'js/comun/colores-resistencia.js',
  'js/comun/escena3d.js',
  'js/comun/fichas-extra.js',
  'js/comun/fichas.js',
  'js/comun/lcd-sim.js',
  'js/comun/leccion.js',
  'js/comun/letreros.js',
  'js/comun/lista-practicas.js',
  'js/comun/mini-cpp.js',
  'js/comun/modelos.js',
  'js/comun/modulos.js',
  'js/comun/oled-sim.js',
  'js/comun/practica.js',
  'js/comun/practica3d.js',
  'js/comun/sim-ui.js',
  'js/comun/ui.js',
  'js/comun/ultrasonico.js',
  'js/editor-practicas.js',
  'js/editor.js',
  'js/esp32-3d.js',
  'js/esp32-datos.js',
  'js/esp32.js',
  'js/guia-datos.js',
  'js/guia.js',
  'js/menu.js',
  'js/ohm-logica.js',
  'js/ohm.js',
  'js/ohm3d.js',
  'js/portada.js',
  'js/practicas/a1.js',
  'js/practicas/a10.js',
  'js/practicas/a11.js',
  'js/practicas/a12.js',
  'js/practicas/a13.js',
  'js/practicas/a14.js',
  'js/practicas/a15.js',
  'js/practicas/a16.js',
  'js/practicas/a17.js',
  'js/practicas/a18.js',
  'js/practicas/a19.js',
  'js/practicas/a2.js',
  'js/practicas/a20.js',
  'js/practicas/a21.js',
  'js/practicas/a22.js',
  'js/practicas/a3.js',
  'js/practicas/a4.js',
  'js/practicas/a5.js',
  'js/practicas/a6.js',
  'js/practicas/a7.js',
  'js/practicas/a8.js',
  'js/practicas/a9.js',
  'js/practicas/e1.js',
  'js/practicas/e10.js',
  'js/practicas/e11.js',
  'js/practicas/e12.js',
  'js/practicas/e2.js',
  'js/practicas/e3.js',
  'js/practicas/e4.js',
  'js/practicas/e5.js',
  'js/practicas/e6.js',
  'js/practicas/e7.js',
  'js/practicas/e8.js',
  'js/practicas/e9.js',
  'js/practicas/ejemplo.js',
  'js/practicas/r1.js',
  'js/practicas/r2.js',
  'js/practicas/r3.js',
  'js/practicas/r4.js',
  'js/practicas/s1.js',
  'js/practicas/s2.js',
  'js/practicas/s3.js',
  'js/protoboard-ejercicio.js',
  'js/protoboard.js',
  'js/protoboard3d.js',
  'js/resistencias-logica.js',
  'js/resistencias.js',
  'js/resistencias3d.js',
  'js/retos-error-ui.js',
  'js/retos-errores.js',
  'js/retos-preguntas.js',
  'js/retos.js',
  'manifest.webmanifest',
  'ohm.html',
  'practicas/a1.html',
  'practicas/a10.html',
  'practicas/a11.html',
  'practicas/a12.html',
  'practicas/a13.html',
  'practicas/a14.html',
  'practicas/a15.html',
  'practicas/a16.html',
  'practicas/a17.html',
  'practicas/a18.html',
  'practicas/a19.html',
  'practicas/a2.html',
  'practicas/a20.html',
  'practicas/a21.html',
  'practicas/a22.html',
  'practicas/a3.html',
  'practicas/a4.html',
  'practicas/a5.html',
  'practicas/a6.html',
  'practicas/a7.html',
  'practicas/a8.html',
  'practicas/a9.html',
  'practicas/e1.html',
  'practicas/e10.html',
  'practicas/e11.html',
  'practicas/e12.html',
  'practicas/e2.html',
  'practicas/e3.html',
  'practicas/e4.html',
  'practicas/e5.html',
  'practicas/e6.html',
  'practicas/e7.html',
  'practicas/e8.html',
  'practicas/e9.html',
  'practicas/r1.html',
  'practicas/r2.html',
  'practicas/r3.html',
  'practicas/r4.html',
  'practicas/s1.html',
  'practicas/s2.html',
  'practicas/s3.html',
  'protoboard.html',
  'resistencias.html',
  'retos.html',
  'robotica.html',
  'soldadura.html',
];
// --- FIN LISTA ---

const CACHE_PAGINAS = 'sim3d-paginas-' + VERSION;
const CACHE_LIBRERIAS = 'sim3d-librerias-v1';
const CACHE_FOTOS = 'sim3d-fotos-v1';
const MAX_FOTOS = 60;

const THREE = 'https://cdn.jsdelivr.net/npm/three@0.170.0/';
const LIBRERIAS = [
  THREE + 'build/three.module.js',
  THREE + 'examples/jsm/controls/OrbitControls.js',
  THREE + 'examples/jsm/utils/BufferGeometryUtils.js',
];

// ---------- Instalación: guardar todo el sitio ----------
self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const paginas = await caches.open(CACHE_PAGINAS);
    // cache: 'reload' evita copiar una versión vieja de la memoria del navegador.
    await paginas.addAll(ARCHIVOS.map((a) => new Request(a, { cache: 'reload' })));
    // three.js: si el CDN falla, no se detiene la instalación;
    // se guarda después, la primera vez que una página lo use.
    try {
      const libs = await caches.open(CACHE_LIBRERIAS);
      for (const url of LIBRERIAS) {
        if (!(await libs.match(url))) await libs.add(new Request(url, { mode: 'cors' }));
      }
    } catch (e) { /* sin CDN por ahora */ }
    await self.skipWaiting();
  })());
});

// ---------- Activación: borrar las copias de versiones anteriores ----------
self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    const nombres = await caches.keys();
    await Promise.all(nombres
      .filter((n) => n.startsWith('sim3d-paginas-') && n !== CACHE_PAGINAS)
      .map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

// ---------- Peticiones ----------
self.addEventListener('fetch', (evento) => {
  const peticion = evento.request;
  if (peticion.method !== 'GET') return;
  const url = peticion.url;
  if (url.startsWith(self.registration.scope)) {
    evento.respondWith(guardadoYActualizar(evento));
  } else if (url.startsWith(THREE)) {
    evento.respondWith(primeroGuardado(peticion, CACHE_LIBRERIAS));
  } else if (url.startsWith('https://upload.wikimedia.org/')) {
    evento.respondWith(foto(evento));
  }
  // Todo lo demás (por ejemplo, la IP del ESP32 en E5/E6) va directo a la red.
});

/** La copia guardada primero; por detrás se trae la nueva (si hay internet). */
async function guardadoYActualizar(evento) {
  const peticion = evento.request;
  const cache = await caches.open(CACHE_PAGINAS);
  const guardada = await cache.match(peticion, { ignoreSearch: true });
  const red = fetch(peticion).then(async (resp) => {
    if (resp.ok && resp.type === 'basic') await cache.put(peticion, resp.clone());
    return resp;
  });
  if (guardada) {
    evento.waitUntil(red.catch(() => { /* sin conexión: se queda la copia */ }));
    return guardada;
  }
  try {
    return await red;
  } catch (e) {
    if (peticion.mode === 'navigate') return paginaSinConexion();
    return Response.error();
  }
}

/** La copia guardada primero; si no hay, internet (y se guarda). */
async function primeroGuardado(peticion, nombreCache) {
  const cache = await caches.open(nombreCache);
  const guardada = await cache.match(peticion.url);
  if (guardada) return guardada;
  const resp = await fetch(peticion);
  if (resp.ok) await cache.put(peticion.url, resp.clone());
  return resp;
}

/** Fotos: se guardan las que ya se vieron. */
async function foto(evento) {
  const peticion = evento.request;
  const cache = await caches.open(CACHE_FOTOS);
  const guardada = await cache.match(peticion.url);
  if (guardada) return guardada;
  const resp = await fetch(peticion);
  // Las fotos de otro sitio llegan "opacas" (no se puede leer su estado); se guardan igual.
  if (resp.ok || resp.type === 'opaque') {
    evento.waitUntil(cache.put(peticion.url, resp.clone()).then(() => recortar(cache, MAX_FOTOS)).catch(() => {}));
  }
  return resp;
}

async function recortar(cache, maximo) {
  const claves = await cache.keys();
  for (let i = 0; i < claves.length - maximo; i++) await cache.delete(claves[i]);
}

function paginaSinConexion() {
  const html = `<!doctype html><html lang="es-MX"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Sin conexión</title>
<style>body{font:18px/1.5 system-ui,sans-serif;margin:0;padding:24px;background:#f4f7fb;color:#14202e}
main{max-width:560px;margin:10vh auto;background:#fff;border:1px solid #d5dde7;border-radius:14px;padding:24px}
h1{font-size:1.5rem;margin-top:0}a{display:inline-block;margin-top:8px;padding:12px 20px;border-radius:10px;
background:#0b6e4f;color:#fff;text-decoration:none;font-weight:700}</style></head>
<body><main><h1>Sin conexión a internet</h1>
<p>Esta página todavía no está guardada en este equipo. Cuando tengas internet, ábrela una vez y después funcionará sin conexión.</p>
<a href="${self.registration.scope}index.html">Ir al menú</a></main></body></html>`;
  return new Response(html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
