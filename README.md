# Simulador de Electrónica 3D

Laboratorio 3D de electrónica, Arduino y ESP32 en español para alumnos de secundaria.
Funciona en el navegador del celular, de la computadora y en el proyector del salón. No hay que instalar nada.

**Qué tiene:** módulos básicos (banco de componentes, protoboard, código de colores, ley de Ohm), 22 prácticas de
Arduino (A1–A22), robótica (R1 puente H, R2 carrito, R3 carrito que evita obstáculos, R4 seguidor de línea),
ESP32 (E1–E9, la lección E10 sobre Internet de las cosas, E11 datos a internet y E12 LED por internet con ThingSpeak),
soldadura (S1 seguridad y herramientas, S2 simulador, S3 galería de buenas y malas soldaduras), el editor
"Programa tú mismo", retos (examen y "Encuentra el error") y la guía para el maestro.

## Cómo publicarlo en internet con GitHub Pages (una sola vez)

1. Entra al repositorio en GitHub: `https://github.com/garyto88/simulador-electronica-3d`.
2. Haz clic en **Settings** (Configuración), arriba a la derecha.
3. En el menú de la izquierda, haz clic en **Pages**.
4. En **Build and deployment** → **Source**, elige **Deploy from a branch**.
5. En **Branch**, elige **main** y la carpeta **/ (root)**. Haz clic en **Save**.
6. Espera de 1 a 3 minutos y recarga la página de **Pages**. Arriba aparecerá el enlace, que será:
   **https://garyto88.github.io/simulador-electronica-3d/**
7. Comparte ese enlace con tus alumnos (puedes hacer un código QR con él).

Cada vez que se suben cambios a `main`, la página se actualiza sola en uno o dos minutos.

> Si el repositorio es privado, GitHub Pages puede pedir una cuenta de pago. En ese caso, haz público el repositorio
> en **Settings → General → Danger Zone → Change visibility**, o pídelo en la bitácora.

## Cómo probarlo en tu computadora

Las páginas usan módulos de JavaScript, así que **no** se abren con doble clic: necesitan un servidor sencillo.

- Con Python instalado, abre una terminal en la carpeta del proyecto y escribe `python -m http.server 8000`.
- Luego abre `http://localhost:8000` en el navegador.
- También sirve la extensión **Live Server** de Visual Studio Code.

La primera vez se necesita internet para cargar three.js (la librería 3D) desde cdn.jsdelivr.net.

## Usarlo sin internet

El simulador se guarda solo en cada equipo (computadora o celular) la primera vez que se abre con internet.

1. Abre el menú con internet y espera unos segundos.
2. Al pie del menú aparece **"✓ Este equipo ya puede usar el simulador sin internet."**
3. Desde ese momento todo funciona sin conexión: páginas, modelos 3D, simulación, código y descarga de los `.ino`.
   Las fotos reales de Wikimedia Commons solo se ven sin internet si ya se habían abierto antes.
4. En el celular se puede **instalar como app**: en Chrome, menú ⋮ → **Agregar a la pantalla principal** (o **Instalar app**);
   en iPhone (Safari), botón Compartir → **Agregar a inicio**.

Cuando se sube una versión nueva, cada equipo la guarda por detrás la siguiente vez que abre el simulador con internet,
y aparece el aviso **"Hay una versión nueva del simulador"** con el botón **Actualizar**.

**Para quien modifique el sitio:** después de agregar, quitar o cambiar cualquier archivo, corre
`node herramientas/generar-sw.mjs` para actualizar la lista de archivos y la versión de `sw.js`
(`node herramientas/generar-sw.mjs --revisar` solo comprueba que esté al día). Si se olvida, los equipos igual reciben los
cambios, pero una visita después (y las páginas nuevas no se guardan para usarse sin internet hasta abrirlas).

## Modo proyector

El botón **Modo proyector** (arriba a la derecha) agranda la letra y sube el contraste. El navegador lo recuerda.

## Cómo está organizado

| Carpeta o archivo | Qué tiene |
| --- | --- |
| `index.html` | Menú principal con las tarjetas de los módulos |
| `css/estilos.css` | Estilos compartidos (celular, computadora y proyector) |
| `js/comun/escena3d.js` | Crea escenas 3D: cámara, luces, piso y controles con dedo y ratón |
| `js/comun/modelos.js` | Modelos 3D de los componentes (LED, resistencia, botón, sensores, protoboard, Arduino UNO, ESP32…) |
| `pruebas/modelos.html` | Galería para revisar los modelos (no aparece en el menú) |
| `js/comun/modulos.js` | Lista de módulos del menú (cambiar `listo: true` cuando uno esté terminado) |
| `js/comun/ui.js` | Modo proyector y utilidades de la interfaz |
| `arduino.html`, `robotica.html`, `esp32.html`, `practicas/` | Listas de prácticas (A1–A22, robótica R1… y E1–E9) y una página por práctica; la lista vive en `js/comun/lista-practicas.js` y cada práctica en `js/practicas/` |
| `codigos/arduino/`, `codigos/esp32/` | Programas `.ino` para descargar (las de robótica también van en `codigos/arduino/`) |
| `editor.html`, `js/editor.js`, `js/editor-practicas.js` | Editor de código "Programa tú mismo" (las 22 prácticas de Arduino, R1 a R4 de robótica y E1 a E4 y E8 del ESP32) |
| `js/comun/mini-cpp.js` | Mini intérprete de Arduino (C++) que usa el editor: revisa el programa, da errores en español y lo ejecuta (también las bibliotecas Servo.h, Stepper.h, DHT.h, Adafruit_SSD1306 de la pantalla OLED, LiquidCrystal_I2C de la LCD, IRremote del control remoto y Keypad del teclado, char, tablas de dos dimensiones, pulseIn y el modo ESP32) |
| `js/comun/ultrasonico.js` | Sensor HC-SR04 del editor: contesta a `pulseIn` solo si TRIG dio la orden de 10 µs y explica por qué da 0 |
| `js/comun/carrito.js` | Carrito de robótica (R2–R4): armado 3D, física sin 3D (`moverCarrito`, con deslizamiento al rozar) y la pieza que lo mueve |
| `js/comun/leccion.js` | Plantilla de **lecciones** sin circuito (E10, S1–S3): secciones, algo interactivo, casillas, preguntas y reto |
| `soldadura.html`, `robotica.html` | Listas de las secciones de soldadura y robótica |
| `js/comun/sim-ui.js` | Controles de la simulación (botón, perilla), sonido de `tone()` y gráfica PWM; los usan las prácticas y el editor |
| `pruebas/mini-cpp.prueba.mjs` | Pruebas del intérprete: `node pruebas/mini-cpp.prueba.mjs` (córrelas después de cambiar `mini-cpp.js`) |
| `sw.js` | Service worker: guarda el sitio para usarlo sin internet (lista generada con `herramientas/generar-sw.mjs`) |
| `manifest.webmanifest`, `iconos/` | Datos para instalar el simulador como app en el celular |
| `PENDIENTES.md`, `BITACORA.md` | Plan de trabajo y registro de cada sesión |

three.js se usa con versión fija **0.170.0**, declarada en el bloque `importmap` de cada página.
