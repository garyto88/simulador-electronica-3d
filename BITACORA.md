# Bitácora — Simulador de Electrónica 3D

Cada sesión agrega una entrada al final: fecha y hora, qué hizo, qué sigue y problemas.

## Preguntas para Edgar

- ¿Tus alumnos usan la placa ESP32 DevKit de **30 pines** o la de **38 pines**? El modelo 3D es de 30 pines (cabe en la protoboard dejando una fila libre a cada lado).

## Entradas

### 2026-12-06 23:58 (hora de Ciudad de México) — Preparación

- Se crearon CLAUDE.md (instrucciones), PENDIENTES.md y esta bitácora.
- Sigue: S0, estructura y menú principal.

### 2026-12-07 00:08 (hora de Ciudad de México) — S0. Estructura y menú principal

- Hice `index.html` con portada, escena 3D de ejemplo (un LED que parpadea cada segundo) y tarjetas grandes para los 8 módulos.
  Los módulos sin terminar aparecen como "En construcción"; se activan cambiando `listo: true` en `js/comun/modulos.js`.
- `css/estilos.css`: diseño para celular primero, 2–3 columnas en computadora y **modo proyector** (letra más grande y más contraste; se recuerda).
- `js/comun/escena3d.js`: `crearEscena()` con cámara, luces, piso con cuadrícula, controles para girar/acercar con dedo y ratón,
  botón "Centrar vista", `encuadrar(objeto)`, ajuste de tamaño automático y aviso si el equipo no tiene WebGL.
  Solo dibuja cuando la escena está en pantalla (ahorra batería en celulares).
- three.js fijo en la versión 0.170.0 (importmap desde cdn.jsdelivr.net).
- README con pasos para activar GitHub Pages y probar en la computadora.
- Verificación: Chromium sin interfaz a 390 px y 1366 px, sin errores en consola, sin desplazamiento horizontal;
  la escena 3D se dibuja; probé arrastrar, acercar con la rueda, "Centrar vista" y el modo proyector (persiste al recargar).
  Corregí: la ayuda tapaba el botón, las patitas del LED se veían negras y había un hueco entre el domo y el cuerpo del LED.
- Sigue: S1, modelos 3D de componentes. Cuando exista `modelos.js`, conviene cambiar el LED de la portada por el modelo compartido.

### 2026-12-07 00:35 (hora de Ciudad de México) — S1. Modelos 3D de componentes

- Hice `js/comun/modelos.js` con 12 modelos hechos con geometrías de three.js, con **medidas reales en metros**
  y paso de 2.54 mm: LED (5 colores, lado plano y patita larga), resistencia (4 bandas configurables con `setBandas`),
  botón 6×6 (`setPresionado`), potenciómetro (`setGiro`), buzzer (+ marcado, ondas con `setSonando`), LDR,
  servomotor SG90 (`setAngulo`, cable café/rojo/naranja), HC-SR04, protoboard de 400 puntos, cable dupont,
  Arduino UNO (LED "L" con `setLedL`) y ESP32 DevKit V1 de 30 pines (LED azul GPIO 2 con `setLedAzul`).
- Cada modelo trae `userData.pines` (punta de cada patita o entrada de cada agujero) para armar circuitos:
  `colocarEn(modelo, pin, destino, profundidad)`, `posicionPin()`, `protoboard().userData.hoyo('a', 12)` y
  `conexion(fila, columna)` (dice qué agujeros están unidos por dentro; servirá para S3).
- También exporté `COLORES_RESISTENCIA` y `valorResistencia(bandas)` para S4.
- Las placas no llevan logotipos de marca (solo "UNO" y "ESP32 DEVKIT" como texto genérico).
- La portada ahora usa el LED de `modelos.js`.
- Página de prueba `pruebas/modelos.html` (no está en el menú): muestra cada modelo y un circuito de ejemplo
  (Arduino + protoboard + LED + resistencia de 220 Ω + cables).
- Verificación: sin errores en consola; el LED y la resistencia caen exactamente (0.000 mm) en los agujeros esperados;
  revisé capturas de cada modelo desde varios ángulos y corregí piezas que se encimaban en las placas y letreros tapados.
  El circuito completo usa 66 llamadas de dibujo y ~10 mil triángulos (ligero para celulares).
- Nota: las posiciones de los pines del UNO siguen las medidas oficiales para shields (incluido el hueco entre el pin 7 y el 8).
  La distribución de pines del ESP32 es la de la DevKit V1 de 30 pines (DOIT), la más común en México; si Edgar usa la de 38 pines, avisar.
- Sigue: S2, banco de componentes (fotos de Wikimedia Commons + fichas).
