# Simulador de Electrónica 3D

Laboratorio 3D de electrónica, Arduino y ESP32 en español para alumnos de secundaria.
Funciona en el navegador del celular, de la computadora y en el proyector del salón. No hay que instalar nada.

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

Se necesita internet para cargar three.js (la librería 3D) desde cdn.jsdelivr.net.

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
| `codigos/arduino/`, `codigos/esp32/` | Programas `.ino` para descargar |
| `PENDIENTES.md`, `BITACORA.md` | Plan de trabajo y registro de cada sesión |

three.js se usa con versión fija **0.170.0**, declarada en el bloque `importmap` de cada página.
