# Bitácora — Simulador de Electrónica 3D

Cada sesión agrega una entrada al final: fecha y hora, qué hizo, qué sigue y problemas.

## Preguntas para Edgar

(Ninguna por ahora.)

## Entradas

### 2026-12-06 23:58 (hora de Ciudad de México) — Preparación

- Se crearon CLAUDE.md (instrucciones), PENDIENTES.md y esta bitácora.
- Sigue: S0, estructura y menú principal.

### 2026-12-07 00:30 (hora de Ciudad de México) — S0. Estructura y menú principal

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
