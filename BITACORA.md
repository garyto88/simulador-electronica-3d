# Bitácora — Simulador de Electrónica 3D

Cada sesión agrega una entrada al final: fecha y hora, qué hizo, qué sigue y problemas.

## Preguntas para Edgar

- ¿Tus alumnos usan la placa ESP32 DevKit de **30 pines** o la de **38 pines**? El modelo 3D es de 30 pines (cabe en la protoboard dejando una fila libre a cada lado).
- Ley de Ohm: el LED se "quema" con más de 40 mA y avisa desde 20 mA (valores típicos de un LED rojo de 5 mm). ¿Te parecen bien esos límites para tu clase?
- Banco de componentes: ¿el buzzer de tus kits es **activo** o **pasivo**? La ficha explica los dos; si todos son de un tipo, conviene simplificarla.
- Práctica E3: ¿tu DHT11 viene en **plaquita de 3 pines** (S, +, −) o es el sensor solo de **4 patitas**? La práctica usa el
  de plaquita y explica en un paso qué cambiar si es el de 4 patitas (resistencia de 10 kΩ entre DATA y 3V3).
- Práctica E5: el ESP32 crea **su propia red WiFi** (modo punto de acceso) para no depender de la red de la escuela.
  Para E6 (estación del clima) pienso usar el otro modo: el ESP32 se conecta a una red que ya existe (la de la casa o la escuela).
  ¿En tu escuela hay una red WiFi a la que puedan conectarse los ESP32 (2.4 GHz, sin página de inicio de sesión)?
  (E6 ya quedó hecha con la red de la casa, pensando en que la hagan de tarea; si en la escuela no hay red, se puede
  adaptar con el modo de E5. Dime y la cambio.)
- Práctica E7 (Bluetooth): usa Bluetooth clásico y la app gratuita **Serial Bluetooth Terminal** (Android). **No funciona
  con iPhone.** ¿Tus alumnos tienen al menos un Android por equipo? Si muchos usan iPhone, puedo hacer una versión con
  Bluetooth de bajo consumo (BLE), que es más complicada de programar.
- Práctica A14 (planta inteligente): usé el sensor de humedad **capacitivo v1.2** (no se oxida). ¿Tus kits traen ese o
  el de dos picos metálicos (YL-69 / FC-28)? Los dos funcionan con el mismo programa (solo cambia la calibración); la
  práctica lo explica, pero si todos tienen el de picos puedo cambiar el modelo 3D y agregar el truco de prenderlo solo
  al medir para que dure más.
- Guía para el maestro: relacioné cada práctica con los 8 contenidos de Tecnología del Programa sintético de la Fase 6
  (son los mismos para 1°, 2° y 3°). Es una sugerencia: ¿quieres que la ajuste a tu programa analítico o a los procesos
  de desarrollo de aprendizaje de un grado en particular? Si me pasas tu planeación, la adapto.

- Editor de código (S38): para compilar el C++ de Arduino de verdad hace falta un **servidor** (así lo hacen Wokwi y
  Velxio, con arduino-cli) o una versión experimental de avr-gcc para el navegador (`@horang-corp/avr-gcc-wasm`, unos
  55 MB, "prueba de concepto" y con licencia por revisar), demasiado pesada para los celulares de los alumnos. Por eso hice
  una versión que **interpreta** una parte del lenguaje de Arduino directamente en el navegador (gratis y sin internet).
  ¿Te interesa pagar o montar un servidor de compilación (por ejemplo, arduino-cli en un servidor propio) para que acepte
  cualquier programa y bibliotecas? Si no, se puede seguir ampliando el intérprete práctica por práctica.
- Fotos reales de las prácticas nuevas (FSR, LM35, motor paso a paso, PIR…): las piezas que no están en el Banco de
  componentes no muestran foto en la lista de material. En la sesión S42 no pude abrir Wikimedia Commons para comprobar
  una foto del sensor PIR HC-SR501 (la herramienta de lectura web pidió un permiso que nadie contestó), y CLAUDE.md pide
  comprobar la URL antes de usarla. ¿Quieres que agregue estas piezas al Banco (con foto, ficha y pestañas)? Sería un
  pendiente nuevo; si ya tienes fotos tuyas, también se pueden usar.
  (S48, 8 dic.: tampoco se pudo abrir Commons para una foto del módulo L298N; se suma a la misma pregunta.)
- Robótica R1 (puente H L298N): el motor usa **4 pilas AA (6 V)**, como en A22. Con solo 6 V el regulador del módulo no
  alcanza a dar 5 V, así que la práctica pide **quitar el puente 5V-EN** y alimentar la parte lógica con el 5V del Arduino
  (además de quitar el de ENA para controlar la velocidad). ¿Tus módulos son L298N (placa roja con disipador) o traen
  L9110S / TB6612? Para el carrito (R2) los kits suelen usar motores amarillos con reductor (TT) y 6 pilas AA o 2 pilas
  de litio 18650; por seguridad en secundaria pensaba seguir con pilas AA. ¿Qué tienes tú?
- Práctica E11 (S53): elegí **ThingSpeak**. La cuenta (gratuita, cuenta MathWorks con correo) conviene que la abras tú.
  El plan gratuito da 4 canales y acepta un dato cada 15 s por canal: varios equipos no pueden escribir a la vez en
  el mismo canal. ¿Prefieres que los equipos se turnen, usar los 4 canales para 4 equipos, o dejarlo de tarea con la
  cuenta de un adulto? Si tu escuela tiene licencia de MATLAB, quizá tengas más canales.
- E12 (S54): no pude abrir la página oficial de escritura de ThingSpeak desde la sesión automática. Los enlaces de
  favoritos (`http://api.thingspeak.com/update?api_key=…&field1=1`) son la forma común de escribir un dato; antes de la
  clase, ¿puedes abrir uno en tu navegador y confirmar que muestra un número? Si muestra 0, espera 15 s y repite.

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

### 2026-12-07 02:42 (hora de Ciudad de México) — S2. Banco de componentes

- Nota: al iniciar, `EN_CURSO.md` tenía menos de 2 horas (última actualización 00:18). Esperé sin cambiar nada hasta que venció (02:19) y entonces tomé el candado.
- Hice `banco.html` con 12 piezas: LED, resistencia, botón, potenciómetro, buzzer, LDR, servo SG90, HC-SR04, protoboard, cables dupont, Arduino UNO y ESP32.
  Cada una tiene modelo 3D que gira solo (y se gira/acerca con dedo o ratón), **nombres de las patitas** junto al modelo con una línea
  hasta cada patita, foto real y ficha: para qué sirve, cómo se conecta, sus patitas y un error común.
- Botón "Probar" según la pieza: encender el LED, cambiar el valor de la resistencia (220 Ω, 1 kΩ, 10 kΩ, 330 Ω), presionar el botón,
  girar la perilla (con el valor aproximado de analogRead), hacer sonar el buzzer, mover el servo a 0°/90°/180° y parpadear el LED de las placas.
- Cada pieza tiene su dirección para compartirla o proyectarla: `banco.html#servo`, `#esp32`, etc. Botones Anterior/Siguiente para recorrerlas en clase.
- Los datos de las fichas están en `js/comun/fichas.js` (fácil de corregir). El 3D se carga aparte: si three.js no carga, la ficha y la foto siguen funcionando.
- Los letreros se acomodan solos en la pantalla para no encimarse (probado en varios ángulos, en celular y computadora).
- Fotos: 12 fotos de Wikimedia Commons con licencia libre (CC BY y CC BY-SA), mostradas desde `upload.wikimedia.org`, con autor y licencia
  debajo de cada foto. Verifiqué cada URL (respuesta 200, imagen JPEG) y que se vea en el navegador. Créditos en `CREDITOS.md`. Si una foto no carga, se muestra un aviso.
- El menú principal ya enlaza al banco.
- Verificación: Chromium sin interfaz a 390 px y 1366 px, sin errores en consola, sin desplazamiento horizontal; probé los 12 componentes,
  todos los botones "Probar", ocultar letreros y modo proyector.
- Problema: la API de Wikimedia Commons limita mucho las consultas desde aquí (error 429); hubo que esperar entre búsquedas.
- Sigue: S3, la protoboard por dentro (ya existe `conexion(fila, columna)` en `modelos.js`; hay una foto útil en Commons:
  "Metal contacts within a breadboard.jpg", de Zeroping, CC BY 4.0, que muestra las laminitas por debajo).

### 2026-12-07 02:49 (hora de Ciudad de México) — S3. La protoboard por dentro

- Hice `protoboard.html` con dos pestañas:
  - **Explorar:** el alumno toca un agujero y se marcan en amarillo todos los que están unidos con él, con una explicación
    ("c12 está unido con a12, b12, d12 y e12… no está unido con c13 ni con f–j"). El botón **Ver por dentro** hace transparente
    la protoboard y muestra las laminitas de metal; la del agujero tocado se pinta de amarillo.
  - **Ejercicio:** 10 preguntas "¿Los puntos 1 y 2 están unidos por dentro?" (5 sí y 5 no, en desorden, sin repetir columnas).
    Cubre los errores típicos: misma fila en columnas distintas, cruzar el canal, línea + contra línea −, líneas de arriba contra
    las de abajo y columna contra línea de alimentación. Al contestar se ve la protoboard por dentro con las laminitas de los dos
    puntos en amarillo y la explicación. Al final, calificación y mensaje.
- Las preguntas también dicen el nombre de cada agujero (por ejemplo "Punto 1: c4"), así el ejercicio funciona aunque el 3D no cargue.
- Abajo: "Las 3 reglas de la protoboard" y una foto real de las laminitas por debajo (Zeroping, CC BY 4.0, agregada a `CREDITOS.md`).
- Código compartido nuevo:
  - `js/comun/letreros.js`: letreros HTML que apuntan a puntos del 3D y se acomodan solos para no encimarse (lo usan el banco y la protoboard; servirá para las prácticas).
  - En `protoboard()` de `modelos.js`: `verPorDentro(si)`, `resaltar(grupos)`, `unidosCon(fila, col)`, `agujeros()` y `agujeroCercano(punto)`.
  - La lógica del ejercicio está en `js/protoboard-ejercicio.js` (sin three.js).
- Verificación: probé la lógica con 2 000 rondas (20 000 preguntas, 0 errores, siempre 5 sí y 5 no, sin columnas repetidas).
  En Chromium a 390 px y 1366 px: tocar agujeros, ver por dentro, una ronda completa y la calificación; sin errores en consola ni desplazamiento horizontal.
  Volví a revisar el banco de componentes después de mover los letreros a `letreros.js`.
- Sigue: S4, código de colores de resistencias (ya existen `setBandas`, `COLORES_RESISTENCIA` y `valorResistencia` en `modelos.js`).

### 2026-12-07 02:53 (hora de Ciudad de México) — S4. Código de colores de resistencias

- Hice `resistencias.html` con dos pestañas:
  - **Leer el valor:** resistencia 3D grande con letreros 1, 2, × y ± arriba de cada banda (el de la banda que se está
    cambiando se pinta de verde). Abajo, 4 botones de banda y una paleta solo con los colores que sirven para esa banda
    (la 1.ª no ofrece negro; la tolerancia ofrece café, rojo, dorado y plateado). Al elegir un color pasa sola a la siguiente banda.
    Muestra el valor grande (por ejemplo "4.7 kΩ ± 5 %") y la explicación paso a paso: los dos números, el multiplicador
    ("agrega 2 ceros"), la equivalencia en kΩ/MΩ y entre qué valores puede medir con el multímetro por la tolerancia.
  - **Al revés (ejercicio):** 8 retos "Arma una resistencia de 4.7 kΩ ± 5 %" con los valores de las prácticas (10 Ω a 1 MΩ).
    En el ejercicio la paleta no muestra los números (hay que saberlos o consultar la tabla). Al comprobar da una pista según
    el error (multiplicador, tolerancia o los dos números), enseña la respuesta en la resistencia 3D y al final la calificación.
  - Tabla de colores plegable (color, número, multiplicador y tolerancia).
- La tabla de colores ahora vive en `js/comun/colores-resistencia.js` (sin three.js), con `valorResistencia`, `textoOhms` y `conMiles`.
  `modelos.js` la reexporta, así que todo lo anterior sigue igual. La resistencia 3D ahora expone `posBandas` para poner letreros.
- Lógica en `js/resistencias-logica.js` (sin three.js): funciona aunque el 3D no cargue.
- Verificación: probé con Node los 16 valores del reto (cada respuesta se puede armar con la paleta) y las explicaciones
  (330 Ω, 4.7 kΩ, 1 MΩ, 4.7 Ω, 10 Ω ±1 %). En Chromium a 390 px y 1366 px: armar 330 Ω, ronda completa con respuestas buenas
  y malas, tabla abierta; sin errores en consola. Corregí un desbordamiento horizontal en celular al abrir la tabla
  (afectaba a todas las páginas de dos columnas: `.banco-cuerpo > * { min-width: 0 }`).
- Sigue: S5, Ley de Ohm y multímetro virtual.

### 2026-12-07 03:01 (hora de Ciudad de México) — S5. Ley de Ohm y multímetro virtual

- Hice `ohm.html`: circuito 3D en la protoboard con pila de 9 V (modelo nuevo `pila9v()` en `modelos.js`), resistencia y LED rojo.
  - Deslizadores de voltaje (0 a 9 V) y de resistencia (sin resistencia, 47 Ω … 10 kΩ). La resistencia 3D cambia sus bandas
    según el valor (y se muestran escritas); "sin resistencia" pone un cable amarillo en su lugar.
  - Multímetro dibujado (cuerpo amarillo y pantalla LCD) con 4 modos: voltaje de la pila, en la resistencia, en el LED y corriente (mA).
    En el 3D las puntas roja y negra se mueven a donde se mide; en corriente se quita el cable rojo porque el multímetro va en serie.
  - El LED brilla según la corriente. Con más de 20 mA avisa; con más de 40 mA brilla fuerte un instante, sale humo y **se quema**:
    se queda quemado aunque bajes el voltaje (circuito abierto: 0 mA y todo el voltaje en el LED) hasta presionar "Cambiar el LED quemado".
  - "Las cuentas": Ley de Ohm en la resistencia con los valores medidos y la suma de voltajes (pila = resistencia + LED).
  - "Recuerda": V = I × R, cómo calcular la resistencia de un LED (5 V → 220 Ω), medir voltaje en paralelo y corriente en serie,
    y la advertencia de no poner las puntas en la pila en modo corriente.
- Física en `js/ohm-logica.js` (sin three.js): ecuación del diodo con resistencia interna, ajustada a un LED rojo típico
  (2.0 V con 20 mA), resuelta por bisección. Ejemplos: 5 V con 220 Ω → 14 mA (la cuenta de libro da 13.6 mA);
  9 V con 470 Ω → 15 mA; 9 V con 220 Ω → 31 mA (aviso); 5 V sin resistencia → 306 mA (se quema); 1.5 V → apagado.
- Verificación: probé con Node 14 combinaciones (la suma de voltajes siempre da el voltaje de la pila) y las bandas de los 11 valores.
  En Chromium a 390 px y 1366 px: los 4 modos del multímetro, quemar el LED, que siga quemado al bajar el voltaje, cambiarlo,
  9 V con 220 Ω y con 470 Ω; sin errores en consola ni desplazamiento horizontal. Reacomodé la escena 3D varias veces
  (pila acostada enfrente, puntas inclinadas hacia afuera) hasta que la resistencia y el LED se vieran bien en el celular.
- Sigue: S6, plantilla de práctica reutilizable.

### 2026-12-07 03:08 (hora de Ciudad de México) — S6. Plantilla de práctica

- **Cómo se hace una práctica nueva** (para las siguientes sesiones):
  1. Copiar `js/practicas/ejemplo.js` a `js/practicas/<id>.js` y llenarlo: objetivo, material (con el id del banco para
     que salga la foto), `montaje()` (arma todo el circuito 3D), `pasos` (qué piezas aparecen en cada paso y su letrero),
     `codigo` (bloques con cada línea y su explicación), `programa` (traducción a JavaScript con `yield A.delay(ms)`),
     `simulacion` (pines, controles, qué hacer en el 3D cuando cambia un pin), 3 `preguntas` y el `reto`.
  2. Copiar `pruebas/practica-ejemplo.html` a `practicas/<id>.html` y cambiar el import (sin `rutaIno`).
  3. `node herramientas/generar-ino.mjs` escribe el `.ino` en `codigos/arduino/` o `codigos/esp32/` desde la definición
     (así el código de la página y el descargable son idénticos; `--revisar` comprueba que estén al día).
  4. `herramientas/compilar.sh` compila todos los `.ino` con arduino-cli (las instrucciones para instalarlo están en el archivo).
- Archivos nuevos:
  - `js/comun/practica.js`: arma la página con encabezado (número, placa, tiempo, objetivo), material con fotos y enlaces
    al banco, escena 3D, y 4 pestañas: **Armar** (paso a paso con Anterior/Siguiente y letrero amarillo en lo nuevo),
    **Código** (resaltado de C++, cada línea con su explicación, explicación por bloque, Descargar .ino y Copiar),
    **Simular** (Ejecutar/Pausa/Reiniciar, reloj, botones que se mantienen presionados, deslizadores, estado de cada pin
    y monitor serie) y **Preguntas** (3 de opción múltiple con explicación y marcador, y el reto extra con pista).
    La pestaña queda en la dirección (`#codigo`, `#simular`) para proyectar directo.
  - `js/comun/practica3d.js`: escena 3D que muestra el circuito hasta el paso actual.
  - `js/comun/arduino-sim.js`: Arduino simulado con reloj virtual (pinMode, digitalWrite/Read, analogWrite/Read, delay,
    millis, map, constrain, tone, pulseIn, Serial, Servo). Un loop sin delay no congela la página.
  - `js/practicas/ejemplo.js` + `pruebas/practica-ejemplo.html`: práctica de prueba (botón en el pin 2 y LED "L").
- Verificación: arduino-cli 1.1.1 con el núcleo arduino:avr 1.8.8 se pudo instalar y el `.ino` de ejemplo compila para Arduino UNO.
  En Chromium a 390 px y 1366 px: los 4 pasos, el código (13 líneas), descarga del .ino, simulación manteniendo presionado
  el botón (el pin 2 lee LOW y el LED "L" enciende), preguntas con su retroalimentación; sin errores en consola.
  Ajusté para celular: material en 2 columnas, pestañas en 4 columnas sin cortar, y en el último paso el botón lleva al código.
- Sigue: S7 (A1. Encender y apagar un LED) y la página `arduino.html` con la lista de prácticas.

### 2026-12-07 03:15 (hora de Ciudad de México) — S7. A1. Encender y apagar un LED

- `practicas/a1.html` con `js/practicas/a1.js`: circuito clásico pin 13 → resistencia de 220 Ω (c10–c14) → LED
  (patita larga en e14, corta en e15) → GND (a15), con solo 2 cables. 6 pasos de armado (el último: conectar el USB,
  elegir "Arduino Uno" y el puerto y subir el programa), código con nombre para el pin (`const int LED = 13;`) explicado
  línea por línea en 3 bloques, simulación (el LED rojo y el LED "L" de la placa parpadean cada segundo),
  3 preguntas (delay, para qué la resistencia, LED al revés) y reto (parpadeo rápido y "latido").
- `codigos/arduino/a1_parpadeo.ino` generado desde la práctica; **compila** con arduino-cli para Arduino UNO.
- `arduino.html`: lista de las 8 prácticas (las no terminadas dicen "En construcción"); la lista está en
  `js/comun/lista-practicas.js` (cambiar `listo: true` al terminar cada una). El menú principal ya enlaza a esta página.
- Mejora a la plantilla (sirve para todas las prácticas): en cada paso la cámara **vuela suavemente** hacia las piezas
  nuevas (el alumno ve de cerca la resistencia y el LED) y al simular enfoca lo que diga `simulacion.enfoque`.
- Verificación: en Chromium a 390 px y 1366 px: lista → A1, los 6 pasos (revisé capturas de cada uno), simulación
  de 5 s (pin 13 alterna HIGH/LOW cada segundo), descarga del .ino; sin errores en consola. La práctica de ejemplo sigue funcionando.
- Sigue: S8, A2. Semáforo.

### 2026-12-07 03:21 (hora de Ciudad de México) — S8. A2. Semáforo

- `practicas/a2.html` con `js/practicas/a2.js`: semáforo **como los de México** (verde 5 s, verde parpadea 3 veces,
  amarillo 2 s, rojo 5 s). Tres bloques iguales: pin → resistencia de 220 Ω → LED → cable a la línea − (rojo en el
  pin 12, amarillo en el 11 y verde en el 10). 7 pasos de armado; el código introduce el ciclo **for** (explicado con
  los valores que toma i). Preguntas: cuántas veces parpadea, cuánto dura el ciclo (15 s) y por qué cada LED lleva su
  resistencia. Reto: semáforo peatonal en los pines 7 y 6.
- `codigos/arduino/a2_semaforo.ino` compila. Comprobé con el Arduino simulado la línea de tiempo completa (0 s verde,
  5–8 s parpadeos, 8 s amarillo, 10 s rojo, 15 s vuelve a empezar).
- Plantilla: el monitor serie solo aparece si el programa usa `Serial`, y `simulacion.pines` acepta una lista para
  elegir el orden (rojo, amarillo, verde).
- Verificación: Chromium a 390 px y 1366 px, capturas de los 7 pasos y de la simulación, sin errores en consola. A1 sigue bien.
- Sigue: S9, A3. Botón que enciende un LED.

### 2026-12-07 03:22 (hora de Ciudad de México) — S9. A3. Botón que enciende un LED

- `practicas/a3.html` con `js/practicas/a3.js`: el LED de A1 en el pin 13 y un botón que cruza el canal (pin 2 en a20 y
  GND de abajo en j22). Uso **INPUT_PULLUP** (sin resistencia extra) y lo explico: suelto lee HIGH, presionado lee LOW.
  El código introduce variables (`int estado = digitalRead(BOTON);`), **if/else**, la diferencia entre = y == y el
  **monitor serie** (`Serial.begin(9600)` y `Serial.println`). 7 pasos de armado.
- Simulación: botón que se mantiene presionado con el dedo o el ratón; el LED y el LED "L" se encienden, el pin 2 lee LOW
  y el monitor serie escribe "Presionado"/"Suelto".
- Preguntas: qué lee con INPUT_PULLUP al presionar, para qué sirve if/else, = contra ==. Reto: convertir el botón en
  interruptor (con pista de detección del cambio y antirrebote).
- `codigos/arduino/a3_boton_led.ino` compila. Probado a 390 px y 1366 px sin errores.
- Sigue: S10, A4. Potenciómetro que controla el brillo de un LED.

### 2026-12-07 06:07 (hora de Ciudad de México) — S10. A4. Potenciómetro y brillo de un LED

- Candado: `EN_CURSO.md` seguía en el repositorio con hora de las 03:22 (la sesión anterior no lo borró, quizá se cortó).
  Como tenía más de 2 horas, esta sesión lo tomó.
- `practicas/a4.html` con `js/practicas/a4.js`: LED como en A1 pero en el **pin ~9** (a10) y potenciómetro con sus
  patitas en f20, f22 y f24 (cuerpo sobre el canal); j20 → GND de abajo, h22 → A0, j24 → 5V. 8 pasos de armado
  (uno por cable para que no se confundan). El código introduce **analogRead** (0–1023), **map** (0–1023 → 0–255),
  **analogWrite/PWM** y `Serial.print` contra `Serial.println` ("Lectura: 512   Brillo: 127").
  Preguntas: rango de analogRead, qué da map con 512 (127) y por qué el pin 9 y no el 13 (solo los pines con ~ hacen PWM).
  Reto: que la perilla controle la velocidad de parpadeo (map a 50–1000 ms).
- `codigos/arduino/a4_potenciometro_brillo.ino` generado desde la práctica; **compila** con arduino-cli (los 4 .ino compilan).
- Mejoras a la plantilla y modelos (sirven para las siguientes prácticas):
  - `simulacion.graficaPwm: { pin, nombre }` dibuja la **onda PWM** (5 V / 0 V, 4 ciclos) con el % de tiempo encendido
    y el voltaje promedio; dice 490 Hz (≈2 ms) o 980 Hz (≈1 ms) en los pines 5 y 6.
  - El LED 3D ahora tiene un **resplandor** que crece con el brillo; antes casi no se notaba la diferencia entre 20 %, 50 % y 100 %.
    En A4 el brillo visible usa raíz cuadrada porque el ojo no ve el brillo de forma lineal.
  - **Corregí un error**: en A1 y A2 aparecía el texto "nullnull" en la pestaña Simular (lo causaba el monitor serie
    oculto). Ya no pasa en ninguna práctica.
  - Las palabras largas del material (Potenciómetro, Protoboard) ya no se salen de su tarjeta (se cortan con guion).
- Verificación: Chromium a 390 px y 1366 px: capturas de los 8 pasos, simulación con la perilla en 0, 200, 512 y 1023
  (pines, onda PWM, monitor serie y brillo del LED correctos), sin errores en consola ni desplazamiento horizontal.
  Revisé también index, arduino, banco, ohm, resistencias, protoboard, A1, A2, A3 y la práctica de ejemplo.
- Sigue: S11, A5. Alarma con buzzer.

### 2026-12-07 06:13 (hora de Ciudad de México) — S11. A5. Alarma con buzzer

- `practicas/a5.html` con `js/practicas/a5.js`: **alarma de puerta**. El botón (como en A3: e20/f20/e22/f22, pin 2 → a20,
  j22 → GND) hace de "sensor" y, mientras está presionado, el buzzer toca una **sirena de dos tonos** (1000 Hz y 500 Hz,
  250 ms cada uno) y el LED "L" de la placa parpadea al ritmo. Buzzer pasivo con resistencia de 220 Ω en serie
  (pin 8 → a5, resistencia c5–c9, + en e9, − en e12, a12 → GND) para proteger el pin; 7 pasos de armado.
  El código introduce **tone()** (frecuencia en Hz), **noTone()** y el if con digitalRead directo.
  Preguntas: qué hace tone(BUZZER, 1000), cuál suena más grave (500 Hz) y qué pasa sin noTone.
  Reto: que la alarma se quede sonando (variable bool) hasta presionar RESET.
- `codigos/arduino/a5_alarma_buzzer.ino` **compila** con arduino-cli (los 5 .ino compilan).
- Mejoras a la plantilla (sirven para las siguientes prácticas):
  - **Sonido real** en la simulación: si el programa usa tone(), el navegador toca la nota (onda cuadrada, volumen bajo)
    con botón "🔊 Sonido / 🔇 Sin sonido". Se calla al pausar, reiniciar, cambiar de pestaña o esconder la página.
  - Las piezas con animación propia (las **ondas del buzzer**) se animan solas en las prácticas.
  - **Corregí** el botón "Mantén presionado" (también en A3): con el ratón encima se veía letra blanca sobre fondo casi blanco.
- Verificación: Chromium a 390 px y 1366 px: capturas de los 7 pasos; simulación manteniendo el botón (a 0.13 s suena
  1000 Hz y el LED "L" prende, a 0.38 s suena 500 Hz y se apaga; al soltar, silencio); comprobé con un espía de Web Audio
  que el oscilador cambia 1000/500 y se detiene al soltar y al pausar. Sin errores en consola; las demás páginas siguen bien.
- Nota: el texto del paso 7 explica que con un buzzer **activo** también suena, pero los dos tonos se oyen casi iguales
  (sigue pendiente la pregunta de qué buzzer traen los kits).
- Sigue: S12, A6. Luz automática con LDR.

### 2026-12-07 06:20 (hora de Ciudad de México) — S12. A6. Luz automática con LDR

- `practicas/a6.html` con `js/practicas/a6.js`: LED como en A1 (pin 13) y **divisor de voltaje**: LDR en f20–f21,
  resistencia de 10 kΩ (café, negro, naranja) de g21 a g25, 5V → j20, A0 → i21 (la unión) y GND → j25. 8 pasos.
  El código introduce una **constante UMBRAL = 400**, el signo **<** y la idea de calibrar con el monitor serie.
  Preguntas: qué pasa con la lectura con más luz, para qué el umbral y para qué la resistencia de 10 kΩ.
  Reto: luz de noche que brilla más entre más oscuro (pin ~9, map al revés y analogWrite, como en A4).
- Simulación con un modelo realista de LDR (tipo GL5528: unos 15 kΩ con 10 lux): deslizador "Luz del cuarto" de 0 a 100 %
  (de 0.1 a 1000 lux, con nombre: noche oscura, poca luz, cuarto con luz…) y botón para **tapar la LDR con el dedo**
  (aparece una tapa oscura encima). Lecturas: cuarto con luz ≈ 787, 50 % ≈ 409 (apagado), 49 % ≈ 393 (prende), tapada ≈ 77.
- Mejoras a la plantilla: los controles reciben el visor 3D (`alCambiar(valor, piezas, visor)`) y `visor.iluminacion(0..1)`
  **oscurece la escena** (luces y fondo), así el LED encendido se luce de noche; al volver a "Armar" la luz regresa a normal
  y al entrar a "Simular" el 3D toma la posición actual de los controles (también arregla la perilla de A4 tras reiniciar).
  El modelo de la LDR acepta `separacion` para que sus patitas entren en hoyos vecinos.
- `codigos/arduino/a6_luz_automatica_ldr.ino` **compila** (los 6 .ino compilan).
- Verificación: Chromium a 390 px y 1366 px: capturas de los 8 pasos, luz en 75, 30, 50 y 49 %, LDR tapada y destapada;
  sin errores en consola ni desplazamiento horizontal; regresión de todas las páginas y de A4 y A5.
- Sigue: S13, A7. Mover un servomotor.

### 2026-12-07 06:26 (hora de Ciudad de México) — S13. A7. Mover un servomotor

- `practicas/a7.html` con `js/practicas/a7.js`: servo SG90 **sin protoboard**, con 3 cables macho–macho metidos en su
  conector (café → GND, rojo → 5V, naranja → pin ~9). 5 pasos, con la advertencia de no girar el brazo con la mano y de
  usar fuente aparte si el Arduino se reinicia o el servo tiembla.
  El código introduce **#include y bibliotecas**, el tipo **Servo**, `attach`, `write` y un **for que cuenta hacia atrás**
  (`angulo--`) para regresar despacio de 180° a 0°.
  Preguntas: qué hace write(90), para qué el #include y qué pasa con delay(30) en el for. Reto: controlar el servo con un
  potenciómetro (map de 0–1023 a 0–180, enlaza con A4).
- Simulación: el brazo se mueve a la **velocidad real del SG90** (unos 0.1 s por cada 60°) y encima del servo hay un
  **transportador amarillo** con 0°, 45°, 90°, 135° y 180° para leer el ángulo; la cámara se acerca a él al simular.
- `codigos/arduino/a7_servomotor.ino` **compila** (necesita la biblioteca Servo; agregué `arduino-cli lib install Servo`
  a las instrucciones de `herramientas/compilar.sh`). Los 7 .ino compilan.
- Modelos: `M.cable` acepta `entradaHasta` (dirección en que entra la punta) para conectores con los hoyos de lado,
  como el del servo. Sin esa opción los cables quedan exactamente igual que antes (lo comprobé con capturas de A4).
- Verificación: Chromium a 390 px y 1366 px: capturas de los 5 pasos y de la simulación a 0.5, 1.5, 2.5, 4.2 y 6 s
  (0°, 90°, 180°, 98° en el barrido y 0°: coincide con los tiempos del programa); sin errores en consola;
  regresión de todas las páginas.
- Sigue: S14, A8. Medir distancia con sensor ultrasónico.

### 2026-12-07 06:35 (hora de Ciudad de México) — S14. A8. Medir distancia con sensor ultrasónico

- `practicas/a8.html` con `js/practicas/a8.js`: HC-SR04 en la orilla de enfrente de la protoboard (j20–j23: VCC, TRIG,
  ECHO, GND) con los "ojos" hacia afuera; 5V → f20, pin 9 → g21 (TRIG), pin 10 → h22 (ECHO), GND → i23. 6 pasos.
  El código introduce **delayMicroseconds**, el pulso de 10 µs en TRIG, **pulseIn**, los tipos **long** y **float** y la
  fórmula `distancia = tiempo × 0.0343 ÷ 2` (se explica la velocidad del sonido y por qué se divide entre 2);
  el LED "L" avisa si algo está a menos de 10 cm.
  Preguntas: por qué entre 2, cuánto da 1166 µs (20 cm) y para qué sirve float. Reto: sensor de reversa con el buzzer de A5.
- Simulación: deslizador "Distancia de la caja" de 3 a 40 cm; en el 3D una **caja de cartón** se mueve sobre una
  **regla amarilla** de 45 cm y un aro azul (sonido) va y uno naranja (eco) regresa, en cámara lenta. La lectura tiene
  ± 0.2 cm de variación, como el sensor real, y el monitor serie escribe 2 decimales igual que Serial.print con float.
- Plantilla: `pasos[i].direccion` y `simulacion.direccion` eligen desde dónde mira la cámara (aquí, de lado para que la
  regla quede a lo ancho); con dirección fija la cámara se ajusta al tamaño de la zona. Las prácticas anteriores no cambian.
- `codigos/arduino/a8_distancia_ultrasonico.ino` **compila**. Ya están las 8 prácticas de Arduino; los 8 .ino compilan.
- Verificación: Chromium a 390 px y 1366 px: capturas de los 6 pasos y de la simulación a 20, 5, 40, 10 y 9 cm
  (lecturas 20.1, 5.1, 40.1, 10.2 y 9.0 cm; el LED "L" se prende abajo de 10), sin errores en consola; regresión de todas
  las páginas y de A4 a A7.
- Sigue: S15, Conoce el ESP32.

### 2026-12-07 06:40 (hora de Ciudad de México) — S15. Conoce el ESP32

- Nueva página `esp32.html` (el menú principal ya la enlaza) con `js/esp32.js`, `js/esp32-3d.js` y `js/esp32-datos.js`:
  1. **La placa en 3D como diagrama de pines** (antena arriba, USB abajo) y 6 grupos con letreros de color en los pines:
     Energía, Para tus proyectos (los GPIO sin trampas), Solo entrada (34, 35, 36/VP, 39/VN), Analógicos que funcionan
     con WiFi (ADC1), Táctiles (T0–T9) y Con cuidado (2, 5, 12, 15, TX0/RX0 y EN), cada uno con su explicación.
     Botón para hacer parpadear el LED azul (GPIO 2).
  2. **Comparación con el Arduino UNO** (3.3 V contra 5 V, velocidad, memoria, WiFi, Bluetooth, analogRead de 0 a 4095,
     pines táctiles, LED de la placa) con lo que significa para el alumno; en celular cada renglón es una tarjeta.
  3. **Instalación en el IDE de Arduino 2**, 6 pasos (Gestor de tarjetas → "esp32 by Espressif Systems", placa
     "DOIT ESP32 DEVKIT V1", puerto, Blink con el 2) y 4 problemas comunes (cable solo de carga y drivers CP210x/CH340,
     botón BOOT en "Connecting…", botón EN, y la URL de Espressif si no aparece el paquete).
     Verifiqué en la documentación de Espressif la URL `https://espressif.github.io/arduino-esp32/package_esp32_index.json`
     y en el foro de Arduino que "esp32 by Espressif Systems" ya aparece en el Gestor de tarjetas sin agregar URL.
  4. **Lista de prácticas E1 a E9** (en `js/comun/lista-practicas.js`, todas "En construcción" por ahora).
- Verificación: Chromium a 390 px y 1366 px, los 6 grupos (4, 15, 4, 6, 9 y 7 letreros, sin encimarse), sin errores en
  consola ni desplazamiento horizontal; regresión de todas las páginas.
- Sigue: S16, E1. Parpadeo de LED con ESP32 (habrá que adaptar la plantilla para la placa ESP32 y el núcleo esp32 de arduino-cli).

### 2026-12-07 06:45 (hora de Ciudad de México) — S16. E1. Parpadeo de LED con ESP32

- `practicas/e1.html` con `js/practicas/e1.js`: el ESP32 DevKit cruza el canal (filas b e i, del 3V3 en la columna 2
  al D23 en la 16; solo queda libre la fila j). LED rojo con 220 Ω a la derecha de la placa: j6 (GPIO 4) → j20,
  resistencia g20–g24, LED en i24/i25 y j25 → j3 (GND). 6 pasos (el último explica la placa "DOIT ESP32 DEVKIT V1",
  el puerto y el botón BOOT). El LED azul (GPIO 2) y el rojo se turnan cada 500 ms y el monitor serie dice cuál está
  prendido. El código explica GPIO contra "D4", HIGH = 3.3 V y **Serial a 115200**.
  Preguntas: volts de HIGH, qué número va en el código para "D4" y letras raras en el monitor serie. Reto: el rojo al doble de velocidad.
- Plantilla preparada para ESP32: el simulador sabe la placa (LED_BUILTIN = 2, analogRead de 0 a 4095 y **touchRead**
  para la práctica E2), la lista de pines dice "GPIO 4" y "HIGH (3.3 V)", y los campos `analogicos` y `tactiles`
  de la simulación muestran esas lecturas. Las prácticas de Arduino no cambian (revisado).
- `codigos/esp32/e1_parpadeo_esp32.ino` **compila** con arduino-cli y el núcleo **esp32 4.0.0** de Espressif para
  `esp32:esp32:esp32doit-devkit-v1` (actualicé las instrucciones de `herramientas/compilar.sh`). Los 9 .ino compilan.
- Verificación: Chromium a 390 px y 1366 px, capturas de los 6 pasos y de la simulación (a 0.25 s azul, a 0.75 s rojo),
  enlaces de regreso a esp32.html y descarga del .ino; sin errores en consola; regresión de todas las páginas.
- Sigue: S17, E2. Sensor táctil.

### 2026-12-07 06:48 (hora de Ciudad de México) — S17. E2. Sensor táctil

- `practicas/e2.html` con `js/practicas/e2.js`: ESP32 como en E1; LED rojo en el **GPIO 23** (j16 → j20, 220 Ω g20–g24,
  LED i24/i25, j25 → GND) y un cable del **GPIO 4 (T0)** (j6) a un **cuadro de papel aluminio** pegado en la mesa. 6 pasos.
  El código introduce **touchRead** (baja al tocar) y otra vez un UMBRAL (30) que se calibra con el monitor serie,
  como en la luz automática de A6. Preguntas: qué pasa al tocar, por qué el 4 y no el 34, para qué el monitor serie.
  Reto: interruptor táctil (cambia con cada toque).
- Simulación: botón "Mantén presionado para tocar el aluminio" (el aluminio brilla y aparece un anillo que late);
  touchRead da unos 62 sin tocar y unos 12 tocando, con un poco de variación. Comprobado: 64 → LED apagado, 9–14 → prendido.
- `codigos/esp32/e2_sensor_tactil.ino` **compila** con el núcleo esp32 4.0.0.
- Verificación: Chromium a 390 px y 1366 px, capturas de los 6 pasos y tocando; sin errores; regresión de todas las páginas.
- Sigue: S18, E3. Temperatura y humedad con DHT11.

### 2026-12-07 06:52 (hora de Ciudad de México) — S18. E3. Temperatura y humedad con DHT11

- Nuevo modelo 3D `M.dht11Modulo()`: módulo DHT11 de 3 pines (S, +, −) con el sensor azul de rejilla, de pie como el HC-SR04.
- `practicas/e3.html` con `js/practicas/e3.js`: ESP32 como en E1, módulo en j20–j22 con la rejilla hacia afuera;
  3V3 (j2) → g21, GND (j3) → h22 y GPIO 4 (j6) → f20. 6 pasos; el último explica cómo instalar "DHT sensor library"
  de Adafruit (con "Adafruit Unified Sensor"). El paso 2 explica qué hacer si el sensor es de 4 patitas.
  El código introduce **#include <DHT.h>**, el objeto `DHT dht(4, DHT11)`, `readHumidity`/`readTemperature`,
  **isnan**, el operador **||** y **return** dentro del loop. Preguntas: por qué esperar 2 s, qué revisar si dice que
  no se pudo leer, qué guarda float. Reto: alarma de calor con el LED azul.
- Simulación: deslizadores de temperatura (0–50 °C) y humedad (20–90 %, el rango del DHT11, que entrega enteros) y un botón
  para **desconectar el cable de datos** (el cable verde desaparece y el monitor serie muestra el mensaje de error).
- Plantilla: `A.sensor(nombre)` para sensores que se leen con biblioteca (la simulación contesta con `leerSensor`) y
  `simulacion.textoPin` para describir un pin a la medida.
- `codigos/esp32/e3_dht11_monitor.ino` **compila** (DHT sensor library 1.4.7, núcleo esp32 4.0.0).
- Verificación: Chromium a 390 px y 1366 px; lecturas 24 °C/55 % y 35 °C/80 %, y el mensaje de error con el cable
  desconectado; sin errores en consola; regresión de todas las páginas.
- Pendiente para después: agregar el DHT11 al banco de componentes (necesita foto con licencia libre verificada).
- Sigue: S19, E4. Pantalla OLED.

### 2026-12-07 06:58 (hora de Ciudad de México) — S19. E4. Pantalla OLED

- Nuevo modelo 3D `M.oledModulo()`: pantalla OLED 0.96" I2C (GND, VCC, SCL, SDA) acostada, con su pantalla que
  **muestra lo que dibuja el programa** (`setPantalla(lienzo)`).
- Nuevo `js/comun/oled-sim.js`: pantalla simulada de 128 × 64 como Adafruit_SSD1306/GFX (clearDisplay, setTextSize,
  setCursor, print/println con decimales, drawLine, drawRect, fillRect y display, en celdas de 6 × 8 y pixeles de 1 bit).
  La plantilla la activa con `simulacion.oled = { pieza }`: el programa la usa como `A.oled` y se ve grande en el panel
  de Simular y también en el 3D.
- `practicas/e4.html` con `js/practicas/e4.js`: OLED en j20–j23 (pantalla hacia enfrente) por I2C (SDA → GPIO 21,
  SCL → GPIO 22) y el DHT11 de E3 en e26–e28 tomando la energía de las columnas de la OLED (el 3V3 del ESP32 solo tiene
  un hoyo libre). 8 pasos; tiempo sugerido: 2 sesiones. Saluda con "Hola!" en tamaño 3 y luego muestra "Estacion del
  clima" (la letra de la pantalla no tiene acentos), una línea y la temperatura y la humedad en tamaño 2.
  Preguntas: para qué display(), cuáles son SDA y SCL, cuánto mide la letra de tamaño 2. Reto: barra de temperatura.
- `codigos/esp32/e4_oled_dht11.ino` **compila** (Adafruit SSD1306, Adafruit GFX y DHT sensor library).
- Verificación: Chromium a 390 px y 1366 px; capturas de los 8 pasos, del saludo, de los datos (35 C / 80 %) y del
  mensaje "Error DHT" con el cable desconectado; sin errores en consola; regresión de todas las páginas.
- Sigue: S20, E5. Control por WiFi.

### 2026-12-07 11:05 (hora de Ciudad de México) — S20. E5. Control por WiFi

- `practicas/e5.html` con `js/practicas/e5.js`: el circuito de E2 sin el aluminio (LED rojo en el **GPIO 23** con 220 Ω).
  6 pasos: armado, cambiar el nombre de la red por el número de equipo (clave de 8 caracteres o más), botón EN para ver
  la dirección en el monitor serie, y cómo conectar el celular ("sin internet" → mantener conexión; apagar datos móviles).
  Tiempo sugerido: 2 sesiones.
- El código usa **WiFi.softAP** (el ESP32 crea su propia red "ESP32-Equipo1", sin internet) y **WebServer.h**:
  `mandarPagina()` arma la página HTML en un String (explica h1, p, enlaces y el estilo), `servidor.on("/prender", prender)`,
  `send(200, "text/html", html)` y `handleClient()` en el loop. Preguntas: qué dirección escribir (192.168.4.1), si
  necesita internet y qué pasa sin handleClient. Reto: dos botones más para el LED azul (GPIO 2).
- **Celular simulado** nuevo (`js/comun/celular-sim.js`, se activa con `simulacion.celular`): lista de redes Wi-Fi
  (la del ESP32 aparece solo cuando el programa corre), contraseña (avisa si es incorrecta), navegador con barra de
  dirección y la **página que arma el programa**, dibujada en un iframe sin scripts; al tocar Prender/Apagar le pide
  esa dirección al ESP32 simulado. Mensajes para dirección equivocada, https, 404 ("Not found: /…", como WebServer),
  programa en pausa y conexión perdida al reiniciar.
- `arduino-sim.js`: `A.WiFi.softAP` / `softAPIP` (rechaza claves de 1 a 7 caracteres, como el ESP32 real),
  `A.crearServidor(80)` con on/begin/handleClient/send, `A.globales` y `arduino.pedir(ruta, responder)`.
- Comprobé con un script que la página del simulador es **idéntica** a la que arma el C++ (con el LED prendido y apagado).
- `codigos/esp32/e5_control_wifi.ino` **compila sin advertencias** (`--warnings all`) con el núcleo esp32 3.3.4.
  Revisé en el código fuente del núcleo el mensaje 404 de WebServer y el mínimo de 8 caracteres de softAP.
- Verificación: Chromium a 390 px y 1366 px: capturas de los 6 pasos; recorrido completo del celular (clave mala y buena,
  www.google.com, 192.168.4.1, Prender → GPIO 23 en HIGH y "PRENDIDO", Apagar, /hola → 404, pausa, reinicio);
  modo proyector; sin errores en consola ni desplazamiento horizontal; regresión de las 20 páginas.
- Sigue: S21, E6. Estación del clima por WiFi (el celular simulado ya sirve; ver pregunta para Edgar sobre el modo WiFi).

### 2026-12-07 11:13 (hora de Ciudad de México) — S21. E6. Estación del clima por WiFi

- Nota sobre S20: el .ino de E5 también **compila sin advertencias con el núcleo esp32 4.0.0** (lo instalé después).
- `practicas/e6.html` con `js/practicas/e6.js`: el circuito de E3 (DHT11 en j20–j22, datos al GPIO 4). 6 pasos; el 4.º
  explica escribir el nombre y la clave de la red de la casa y que el ESP32 solo usa **2.4 GHz**; el 5.º, los puntos
  del monitor serie y la dirección que da el módem.
- El código introduce el **otro modo de WiFi**: `WiFi.begin` + `while (WiFi.status() != WL_CONNECTED)` con puntos
  y `WiFi.localIP()`. La página lee el sensor en cada petición, pega los números con `String(temperatura, 0)` y usa
  `<meta http-equiv='refresh' content='5'>` para actualizarse sola. Preguntas: por qué la IP ya no es 192.168.4.1,
  qué hace refresh y qué revisar si solo salen puntos. Reto: aviso rojo "¡Hace calor!" arriba de 30 °C.
- Simulador: `WiFi.begin/status/localIP` en `arduino-sim.js` (tarda 1.5 s; con nombre o clave mal nunca conecta,
  como el real). El celular simulado ahora acepta **redes de la casa** (`simulacion.celular.redes`): siempre aparecen,
  el celular sigue conectado aunque el ESP32 se reinicie, y solo muestra el aviso "sin internet" en la red del ESP32.
  También **recarga sola** la página cuando trae meta refresh (sin borrar la página vieja mientras llega la nueva).
  Nuevo control `interruptor` en la plantilla (se queda presionado), usado para desconectar el cable del DHT11.
- Comprobé con un script que la página del simulador es idéntica a la del C++ (con datos y con error del sensor).
- `codigos/esp32/e6_clima_wifi.ino` **compila sin advertencias** (núcleo esp32 4.0.0, DHT sensor library 1.4.7).
- Verificación: Chromium a 390 px y 1366 px: pasos; recorrido completo (celular en MiCasa antes de ejecutar → "nadie
  contesta"; después 24 °C / 55 %; deslizador a 35 °C → la página cambia sola a los 5 s; cable desconectado → "No se
  pudo leer el sensor"; reconectado → datos; reinicio → el celular sigue en MiCasa). E5 sigue funcionando igual.
  Sin errores en consola ni desplazamiento horizontal; regresión de las 21 páginas.
- Sigue: S22, E7. Control por Bluetooth (hay que elegir una app gratuita y verificar que siga disponible).

### 2026-12-07 11:23 (hora de Ciudad de México) — S22. E7. Control por Bluetooth

- Habilidades usadas en esta sesión: `verification-before-completion` (desde que Edgar agregó la sección de habilidades
  a CLAUDE.md, a media sesión; E5 y E6 ya se habían verificado igual: compilación, recorrido en navegador y regresión).
- **App elegida:** "Serial Bluetooth Terminal" de Kai Morich (gratis, Android, paquete `de.kai_morich.serial_bluetooth_terminal`;
  busqué y su versión 1.52 sigue publicada). El iPhone no permite Bluetooth clásico, así que la práctica lo dice en
  el material, en un paso y en una pregunta.
- `practicas/e7.html` con `js/practicas/e7.js`: circuito de E5 (LED en el GPIO 23). 6 pasos (vincular en Ajustes →
  Bluetooth; en la app: ☰ → Devices → Bluetooth Classic, conectar, mandar P/A y configurar M1 y M2).
  El código usa **BluetoothSerial**: `SerialBT.begin("ESP32-Equipo1")`, `available()`, `char letra = read()`,
  comillas simples para letras, `else if`, `&&` y `!=`, e ignora el Enter (\r \n) que manda la app.
  Preguntas: por qué no sirve el iPhone, qué pasa al mandar "hola" (¡la a apaga el LED, porque lee letra por letra!)
  y Bluetooth contra WiFi. Reto: letra T que cambia el LED con `!digitalRead(LED)`.
- Simulador: `A.crearBluetooth()` (begin/available/read/print/println) en `arduino-sim.js` y **celular con Bluetooth**
  nuevo (`js/comun/celular-bt.js`, se activa con `simulacion.celularBT`): Ajustes → Bluetooth para vincular (el ESP32
  aparece solo con el programa corriendo) y una app de terminal con conectar/desconectar, conversación (→ enviado,
  ← recibido), botones M1: P y M2: A y campo para escribir (manda \r\n como la app real). Al reiniciar: "Se perdió la conexión".
- `codigos/esp32/e7_control_bluetooth.ino` **compila** con el núcleo esp32 **4.0.0** (sin advertencias, 82 %) y con el
  **3.3.4** (80 %), donde sale un aviso "BluetoothSerial is deprecated" que no impide usarlo; lo explico en el código
  para que no asuste a los alumnos. E5 y E6 también compilan con los dos núcleos.
- Verificación: Chromium a 390 px y 1366 px: pasos; conectar sin vincular (aviso), vincular, conectar, M1 → GPIO 23 HIGH
  y "LED prendido", "hola" → 3 × "No entiendo" y LED apagado, M2, reinicio; sin errores en consola ni desplazamiento
  horizontal; regresión de las 22 páginas (y E5/E6 completas otra vez).
- Sigue: S23, E8. Servomotor con PWM.

### 2026-12-07 11:28 (hora de Ciudad de México) — S23. E8. Servomotor con PWM

- Habilidades: `verification-before-completion`.
- Decisión: en lugar de instalar la biblioteca ESP32Servo, la práctica hace **la señal PWM a mano** con
  `ledcAttach(13, 50, 16)` y `ledcWrite` (vienen con el núcleo 3.x/4.x). Así se entiende qué es el PWM de un servo:
  un pulso cada 20 ms cuyo ancho (0.5 a 2.4 ms) da el ángulo. Lo explico con `map` y una regla de tres
  (90° → 1450 µs → duty 4751). En el código menciono que ESP32Servo existe y lo hace solo.
- Circuito: todo en la **fila de atrás** del ESP32 (fila a de la protoboard): a2 VIN → rojo, a3 GND → café,
  a4 GPIO 13 → naranja. VIN da los 5 V del USB para el motor; la señal de 3.3 V sí le alcanza al SG90.
  El servo va detrás de la protoboard con el transportador de A7 (lo exporté de `a7.js` para reutilizarlo).
  6 pasos, incluido qué hacer si el ESP32 se reinicia por falta de corriente.
- Simulador: `A.ledcAttach` / `A.ledcWrite` en `arduino-sim.js`; la lista de pines muestra frecuencia, duty y ancho del
  pulso; la **gráfica PWM** de la plantilla ahora entiende LEDC (3.3 V, 2 periodos de 20 ms, ancho en ms y una nota
  de la práctica: "El servo lo lee como 90°"). Revisé que la gráfica de A4 siga igual.
- Preguntas: cada cuánto llega el pulso, qué decide el ángulo y por qué el rojo va a VIN. Reto: regreso lento con for.
- `codigos/esp32/e8_servo_pwm.ino` **compila sin advertencias** con los núcleos esp32 **3.3.4** y **4.0.0**.
- Verificación: Chromium a 390 px y 1366 px: pasos (moví el servo para que los cables entren derechos al conector),
  simulación (0° → 500 µs / duty 1638, 90° → 1450 µs / 4751, 180° → 2400 µs / 7864, el brazo sigue al pulso);
  sin errores en consola ni desplazamiento horizontal; regresión de las 23 páginas.
- Sigue: S24, E9. Lector RFID RC522.

### 2026-12-07 11:34 (hora de Ciudad de México) — S24. E9. Lector de tarjetas RFID RC522

- Habilidades: `verification-before-completion`.
- Modelos 3D nuevos en `modelos.js`: `rc522Modulo()` (placa azul de 60 × 40 mm con la antena dibujada, chip, cristal
  y tira de 8 pines hacia arriba: SDA, SCK, MOSI, MISO, IRQ, GND, RST, 3.3V; `setLeyendo` ilumina la antena) y
  `tarjetaRfid('tarjeta' | 'llavero')` (tarjeta blanca y llavero azul en forma de gota con su aro).
- `practicas/e9.html` con `js/practicas/e9.js`: lector acostado enfrente de la protoboard con cables hembra–macho a la
  fila j (3.3V → 3V3, GND, SDA → GPIO 5, SCK → 18, MISO → 19, MOSI → 23, RST → 22; IRQ libre). LED verde (GPIO 26) y
  rojo (GPIO 27) en la mitad de atrás, con cables desde la fila a y los cátodos al riel − de atrás (unido al GND de a3).
  8 pasos; tiempo sugerido: 2 sesiones. El último explica instalar "MFRC522" y **copiar el número de tu tarjeta**
  del monitor serie a TARJETA_PERMITIDA.
- El código explica SPI, `PICC_IsNewCardPresent`/`PICC_ReadCardSerial` con `return`, cómo se arma el UID en
  hexadecimal (0 adelante, espacios, `toUpperCase`), la comparación con `==` y `PICC_HaltA`.
  Preguntas: cómo reconoce la tarjeta, a qué pin va el 3.3V y qué pasa si dejas la tarjeta encima. Reto: dos tarjetas con `||`.
- Simulación: botones (mantener) para acercar la tarjeta blanca (A3 5F 12 9C, permitida) o el llavero (7B 2E C4 15):
  la pieza sube encima de la antena, el monitor serie muestra el número y se prende el LED que toca 2 s; si la dejas
  encima no se vuelve a leer (como con HaltA real) hasta que la alejas.
- `codigos/esp32/e9_lector_rfid.ino` **compila sin advertencias** (núcleo esp32 4.0.0, MFRC522 1.4.12).
- Verificación: Chromium a 390 px y 1366 px: 8 pasos (capturas), tarjeta blanca → "Acceso permitido" y GPIO 26 en HIGH,
  se queda encima → ya no se repite, llavero → "Acceso negado" y GPIO 27 en HIGH; corregí la forma del llavero (el aro
  quedaba suelto). Sin errores en consola ni desplazamiento horizontal; regresión de las 24 páginas.
- Pendiente para después: agregar el RC522, el DHT11 y la OLED al banco de componentes (necesitan foto con licencia
  libre verificada).
- Con esto quedan todas las prácticas de ESP32 (E1–E9). Sigue: S28 (contador de avance) según el orden nuevo de
  PENDIENTES.md (las secciones nuevas S28–S37 van antes del Cierre S25–S27).

### 2026-12-07 11:38 (hora de Ciudad de México) — S28. Contador de avance

- Habilidades: `verification-before-completion`.
- Nuevo `js/comun/avance.js`: guarda en `localStorage` (clave `sim3d-avance`, todo dentro de try/catch; si el navegador
  no deja guardar, funciona en memoria mientras la página esté abierta) qué módulos y prácticas terminó el alumno.
  Cuentan 22: 5 módulos (banco, protoboard, código de colores, ley de Ohm y "Conoce el ESP32") y las 17 prácticas
  listas (A1–A8 y E1–E9). Las prácticas nuevas que se marquen `listo: true` se suman solas.
- Cada práctica tiene al final de "Preguntas" el botón **Marcar práctica como terminada** (se puede desmarcar) y, ya
  marcada, una etiqueta "✔ Terminada" junto al título. Los 4 módulos y la sección "Conoce el ESP32" tienen su botón al final.
- Menú principal: panel **"Tu avance"** con "X de 22 módulos y prácticas terminados", barra de progreso (con
  role=progressbar) y botón "Borrar mi avance" (pide confirmación). Las tarjetas dicen "✔ Terminada" o "3 de 10 terminadas".
  En arduino.html y esp32.html, las prácticas terminadas llevan "✔ Terminada" y su número en verde.
- Se actualiza si se cambia en otra pestaña y al regresar con el botón "atrás".
- Verificación: Chromium a 390 px y 1366 px: marqué A1, E1, E2, banco y Conoce el ESP32 → el menú dice 5 de 22, las
  tarjetas y listas muestran sus marcas; "Borrar mi avance" deja 0 de 22. Probé también con localStorage bloqueado
  (sin errores). Sin errores en consola ni desplazamiento horizontal; regresión de las 25 páginas.
- Decisión: marcar es manual (botón), no automático al contestar, para que el alumno decida cuándo terminó
  (armar, programar y contestar). Si Edgar prefiere que se marque solo al contestar las 3 preguntas, es un cambio pequeño.
- Sigue: S29. Pestañas en cada componente del banco y de "Conoce el ESP32".

### 2026-12-07 11:45 (hora de Ciudad de México) — S29a. Pestañas en el banco de componentes

- Habilidades: `verification-before-completion`.
- Dividí S29 en S29a (banco) y S29b ("Conoce el ESP32"), en PENDIENTES.md.
- La ficha de cada pieza ahora tiene 4 pestañas (en celular van en 2 renglones para que se lean completas):
  **Resumen** (para qué sirve, cómo se conecta y error común: lo que ya había), **Pines** (cada renglón es un botón:
  marca el pin en el 3D con un aro amarillo que late y su letrero resaltado; tocarlo otra vez quita la marca),
  **Ejemplo** (circuito en pasos, programa mínimo con colores y enlace a la práctica donde se usa) y
  **Especificaciones** (tabla de voltaje, corriente, medidas y otros datos).
- Datos nuevos en `js/comun/fichas-extra.js` para las 12 piezas (qué pines del modelo marcar, ejemplos y datos técnicos
  típicos de hoja de datos: LED, resistencia ¼ W, botón 6×6, potenciómetro B10K, buzzer de 12 mm, LDR GL5528, SG90,
  HC-SR04, protoboard de 400 puntos, cables dupont, Arduino UNO R3 y ESP32 DevKit V1). Los programas mínimos son
  versiones cortas de los de las prácticas (mismos pines).
- `banco3d.js`: nueva función `resaltar(pines, nombre)`.
- Verificación: Chromium a 390 px y 1366 px: en las 12 piezas probé las 4 pestañas, marcar y desmarcar un pin
  (capturas de LED, botón, servo, protoboard, Arduino y ESP32; ajusté el tamaño del aro para no tapar pines vecinos);
  sin errores en consola ni desplazamiento horizontal; regresión de las 25 páginas.
- Sigue: S29b, pestañas en "Conoce el ESP32".

### 2026-12-07 11:46 (hora de Ciudad de México) — S29b. Pestañas en "Conoce el ESP32" (S29 terminado)

- Habilidades: `verification-before-completion`.
- En esp32.html, junto a la placa en 3D, la información va en las mismas 4 pestañas del banco: **Resumen** (para qué
  sirve, cómo se conecta y error común, tomados de la ficha del banco), **Pines** (los 6 grupos de pines que ya había,
  marcados en el 3D; abre en esta pestaña), **Ejemplo** (primer programa con el LED azul y enlace a E1) y
  **Especificaciones** (los mismos datos del banco). Los letreros de pines solo se ven en la pestaña Pines.
  Las secciones de comparación con el UNO, instalación y prácticas siguen igual debajo.
- Verificación: Chromium a 390 px y 1366 px: las 4 pestañas, letreros que se quitan y regresan, cambio de grupo;
  sin errores en consola ni desplazamiento horizontal.
- Sigue: S30. A9. LED RGB.

### 2026-12-07 11:50 (hora de Ciudad de México) — S30. A9. LED RGB

- Habilidades: `verification-before-completion`.
- Nuevo modelo 3D `M.ledRgb()`: cápsula blanca lechosa, 4 patitas (rojo, cátodo más largo, verde, azul) y
  `setColor(r, g, b)` que mezcla la luz (amarillo, cian, blanco…) con resplandor del color.
- `practicas/a9.html` con `js/practicas/a9.js`: LED en i14–i17 (cátodo en i15), una resistencia de 220 Ω por color
  cruzando el canal (c→f en las columnas 14, 16 y 17), pines ~11 (rojo), ~10 (verde) y ~9 (azul), cátodo a la línea −
  de abajo y GND del Arduino a esa línea. 6 pasos; el último explica qué cambiar si el LED es de ánodo común.
- El código introduce una **función con parámetros** `color(r, g, b)` y la mezcla de luz (rojo + verde = amarillo…).
  Preguntas: qué color da (255, 255, 0), por qué pines con ~ y qué patita va a GND. Reto: degradado de rojo a azul con for.
- La tarjeta del menú de Arduino ya no dice "8 prácticas" (ahora crecerá).
- `codigos/arduino/a9_led_rgb.ino` **compila** con arduino:avr 1.8.8 para el UNO (sin advertencias del programa).
- Verificación: Chromium a 390 px y 1366 px: 6 pasos y simulación (pines 255/0/0 → rojo, 255/255/0 → amarillo; el LED
  3D cambia de color); sin errores en consola ni desplazamiento horizontal; regresión de las 26 páginas.
- Sigue: S31. A10. Mini piano.

### 2026-12-07 11:52 (hora de Ciudad de México) — S31. A10. Mini piano

- Habilidades: `verification-before-completion`.
- `practicas/a10.html` con `js/practicas/a10.js`: buzzer pasivo como en A5 (pin 8, 220 Ω) y 4 botones cruzando el canal
  (Do, Re, Mi y Fa en los pines 2 a 5 con INPUT_PULLUP; el otro lado de cada uno a la línea − de abajo). 7 pasos.
- El código usa notas en hertz (262, 294, 330 y 349 Hz), **else if** para elegir la tecla y una variable
  `notaAnterior` para llamar a tone()/noTone() solo cuando cambia la tecla (así la nota suena limpia).
  Preguntas: cuál nota es más aguda, qué suena con dos teclas a la vez (gana la primera del if) y para qué noTone.
  Reto: quinta tecla Sol (392 Hz) en el pin 6.
- Simulación: 4 teclas (mantener presionado) que suenan con el audio del navegador; el botón 3D se hunde y el buzzer
  muestra las ondas.
- `codigos/arduino/a10_mini_piano.ino` **compila** (UNO, sin advertencias del programa).
- Verificación: Chromium a 390 px y 1366 px: 7 pasos; Do → pin 2 LOW y tono de 262 Hz, Mi → 330 Hz, al soltar →
  silencio; sin errores en consola ni desplazamiento horizontal.
- Sigue: S32. A11. Motor de CD con transistor.

### 2026-12-07 11:55 (hora de Ciudad de México) — S32. A11. Motor de CD con transistor

- Habilidades: `verification-before-completion`.
- Modelos 3D nuevos: `M.diodo()` (1N4007 negro con franja del cátodo), `M.transistorTip120()` (TO-220 con aleta y
  patitas B, C, E) y `M.motorDC()` (motor tipo 130 con hélice que gira según `setVelocidad`).
- Decisión: usé el **TIP120** y no el 2N2222 porque el TIP120 tiene el mismo orden de patitas (B, C, E con las letras
  hacia ti) en todos los fabricantes; el 2N2222A en TO-92 viene como E-B-C o C-B-E según la marca y es fácil
  equivocarse. Base con 1 kΩ al pin ~9, emisor a GND, motor entre 5V y el colector, y diodo 1N4007 en paralelo con el
  motor (franja hacia 5V).
- `practicas/a11.html` con `js/practicas/a11.js`: 8 pasos (incluye revisar la franja del diodo y qué hacer si el
  Arduino se reinicia: portapilas de 4 AA con GND común). Tiempo sugerido: 2 sesiones. El código explica por qué hace
  falta el transistor (20 mA del pin contra 100–300 mA del motor), PWM para la velocidad y para qué es el diodo.
  Preguntas sobre esas tres ideas. Reto: velocidad con potenciómetro (analogRead / 4).
- Simulación: la hélice gira lento con 120 y rápido con 255 (con menos de 50 no arranca, como un motor real); la lista
  dice qué pasa y la gráfica PWM muestra la señal de la base.
- `codigos/arduino/a11_motor_transistor.ino` **compila** (UNO).
- Verificación: Chromium a 390 px y 1366 px: 8 pasos y simulación; sin errores en consola ni desplazamiento horizontal.
- Preguntas para Edgar (agregada arriba): ninguna nueva; si en tus kits hay 2N2222 en vez de TIP120, puedo cambiar la práctica.
- Sigue: S33. A12. Sensor de temperatura.

### 2026-12-07 16:05 (hora de Ciudad de México) — S33. A12. Sensor de temperatura

- Sesión nueva: el candado anterior (11:55) tenía más de 2 horas, así que se tomó.
- Habilidades: `verification-before-completion`.
- **Decisión: LM35** (LM35DZ) y no TMP36. El LM35 se vende en Steren, UNIT Electronics, AG Electrónica y Mercado Libre;
  el TMP36 casi siempre hay que pedirlo a tiendas en línea o viene solo en kits importados. La práctica lo explica y el
  código trae, en un comentario, la fórmula del TMP36 por si algún kit lo trae (`(voltaje - 0.5) * 100.0`).
- Modelo 3D nuevo `M.lm35()`: encapsulado TO-92 (medio cilindro negro con "LM35 DZ" en la cara plana), patitas VS,
  VOUT y GND, y `setCalor(0..1)` que muestra un resplandor naranja cuando el sensor está caliente.
- `practicas/a12.html` con `js/practicas/a12.js`: LED de alarma como en A6 (pin 13, 220 Ω c10–c14, LED e14/e15) y
  LM35 con la cara plana hacia el alumno en e20 (+), e21 (salida) y e22 (−); 5V → a20, A0 → a21, GND → a22. 7 pasos;
  el 5 y el 7 avisan que si el LM35 queda al revés se calienta mucho y hay que desconectar el USB.
- El código introduce **float** y la conversión en tres pasos (lectura → volts → grados), explica por qué se escribe
  5.0 y 1024.0 con punto, y `Serial.print(temperatura, 1)`. LED encendido arriba de 30 °C.
  Preguntas: 0.28 V → 28 °C, por qué 5.0 con punto, por qué la temperatura cambia de medio grado en medio grado.
  Reto: promedio de 10 lecturas con for (la variante del reto también compila).
- Simulación: deslizador "Temperatura del cuarto" (10 a 40 °C) y botón "apretar el sensor con los dedos"; el sensor se
  calienta y enfría poco a poco (modelo térmico sencillo, más rápido que el real para que se vea en clase) y el último
  escalón de analogRead "brinca" un poco como en el circuito real. La lista de pines muestra lectura → volts → °C.
- `codigos/arduino/a12_sensor_temperatura.ino` **compila** con arduino:avr 1.8.8 para el UNO (`--warnings all`, sin advertencias).
- Verificación: Chromium a 390 px y 1366 px: 7 pasos; al iniciar 49 → 23.9 °C y LED apagado; apretando 7 s → 32.7 °C y
  LED encendido; al soltar regresa a unos 25 °C y se apaga; cuarto a 35 °C → LED encendido; a 10 °C → 10.3 °C.
  Sin errores en consola ni desplazamiento horizontal; regresión de las 28 páginas sin errores.
- Nota de método: esta vez no se pudo dejar un servidor web corriendo en segundo plano; las pruebas abren las páginas
  con Playwright entregando los archivos del repositorio directamente (mismo resultado).
- Sigue: S34. A13. Motor paso a paso.

### 2026-12-07 16:13 (hora de Ciudad de México) — S34. A13. Motor paso a paso

- Habilidades: `verification-before-completion`.
- (Corrección: la entrada anterior decía 16:35; la hora real fue 16:05.)
- Modelos 3D nuevos: `M.driverUln2003()` (plaquita verde con chip ULN2003A, pines IN1–IN4, pines − y + con su
  puente, conector blanco y 4 LEDs A–D con `setLeds`), `M.motorPasos()` (28BYJ-48 con tapa azul, orejas, flecha
  corrida del centro, manecilla roja y disco con marcas cada 90°; `setAngulo`) y `M.cablePlano()` (los 5 hilos del
  motor con su conector blanco). También agregué `lm35` y estos modelos al `CATALOGO`.
- Simulador: `A.crearStepper(pasos, p1, p2, p3, p4)` imita la biblioteca Stepper.h (misma secuencia 1010, 0110, 0101,
  1001 y mismo tiempo entre pasos); en el programa se usa `yield* motor.step(n)`.
- Plantilla de práctica: 3 ganchos opcionales nuevos que no dependen del 3D: `seguirPin`, `reiniciarEstado` y
  `lineasExtra` (renglones extra en la lista de pines). Las demás prácticas no cambian.
- `practicas/a13.html` con `js/practicas/a13.js`: sin protoboard; IN1–IN4 a los pines 8–11 con cables hembra–macho,
  − a GND y + a 5V. 6 pasos. El código usa `Stepper motor(2048, 8, 10, 9, 11)` y explica por qué ese orden,
  setSpeed(10), una vuelta completa y luego 4 cuartos de vuelta de regreso con un **for** (la manecilla regresa justo
  al inicio). Preguntas: pasos para media vuelta, el signo menos, el orden 8, 10, 9, 11. Reto: manecilla que sigue a un
  potenciómetro (la variante del reto también compila).
- Simulación: la práctica "mira" las 4 bobinas como el motor real para decidir hacia dónde gira cada paso; los LEDs del
  driver se prenden de dos en dos y la lista dice cuántos pasos y grados lleva. Si las bobinas se prenden en desorden,
  avisa que el motor vibra (probado: con 8, 9, 10, 11 el motor casi no avanza y marca 63 vibraciones; con 8, 10, 9, 11
  da exactamente 100 − 30 = 70 pasos).
- `codigos/arduino/a13_motor_paso_a_paso.ino` **compila** (UNO, Stepper 1.1.3, `--warnings all` sin advertencias).
  `herramientas/compilar.sh` ahora indica instalar también Stepper.
- Verificación: Chromium a 390 px y 1366 px: 6 pasos; a los 6.7 s marca 2048 pasos = 360.0°, luego 270°, 180°, 90° y
  0.0° en los cuartos de vuelta; Reiniciar regresa a 0; sin errores en consola ni desplazamiento horizontal;
  regresión de las 29 páginas sin errores.
- Sigue: S35. A14. Planta inteligente.

### 2026-12-07 16:19 (hora de Ciudad de México) — S35. A14. Planta inteligente

- Habilidades: `verification-before-completion`.
- Modelos 3D nuevos: `M.sensorHumedadSuelo()` (sensor capacitivo v1.2 negro con punta, componentes, letras AOUT, VCC,
  GND, línea blanca de "hasta aquí" y conector blanco arriba) y `M.maceta()` (maceta de barro con tierra y planta;
  `setHumedad` cambia el color de la tierra y hace que las hojas se caigan y se pongan amarillas cuando está seca).
- `practicas/a14.html` con `js/practicas/a14.js`: OLED en j20–j23 como en E4 pero con el UNO (SDA → A4, SCL → A5),
  energía por las líneas de abajo de la protoboard y el sensor clavado en la maceta (VCC y GND a las líneas, AOUT → A0).
  8 pasos; el último es la **calibración** (anotar SECO y MOJADO en el monitor serie) y avisa que el agua no toque el
  Arduino.
- Código: map(lectura, SECO, MOJADO, 0, 100) con SECO > MOJADO (el capacitivo baja con el agua), constrain, mensaje
  "Riegame, por favor!" abajo de 30 % y una barra con drawRect/fillRect. Todos los textos van con **F()**: así la RAM
  pasa de 655 a 533 bytes, porque la pantalla necesita 1 KB más al arrancar (el UNO solo tiene 2 KB).
  Explica que el sensor de picos (YL-69/FC-28) se conecta igual y solo cambia la calibración.
  Preguntas: qué pasa con la lectura al regar, para qué constrain, por qué calibrar. Reto: LED que parpadea si hay que regar.
- `codigos/arduino/a14_planta_inteligente.ino` **compila** (UNO; Adafruit SSD1306 2.5.18 y GFX 2.0.0; `--warnings all` sin advertencias).
- Verificación: Chromium a 390 px y 1366 px: 8 pasos; humedad 60 → lectura 375 → 60 %; 20 → 18 % y la pantalla dice
  "Riegame, por favor!"; 0 → 0 %; 100 → 100 %; la OLED muestra título, número, mensaje y barra. Sin errores en consola
  ni desplazamiento horizontal; regresión de las 30 páginas sin errores.
- Pregunta para Edgar (agregada arriba): sensor capacitivo o de picos.
- Sigue: S36. A15. Sensor de fuerza (FSR).

### 2026-12-07 16:23 (hora de Ciudad de México) — S36. A15. Sensor de fuerza (FSR)

- Habilidades: `verification-before-completion`.
- Modelo 3D nuevo `M.fsr()`: FSR 402 de pie (película beige con círculo negro sensible, pistas plateadas y dos
  patitas) y un dedo que se acerca y se aplasta con `setPresion(0..1)`.
- `practicas/a15.html` con `js/practicas/a15.js`: tres LEDs como en A2 (verde pin 5, amarillo pin 6, rojo pin 7, con
  220 Ω) y el FSR en un divisor como la LDR de A6 (FSR f22–f23, 10 kΩ g23–g27, 5V → j22, A0 → i23, GND → j27). 9 pasos;
  uno avisa no doblar la película junto a las patitas.
- Código: tres límites (TOQUE 100, MEDIO 400, FUERTE 700) y **tres if separados** para que los LEDs funcionen como
  barra; la explicación compara con else if. Preguntas: lectura sin tocar, qué LEDs con 550, qué pasaría con else if.
  Reto: guardar el récord de fuerza (la variante también compila).
- Simulación: deslizador "Fuerza del dedo" en escala logarítmica (10 g a 5 kg) con un modelo aproximado del FSR 402
  (más de 1 MΩ sin tocar, unos 40 kΩ con 100 g y unos 5 kΩ con 1 kg).
- `codigos/arduino/a15_sensor_fuerza.ino` **compila** (UNO, `--warnings all` sin advertencias).
- Verificación: Chromium a 390 px y 1366 px: 9 pasos; sin tocar lee 1 y todo apagado; 25 g → 73 (apagado);
  120 g → 244 (verde); 417 g → 500 (verde y amarillo); 2 kg → 813 (los tres). Sin errores en consola ni
  desplazamiento horizontal; regresión de las 31 páginas sin errores.
- Sigue: S37. A16. Proyecto integrador (alarma de estacionamiento).

### 2026-12-07 16:31 (hora de Ciudad de México) — S37. A16. Proyecto integrador: alarma de estacionamiento

- Habilidades: `verification-before-completion`.
- `practicas/a16.html` con `js/practicas/a16.js`: semáforo de LEDs (verde 5, amarillo 6, rojo 7, como en A2 pero más
  juntos), buzzer con 220 Ω en la mitad de enfrente (pin 8 → f8, resistencia j8–j12, buzzer + g12 / − g15) y el HC-SR04
  en j20–j23 como en A8 (TRIG 9, ECHO 10). Usa los tres GND del UNO. 9 pasos; tiempo sugerido 2 sesiones.
- Código: función que **regresa un valor** (`float medirDistancia()` con `return` y `pulseIn` con límite de 30 ms;
  sin eco regresa 400 cm), función con parámetros `semaforo(verde, amarillo, rojo)`, y `else if` por zonas:
  más de 30 cm verde y silencio; 15–30 amarillo con pitido de 100 ms cada medio segundo; 5–15 rojo con pitidos rápidos;
  5 cm o menos pitido continuo. Preguntas: qué hace a 20 cm, qué hace return, tone con y sin duración.
  Reto: pitidos que se aceleran poco a poco con `map` (la variante también compila).
- Simulador: `tone(pin, Hz, ms)` ahora se calla solo después de esos milisegundos (antes ignoraba la duración).
  A5 y A10 no cambian (usan tone sin duración).
- Reutilicé la regla, la caja y el pulso de A8: los pasé a una función `escenaDistancia()` exportada desde
  `js/practicas/a8.js` (A8 se ve y funciona igual; probado: 25 cm → LED "L" apagado, 8 cm → prendido).
- Vista al simular: desde atrás del circuito (como si fueras en el coche) para ver al mismo tiempo los LEDs y la caja.
  El circuito se ve pequeño en celular; se puede acercar con los dedos.
- `codigos/arduino/a16_alarma_estacionamiento.ino` **compila** (UNO, `--warnings all` sin advertencias).
- Verificación: Chromium a 390 px y 1366 px: 9 pasos; 40 cm → verde y silencio; 20 cm → amarillo y pitidos cortos
  (el buzzer cambia varias veces entre tono y silencio en 1.5 s); 10 cm → rojo y pitidos más seguidos; 3 cm → rojo y
  tono continuo de 1500 Hz. Sin errores en consola ni desplazamiento horizontal; regresión de las 32 páginas sin errores.
- Con esto quedan hechas todas las prácticas nuevas (S28–S37).
- Sigue: S25. Retos (modo examen).

### 2026-12-07 16:36 (hora de Ciudad de México) — S25a. Retos: examen de opción múltiple

- Habilidades: `verification-before-completion` y `motion-web` (solo transiciones cortas de CSS en las opciones y la
  barra de avance, que se quitan con "reducir movimiento").
- Dividí S25 en S25a (examen) y S25b (encuentra el error), como pide CLAUDE.md para pendientes grandes.
- `retos.html` + `js/retos.js`: el examen junta solo las preguntas de **todas** las prácticas listas (A1–A16 y
  E1–E9, 75 preguntas) más 12 nuevas de los módulos básicos (`js/retos-preguntas.js`: protoboard, código de colores,
  ley de Ohm y multímetro, componentes y ESP32). Total: 87.
  Se elige tema (Arduino 58, ESP32 29 o Todo 87) y 5, 10 o 20 preguntas; salen al azar y con las opciones en otro orden.
  Por omisión es **modo examen** (las respuestas se ven hasta el final); con la casilla "modo práctica" se ve si acertaste
  en cada pregunta. Al final: calificación de 0 a 10, repaso de cada pregunta con la explicación y un enlace a su
  práctica, y botones "Repetir las que fallé" y "Hacer otro examen".
- Con 8 o más se marca el módulo "Retos" en el avance (agregué `mod-retos` a `MODULOS_AVANCE`, así que el total del
  menú sube en 1). La tarjeta del menú ya está activa; su texto habla solo del examen hasta que esté S25b.
- Verificación: Chromium a 390 px y 1366 px: el banco tiene 87 preguntas sin errores (respuesta correcta dentro de las
  opciones y con explicación) y, después de mezclar, la respuesta correcta sigue siendo la misma en las 87; en modo
  examen no se muestra nada al contestar; el final muestra calificación y 5 renglones de repaso; en modo práctica se
  marcan la correcta y la incorrecta. Quité una pregunta básica que repetía una de A4. Sin errores en consola ni
  desplazamiento horizontal; regresión de las 33 páginas sin errores.
- Sigue: S25b. Encuentra el error.

### 2026-12-07 16:42 (hora de Ciudad de México) — S25b. Retos: encuentra el error

- Habilidades: `verification-before-completion`.
- Pestañas en `retos.html`: **Examen** y **Encuentra el error** (el 3D se carga solo al abrir esa pestaña;
  `retos.html#errores` abre directo ahí). Agregué el importmap de three.js a la página.
- `js/retos-errores.js`: 9 circuitos tomados del montaje real de su práctica con UNA falla puesta a propósito:
  A1 LED al revés · A1 sin resistencia (la columna 10 no llega a la 14) · A2 sin el cable de GND del amarillo ·
  A4 LED en el pin 8 (sin ~) · A6 cable de A0 en la columna de 5V (lee siempre 1023) · A8 TRIG y ECHO intercambiados
  (mide 0) · A11 diodo al revés (corto) · A12 LM35 al revés (se calienta) · A15 sin la resistencia de 10 kΩ (A0 al aire).
  Cada uno trae el síntoma ("¿Qué pasa?"), 3 opciones, la explicación y qué piezas señalar.
- `js/retos-error-ui.js`: salen en otro orden cada vez; al contestar se marca la correcta, se explica y la cámara va
  a la falla con el letrero "¡Aquí está el error!". Botón "Ver la práctica bien armada". Al final, cuántos encontró y
  una lista corta de qué revisar antes de conectar el USB.
- `escena3d.js`: `destruir()` ahora también libera el contexto WebGL (`forceContextLoss`), porque esta pestaña crea
  una escena por circuito y el navegador solo permite unas cuantas a la vez. Nadie más llamaba a `destruir()`.
- Tarjeta del menú: "Encuentra el error en circuitos 3D y contesta un examen con calificación."
- Verificación: Chromium a 390 px y 1366 px: los 9 circuitos se dibujan (un solo canvas a la vez), la opción marcada
  como correcta coincide con la del archivo en los 9, aparece el letrero del error y el resultado final; el examen sigue
  igual (87 preguntas). Sin errores en consola ni desplazamiento horizontal; regresión de las 33 páginas sin errores.
- Con esto queda S25 completo.
- Sigue: S26. Guía para el maestro.

### 2026-12-07 16:47 (hora de Ciudad de México) — S26. Guía para el maestro

- Habilidades: `verification-before-completion`.
- Investigué el programa vigente: Programa sintético de la Fase 6 (Plan de estudio 2022), campo formativo "De lo Humano
  y lo Comunitario", disciplina Tecnología, con 8 contenidos iguales para los 3 grados; y el catálogo de énfasis
  (secundarias técnicas: "Electrónica, comunicación y sistemas de control", "Programación y control de sistemas").
  Fuentes (SEP): https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/7.pdf y
  https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/b7.pdf
- `js/guia-datos.js`: los 8 contenidos, el énfasis, las fuentes y, por módulo y por práctica, los contenidos
  relacionados (sugerencia), qué se aprende y una nota para el maestro (errores comunes, seguridad, qué instalar antes).
  El objetivo, el tiempo y el material se toman solos de cada práctica, así no se duplican.
- `guia.html` + `js/guia.js`: cómo usarlo en clase (proyector, celular en casa, orden sugerido, evaluación,
  seguridad), relación con el programa, tabla resumen (tiempo y contenidos; en celular cada renglón es una tarjeta) y
  detalle desplegable de los 6 módulos y las 25 prácticas con enlace a la práctica y al .ino. Botones "Abrir todos los
  detalles" e "Imprimir o guardar en PDF" (estilos de impresión). `guia.html#guia-a11` abre esa práctica.
- `GUIA_MAESTRO.md` se genera con `node herramientas/generar-guia.mjs` (y `--revisar` comprueba que esté al día),
  con los mismos datos que la página.
- Tarjeta "Guía para el maestro" activa en el menú.
- Verificación: Chromium a 390 px y 1366 px: 31 detalles y 31 renglones, ninguna nota vacía, 89 enlaces y todos los
  locales existen, el enlace con #guia-a11 la abre, "Abrir todos" abre los 31; PDF de impresión de 17 páginas carta;
  sin errores en consola ni desplazamiento horizontal; regresión de las 34 páginas sin errores.
- Pregunta para Edgar (agregada arriba): ajustar la relación con el programa a su planeación.
- Sigue: S27. Funciona sin internet y revisión final.

### 2026-12-07 21:26 (hora de Ciudad de México) — S27. Funciona sin internet y revisión final

- Habilidades: `verification-before-completion`.
- Candado: el `EN_CURSO.md` anterior era de las 16:47 (más de 2 horas), así que lo tomé.
- `sw.js` (service worker): al abrir el sitio una vez con internet guarda **las 34 páginas, estilos, JavaScript, los 25 .ino,
  manifiesto e íconos** (129 archivos) y **three.js 0.170.0** (3 archivos del CDN). Las **fotos de Wikimedia** se guardan
  cuando se ven (máximo 60).
  - Páginas y archivos del sitio: primero la copia guardada y, si hay internet, se trae la nueva por detrás.
    Primero lo hice al revés (internet primero con 4 s de espera), pero con red lenta cada nivel de `import` esperaba
    los 4 s: la práctica A2 tardaba **28.5 s** en abrir; con el cambio abre en **0.4 s**.
  - La lista de archivos y la versión (huella SHA-256 del contenido) las escribe `node herramientas/generar-sw.mjs`
    (`--revisar` comprueba que esté al día). **Hay que correrlo cada vez que se cambie un archivo del sitio** (anotado en
    el README). Si se olvida, los cambios igual llegan, solo que una visita después.
  - Versión nueva: el equipo la guarda completa, borra la vieja y la página muestra "Hay una versión nueva del simulador"
    con botones **Actualizar** y **Después**.
  - Sin conexión y sin copia de una página: aviso amable "Sin conexión a internet" con botón al menú.
- `js/comun/ui.js` registra el service worker (todas las páginas lo importan). Al pie del menú se ve el estado:
  "Guardando…", "✓ Este equipo ya puede usar el simulador sin internet" o "Sin conexión: estás usando la copia guardada".
- `manifest.webmanifest` + `iconos/` (LED en SVG y PNG de 192 y 512): se puede **instalar como app** en el celular.
  Agregué `<link rel="manifest">` a todas las páginas.
- README: sección "Usarlo sin internet". Guía para el maestro (página y `GUIA_MAESTRO.md` regenerado): punto "Sin internet".
- Verificación (Chromium con Playwright y un servidor local; three.js servido desde una copia del paquete npm):
  - En línea: 34 páginas a 390 px y 1366 px (68 revisiones) sin errores en consola ni desplazamiento horizontal.
  - **Sin red de verdad** (servidor apagado y todo internet cortado): las mismas 68 revisiones abren con estado 200, con el
    mismo número de escenas 3D que en línea y sin errores; "Encuentra el error" carga su 3D; la foto de la protoboard sale
    de la copia (13 fotos guardadas); el .ino se descarga; una página que no existe muestra el aviso de sin conexión.
  - **Recorrido completo sin red de las 25 prácticas:** todos los pasos de armado con "Siguiente", pestaña Código, Simular
    con "▶ Ejecutar" (el reloj avanza) y las 3 preguntas contestadas: 25 de 25 sin fallas.
  - Actualización: con un cambio sin regenerar, se ve en la 2.ª recarga; al regenerar aparece el aviso, "Actualizar" carga
    la versión nueva, se borra la copia vieja y sin red se ve la nueva.
  - Red muy lenta (15 s por archivo): A2 abre en 0.4 s desde la copia.
- **Link de GitHub Pages:** https://garyto88.github.io/simulador-electronica-3d/ (responde 200).
- Con esto quedan hechos todos los pendientes obligatorios.
- Sigue: S38. Editor de código que se ejecuta (el más grande, opcional).

### 2026-12-07 21:47 (hora de Ciudad de México) — Candado liberado

- La sesión anterior se cortó por el límite de uso semanal (Edgar ya usó el comodín). Se borró EN_CURSO.md para que la siguiente sesión continúe; revisa el último avance guardado y sigue desde ahí.

### 2026-12-07 21:48 (hora de Ciudad de México) — Aclaración sobre el candado

- La sesión que empezó a las 20:57 **no se había cortado**: siguió trabajando en S38a. Su EN_CURSO.md decía por error
  "22:10" (una hora adelantada), por eso parecía vieja. Volví a crear EN_CURSO.md con la hora correcta y sigo con S38a.

### 2026-12-07 21:49 (hora de Ciudad de México) — S38a. Editor de código para A1

- Habilidades: `verification-before-completion` (dos fallas aparentes eran de mis pruebas, no del editor; las encontré revisando la causa antes de corregir).
- **Investigación:** avr8js (MIT) solo ejecuta código ya compilado; compilar el C++ de Arduino necesita un servidor
  (Wokwi y Velxio usan arduino-cli en un servidor) o `@horang-corp/avr-gcc-wasm` (unos 55 MB, prueba de concepto, licencia
  por revisar). Quedó como pregunta para Edgar (arriba). Fuentes: https://github.com/wokwi/avr8js ,
  https://blog.wokwi.com/avr8js-simulate-arduino-in-javascript/ ,
  https://cdn.jsdelivr.net/npm/@horang-corp/avr-gcc-wasm@0.2.0/README.md
- **Versión hecha (sin servidor y sin internet):** `js/comun/mini-cpp.js`, un intérprete de una parte del lenguaje:
  variables (int, long, unsigned, byte, bool, float, const, #define), funciones propias con datos y return, if/else, for,
  while, do-while, break/continue, operadores y las funciones de Arduino (pinMode, digitalWrite/Read, analogWrite/Read,
  delay, millis, map, constrain, random, tone, Serial…). Los números se portan como en el UNO (int de 16 bits que se
  desborda, división entera, float con 2 decimales). Usa el mismo simulador de las prácticas (`crearArduino`).
  - Errores en español con número de línea y sugerencias: "falta un punto y coma", "¿Quisiste decir digitalWrite? Las
    mayúsculas y minúsculas cuentan", "falta cerrar una llave }", "aquí empieza otra función, pero la de arriba no se cerró"…
  - Avisos (el programa corre, pero algo está raro): digitalWrite sin pinMode (el LED 3D brilla apenas, como en el real),
    Serial.print sin Serial.begin (no sale nada, como en el real), `if (x = 5)`, `;` después de for/if, analogWrite en pin sin ~.
  - Un `while(true)` sin delay no congela la página.
- `editor.html?p=a1` ("Programa tú mismo"): editor con números de línea (el renglón con error se pinta de rojo y
  "Ir a la línea N" lo selecciona), ▶ Ejecutar / Pausa (también Ctrl+Enter), Reiniciar, Volver al original, Descargar .ino;
  circuito 3D de A1, lista de pines y monitor serie; 8 "Ideas para probar"; lista de lo que entiende y aviso honesto de
  que interpreta (no compila). Los cambios se guardan en el dispositivo (localStorage con try/catch).
  Tarjeta nueva en el menú (sección Prácticas), botón "✎ Cambiar este código y ejecutarlo" en la pestaña Código de A1
  (`editable: true` en la práctica) y módulo nuevo en la Guía para el maestro (`GUIA_MAESTRO.md` regenerado).
- Verificación:
  - 64 pruebas del intérprete en Node: el código real de A1 (parpadeo exacto cada 1000 ms), aritmética del UNO
    (30000+10000 = −25536, 1000*60 = −5536, 7/2 = 3, −1 < 1u falso…), funciones, recursión, ciclos, millis sin delay,
    29 mensajes de error con su línea, avisos, y **3000 programas con cambios al azar sin ningún error de JavaScript**.
  - 11 de los .ino del proyecto (A1–A6, A9–A12, A15) ya se entienden completos: buena base para S38b.
  - Navegador a 390 px y 1366 px: correr el original (HIGH a 0.5 s, LOW a 1.5 s), error de ; en la línea 7 con número rojo
    y selección, aviso de pinMode con "HIGH débil", monitor serie, recuperar cambios al recargar, volver al original;
    sin errores en consola ni desplazamiento horizontal. Probé que las soluciones de las ideas funcionan (latido, for, pin 12).
  - Regresión: 35 páginas a 390 y 1366 px en línea y **sin red** (70 + 70 revisiones, 0 errores) y recorrido completo de
    las 25 prácticas sin red (0 fallas). `sw.js` regenerado (133 archivos).
- Sigue: S38b (llevar el editor a A2–A5 y agregar arreglos).

### 2026-12-07 21:57 (hora de Ciudad de México) — S38b. Editor para A1–A5 y arreglos

- Habilidades: `verification-before-completion` (cada "ya funciona" se comprobó con pruebas; dos fallas de la prueba en
  navegador eran del guion de prueba —el texto "▶ Ejecutar" también está en el párrafo de arriba y el botón quedaba fuera
  de la pantalla a 390 px—, no del editor).
- Candado: no había `EN_CURSO.md`; lo creé a las 21:56.
- **Arreglos en el intérprete** (`js/comun/mini-cpp.js`): `int luces[3] = {12, 11, 10};`, `int luces[] = {…};`,
  `int lecturas[10];` (empiezan en 0), globales y locales, `const`, tamaño con número, `const int` o `#define`,
  `luces[i]` para leer y guardar (también `+=` y `++`) y `sizeof(luces) / sizeof(luces[0])`.
  Mensajes en español con su línea: casilla que no existe (antes de ejecutar si el número es fijo, o al ejecutar:
  "el arreglo luces tiene 3 casillas (de la 0 a la 2) y pediste la casilla 3. En el Arduino real no saldría ningún
  error…"), demasiados valores, tamaño que no es fijo, valores sin llaves, usar el arreglo sin casilla, corchetes en una
  variable normal, casilla con float, cambiar un arreglo constante, arreglo que no cabe en los 2 KB del UNO. No entiende
  (y lo dice): dos dimensiones y pasar arreglos a funciones.
- **Editor para A2, A3, A4 y A5** (`editor.html?p=a2` …): fila de prácticas arriba (A1 · LED … A5 · Alarma), los mismos
  controles de la práctica (botón que se mantiene presionado, perilla), sonido de `tone()` (el botón 🔊 aparece si el
  programa usa tone), onda PWM en A4, y la lista de pines muestra lo que está conectado y lo que lee el programa
  (`analogRead = 512`, `modo INPUT_PULLUP, lee LOW`). 8 "Ideas para probar" por práctica (arreglos en A2, A4 y A5).
  En A3, si el alumno cambia `INPUT_PULLUP` por `INPUT`, el pin queda "al aire" y lee al azar, como el real.
  Botón "✎ Cambiar este código y ejecutarlo" en la pestaña Código de A2–A5; tarjeta del menú, Guía para el maestro
  (`GUIA_MAESTRO.md` regenerado) y README actualizados.
- **Cambio en código anterior (con razón):** los controles, el sonido y la gráfica PWM estaban dentro de `practica.js`;
  los pasé tal cual a `js/comun/sim-ui.js` para que el editor use exactamente los mismos. La regresión (abajo) da lo mismo
  que antes del cambio.
- **Pruebas guardadas en el repositorio:** `node pruebas/mini-cpp.prueba.mjs` (49 pruebas: A1–A5 con sus tiempos,
  arreglos, 25 mensajes de error con su línea, soluciones de las ideas y 3000 programas con cambios al azar sin ningún
  error de JavaScript). Resultado: 49 bien, 0 con falla.
- Verificación:
  - Compilé con arduino-cli (arduino:avr 1.8.8) los programas de arreglos que el intérprete acepta (7) y las 5
    soluciones de las ideas: todos compilan. De los 13 que el intérprete rechaza, 9 también los rechaza el compilador;
    los otros 4 (`int a[0]`, `const int a[3];` sin valores, `long a[1000]` sin usarse y `digitalWrite(luces, HIGH)`) el
    IDE los deja pasar por ser permisivo, pero son errores reales o no sirven, así que el editor los marca.
  - Navegador (Chromium) a 390 y 1366 px, las 5 prácticas del editor: 3D dibujado, sin desplazamiento horizontal, sin
    errores en consola; A2 verde al inicio; A3 presionar → LED HIGH y "Presionado", soltar → LOW; A4 perilla al máximo →
    "Lectura: 1023   Brillo: 255" y onda al 100 %, al mínimo → 0 %; A5 presionar → sirena 1000/500 Hz, soltar →
    silencio. Carrusel con arreglo, error de casilla 3 con "Ir a la línea 4" y número rojo, melodía con dos arreglos.
  - Regresión de las 35 páginas a 390 y 1366 px contra la versión anterior (misma prueba en las dos): 0 diferencias en
    escenas 3D, controles, gráficas, botón de sonido, simulación corriendo y pines con el botón presionado (solo cambia
    el número al azar del sensor táctil de E2). Los únicos mensajes de consola son las fotos de Wikimedia que la prueba
    bloquea a propósito (iguales antes y después).
  - `sw.js` regenerado (134 archivos).
- Con esto queda terminado S38 y **todos los pendientes de PENDIENTES.md**.
- Sigue: lo que Edgar decida (ver la pregunta nueva sobre llevar el editor a más prácticas).

### 2026-12-08 03:03 (hora de Ciudad de México) — S40a. Editor en A6, A9, A10, A11, A12 y A15

- Candado: el de S40 (22:56) tenía más de 2 horas; lo renové a las 02:56. La sesión anterior subió el trabajo de S40a
  (commit "S40a (avance)") pero se cortó antes de verificarlo y anotarlo; en esta sesión lo revisé, lo probé y lo cerré.
- Habilidades: `verification-before-completion` (nada se marcó como hecho sin pruebas corridas en esta sesión).
- **Qué quedó (de la sesión anterior):** `editor.html?p=a6`, `a9`, `a10`, `a11`, `a12` y `a15`, cada una con su texto del
  circuito, 8 "Ideas para probar", sus controles (luz y tapar la LDR, cuatro teclas del piano, temperatura del cuarto y
  apretar el LM35, fuerza del FSR), el LED que brilla apenas si falta `pinMode` y textos propios en la lista de pines
  (A11: "analogWrite 120 (47 %) → el motor gira lento"; A12: "analogRead = 49 → 0.239 V → 23.9 °C"). El LED "L" de la placa
  sigue al pin 13 aunque la práctica no lo use. Aviso nuevo del intérprete: `analogWrite` con menos de 0 o más de 255.
  Botón "✎ Cambiar este código y ejecutarlo" en las seis prácticas; menú, README y Guía para el maestro actualizados.
- **Cambio de comportamiento (con razón):** en el editor, un botón leído **sin** `pinMode` ahora queda "al aire" (lee al
  azar), igual que con `INPUT`. Así arranca el Arduino real (todos los pines empiezan como INPUT sin resistencia).
- **Arreglo de esta sesión:** en el celular, la fila de prácticas del editor ya tiene 11 y la práctica elegida quedaba
  fuera de la pantalla (por ejemplo, en A15 solo se veían A1–A3). Ahora la fila se desliza sola hasta la práctica elegida
  (sin mover la página) y, al acomodarse, deja el margen de 16 px de la orilla (`scroll-padding-inline` en `.chips`;
  también mejora la fila del Banco de componentes, donde el primer botón quedaba pegado a la orilla).
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **64 bien, 0 con falla** (incluye los originales de las seis prácticas con sus
    tiempos y las soluciones de las ideas nuevas).
  - **arduino-cli 1.1.1 (arduino:avr 1.8.8):** compilan las 11 soluciones de ideas que hay en las pruebas (A2–A6, A9–A12,
    A15) y las dos variantes "con error a propósito" (A12 con `5 / 1024` y A15 con `analogWrite` en el pin 7): el
    compilador no las rechaza, por eso el editor las ejecuta y explica qué pasa en vez de marcar error.
  - Navegador (Chromium) a 390 y 1366 px, las seis prácticas del editor: 3D dibujado, sin desplazamiento horizontal, sin
    errores en consola. A6: luz al mínimo → A0 = 26 y LED HIGH; al máximo → 965 y LOW; tapar → 77 y HIGH. A9: los tres
    canales PWM. A10: cada tecla da su nota (262, 294, 330 y 349 Hz). A11: "analogWrite 255 (100 %) → el motor gira
    rápido" y monitor "Lento / Rapido". A12: el sensor se calienta poco a poco al apretarlo (23.9 → 29.3 °C en el
    monitor). A15: fuerza al máximo → A0 = 920 y los tres LEDs prendidos.
  - Las seis páginas de práctica, el menú y el banco a 390 y 1366 px: sin errores ni desplazamiento horizontal; el botón
    del editor apunta a la práctica correcta. `sw.js` regenerado (134 archivos).
- Sigue: S40b (`pulseIn` en el intérprete y editor para A8 y A16).

### 2026-12-08 03:18 (hora de Ciudad de México) — S40b. pulseIn en el editor; A8 y A16

- Habilidades: `verification-before-completion` (pruebas que primero fallan y luego pasan; nada marcado sin correrlo).
- **Intérprete** (`js/comun/mini-cpp.js`):
  - `pulseIn(pin, HIGH)` y `pulseIn(pin, HIGH, máximo)`: sin tercer dato espera hasta 1 segundo, como el real; si el
    pulso no llega o termina después del máximo, da 0 y **tarda** ese tiempo máximo (por eso, sin eco, cada vuelta del
    loop de A8 tarda 1.2 s, igual que en el Arduino de verdad).
  - `delayMicroseconds` ahora sí avanza el reloj (en fracciones de milisegundo) y `micros()` es exacto
    (`A.micros()` nuevo en `arduino-sim.js`; las prácticas no cambian). Error si se le da un número negativo.
  - Guarda cuándo sube y baja cada pin con `digitalWrite` (en µs), para que el sensor sepa si recibió la orden.
- **Sensor HC-SR04 nuevo** (`js/comun/ultrasonico.js`): solo mide si TRIG estuvo en HIGH **10 µs o más y regresó a
  LOW**; el eco empieza unos 450 µs después y dura lo que tarda el sonido (lo calcula la simulación de la práctica, con
  su pequeño "ruido"). Cuando pulseIn da 0, el editor explica por qué con la línea: no hubo orden, TRIG se quedó en HIGH,
  la orden duró menos de 10 µs, esa orden ya se había medido, pulseIn llegó tarde (el eco ya había empezado),
  `pulseIn(ECHO, LOW)`, o pulseIn escucha TRIG u otro pin. Un tiempo máximo corto (A16 con 1000) no es error: solo se
  ve en la lista de pines ("el eco tardó más que su tiempo máximo").
- **Editor para A8 y A16** (`editor.html?p=a8`, `?p=a16`): circuito, deslizador de distancia, LEDs débiles sin pinMode
  (A16), renglón "Sensor ultrasónico · el último pulseIn dio 1166 µs…" en la lista de pines y 8 ideas por práctica
  (pulgadas, tiempo del eco, `int` contra `float`, promedio de 3 medidas, `map` en los pitidos, función propia, y
  errores para discutir: borrar la orden en TRIG, orden de 3 µs, `pulseIn(TRIG…)` que deja la alarma en verde con la
  pared cerca, `delay(50)` antes de pulseIn). Botón "✎ Cambiar este código y ejecutarlo" en las dos prácticas; menú
  ("13 prácticas"), lista "¿Qué instrucciones entiende?", README y Guía para el maestro (regenerada) actualizados.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **78 bien, 0 con falla** (14 pruebas nuevas: A8 y A16 originales con sus zonas
    y tiempos, cada motivo de "no hubo eco", promedio de 3 medidas, tiempo máximo de 1000 µs, `micros()` con
    `delayMicroseconds`, errores de escritura y pulseIn sin sensor). Comprobé que la prueba de la orden corta **falla** si
    quito el límite de 10 µs, y vuelve a pasar al regresarlo.
  - arduino-cli (arduino:avr 1.8.8): compilan las soluciones de las ideas (tiempo y pulgadas, `int distancia`,
    parpadeo, promedio de 3 medidas, función `pitido` con `map`); el intérprete las ejecuta sin avisos y da las
    distancias esperadas a 3, 12 y 25 cm.
  - Navegador a 390 y 1366 px: A8 (caja a 3 cm → LED "L" prendido, 40 cm → apagado; monitor ≈ 39.9 cm), A16 (2 cm →
    rojo y tono de 1500 Hz, 45 cm → verde y sin tono); el aviso de "no recibió la orden" sale con su línea (24) y la
    lista dice "dio 0: no hubo eco"; el tiempo máximo de 1000 µs da 400 cm a 45 cm y 4.8 cm a 5 cm.
  - Regresión: las 35 páginas + los dos editores nuevos a 390 y 1366 px (74 revisiones): 0 errores en consola y 0
    desplazamiento horizontal. Sin red (después de instalar el service worker): editores A8 y A16 y la práctica A8
    cargan y miden. `sw.js` regenerado (135 archivos).
- Sigue: S40c (biblioteca Servo en el intérprete y editor para A7).

### 2026-12-08 03:27 (hora de Ciudad de México) — S40c. Biblioteca Servo en el editor; A7

- Habilidades: `verification-before-completion`.
- **Intérprete** (`js/comun/mini-cpp.js`): entiende `#include <Servo.h>` (cualquier otra biblioteca sigue dando un error
  claro: "este editor solo entiende la biblioteca Servo.h"), `Servo brazo;` y `Servo brazo, pinza;` arriba de setup, y
  los métodos `attach(pin)`, `attach(pin, mín, máx)`, `write`, `read`, `writeMicroseconds`, `readMicroseconds`,
  `attached` y `detach`. Copié el comportamiento de la biblioteca real (Servo 1.3.0, revisé su código):
  `write` de 0 a 180 son grados y de 544 en adelante son microsegundos; fuera de 0–180 se recorta;
  `read()` = map(pulso + 1, 544, 2400, 0, 180), así que sin ningún write da 93 (igual que el real); hasta `attach` no
  salen pulsos y al hacer `attach` el brazo va al último ángulo pedido.
  - Avisos: write sin attach ("el servo no recibe pulsos y no se mueve"), después de detach, ángulo fuera de 0–180,
    write con 544 o más (microsegundos) y writeMicroseconds fuera de rango.
  - Errores con su línea: falta `#include <Servo.h>`, `Servo brazo();`, servo dentro de una función, usar el servo
    como número (`brazo = 5`, `int x = brazo`), método mal escrito (`brazo.wirte` → "¿Quisiste decir write?",
    `brazo.Write`), datos de más o de menos, servo que no existe, punto en una variable, nombre repetido y
    `servo brazo;` en minúsculas.
- **Editor para A7** (`editor.html?p=a7`): el brazo 3D sigue al programa; la lista de pines dice "el brazo va a 180°";
  8 ideas (ángulos, más lento, subir despacio, pluma de estacionamiento, `read()` en el monitor serie,
  `writeMicroseconds(1000)` y `(2000)`, `write(200)` y borrar `attach`). Botón en la práctica, menú ("14 prácticas"),
  lista "¿Qué instrucciones entiende?", README y Guía para el maestro actualizados.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **86 bien, 0 con falla** (8 pruebas nuevas: A7 original con sus tiempos,
    read() de 0 a 180 sin diferencias, write antes de attach, write(200), write(1500), writeMicroseconds, detach,
    attach con rango, dos servos y 15 mensajes de error con su línea).
  - arduino-cli con Servo 1.3.0: compilan las soluciones de las ideas (subir despacio, read() en el monitor, pulsos,
    pluma, dos servos con attach(10, 1000, 2000), write(200) y detach); `attach(9, 1000)` tampoco compila en el IDE
    (el editor da el mismo error en español).
  - Navegador a 390 y 1366 px: el brazo 3D apunta a 180° a los 2.5 s; sin attach sale el aviso (línea 13) y el brazo
    no se mueve; `#include <Stepper.h>` da el error de la línea 4. Regresión de 38 páginas a 390 y 1366 px (76
    revisiones): 0 errores y 0 desplazamiento horizontal. `sw.js` regenerado.
- Sigue: S40d (A13 Stepper y A14 OLED: decidir si el intérprete las puede imitar).

### 2026-12-08 03:35 (hora de Ciudad de México) — S40d1. Biblioteca Stepper en el editor; A13

- Habilidades: `verification-before-completion`.
- **Decisión:** S40d se dividió en S40d1 (Stepper, A13) y S40d2 (OLED, A14), porque la pantalla OLED usa tres
  bibliotecas y muchas instrucciones nuevas (y texto en `print`).
- **Intérprete:** `#include <Stepper.h>`, `Stepper motor(2048, 8, 10, 9, 11);` arriba de setup (los datos pueden ser
  constantes declaradas antes), `motor.setSpeed(rpm)` y `motor.step(n)`. Usa el mismo motor del simulador que la práctica
  (`crearStepper`, que copia la secuencia 1010, 0110, 0101, 1001 de la biblioteca y espera 60 000 000 / (pasos × rpm) µs
  entre pasos), así que la simulación de A13 (bobinas, LEDs del driver, "el motor vibra" con el orden 8, 9, 10, 11)
  funciona igual en el editor. `step` recibe un `int`, como en la biblioteca (step(40000) da la vuelta a negativo).
  - Avisos: `step` sin `setSpeed` (el motor real no alcanza los pasos y vibra) y `setSpeed` mayor que 15 con el
    28BYJ-48. Errores con su línea: falta el include, sin paréntesis, 2 o 3 cables, pines repetidos, dentro de una
    función, métodos mal escritos, usar el motor como número y `setSpeed(0)` (dividiría entre cero).
- **Editor para A13** con 8 ideas (media vuelta, más rápido, al revés, segundero —2048 ÷ 60 da 34 con enteros y no
  regresa exacto—, contar vueltas, función `girar(grados)` donde `90 * 2048` no cabe en un int y hay que usar
  `(long)`, orden de pines equivocado y borrar `setSpeed`). Menú ("15 prácticas"), lista de instrucciones, README y
  Guía para el maestro actualizados.
- Verificación: `node pruebas/mini-cpp.prueba.mjs` **93 bien, 0 con falla** (7 pruebas nuevas: A13 original —vuelta
  completa a los 6 s y de regreso al inicio a los 15.5 s—, orden 8, 9, 10, 11 que vibra, avisos, `step(40000)`,
  `girar(90)` sin y con `(long)` (−34 y 512 pasos), segundero y 10 errores). arduino-cli con Stepper 1.1.3: compilan las
  soluciones de las ideas (girar con `(long)`, contar vueltas, segundero). Navegador a 390 y 1366 px: LEDs del driver y
  "Motor · 894 pasos → 157.1°" a los 2.5 s; regresión de 39 páginas a 390 y 1366 px (78 revisiones): 0 errores y 0
  desplazamiento horizontal. `sw.js` regenerado.
- Sigue: S40d2 (pantalla OLED para A14).

### 2026-12-08 03:45 (hora de Ciudad de México) — S40d2. Pantalla OLED en el editor; A14 (S40 terminado)

- Habilidades: `verification-before-completion`.
- **Intérprete:** `#include` de Wire.h, SPI.h, Adafruit_GFX.h y Adafruit_SSD1306.h; `Adafruit_SSD1306 pantalla(128, 64,
  &Wire, -1);` (también con `#define` para el tamaño); `F("texto")`; constantes `SSD1306_WHITE`, `SSD1306_BLACK`,
  `SSD1306_INVERSE`, `WHITE`, `BLACK` y `SSD1306_SWITCHCAPVCC` (solo con la biblioteca incluida); y los métodos `begin`,
  `clearDisplay`, `display`, `setTextSize`, `setTextColor` (con fondo), `setCursor`, `print`/`println` (números como
  Serial: `print(23.456, 1)` → 23.5), `drawPixel`, `drawLine`, `drawRect`, `fillRect`, `drawRoundRect`, `fillRoundRect`,
  `drawCircle`, `fillCircle`, `drawTriangle`, `fillTriangle`, `fillScreen`, `invertDisplay`, `setTextWrap`, `dim`,
  `width`, `height`, `getCursorX/Y`, y `Wire.begin()`. Como la biblioteca real (revisé Adafruit_SSD1306 2.5.18): se
  dibuja en la memoria y solo se ve con `display()`; **`begin` sin dirección usa 0x3D** en pantallas de 128 × 64 (la
  de la práctica es 0x3C).
  - Avisos: dibujar antes de `begin`, dirección distinta de 0x3C (la pantalla se queda apagada), begin sin dirección y
    pantalla en una práctica que no la tiene. Errores con su línea: falta el include, tamaño distinto de 128 × 64,
    `Wire` sin `&`, figuras sin el color (en el IDE también es error), métodos mal escritos (`setcursor`), `F(23)`,
    texto donde va un número, la pantalla como número, constantes sin la biblioteca y `Wire.write`.
- **Pantalla simulada** (`js/comun/oled-sim.js`): agregué las figuras de arriba, colores blanco/negro/inverso,
  `setTextColor(color, fondo)`, `invertDisplay` (se ve al momento, sin display, como la real), `setTextWrap` y la
  posición del cursor. Las llamadas que ya usaba la práctica A14 no cambian (misma imagen: 1474 pixeles prendidos en la
  práctica y en el editor).
- **Editor para A14**: pantalla en grande en "Así se ve" (y en el 3D), deslizador de humedad y 8 ideas (nombre de la
  planta, letra tamaño 4, letras negras sobre blanco, carita con `drawCircle` y `drawPixel`, alerta con
  `invertDisplay`, borrar `clearDisplay`, borrar `display` y la dirección 0x3D). Con esto **las 16 prácticas de Arduino
  se pueden programar en el editor** (menú, Guía para el maestro y README actualizados).
- **Arreglo:** en el celular, una idea con código largo (`pantalla.fillRect(0, 42, 128, 11, SSD1306_WHITE);`) hacía que
  la página se moviera de lado 49 px; ahora el código de las ideas se parte (`overflow-wrap: anywhere`).
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **100 bien, 0 con falla** (7 pruebas nuevas con una pantalla de prueba que
    guarda las órdenes: A14 original con tierra seca y húmeda, sin display, sin begin, 0x3D, begin sin dirección,
    números y F(), colores y figuras, práctica sin pantalla, 11 errores y un programa con `Wire.begin()` y `#define`).
  - arduino-cli con Adafruit SSD1306 2.5.18: compilan la A14 con todas las ideas juntas y un programa con todas las
    instrucciones nuevas; el intérprete los acepta sin avisos.
  - Navegador a 390 y 1366 px: la pantalla se prende al ejecutar (1474 pixeles), cambia con la humedad, se apaga al
    reiniciar; con las ideas se ven la carita, el número grande y el mensaje en negro sobre blanco (revisé la captura).
    Regresión de 40 páginas a 390 y 1366 px (80 revisiones): 0 errores y 0 desplazamiento horizontal. `sw.js`
    regenerado.
- **S40 terminado.** Sigue: S41 (editor en las prácticas de ESP32 que no usan WiFi ni Bluetooth: E1–E4 y E8).

### 2026-12-08 03:56 (hora de Ciudad de México) — S41a. Modo ESP32 en el editor; E1 y E2

- Habilidades: `verification-before-completion` (también encontré un error mío —una comilla mal cerrada en
  `editor.js` que `node --check` no detectó y el navegador sí— al revisar la página antes de marcar nada).
- **Decisión:** S41 se dividió en S41a (modo ESP32, E1 y E2), S41b (`ledcAttach`/`ledcWrite`, E8) y S41c (biblioteca
  DHT, E3 y E4).
- **Intérprete** (`prepararPrograma(texto, { placa: 'esp32' })`): `int` y `unsigned int` de 32 bits (30000 + 10000 da
  40000; `sizeof(int)` = 4), números sin sufijo hasta 2147483647 son `int`, `LED_BUILTIN` = 2, `A0` = 36 (A1 y A2 no
  existen en el ESP32 y lo dice), `T0`–`T9`, GPIO del 0 al 39 (error en los que no existen y en los 6 a 11 de la
  memoria flash), avisos para los GPIO 34 a 39 (solo entrada, sin resistencia interna), `analogRead` de 0 a 4095 solo
  en pines con ADC (en los demás avisa y da 0), `analogWrite` en cualquier salida (núcleo 3), `touchRead` (solo en
  el ESP32; en un pin que no es táctil avisa y da 0) y `Servo.h` da error (en el ESP32 se usa ledc, como en E8). Sin
  `pinMode(…, OUTPUT)` el aviso dice que en el ESP32 el pin no cambia (no "brilla poquito" como en el UNO). El
  Arduino UNO sigue igual (las 100 pruebas anteriores pasan sin cambios).
- **Editor:** usa la placa de la práctica; en el ESP32 la lista dice "GPIO 4" y "HIGH (3.3 V)", el LED azul de la placa
  (GPIO 2) se prende aunque la práctica no lo use, y los textos de ayuda hablan del ESP32 (int hasta 2147483647,
  analogRead hasta 4095, touchRead).
- **E1 y E2 en el editor** con 8 ideas cada una (E1: más rápido, `LED_BUILTIN`, contar, `30000 + 10000` = 40000,
  latido, GPIO 34, borrar pinMode; E2: umbral, "Tocado/Libre", `T0`, contador de toques, interruptor, brillo con
  `analogWrite`, promedio y un pin que no es táctil). Botón en las dos prácticas; menú ("18 prácticas"), Guía y README.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **107 bien, 0 con falla** (7 pruebas nuevas del ESP32: E1 y E2 originales
    con sus tiempos y el toque, int de 32 bits contra el UNO, pines y avisos, analogRead/analogWrite, touchRead y
    Servo.h).
  - No compilé con el núcleo del ESP32 en esta sesión (se descarga más de 1 GB); las ideas solo usan funciones del
    núcleo 3 que ya compilaron en sesiones anteriores (`touchRead`, `analogWrite`, `LED_BUILTIN`, `T0`).
  - Navegador a 390 y 1366 px: E1 alterna GPIO 2 y GPIO 4 con "Azul / Rojo"; sin pinMode salen los dos avisos y la
    lista dice "sin pinMode OUTPUT el pin no sale"; E2 da touchRead ≈ 62 y al "tocar" 12 con el LED del GPIO 23
    prendido. Las prácticas del UNO siguen diciendo "Pin 13", "Pin A0" y 5 V. Regresión de 42 páginas a 390 y
    1366 px (84 revisiones): 0 errores y 0 desplazamiento horizontal. `sw.js` regenerado.
- Sigue: S41b (ledcAttach y ledcWrite; editor para E8).

### 2026-12-08 04:03 (hora de Ciudad de México) — S41b. PWM del ESP32 (ledc) en el editor; E8

- Habilidades: `verification-before-completion`.
- **Intérprete** (solo en el ESP32, como el núcleo 3): `ledcAttach(pin, frecuencia, bits)` (regresa false y avisa si
  los bits no van de 1 a 20, si frecuencia × 2^bits pasa de 80 000 000 o si el pin es de solo entrada),
  `ledcWrite(pin, duty)` (sin ledcAttach avisa y no saca pulsos; un duty fuera de 0…2^bits − 1 se recorta y avisa),
  `ledcRead` y `ledcDetach`. `ledcSetup` y `ledcAttachPin` (del núcleo 2, que salen en muchos tutoriales viejos) dan un
  error que explica el cambio. En el UNO, las funciones ledc dicen que solo existen en el ESP32.
- **Editor para E8**: el brazo 3D se mueve según el pulso **real** (frecuencia y bits que el alumno ponga en
  ledcAttach), no con los números fijos de la práctica; la lista de pines dice "PWM (ledc): duty 7864 de 65535,
  50 Hz → pulso de 2.40 ms"; 8 ideas (ángulos, barrido, calibrar 500/2400, 10 bits, precisión, frecuencia de 100 Hz
  sin cambiar el periodo, `ledcRead`, borrar `ledcAttach`).
- **Arreglo:** en el editor, la gráfica PWM del ESP32 decía "5 V"; ahora dice 3.3 V como en la práctica.
- Verificación: `node pruebas/mini-cpp.prueba.mjs` **111 bien, 0 con falla** (4 pruebas nuevas: E8 original con los
  duty 1638, 4751 y 7864 —con int de 32 bits— y la configuración 50 Hz/16 bits, avisos de ledc, ledcRead/ledcDetach,
  solo ESP32 y funciones del núcleo 2). Navegador: con FRECUENCIA = 100 la gráfica marca 10 ms y "pulso de 1.20 ms…
  66°", y el brazo va a 66°. Regresión de 43 páginas a 390 y 1366 px (86 revisiones): 0 errores y 0 desplazamiento
  horizontal. No compilé con el núcleo del ESP32 (descarga de más de 1 GB); E8 ya compilaba con los núcleos 3.3.4 y
  4.0.0 en sesiones anteriores y las ideas no usan funciones nuevas.
- Sigue: S41c (biblioteca DHT; editor para E3 y E4).

### 2026-12-08 04:12 (hora de Ciudad de México) — S41c. Sensor DHT en el editor; E3 y E4 (S41 terminado)

- Habilidades: `verification-before-completion`.
- **Intérprete:** `#include <DHT.h>`, `DHT dht(4, DHT11);` (también DHT12, DHT21, DHT22 y AM2301), `begin`,
  `readTemperature()` (con `true`, Fahrenheit), `readHumidity()`, `computeHeatIndex`, `convertCtoF`, `convertFtoC`, e
  `isnan`/`isinf`. Copié lo que hace la biblioteca real (DHT sensor library 1.4.7, revisé `DHT.cpp`):
  - Solo lee de verdad cada 2 s; si se le pide antes, repite la medida anterior (por eso `delay(500)` no da números
    nuevos). Sin `begin`, no contesta en los primeros 2 s (avisa). Cada lectura tarda unos 25 ms.
  - El sensor simulado manda los 4 bytes de un DHT11 y la biblioteca los interpreta según el tipo declarado: con
    `DHT22` salen números raros (24 °C → 614.4 °C), igual que en la vida real, y el editor explica por qué.
  - Si el pin del programa no es el del sensor, o el cable está desconectado, sale `nan`.
- **Editor para E3 y E4** (deslizadores de temperatura y humedad, botón para desconectar el cable, pantalla OLED en
  E4) con 8 ideas cada una (E3: medir cada medio segundo, Fahrenheit, sensación térmica, alerta, máxima, DHT22,
  pin equivocado, qué hace `return`; E4: saludo, un decimal, marco, barra de humedad, invertir con humedad alta,
  Fahrenheit chico, DHT22 y borrar `display`). Menú ("21 prácticas"), lista de instrucciones, Guía y README.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **117 bien, 0 con falla** (6 pruebas nuevas: E3 original con medidas cada 2 s
    y mensaje al desconectar, la repetición dentro de 2 s, Fahrenheit, sensación térmica —45.0 °C a 35 °C y 60 %, la
    misma fórmula de la biblioteca—, DHT22 por error, pin equivocado, sin begin, errores y E4 con "Hola!" y luego
    "Estacion del clima / 27 C / 40 %").
  - arduino-cli con DHT sensor library 1.4.7 y Adafruit SSD1306: compilan (con la placa UNO, porque el núcleo del
    ESP32 pesa más de 1 GB) las soluciones de las ideas de E3 y E4 juntas; el intérprete en modo ESP32 las ejecuta
    sin avisos.
  - Navegador a 390 y 1366 px: E3 sigue a los deslizadores (0 a 50 °C, 20 a 90 %) y al desconectar dice "No se pudo
    leer el DHT11"; E4 muestra "Hola!" y luego la temperatura y la humedad en la pantalla (revisé la captura).
    Regresión de 45 páginas a 390 y 1366 px (90 revisiones): 0 errores y 0 desplazamiento horizontal. `sw.js`
    regenerado.
- **S41 terminado.** Quedan fuera del editor E5, E6 y E7 (WiFi y Bluetooth: necesitan simular la red y el celular) y
  E9 (lector RFID MFRC522: otra biblioteca más). Si Edgar quiere, se pueden agregar como pendientes nuevos.
- Sigue: S42 (A17, sensor de movimiento PIR).

### 2026-12-08 08:26 (hora de Ciudad de México) — S42. A17. Sensor de movimiento PIR

- Habilidades: `verification-before-completion` (las de diseño no hicieron falta: la página usa la plantilla de práctica).
- Candado: `EN_CURSO.md` decía 04:12 (sesión anterior que no lo borró); tenía más de 2 horas, así que lo renové.
- Modelo 3D nuevo `M.sensorPir()` (HC-SR501): placa verde de 32 × 24 mm, cúpula de Fresnel con facetas, y por debajo
  las perillas T y S, el puente H/L, el chip y los pines VCC, OUT y GND con sus letras. `setMovimiento(si)` muestra una
  mano que va y viene sobre la cúpula con aros rojizos que bajan (el calor infrarrojo). Agregado a la galería de modelos.
- `practicas/a17.html` con `js/practicas/a17.js`: LED rojo en el pin 12 y buzzer en el 8 (con 220 Ω cada uno, mitad de
  arriba) y el PIR en j24 (VCC), j25 (OUT) y j26 (GND) con la placa saliendo por la orilla; 5V → f24, pin 2 → f25,
  GND → f26. 8 pasos: uno explica ajustar la perilla T al mínimo (a la izquierda), S a la mitad, puente en H y buscar las
  letras (a veces bajo la cúpula); otro avisa que el HC-SR501 necesita al menos 4.5 V (5V, no 3.3V).
- Código: cuenta regresiva de 30 s con un `for` que baja (el sensor tarda de 30 s a 1 min en estabilizarse), variable
  `anterior` para escribir solo cuando cambia, alarma con LED y pitidos de 2000 Hz, y `delay(50)` sin movimiento.
  Explica por qué el UNO entiende los 3.3 V de la salida (HIGH desde unos 3 V). Preguntas: qué detecta el PIR, para qué
  la cuenta regresiva, por qué la alarma sigue sonando (perilla T). Reto: contar las personas que pasan.
- Simulación del sensor con el reloj del Arduino (datos de components101, protosupplies y wolles-elektronikkiste): se
  calienta 25 s y en ese rato su salida se prende sola de los 9 a los 12 s; con movimiento sube a HIGH el tiempo de la
  perilla T (deslizador de 3 a 30 s); puente en H alarga mientras haya movimiento y en L (interruptor) da un solo
  disparo; después descansa 2.5 s sin detectar. La lista de pines dice en qué estado está y cuántas veces detectó.
  Para esto `leerDigital` de la simulación recibe ahora el reloj como tercer dato (en `practica.js` y en `editor.js`;
  las demás prácticas no cambian).
- Editor: A17 programable (22 prácticas) con 8 ideas (cuenta de 3 s y la falsa alarma, sirena de dos tonos, contador,
  `millis`, borrar `anterior = movimiento;`, puente en L, INPUT_PULLUP). Menú, lista de Arduino, guía (A17 con
  contenidos 1, 5 y 8 y nota para el maestro: perilla T al mínimo, cúpulas hacia la pared, qué no detecta), README.
- Modo examen: las 3 preguntas entran solas; nuevo "Encuentra el error": VCC del PIR conectado a 3.3V.
- Verificación:
  - `codigos/arduino/a17_sensor_movimiento_pir.ino` y la variante del reto **compilan** (arduino-cli 1.1.1, UNO,
    `--warnings all`).
  - `node pruebas/mini-cpp.prueba.mjs`: **124 bien, 0 con falla** (7 nuevas: .ino igual al del editor, cuenta regresiva
    sin falsa alarma, mano a los 35 s y silencio 5 s después, falsa alarma a los 9 s con cuenta de 3, puente H/L y
    descanso, traducción JavaScript igual al intérprete, reto del contador).
  - Navegador a 390 y 1366 px: a los 10.6 s la lista dice "¡su salida se prendió sola!" sin alarma; a los 32 s "vigilando";
    con la mano, LED en HIGH, tono de 2000 Hz y "¡Movimiento detectado!"; 5 s después "Todo tranquilo" y "descansando".
    Editor con cuenta de 3 s: suena solo a los 9 s. Revisé las capturas del armado, de la mano y del reto de error.
    Regresión de 38 páginas a 390 y 1366 px (76 revisiones): 0 errores y 0 desplazamiento horizontal. `sw.js` regenerado.
- Problema: no pude comprobar una foto de Wikimedia Commons del HC-SR501 (ver "Preguntas para Edgar").
- Sigue: S43 (A18, pantalla LCD 16x2 con módulo I2C).

### 2026-12-08 08:40 (hora de Ciudad de México) — S43a. Pantalla LCD 16x2 simulada y práctica A18

- Habilidades: `verification-before-completion`.
- S43 dividido en S43a (pantalla, modelo 3D y práctica) y S43b (biblioteca en el intérprete y editor).
- `js/comun/lcd-sim.js`: pantalla 16x2 con módulo I2C que se porta como el chip HD44780 y la biblioteca
  "LiquidCrystal I2C" 1.1.2 de Frank de Brabander (revisé su `LiquidCrystal_I2C.cpp`):
  - memoria de 2 × 40 letras (lo que pasa de la columna 16 no se ve; después de la 40 sigue en la otra fila); las
    letras viejas se quedan si nada las tapa;
  - al conectar: luz prendida y cuadritos en la fila de arriba; `init()` limpia y **apaga la luz** (por eso hace falta
    `backlight()`); con otra dirección (0x27 / 0x3F) el módulo no contesta y se queda con los cuadritos;
  - `setCursor` igual que la biblioteca: la fila 2 no se corrige y escribe en la columna 20 de arriba (no se ve);
  - tabla de letras A00: sin acentos ni ñ, 92 = ¥, 223 = °; un "°" del programa (UTF-8) y el fin de línea de
    `println` salen como letras raras; `createChar`, cursor, parpadeo, `scrollDisplayLeft/Right`, `noDisplay`;
  - perilla de contraste: muy baja no se ve nada, muy alta se ven todos los cuadritos.
  - Letra de 5 × 7 puntos hecha a mano para el simulador (la fuente del navegador "pixeleada" se veía mal).
- Modelo 3D `M.lcd1602I2c()`: placa verde, marco negro, pantalla azul con el dibujo del simulador y, por debajo, el
  módulo I2C negro con su perilla azul y los pines GND, VCC, SDA y SCL hacia la izquierda.
- Plantilla de práctica: `simulacion.lcd = { pieza, contraste, direccion(estado) }` da `A.lcd` al programa, dibuja la
  pantalla en grande en "Simular" (con su texto como `aria-label`) y en el 3D.
- `practicas/a18.html` con `js/practicas/a18.js`: termómetro con el LM35 de A12 (f20–f22, salida a A0) y la pantalla
  (GND y VCC a las líneas de abajo, SDA → A4, SCL → A5, con cables hembra–macho). 7 pasos; el último explica la perilla
  de contraste y la dirección 0x3F. Código explicado: `init`, `backlight`, `setCursor` (columna, fila desde 0),
  `print(grados, 1)`, `(char)223` para °, y espacios al final para tapar lo que sobra. Preguntas: setCursor(0, 1),
  por qué queda "9.5°CC", qué revisar si salen cuadritos. Reto: temperatura máxima en la fila de arriba.
  Controles: temperatura del cuarto, apretar el sensor, perilla de contraste y "mi módulo es 0x3F".
- Modo examen: preguntas automáticas y nuevo "Encuentra el error": SDA y SCL cambiados.
- Verificación:
  - `a18_pantalla_lcd_i2c.ino` y la variante del reto **compilan** (UNO, `--warnings all`; las únicas advertencias son
    de la propia biblioteca).
  - `node pruebas/mini-cpp.prueba.mjs`: **131 bien, 0 con falla** (7 nuevas de la pantalla y de A18: luz e init,
    dirección equivocada, letras que sobran, más de 16 y más de 40 letras, ° y println, setCursor con fila 2 y 5,
    corrimiento, y el programa de A18 con 24 °C → "Temp: 23.9°C" y con 9.4 °C → "Temp: 9.3°C").
  - Navegador a 390 y 1366 px: "Termometro LM35 / Temp: 23.9°C"; al apretar el sensor 6 s sube a 32.2 °C; contraste
    95 muestra los cuadritos; con el módulo 0x3F solo cuadritos arriba. Capturas revisadas (armado, pantalla en el 3D,
    reto de error). Regresión de 39 páginas a 390 y 1366 px (78 revisiones): 0 errores y 0 desplazamiento horizontal.
    `sw.js` y `GUIA_MAESTRO.md` regenerados.
- Sigue: S43b (LiquidCrystal_I2C en el intérprete y editor para A18).

### 2026-12-08 08:50 (hora de Ciudad de México) — S43b. LiquidCrystal_I2C en el intérprete y editor para A18 (S43 terminado)

- Habilidades: `verification-before-completion`.
- **Intérprete** (`mini-cpp.js`): `#include <LiquidCrystal_I2C.h>`, `LiquidCrystal_I2C lcd(0x27, 16, 2);` (arriba de setup;
  como el constructor real, solo guarda la dirección) y `init`, `begin`, `backlight`, `noBacklight`, `setBacklight`,
  `clear`, `home`, `setCursor`, `print` (texto, enteros y float con decimales), `println`, `write`, `cursor`, `blink`,
  `display`/`noDisplay` y `scrollDisplayLeft/Right`. Todo llega a la pantalla simulada de S43a, así que se porta igual
  que en la práctica. Avisos nuevos: dirección distinta a la del módulo, usar la pantalla antes de `init`, acentos/ñ/°
  en el texto (y cómo escribir °), `println` (2 letras raras) y `setCursor` fuera de 16 × 2. Errores con explicación:
  falta el `#include`, faltan datos, métodos mal escritos (con sugerencia) o la pantalla declarada dentro de setup.
- **`(char)n`**: el editor ahora entiende esta conversión (solo para escribir una letra con print, por ejemplo
  `lcd.print((char)223)` o `Serial.print((char)65)`); las variables `char` siguen sin poder usarse (lo dice el error).
- **Editor para A18** (23 prácticas): pantalla en grande, en el 3D y con los controles de temperatura, contraste y
  dirección; 8 ideas (tu nombre y más de 16 letras, acentos, sin backlight, la C pegada, "°", Fahrenheit, máxima y 0x3F).
- **Arreglo del reto de A18:** la pista decía tapar con 4 espacios y la prueba mostró que quedaba "35" del título
  ("Max: 29.8    35"). Ahora dice 7 espacios y explica por qué (el título tiene 15 letras y "Max: 9.5" solo 8).
  La variante compila. Una prueba vieja usaba `LiquidCrystal_I2C.h` como ejemplo de biblioteca no soportada: ahora usa
  `IRremote.h`.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **138 bien, 0 con falla** (7 nuevas: .ino igual al del editor, A18 en el
    intérprete igual que la traducción, la C pegada a 5 °C, "°" y acentos, sin backlight, 0x3F con aviso y
    cuadritos, println/setCursor/antes de init/(char) en Serial, errores y el reto de la máxima).
  - Navegador (editor a 390 y 1366 px): el original muestra "Termometro LM35 / Temp: 23.9°C"; con 0x3F en el programa,
    aviso y cuadritos; con el control "0x3F" activado vuelve a funcionar; "°" sale como 2 letras raras con su aviso.
    Regresión de 41 páginas a 390 y 1366 px (82 revisiones): 0 errores y 0 desplazamiento horizontal.
- **S43 terminado.**
- Sigue: S44 (A19, joystick).

### 2026-12-08 13:22 (hora de Ciudad de México) — S44. A19. Joystick

- Candado: `EN_CURSO.md` decía 08:56 (una sesión que empezó y no hizo commits ni lo borró); tenía más de 2 horas, así
  que lo tomé. Nota técnica: el clon local tenía la rama `main` vieja; trabajé en una rama local que sigue a
  `origin/main` y subí con `git push origin HEAD:main` (no se creó ninguna rama en GitHub).
- Habilidades: `verification-before-completion` (las de diseño no hicieron falta: la página usa la plantilla de práctica).
- **Decisión:** el punto se mueve en la **pantalla LCD** de A18 (un cuadro lleno, `(char)255`) y los números del
  joystick se ven a la vez en el **monitor serie**. Así se aprovecha lo que ya aprendieron en A18 (setCursor, tapar con
  espacios) y el monitor serie sirve para descubrir la zona muerta.
- Modelo 3D nuevo `M.joystickKy023()`: placa negra de 34 × 26 mm, pines en escuadra hacia la izquierda (GND, +5V, VRx,
  VRy, SW) con sus letras, base con dos potenciómetros, domo metálico y capuchón con estrías. `setPalanca(x, y)` inclina
  la palanca hasta 24° y `setPresionado` la hunde. Agregado a la galería de modelos.
- `practicas/a19.html` con `js/practicas/a19.js`: la protoboard solo reparte 5V y GND (líneas de abajo); pantalla como en
  A18 (SDA → A4, SCL → A5); joystick a la derecha: VRx → A0, VRy → A1, SW → pin 2 con INPUT_PULLUP. 7 pasos; el último
  pide ver primero el monitor serie y explica qué hacer si el cuadro se mueve al revés (joystick girado).
- Código (compila con arduino:avr 1.8.8 y `--warnings all`, sin advertencias del programa): variables `columna` y `fila`,
  borrar → calcular → dibujar, zona muerta (< 300 y > 700), `&&` para no salirse de la pantalla y el botón que regresa el
  cuadro al centro. Preguntas: cuánto da en reposo (~512), por qué la zona muerta, por qué apretado da LOW.
  Reto: juego con una meta `*` en la columna 15 de abajo y "GANASTE" (la variante también compila).
- Simulación: control nuevo **palanca** en `sim-ui.js` (tipo `'palanca'`): se arrastra con el dedo o el ratón, o con las
  flechas del teclado, y regresa sola al centro al soltarla, como la real. En reposo da X = 503 y Y = 518 (los reales
  nunca dan 512 exacto); a la derecha X sube hasta 1023 y hacia arriba Y baja hasta 0. La lista de pines dice hacia
  dónde apunta. Nueva opción `simulacion.pantallaArriba` en `practica.js`: la pantalla LCD se ve antes de los controles,
  para que en el celular se vea la pantalla mientras el pulgar mueve la palanca.
- `lcd-sim.js`: el byte 255 ahora es el cuadro lleno █ (como la tabla A00 del HD44780 real); antes salía como letra rara.
- Editor: A19 programable (24 prácticas) con 8 ideas (velocidad, zona muerta de 510 que hace caminar solo al cuadro,
  rastro sin borrar, otra figura, salirse por la orilla, columna en el monitor, el reto y INPUT sin PULLUP).
- Menú, lista de Arduino, guía para el maestro (A19 con contenidos 1, 7 y 6 y nota), `GUIA_MAESTRO.md`, README y
  textos de "24 prácticas" actualizados. Modo examen: las 3 preguntas entran solas. Nuevo "Encuentra el error":
  cables de VRx y VRy cambiados (el cuadro cambia de fila al empujar a la derecha).
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **149 bien, 0 con falla** (11 nuevas: lecturas del joystick, `(char)255`,
    .ino igual al del editor, reposo / topes / botón / movimiento chiquito con la traducción y con el intérprete,
    ideas de zona muerta, rastro y orilla, y el reto). Comprobé que las pruebas nuevas sí fallan si cambio lo esperado.
  - Navegador a 390 y 1366 px: arrastrar a la derecha → X = 1023 y el cuadro avanza; abajo → pasa a la fila de abajo; al soltar vuelve a
    503 / 518; con la flecha izquierda del teclado retrocede; con el botón SW → "LOW (0): palanca apretada" y el cuadro
    vuelve a la columna 7. Editor con `x < 510`: el cuadro se va solo a la columna 0. Reto de error de A19 revisado en
    retos.html. Capturas revisadas (armado, modelo de cerca, palanca y pantalla en el celular).
  - Regresión de 41 páginas a 390 y 1366 px (82 revisiones): 0 errores de JavaScript y 0 desplazamiento horizontal.
    Solo fallaron, a veces, las descargas de 2 fotos de Wikimedia (A6 y A10) desde este servidor (Wikimedia limita las
    descargas automáticas); las páginas siguen bien con su texto alternativo.
  - `sw.js` regenerado; `generar-ino.mjs --revisar` sin diferencias.
- Sin foto real: en Wikimedia Commons solo encontré un dibujo (SVG) del KY-023 con el Arduino, no una foto.
- Sigue: S45 (A20, control remoto infrarrojo).

### 2026-12-08 13:36 (hora de Ciudad de México) — S45a. A20. Control remoto infrarrojo

- Habilidades: `verification-before-completion`.
- S45 dividido en S45a (práctica) y S45b (IRremote en el intérprete y editor para A20).
- **Decisiones:**
  - Control simulado: el control negro de 17 teclas que viene en muchos kits (protocolo NEC). Sus códigos (1 = 0x45,
    2 = 0x46, 3 = 0x47, 0 = 0x19, OK = 0x1C…) los tomé de la tabla de ProtoSupplies (kit de control remoto, SKU REM-1).
    Como cada control tiene otros códigos, la práctica enseña a **leerlos primero en el monitor serie** y cambiarlos en
    el programa; la simulación tiene el interruptor "Usar otro control" para practicar eso (las teclas mandan otros códigos).
  - Biblioteca **IRremote 4** (la actual; los ejemplos viejos de internet son de la 2): `IrReceiver.begin(2,
    ENABLE_LED_FEEDBACK)`, `decode()`, `decodedIRData.command`, `flags & IRDATA_FLAGS_IS_REPEAT` y `resume()`.
  - LEDs en los pines 12, 10 y 8 (no en el 11): IRremote usa el Timer2 del UNO, el que hace el PWM de los pines 3 y 11.
    Se explica en el paso 3.
- Modelos 3D nuevos: `M.receptorIr()` (KY-022 de pie: plaquita azul, sensor VS1838B con su ventana, LED rojo que se
  prende al recibir y pines S, +, −) y `M.controlRemoto()` (control de 17 teclas con letras; `setTecla` hunde la tecla y
  el LED de la punta manda ondas moradas, como lo ven muchas cámaras de celular). Agregados a la galería.
- `practicas/a20.html` con `js/practicas/a20.js`: 3 LEDs como en A2 y el receptor en j27–j29 (S → pin 2, + → 5V,
  − → GND). 7 pasos (el 4 avisa que el VS1838B sin plaquita trae otro orden de patitas). Tiempo: 2 sesiones.
  Código: `!` para cambiar LOW/HIGH, else if por tecla, `Serial.println(codigo, HEX)` e ignorar repeticiones.
  Preguntas: por qué no se ve la luz, qué hacer si con el control de la TV sale otro código, para qué ignorar las
  repeticiones. Reto: OK prende los tres. `a20_control_remoto.ino` y la variante del reto **compilan** (IRremote 4.7.1,
  UNO, `--warnings all`, sin advertencias).
- Simulación: control nuevo **teclado** en `sim-ui.js` (tipo `'teclado'`): un control remoto dibujado con sus 17 teclas
  (dedo, ratón o teclado). Como el real: la señal completa tarda 68 ms y, si la tecla sigue presionada, manda una
  repetición cada 108 ms; un toque rápido manda una señal completa. La lista de pines dice la última señal y su código.
- Guía (A20 con contenidos 6, 1 y 8 y nota), `GUIA_MAESTRO.md`, menú y lista. Modo examen: las 3 preguntas entran solas.
  Nuevo "Encuentra el error": la señal S en el pin 3 en lugar del 2.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **152 bien, 0 con falla** (3 nuevas: tiempos de la señal y repeticiones, otro
    control; programa con 1/2/3/0, tecla mantenida que no hace parpadear el LED, y otro control sin cambios).
  - Navegador a 390 y 1366 px: toque en 1 → "Codigo: 0x45" y rojo prendido; 2 mantenida 0.7 s → un solo cambio
    (la lista dice "repetición"); 0 apaga todos; con "otro control", 1 → "Codigo: 0x4" y los LEDs no cambian. Capturas
    revisadas (armado, teclado en el celular, modelos de cerca y reto de error).
  - Regresión de 42 páginas a 390 y 1366 px (84 revisiones): 0 errores de JavaScript y 0 desplazamiento horizontal
    (otra vez solo fallaron a ratos las fotos de Wikimedia de A6 y A10 desde este servidor).
- Problema: no busqué foto real del KY-022 en Commons (queda igual que A17–A19, sin foto).
- Sigue: S45b (IRremote en el intérprete y editor para A20).

### 2026-12-08 13:45 (hora de Ciudad de México) — S45b. IRremote en el intérprete y editor para A20 (S45 terminado)

- Habilidades: `verification-before-completion`.
- **Intérprete** (`mini-cpp.js`):
  - `#include <IRremote.hpp>` (o `IRremote.h`), `IrReceiver.begin(pin, ENABLE_LED_FEEDBACK)`, `decode()`, `resume()`,
    `start()`, `stop()` y `IrReceiver.decodedIRData.command / address / flags / protocol / decodedRawData / numberOfBits`,
    con las constantes `IRDATA_FLAGS_IS_REPEAT`, `NEC`, `SAMSUNG`, `UNKNOWN`… (los números de IRremote 4.7.1).
  - Se porta como la biblioteca: sin `resume()`, `decode()` entrega la misma tecla una y otra vez (avisa); sin
    `begin`, avisa; si escucha otro pin que el del receptor, avisa y no llega nada. `decodedRawData` se arma como en
    NEC (tecla 1 → `BA45FF00`).
  - Errores con explicación: falta el `#include`, código de la versión vieja 2 (`IRrecv`, `decode_results`,
    `enableIRIn`), mayúsculas (`Decode`, `Command`, `irReceiver`), datos que no existen (`value`) y
    `printIRResultShort(&Serial)` (sugiere `Serial.println(…, HEX)`).
  - **`Serial.print(n, HEX)`** (también DEC, OCT y BIN; también en la pantalla LCD) como Print.cpp: en otra base, un
    negativo sale de 32 bits (−1 → FFFFFFFF). Antes el segundo dato se ignoraba con enteros.
  - **Operadores de bits `& | ^`** con la prioridad de C (más baja que `==`: `5 & 1 == 1` es `5 & (1 == 1)`, como en el
    compilador). Con float da error. `&` delante de un nombre (`&Serial`) sigue sin poderse y lo explica.
- Simulación de A20: cada señal trae también el protocolo y la dirección (el kit: NEC, 0x00; "otro control": SAMSUNG,
  0x0707). Una prueba vieja usaba `IRremote.h` como ejemplo de biblioteca no soportada: ahora usa `NewPing.h`.
- **Editor para A20** (25 prácticas): el teclado del control en "Controles" y 8 ideas (leer los códigos de otro control
  y cambiarlos, el reto de OK, `if (true)` para ver las repeticiones, borrar `resume`, DEC, `decodedRawData`,
  semáforo con ▲/OK/▼ y el pin equivocado). Lista de lo que entiende el editor, menú, guía, README actualizados.
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **158 bien, 0 con falla** (6 nuevas: .ino igual al del editor; intérprete igual
    a la traducción; otro control con y sin cambiar el código; sin ignorar repeticiones el LED cambia 5 veces en 0.6 s;
    sin resume la tecla se repite y avisa; DEC; `BA45FF00`; pin 3 con aviso; el reto; HEX/BIN/OCT/negativo y
    `& | ^`; 11 errores de IRremote).
  - Navegador (editor a 390 y 1366 px): 1 → "Codigo: 0x45" y rojo prendido; 3 mantenida → un solo "Codigo: 0x47";
    sin errores. Regresión de 44 páginas a 390 y 1366 px (88 revisiones): 0 errores de JavaScript y 0 desplazamiento
    horizontal (solo falló una vez la foto de Wikimedia de A6 desde este servidor).
- **S45 terminado.**
- Sigue: S46 (A21, teclado matricial 4x4: cerradura con contraseña).

### 2026-12-08 13:54 (hora de Ciudad de México) — S46a. A21. Teclado matricial 4x4: cerradura con contraseña

- Habilidades: `verification-before-completion`.
- S46 dividido en S46a (práctica) y S46b (Keypad en el intérprete: hace falta `char`, comillas sencillas y la tabla
  de 4 × 4, que el editor todavía no entiende).
- Modelo 3D nuevo `M.tecladoMatricial()`: membrana de 69 × 77 mm con números claros, A–D rojas y * # azules; la cinta
  sale por la orilla de abajo (la de "* 0 # D", como en los reales) y termina en un conector de 8 hoyos F1–F4 y C1–C4;
  `setTecla` dibuja la tecla apretada. Agregado a la galería.
- `practicas/a21.html` con `js/practicas/a21.js`: LED verde (pin 11), LED rojo (pin 12) y buzzer (pin ~10) en la mitad de
  arriba, cada uno con 220 Ω; teclado detrás del Arduino con su cinta hacia él: filas → 9, 8, 7, 6 y columnas → 5, 4, 3, 2
  (los pines del ejemplo de la biblioteca Keypad). 8 pasos; el último dice qué revisar si salen teclas cambiadas.
- Código (compila con Keypad 3.1.1, UNO, `--warnings all`, sin advertencias): mapa `char teclas[4][4]`, `getKey()`,
  clave `"2580"` comparada letra por letra con `clave[posicion]`, `bool correcta`, `&&` y `||`, # revisa, * borra, se ve
  un * por tecla (como en un cajero) y dos funciones propias `abrir()` (verde 3 s y dos tonos) y `negar()` (rojo parpadea
  3 veces con tono grave). Preguntas: filas y columnas, por qué 25801 no abre y por qué comillas sencillas. Reto:
  bloquear 10 s después de 3 claves equivocadas.
- Simulación: el teclado 4x4 en pantalla (mismo control `'teclado'` de A20, con letras rojas y * # azules). Como la
  biblioteca: cada tecla se entrega una sola vez; si el programa estaba en un delay y la tecla ya se soltó, se pierde.
- Guía (A21 con contenidos 7, 8 y 5 y nota), `GUIA_MAESTRO.md`, menú y lista. Modo examen: las 3 preguntas entran solas.
  Nuevo "Encuentra el error": el LED verde al revés (todo funciona menos el verde).
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **160 bien, 0 con falla** (2 nuevas: getKey una sola vez y teclas perdidas;
    2580# abre y se cierra a los 3 s, 1234#, 25801#, 258# y 99*2580#, y el clic de 2000 Hz).
  - Navegador a 390 y 1366 px: 2580# → "****  Clave correcta: abierto", verde HIGH y rojo LOW; a los 3 s "Cerrado otra vez";
    12* → "**  (borrado)"; 2581# → "****  Clave incorrecta". Capturas revisadas (armado, teclado en el celular, modelo y
    reto de error). Regresión de 45 páginas a 390 y 1366 px (90 revisiones): 0 errores de JavaScript y 0 desplazamiento
    horizontal (solo fallaron a ratos fotos de Wikimedia de A10 desde este servidor).
- Sigue: S46b (Keypad en el intérprete y editor para A21).

### 2026-12-08 14:00 (hora de Ciudad de México) — S46b1. char en el intérprete

- S46b dividido en S46b1 (char) y S46b2 (arreglos de dos dimensiones, Keypad y editor para A21).
- `mini-cpp.js` ahora entiende **char**: letras entre comillas sencillas (`'A'` = 65, también `'\0'`, `'\n'`), variables
  `char` (de −128 a 127 como en el UNO; `unsigned char` es byte), arreglos char con texto (`char clave[] = "2580";` guarda
  las 4 letras y el 0 del final; `sizeof` da 5) y `Serial.print(clave)` / `lcd.print(clave)` los muestran como texto.
  Con una variable char, `Serial.print` escribe la letra; con una cuenta (`letra + 1`), el número (como el compilador).
- Errores con explicación: más de una letra entre comillas sencillas, acentos o ñ (ocupan 2 bytes), comillas vacías o
  sin cerrar, `c == "#"` (sugiere `'#'`), texto más largo que el arreglo (`char clave[4] = "2580";` necesita 5 casillas,
  como marca el compilador de C++) y texto en un arreglo que no es char.
- Lista de lo que entiende el editor y guía actualizadas (ya no dicen que char no se puede).
- Verificación: `node pruebas/mini-cpp.prueba.mjs`: **163 bien, 0 con falla** (3 nuevas: letras, variables y arreglos char
  con Serial; comparar letra por letra como la cerradura; 7 errores). La prueba vieja que esperaba "char todavía no" se quitó.
- Sigue: S46b2.

### 2026-12-08 14:11 (hora de Ciudad de México) — S46b2. Tablas de dos dimensiones, Keypad y editor para A21 (S46 terminado)

- Habilidades: `verification-before-completion`.
- **Tablas de dos dimensiones** en `mini-cpp.js`: `int m[2][3] = { {1, 2, 3}, {4, 5, 6} };`, `m[][2] = {…}` (las filas
  se cuentan solas), filas incompletas se llenan con 0, `m[fila][columna]` para leer y cambiar, `sizeof` y revisión de
  límites (con número fijo al revisar; con variable al ejecutar, explicando qué pasaría en el Arduino real). Errores:
  más valores que columnas o filas, falta el número de columnas, valores sin las llaves de cada fila, `m[0]` en una tabla,
  `a[0][1]` en un arreglo normal y tres dimensiones.
- **Keypad**: `#include <Keypad.h>`, `Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS,
  COLUMNAS);`, `getKey()`, `waitForKey()`, `setDebounceTime` y `setHoldTime`. La tecla se busca como lo hace el teclado
  real: con su lugar (fila y columna) y los pines donde está conectada se lee la tabla **del programa**; así, si el alumno
  cambia los pines o la tabla, sale otra letra (filas al revés: el 2 se lee como 0), y si un pin no está en el programa,
  avisa que la biblioteca no ve esa tecla. Errores: falta el `#include`, sin makeKeymap, tabla que no existe o no es de
  letras, tamaños que no coinciden con la tabla y pocos pines.
- **Editor para A21** (26 prácticas): teclado 4x4 en "Controles" y 8 ideas (clave propia con letras, clave de 6 con
  `sizeof(clave) - 1`, mostrar la tecla, teclas durante el delay, pines al revés, tabla cambiada, el reto del bloqueo y
  salirse de la clave). Lista de lo que entiende el editor, menú, guía y README actualizados.
- Una prueba vieja esperaba el error "dos dimensiones": ahora revisa "tres dimensiones".
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **169 bien, 0 con falla** (6 nuevas: tablas; 9 errores de tablas; .ino igual al
    del editor; intérprete igual a la traducción; 6 ideas; 7 errores de Keypad).
  - Navegador (editor a 390 y 1366 px, con `Serial.print(tecla)`): 2580# → "2580  Clave correcta: abierto"; sin errores.
    Regresión de 46 páginas a 390 y 1366 px (92 revisiones): 0 errores de JavaScript y 0 desplazamiento horizontal
    (solo falló la foto de Wikimedia de A6 desde este servidor).
- **S46 terminado.**
- Sigue: S47 (A22, módulo de relevador con bajo voltaje).

### 2026-12-08 18:06 (hora de Ciudad de México) — S47. A22. Módulo de relevador (terminado y verificado)

- Habilidades: `verification-before-completion`.
- Al empezar: el repositorio de esta computadora tenía una copia vieja de `main` (historia distinta a la de GitHub);
  se usó la de GitHub (`origin/main`), que es la buena. No se perdió nada: los cambios viejos ya estaban en GitHub.
- La sesión anterior se cortó después de subir "S47 (avance)" (práctica A22, modelos 3D del relevador KY-019 y del
  portapilas de 4 AA, editor, reto "Encuentra el error" y pruebas) sin verificar ni anotar. Esta sesión lo revisó:
  - **Corrección:** el programa solo esperaba 50 ms al *presionar*; al *soltar* el botón también rebota y el Arduino real
    podía leer otra presión y apagar el motor sin querer. Ahora `delay(50)` va al final de `loop()` ("revisa el botón
    20 veces por segundo") y la explicación dice por qué así no cuentan los rebotes al presionar ni al soltar. Cambiados:
    `.ino`, código explicado y simulación de `js/practicas/a22.js`, y la prueba del reto.
  - Prueba nueva: rebote al presionar y al soltar con 5 corrimientos de tiempo, con la traducción y con el intérprete.
    Con el código viejo falla (el relevador se apaga solo: `[0,1,0]`); con el nuevo pasa (`[0,1]`).
  - Paso 7: decía "mira la pregunta del simulador"; ahora dice que prendan el interruptor "Mi módulo se activa con LOW".
  - Revisado: datos técnicos (KY-019 con pines S, +, −; bobina de unos 70 mA; motor en COM y NO; advertencia de 127 V en
    paso, pregunta, pie de página y guía).
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **176 bien, 0 con falla**.
  - `a22_relevador_motor.ino` **compila** con arduino-cli 1.1.1 y arduino:avr 1.8.8 para el UNO, `--warnings all`, sin advertencias.
  - Chromium a 390 y 1366 px: 7 pasos; simular: presionar → pin 7 HIGH, "relevador pegado… el motor gira"; otra vez →
    LOW y parado; interruptor de nivel bajo → con LOW el motor gira (arranca solo, como se explica). Editor `?p=a22` sin
    errores. "Encuentra el error": los 15 circuitos recorridos (incluido el de A22 con el motor en NC) sin errores.
    Galería de modelos sin errores. 0 desplazamiento horizontal.
- **S47 terminado.**
- Sigue: S48 (R1, puente H).

### 2026-12-08 18:30 (hora de Ciudad de México) — S48a. R1. Puente H L298N y sección de Robótica

- Habilidades: `verification-before-completion`. (No se pudo usar Wikimedia Commons: ver "Preguntas para Edgar".)
- S48 dividido en S48a (sección, modelo 3D y práctica) y S48b (editor de código y "Encuentra el error" para R1).
- **Sección nueva "Robótica":** `robotica.html` (misma forma que la lista de Arduino), tarjeta con ícono de robot en el
  menú, `PRACTICAS.robotica` en `js/comun/lista-practicas.js` y la función `todasLasPracticas()` que ahora usan el
  avance (37 → 38 tareas), el examen, "Encuentra el error" y el banco. La guía (página y `GUIA_MAESTRO.md`) tiene el
  grupo "Robótica (con Arduino UNO)" y el orden sugerido A1–A22 → R1 → ESP32. Los .ino de robótica van en `codigos/arduino/`.
- **Modelo 3D nuevo `M.moduloL298n()`:** placa roja de 43 × 43 mm, disipador con aletas y chip, borneras OUT1/OUT2 y
  OUT3/OUT4 a los lados, +12V/GND/+5V enfrente, pines ENA–ENB con los pines de 5 V de los puentes, puente 5V-EN,
  regulador, capacitores y LED de encendido; `setPuente('ENA' | 'ENB' | '5V', si)`, `setEncendido`, y `entrada[...]`
  para meter los cables a los tornillos. Agregado a la galería. `M.motorDC().setVelocidad` ahora acepta negativos (gira
  al revés); A11 y A22 no cambian.
- **Práctica R1** (`practicas/r1.html`, `js/practicas/r1.js`, `codigos/arduino/r1_puente_h.ino`): sin protoboard; pin ~5 →
  ENA, 7 → IN1, 8 → IN2 (hembra–macho); 5V y GND del Arduino a los tornillos +5V y GND; motor en OUT1/OUT2; 4 AA a +12V y
  GND. 7 pasos; el 2 muestra en 3D cómo se quitan los puentes de ENA y 5V-EN (por qué: velocidad con PWM y no unir el pin 5
  con 5 V; con 6 V el regulador no da 5 V). Pines elegidos pensando en el carrito: ENA/ENB en 5 y 6 (no en 9 y 10, que la
  biblioteca Servo deja sin PWM, por si R3 usa un servo).
  - Código con funciones propias `adelante(velocidad)`, `atras(velocidad)` y `alto()` (se reutilizarán en R2) y el recorrido
    adelante lento → rápido → alto → atrás → alto. Explica qué es un puente H con un **diagrama hecho con código** (dos H:
    adelante con S1 y S4, atrás con S3 y S2) y por qué hay que parar antes de cambiar de dirección.
  - Dato técnico revisado con la hoja de datos del L298: IN1 = IN2 con ENA prendido **frena**; con ENA en 0 el motor queda
    **suelto**. La simulación y las explicaciones lo dicen así.
  - Simulación: lista con ENA (gráfica PWM), IN1, IN2 y una línea "Motor" (hacia adelante/atrás y %, freno, suelto o "muy
    poca fuerza" con menos de 90); la hélice gira hacia un lado o hacia el otro y se prende el LED del módulo.
  - Preguntas: para qué es ENA, qué pasa al invertir IN1/IN2 y por qué el GND común. Reto: arrancar y frenar suave con for.
- **Plantilla de práctica** (mejoras opcionales, no cambian las prácticas anteriores): `figura: { svg, pie }` en un bloque de
  código; `alMostrarPaso(n, piezas)` para cambiar el 3D en cada paso; `seccion: 'robotica'` para el enlace "← Todas las
  prácticas de robótica". **Error corregido:** una práctica sin editor mostraba la palabra "null" debajo de los botones del
  código (nunca se había visto porque todas tenían editor).
- Verificación:
  - `r1_puente_h.ino` **compila** (arduino-cli 1.1.1, arduino:avr 1.8.8, UNO, `--warnings all`, sin advertencias).
  - `node pruebas/mini-cpp.prueba.mjs`: **179 bien, 0 con falla** (3 nuevas: tabla del L298 con freno y suelto; .ino igual al
    código de la página; el intérprete corre el C++ de R1 exactamente igual que la simulación, así que el editor de S48b
    no necesita cambios en el intérprete).
  - Chromium a 390 y 1366 px: 7 pasos (capturas revisadas: puentes quitados en el paso 2, cables a los tornillos), diagrama
    del puente H (uno debajo del otro en el celular), simulación a 1, 3, 4.5, 6 y 7.6 s (59 % adelante, 100 %, suelto, 78 %
    atrás, suelto) y monitor serie. Guía con la sección de Robótica, examen con 108 preguntas (3 de R1), menú con 38 tareas.
  - Regresión de 44 páginas a 390 y 1366 px (88 revisiones): 0 errores de JavaScript, 0 desplazamiento horizontal y ninguna
    página con "null".
- Sigue: S48b (editor de código para R1 y circuito con error: puente de ENA puesto o GND sin compartir).

### 2026-12-08 18:38 (hora de Ciudad de México) — S48b. Editor y "Encuentra el error" para R1 (S48 terminado)

- Habilidades: `verification-before-completion`.
- **Editor para R1** (28 prácticas): chip "R1 · Puente H" en una sección de robótica de `js/editor-practicas.js`, texto del
  circuito y 8 ideas (reto del arranque suave, buscar el PWM de arranque, invertir la dirección, función `freno()`, vaivén
  con for, velocidad en porcentaje con map, por qué parar antes de cambiar de dirección y ENA en un pin sin ~). El
  intérprete no necesitó cambios. Menú, guía (página y `GUIA_MAESTRO.md`) y README dicen 28 prácticas.
- **"Encuentra el error" de R1** (16 circuitos): el puente (jumper) de ENA se quedó puesto; síntoma: "lento" y "rápido" se
  ven igual. La explicación dice por qué también puede dañar el pin 5. Para eso, `defConError` ya no supone que hay
  protoboard (R1 no tiene) y acepta `ajustar(piezas)` en el reto, que se aplica después de `alMostrarPaso` de la práctica.
  (Pensé también en un reto de "falta el GND común", pero no es seguro qué hace el LED del módulo sin ese cable en todas
  las versiones de la placa, así que no lo puse.)
- Verificación:
  - `node pruebas/mini-cpp.prueba.mjs`: **182 bien, 0 con falla** (3 nuevas: reto del for de 0 a 255, función freno() que la
    simulación muestra como freno y aviso de ENA en el pin 4).
  - Navegador: editor `?p=r1` a 390 y 1366 px corre sin errores (a los 6.5 s: ENA 200, IN1 LOW, IN2 HIGH, "gira hacia atrás
    al 78 %"); "Encuentra el error" con el circuito de R1: letrero en el módulo y respuesta correcta calificada.
  - Regresión de 45 páginas a 390 y 1366 px (90 revisiones): 0 errores de JavaScript, 0 desplazamiento horizontal, sin "null".
- **S48 terminado.**
- Sigue: S49 (R2, carrito con dos motores).

### 2026-12-08 18:55 (hora de Ciudad de México) — S49a. R2. Carrito con dos motores

- Habilidades: `verification-before-completion`.
- S49 dividido en S49a (modelos 3D, práctica y simulación del carrito que se mueve) y S49b (editor y "Encuentra el error").
- **Modelos 3D nuevos:** `M.motorTT({ lado })` (motor amarillo con reductor, motor de lata, flecha y llanta de 65 mm con
  rin, rayos y dibujo; `setVelocidad(−1..1)` y `avanzar(dt)` para que la llanta gire solo mientras corre la simulación) y
  `M.chasisCarrito()` (acrílico de 200 × 130 mm con las esquinas de enfrente recortadas, ranuras para los cables de los
  motores y rueda loca de bolita). Los dos en la galería.
- **Decisiones de energía:** motores con 4 AA a través del L298N (como R1, sin puentes ENA, ENB ni 5V-EN, lógica con el 5V
  del Arduino) y el Arduino con **pila de 9 V en el jack** para que el carrito ande sin cable (el USB solo para programar).
  Nada de pilas de litio (ver "Preguntas para Edgar"). Pines: izquierdo ENA ~5, IN1 7, IN2 8; derecho ENB ~6, IN3 9, IN4 10.
- **Práctica R2** (`practicas/r2.html`, `js/practicas/r2.js`, `codigos/arduino/r2_carrito.ino`, 3 sesiones): 10 pasos sobre el
  chasis (motores, L298N al frente, Arduino en medio, portapilas atrás, pila de 9 V, cables de motores por las ranuras,
  6 señales, 5V/GND, pilas y jack, y probar en el piso; qué hacer si una llanta gira al revés o si gira de más). Código con
  `motorIzquierdo(velocidad)` y `motorDerecho(velocidad)` de −255 a 255 (signo = dirección, `abs()` = velocidad) y
  `adelante`, `atras`, `izquierda`, `derecha` y `alto`; `delay(3000)` al empezar para soltarlo. Preguntas: cómo gira en su
  lugar, qué hace `motorIzquierdo(-150)` y qué revisar si da vueltas en círculo. Reto: dibujar un cuadrado con for.
- **Simulación:** el carrito completo anda en una pista de 1 m (tracción diferencial: velocidad de cada llanta con
  `estadoMotor` de R1, VMAX 0.3 m/s y 16.2 cm entre llantas; con 200 de PWM avanza unos 32 cm en 1.5 s y gira unos 90° en
  0.6 s). Una pieza invisible "conducción" mueve juntas todas las piezas del carrito. La lista dice qué hace cada motor y el
  carrito ("avanza derecho", "gira a la izquierda en su lugar"…). En pausa no se mueve.
- **Plantilla:** gancho opcional `alAvanzar(dt, piezas, estado)` (cada cuadro, solo mientras corre) en la práctica y en el
  editor. `textoMotor` de R1 acepta los nombres del canal (ENB, IN3 e IN4).
- Verificación:
  - `r2_carrito.ino` **compila** (UNO, `--warnings all`, sin advertencias).
  - `node pruebas/mini-cpp.prueba.mjs`: **186 bien, 0 con falla** (4 nuevas: .ino igual; el intérprete corre el C++ con
    `abs` y negativos igual que la simulación; frases del carrito; física: avanza 28–36 cm, regresa y gira 80–100°).
  - Chromium a 390 y 1366 px: 10 pasos (capturas revisadas), simulación (avanza, retrocede, gira a la izquierda y a la
    derecha; el 3D gira), monitor serie; regresión de 46 páginas (92 revisiones): 0 errores y 0 desplazamiento horizontal.
    Menú: 39 tareas.
- Sigue: S49b (editor de R2 y "Encuentra el error").

### 2026-12-08 19:01 (hora de Ciudad de México) — S49b. Editor y "Encuentra el error" para R2 (S49 terminado)

- Habilidades: `verification-before-completion`.
- **Editor para R2** (29 prácticas): chip "R2 · Carrito", texto del circuito y 8 ideas (cuadrado con for, cambiar la
  velocidad, ajustar el giro, vuelta abierta, girar sobre una llanta, invertir un motor en el código, zigzag y `abs`). El
  carrito se mueve en la pista también en el editor (gancho `alAvanzar`). Menú, guía y README dicen 29 prácticas.
- **"Encuentra el error" de R2** (17 circuitos): los cables del motor derecho cruzados (+ en OUT4 y − en OUT3); síntoma:
  con "Adelante" gira en su lugar a la derecha. Los retos ahora aceptan `enfoque` para que la cámara empiece en el carrito y
  no en toda la pista.
- Verificación: las ideas con código completo corren en el intérprete sin avisos (cuadrado, vuelta abierta y `abs(-200)` →
  "200"); `node pruebas/mini-cpp.prueba.mjs`: **186 bien, 0 con falla**; editor `?p=r2` a 390 y 1366 px sin errores
  (a los 4.8 s el carrito ya avanzó por la pista; la lista dice "avanza derecho" mientras anda); el reto de R2 se ve de
  cerca y se califica; regresión de 47 páginas (94 revisiones): 0 errores y 0 desplazamiento horizontal.
- **S49 terminado.**
- Sigue: S50 (R3, carrito que evita obstáculos con sensor ultrasónico).

### 2026-12-08 19:15 (hora de Ciudad de México) — S50a. R3. Carrito que evita obstáculos

- Habilidades: `verification-before-completion`.
- S50 dividido en S50a (práctica y simulación) y S50b (editor y "Encuentra el error").
- **Reorganización (sin cambiar R2):** el carrito pasó a `js/comun/carrito.js`: `armarCarrito` (todas las piezas de R2),
  `crearConduccion` (mueve el 3D), `moverCarrito` (física sin 3D: la posición vive en el estado de la simulación, así la
  pueden usar los sensores) y `textoCarrito`. Al rozar una pared o una caja el carrito **se desliza** a lo largo de la
  orilla (como llantas que patinan) en vez de quedarse empujando para siempre. R2 se revisó otra vez: mismo recorrido.
- **Práctica R3** (`practicas/r3.html`, `js/practicas/r3.js`, `codigos/arduino/r3_evita_obstaculos.ino`, 2 sesiones):
  el carrito de R2 + HC-SR04 en un soporte al frente: TRIG → 12, ECHO → 11 (9 y 10 ya son del motor derecho), VCC al
  tornillo +5V del módulo y GND al GND del Arduino junto al pin 13. 5 pasos. Código: `int medirDistancia()` (lo de A8 en
  una función que regresa un número; `pulseIn(ECHO, HIGH, 30000)` con tiempo máximo; sin eco → 400; `tiempo / 58` con
  enteros), constantes `VELOCIDAD = 170` y `CERCA = 20`, y el loop medir → decidir → mover (alto, atrás 0.4 s, derecha 0.5 s).
  Preguntas: qué hace con 12 cm, para qué el tercer dato de pulseIn y por qué a veces choca de lado (cono del sensor y
  paredes inclinadas). Reto: mirar a los dos lados y escoger el que tenga más espacio.
- **Simulación:** corral de 1.2 m con paredes de cartón y 3 cajas; el sensor "ve" con 5 rayos de −15° a 15° (como su
  cono) y una franja azul muestra hasta dónde mide; el carrito no atraviesa nada. La lista agrega la distancia del sensor
  y avisa si el carrito está empujando algo.
- Verificación:
  - `r3_evita_obstaculos.ino` **compila** (UNO, `--warnings all`, sin advertencias).
  - `node pruebas/mini-cpp.prueba.mjs`: **190 bien, 0 con falla** (4 nuevas: .ino igual; distancias a la caja de enfrente
    y a la pared de atrás y choques; en lazo cerrado (programa → motores → física → eco) el intérprete toma las mismas
    decisiones que la simulación; en 60 s esquiva 8 veces o más y nunca empuja más de 1 s). Sin el deslizamiento, la
    prueba encontró que el carrito se atoraba 83 s rozando una caja que el sensor no ve: por eso se agregó.
  - Chromium a 390 y 1366 px: 5 pasos (capturas revisadas), simulación (avanza, mide, esquiva; monitor con los cm);
    regresión de 48 páginas (96 revisiones): 0 errores y 0 desplazamiento horizontal.
- Sigue: S50b (editor de R3 y "Encuentra el error").

### 2026-12-08 19:26 (hora de Ciudad de México) — S50b. Editor y "Encuentra el error" para R3 (S50 terminado)

- Habilidades: `verification-before-completion`.
- **Editor para R3** (30 prácticas): chip "R3 · Evita obstáculos", con el sensor del editor (`ultrasonico: { trig: 12,
  echo: 11 }`: solo contesta si TRIG da la orden, como el real) y 8 ideas (cambiar CERCA y VELOCIDAD, quitar el
  retroceso, giro al azar con `random`, LED "L" al esquivar, texto en el monitor, el reto y TRIG/ECHO cruzados).
- **"Encuentra el error" de R3** (18 circuitos): cables de TRIG y ECHO cruzados; síntoma: choca y el monitor dice 400.
- **Física mejorada** (`moverCarrito`): con el intérprete apareció un caso que la simulación no había mostrado: el
  carrito se atoraba unos 20 s en la esquina redondeada de una caja. Ahora `choca()` dice *cuánto* se encima el carrito, y
  un movimiento que lo mete en algo se convierte en deslizamiento a lo largo de la orilla (se quita la parte que va hacia
  adentro). En la lista, "¡Roce!" avisa cuando toca algo.
- Verificación: `node pruebas/mini-cpp.prueba.mjs`: **191 bien, 0 con falla** (la prueba larga de R3 ahora corre 2 minutos con
  la traducción y con el intérprete: esquiva 15 veces o más y nunca roza más de 3 s seguidos; las de R2 siguen igual).
  Navegador: R3 a 390 y 1366 px, editor `?p=r3` (monitor: 40, 38… 19, "Obstaculo: esquivar", 50…; el sensor del editor
  da el pulso del eco) y el reto de R3 calificado; regresión de 49 páginas (98 revisiones): 0 errores y 0 desplazamiento.
- **S50 terminado.**
- Sigue: S51 (R4, robot seguidor de línea con sensores infrarrojos).

### 2026-12-08 19:41 (hora de Ciudad de México) — S51a. R4. Robot seguidor de línea

- Habilidades: `verification-before-completion`.
- S51 dividido en S51a (modelo 3D, práctica y simulación) y S51b (editor y "Encuentra el error").
- **Modelo 3D nuevo `M.sensorLinea()`:** módulo TCRT5000 con LM393 (placa azul, sensor negro y azul mirando al piso,
  potenciómetro, LED rojo de encendido y LED verde de señal, 3 pines VCC, GND, OUT doblados hacia arriba); `setLinea(si)`
  apaga el LED verde sobre negro. En la galería.
- **Práctica R4** (`practicas/r4.html`, `js/practicas/r4.js`, `codigos/arduino/r4_seguidor_linea.ino`, 2 sesiones): el
  carrito de R2 con 2 sensores al frente en un soporte, a 1 cm del piso y separados 3 cm (la cinta queda en medio):
  OUT izquierdo → 2, OUT derecho → 3, VCC → tornillo +5V, GND → los dos GND libres del Arduino. 6 pasos, con uno de
  **calibración** (LED verde prendido en blanco y apagado en negro, con el tornillito azul). Código: 4 casos con if /
  else if / else (los dos blancos → adelante; el izquierdo ve la línea → gira a la izquierda; al revés → derecha; los dos
  negros → alto), sin delay en el loop. Preguntas: qué hace con el derecho en HIGH, por qué el negro y el blanco dan
  distinto (infrarrojo), y qué hacer si se sale en las curvas. Reto: detenerse 3 s en una línea que cruza.
- **Simulación:** cartulina blanca con un óvalo de cinta de 19 mm (rectas de 50 cm y medias vueltas de 25 cm de radio).
  Cada sensor ve el piso según la posición del carrito; sus LEDs verdes y la lista lo muestran. Sin 3D, en 60 s da
  2.66 vueltas y el centro del carrito nunca se aleja más de 3.2 cm de la cinta.
- **Plantilla:** cuando la práctica usa `alAvanzar`, el Arduino y el movimiento avanzan juntos en pasos de 10 ms (en la
  página y en el editor): antes el Arduino corría un cuadro entero (hasta 100 ms en celulares lentos) con la posición
  vieja y el seguidor podía salirse en equipos lentos.
- Verificación:
  - `r4_seguidor_linea.ino` **compila** (UNO, `--warnings all`, sin advertencias).
  - `node pruebas/mini-cpp.prueba.mjs`: **195 bien, 0 con falla** (4 nuevas: .ino igual; distancias a la cinta y lo que ve
    cada sensor; con la traducción y con el intérprete da más de 2 vueltas en 60 s sin alejarse 5 cm).
  - Chromium a 390 y 1366 px: 6 pasos y simulación (sensores LOW/HIGH, el carrito en el óvalo); R2, R3 y el editor de R2
    se revisaron otra vez con el cambio de los pasos de 10 ms; regresión de 50 páginas (100 revisiones): 0 errores.
- Sigue: S51b (editor de R4 y "Encuentra el error").

### 2026-12-08 19:49 (hora de Ciudad de México) — S51b. Editor y "Encuentra el error" para R4 (S51 terminado)

- Habilidades: `verification-before-completion`.
- **Editor para R4** (31 prácticas): chip "R4 · Seguidor de línea" y 8 ideas (velocidad, giro, corrección suave con una
  llanta parada, invertir las correcciones, LED "L" con `izq || der`, contar correcciones, el reto y quitar el delay del
  setup). La idea de VELOCIDAD 255 aclara que el carrito simulado no tiene inercia (el real se sale más fácil).
- **"Encuentra el error" de R4** (19 circuitos): cables de OUT cruzados (izquierdo al pin 3, derecho al 2); síntoma: al
  tocar la línea gira hacia el lado contrario y se sale.
- Verificación: las ideas que cambian el código corren en el intérprete sin avisos y el carrito sigue la línea (corrección
  suave, LED, contador: 1363 correcciones en 30 s, VELOCIDAD 255); `node pruebas/mini-cpp.prueba.mjs`: **195 bien, 0 con
  falla**; editor `?p=r4` a 390 y 1366 px sin errores (el carrito recorre el óvalo); el reto de R4 se ve y se califica;
  regresión de 51 páginas (102 revisiones): 0 errores y 0 desplazamiento horizontal.
- **S51 terminado: la sección de Robótica (R1 a R4) está completa.**
- Sigue: S52 (E10, qué es el Internet de las cosas).

### 2026-12-08 20:02 (hora de Ciudad de México) — S52. E10. ¿Qué es el Internet de las cosas?

- Habilidades: `verification-before-completion`, `motion-web` (animación corta, solo para mostrar el viaje del dato, con
  "reducir movimiento" respetado; sin librerías).
- **Decisión:** E10 no tiene circuito ni código, así que es una **lección** con su propia plantilla
  (`js/comun/leccion.js`): encabezado, material, algo interactivo, secciones (párrafos, listas, tablas), 3 preguntas, reto
  y "Marcar como terminada". Su definición vive en `js/practicas/e10.js` como las prácticas, así la encuentran la lista
  del ESP32, el avance (42 tareas), la guía y el examen (120 preguntas, 3 de E10). La guía acepta prácticas sin código.
- **Contenido** (`practicas/e10.html`): diagrama interactivo "El viaje de un dato" con 6 paradas (sensor, ESP32, módem WiFi,
  internet, servidor, celular) y dos viajes: medir y ver 26 °C en el celular, y prender un LED desde el celular (el camino
  de regreso; el ESP32 pregunta al servidor si hay órdenes). Paso a paso o automático; un paquete amarillo viaja entre las
  paradas; en el celular las paradas se acomodan en 2 filas. Secciones: qué es (ejemplos de casa, campo y ciudad), las 4
  partes (tabla), la red de la casa contra internet (por qué E5 solo funcionaba en la misma red y el servidor como punto de
  encuentro), vocabulario y cuidados (contraseñas al compartir código, privacidad, bajo voltaje, estado seguro si se va el
  internet). Reto: encontrar 3 aparatos IoT en su comunidad.
- **Corrección de S48a:** `GUIA_MAESTRO.md` decía `codigos/robotica/…` para los .ino de robótica; están en `codigos/arduino/`.
- Verificación: `node pruebas/mini-cpp.prueba.mjs`: **196 bien, 0 con falla** (1 nueva: los viajes de E10 están completos y el
  de la orden es el camino de regreso). Chromium a 390 y 1366 px: los dos viajes, paso a paso y automático (al llegar, el
  botón vuelve a "Que avance solo"; se corrigió), preguntas con su explicación, guía con E10; regresión de 52 páginas
  (104 revisiones): 0 errores y 0 desplazamiento horizontal.
- Sigue: S53 (E11, enviar la temperatura a un servicio gratuito).

### 2026-12-08 20:16 (hora de Ciudad de México) — S53. E11. Enviar datos a internet

- Habilidades: `verification-before-completion`.
- **Servicio elegido: ThingSpeak** (de MathWorks). Por qué:
  - Es gratis para proyectos no comerciales y su página de licencias no pide tarjeta para el plan gratuito.
  - El ESP32 solo necesita abrir una dirección (HTTP GET a `api.thingspeak.com/update?api_key=…&field1=…`) con
    `HTTPClient.h`, que ya viene con el ESP32: no hay que instalar bibliotecas ni manejar certificados.
  - Dibuja las gráficas solo y un canal se puede hacer público para verlo sin cuenta (en el proyector o en casa).
  - Guarda los datos mucho tiempo (hasta 10 millones de mensajes); su límite (un dato cada 15 s por canal, 3 millones
    por año, 4 canales) sobra para una estación del clima.
  - Comparado con Adafruit IO gratis (30 datos por minuto, 10 feeds, 5 tableros, **solo 30 días de datos**), ThingSpeak es
    más sencillo de programar y guarda más tiempo. Arduino Cloud y Blynk piden bibliotecas propias y más pasos.
  - Fuentes: https://thingspeak.mathworks.com/pages/license_faq, https://thingspeak.mathworks.com/prices,
    https://learn.adafruit.com/welcome-to-adafruit-io, https://io.adafruit.com/api/docs/http.html (consultadas hoy).
- **Simulación (plantilla):** el Arduino simulado tiene `A.http(url)` (como HTTPClient: solo funciona conectado a la red
  de la casa; si no, código −1). La práctica puede poner `sim.redes` (red de la casa sin celular), `sim.http` (quién
  contesta) y `sim.panel` (un panel propio en Simular).
- **Práctica E11** (`practicas/e11.html`, `js/practicas/e11.js`, `codigos/esp32/e11_datos_a_internet.ino`, 2 sesiones): mismo
  circuito de E3/E6; 6 pasos (incluye crear el canal y copiar la Write API Key con el maestro). Código: arma la dirección
  con `String` y `+=`, `http.begin`, `http.GET()` (200 o negativo), `http.getString()` (número de registro o "0") y
  `delay(20000)`. Simulación: un "ThingSpeak" que se porta como el real (guarda y contesta 1, 2, 3…; contesta "0" con otra
  clave o con menos de 15 s) y el panel "Tu canal" con las gráficas de temperatura y humedad; interruptor "Se va el
  internet" (código −1). Preguntas: por qué 20 s, qué es la Write API Key y qué hacer con −1. Reto: Field 3 con una LDR.
- Verificación:
  - `e11_datos_a_internet.ino` **compila** para el ESP32 (arduino-cli, núcleo esp32 4.0.0, placa DOIT ESP32 DevKit V1,
    `--warnings all`, DHT sensor library 1.4.7): sin advertencias, 83 % de la memoria del programa.
  - `node pruebas/mini-cpp.prueba.mjs`: **199 bien, 0 con falla** (3 nuevas: respuestas del servicio simulado; el programa
    manda cada 20 s y avisa sin internet; sin WiFi `A.http` da −1).
  - Chromium a 390 y 1366 px: se conecta, guarda 2 registros, la gráfica sube al mover la temperatura y sin internet el
    monitor dice "Error al enviar, codigo -1"; regresión de 53 páginas (106 revisiones): 0 errores.
- Sigue: S54 (E12, controlar un LED desde el celular por internet).

### 2026-12-08 20:31 (hora de Ciudad de México) — S54. E12. Controlar un LED por internet

- Habilidades: `verification-before-completion`.
- **Diseño:** el mismo servicio de E11 (ThingSpeak), con un segundo canal "Control del LED" como punto de encuentro
  (lección E10). El celular da la orden abriendo uno de dos enlaces guardados en favoritos
  (`…/update?api_key=CLAVE_DE_ESCRITURA&field1=1` o `=0`), desde cualquier lugar y con datos; el ESP32 pregunta cada 5 s
  por el último valor (`…/channels/CANAL/fields/1/last.txt?api_key=CLAVE_DE_LECTURA`). No hace falta app ni abrir puertos
  del módem. El ESP32 solo lleva la clave de **lectura** (mínimo permiso); la de escritura vive en el celular.
- Datos revisados en la documentación oficial (https://www.mathworks.com/help/thingspeak/readlastfieldentry.html): la
  respuesta de `last.txt` es solo el valor (por ejemplo `31.8`) y `-1` si no hay acceso. La página de escritura
  (https://www.mathworks.com/help/thingspeak/writedata.html) no se pudo abrir desde esta sesión; la escritura con la
  dirección `update` es la misma de E11 (ver "Preguntas para Edgar").
- **Práctica E12** (`practicas/e12.html`, `js/practicas/e12.js`, `codigos/esp32/e12_led_por_internet.ino`, 2 sesiones): circuito
  de E1 (LED con 220 Ω en el GPIO 4; el LED azul de la placa indica que ya hay WiFi). 6 pasos (crear el canal, guardar los
  enlaces, probar con el celular fuera de la red). Código: `last.txt`, `orden.trim()`, cualquier valor que no sea "1" →
  apagado (estado seguro), y `ordenAnterior` para avisar solo cuando cambia. Simulación: el "celular lejos de casa" con los
  2 enlaces (muestra el número que contesta el canal, o 0 si fue antes de 15 s), el estado del canal y el interruptor
  "Se va el internet". Preguntas: por qué tarda, por qué la clave de lectura y qué significa el 0. Reto: parpadeo del LED
  azul cuando no se pueda leer la orden.
- Verificación:
  - `e12_led_por_internet.ino` **compila** para el ESP32 (núcleo 4.0.0, DOIT ESP32 DevKit V1, `--warnings all`): sin advertencias.
  - `node pruebas/mini-cpp.prueba.mjs`: **201 bien, 0 con falla** (2 nuevas: el canal guarda y entrega órdenes con el límite de
    15 s y -1 sin permiso; el ESP32 obedece la siguiente vez que pregunta y avisa sin internet).
  - Chromium a 390 y 1366 px: "Prender" antes de ejecutar pide ejecutar; luego guarda (1), "Apagar" enseguida da 0, el LED
    rojo se prende a los pocos segundos y el monitor dice "Nueva orden: 1"; regresión de 54 páginas (108 revisiones): 0 errores.
- Sigue: S55 (Soldadura 1: seguridad y herramientas).

### 2026-12-08 20:42 (hora de Ciudad de México) — S55. Soldadura 1: seguridad y herramientas

- Habilidades: `verification-before-completion`.
- **Sección nueva "Soldadura"** (`soldadura.html`, tarjeta con ícono de cautín en el menú, `PRACTICAS.soldadura`, avance con
  45 tareas, guía con su grupo y el orden sugerido "S1 antes de soldar cualquier circuito"). S1 es una **lección** (no tiene
  circuito); la plantilla de lecciones ahora acepta `seccion` (para el enlace de regreso) y `casillas` (lista para palomear).
- **Modelos 3D nuevos:** `cautin()` (de lápiz, con mango de hule y cable; `setCaliente` hace brillar la punta),
  `baseCautin()` (pie, espiral y esponja amarilla), `carreteSoldadura()` (sin plomo, 0.8 mm), `extractorHumo()` (rejilla,
  aspas que giran y filtro de carbón), `lentesSeguridad()` y `desoldador()`. En la galería.
- **Lección S1** (`practicas/s1.html`, `js/practicas/s1.js`): mesa de trabajo en 3D (el cautín guardado en su espiral, el
  extractor prendido); al tocar cada herramienta la cámara va hacia ella y aparece su ficha (para qué sirve y su cuidado).
  Secciones: qué es soldar (el cautín calienta los metales y ellos derriten la soldadura), tabla de temperaturas (punta
  330–370 °C; sin plomo Sn99.3 Cu0.7 a 227 °C; 60/40 a unos 185 °C), **lista de seguridad con casillas** (lentes y cabello,
  mesa despejada, extractor y ventana, revisar el cable y que el maestro autorice conectarlo a 127 V, esponja y base,
  circuito sin pilas ni USB, al terminar desconectar, enfriar y lavarse las manos) y qué hacer si te quemas (agua fría
  10–20 min; nada de pasta de dientes, mantequilla ni hielo). Preguntas: dónde va el cautín, para qué la esponja y qué
  hacer con una quemadura. Reto: cartel de reglas para la mesa.
- Verificación: `node pruebas/mini-cpp.prueba.mjs`: **202 bien, 0 con falla** (1 nueva: fichas completas, lista con 127 V y
  "desconectado", preguntas). Chromium a 390 y 1366 px: la cámara va al cautín, a los lentes y al extractor; las casillas se
  palomean; enlace de regreso a soldadura.html; menú con la tarjeta "Soldadura"; regresión de 56 páginas (112 revisiones):
  0 errores y 0 desplazamiento horizontal.
- Sigue: S56 (Soldadura 2: simulador paso a paso).

### 2026-12-08 20:51 (hora de Ciudad de México) — S56. Soldadura 2: simulador paso a paso

- Habilidades: `verification-before-completion`.
- **Lección S2** (`practicas/s2.html`, `js/practicas/s2.js`) con un **simulador en SVG** (vista de lado de la cara de abajo de
  la placa: pista de cobre y patita): el cautín y la soldadura se arrastran con el dedo o el ratón y se quedan donde se
  sueltan (se puede con un solo dedo); la esponja limpia la punta; hay botones equivalentes para teclado. Guía amarilla
  con el paso siguiente, termómetro de la unión con las marcas 227 °C ("se derrite") y 270 °C ("moja bien"), tiempo de
  contacto, brillo de calor y la forma de la soldadura dibujada en vivo (volcán brillante o bola opaca).
- **Física y evaluación** (funciones puras `crearUnion`, `avanzarUnion`, `evaluarUnion`, `siguientePaso`): el cautín calienta
  la unión (más lento con la punta sucia); la soldadura solo se derrite si la UNIÓN llega a 227 °C y moja bien desde 270 °C;
  más de 6 s de cautín sobrecalienta la pista; quitar el cautín con la soldadura tocando deja el alambre pegado. Calificación
  de 0 a 10 con comentarios: forma (volcán, poca, exceso, fría), sobrecalentamiento, orden al retirar, punta limpia y cuánto
  calentó antes de que se derritiera. Valores aproximados para un cautín de 30 W y soldadura sin plomo.
- Secciones: los 5 pasos y por qué se calienta primero (soldadura fría). Preguntas: qué se retira primero, a dónde se acerca
  el alambre y qué es la bola opaca. Reto: 3 dieces seguidos y luego soldar 5 resistencias reales con el maestro.
- Verificación: `node pruebas/mini-cpp.prueba.mjs`: **205 bien, 0 con falla** (3 nuevas: el procedimiento correcto da 10;
  en frío no se derrite y calentar poco da soldadura fría con el alambre pegado; sobrecalentar, poca, exceso y punta sucia).
  Chromium a 390 y 1366 px: limpiar la punta, arrastrar el cautín con el ratón a la unión, la guía cambia en cada paso,
  soldar 1.2 s, retirar en orden → "Calificación: 10 de 10"; regresión de 57 páginas (114 revisiones): 0 errores.
- Sigue: S57 (Soldadura 3: galería de buenas y malas soldaduras).

### 2026-12-08 21:01 (hora de Ciudad de México) — S57. Soldadura 3: buenas y malas soldaduras

- Habilidades: `verification-before-completion`.
- **Modelo 3D nuevo `ejemploSoldadura(tipo)`**: pedazo de placa con pista de cobre y patita cortada, con la unión de cada
  tipo: buena (volcán hecho con un torno, brillante), fría (bola gris con grumos), puente (dos pistas unidas), exceso (bola
  grande) y poca (anillo delgado). Primero se veía negra la soldadura "brillante" (material muy metálico sin reflejos):
  se ajustó para verse plateada. En la galería de modelos.
- **Lección S3** (`practicas/s3.html`, `js/practicas/s3.js`): galería 3D con las uniones aumentadas 3 veces "como con lupa";
  al tocar cada tipo la cámara se acerca y aparece cómo se ve, por qué pasa y cómo se corrige. Secciones: 4 preguntas para
  revisar cada unión (casillas), comprobar con el multímetro en continuidad (siempre desconectado) y quitar soldadura con
  desoldador o malla. Preguntas: identificar la fría, por qué el puente es un corto y cómo comprobarlo. Reto: soldar y
  clasificar 5 resistencias reales.
- S1 y S3: si tocan una opción antes de que cargue el 3D, la cámara va a ella al terminar de cargar.
- Verificación: `node pruebas/mini-cpp.prueba.mjs`: **206 bien, 0 con falla**; Chromium a 390 y 1366 px: la cámara se acerca a la
  fría, al puente y a la buena; fichas completas; regresión de 58 páginas (116 revisiones): 0 errores; menú con 47 tareas.
- Sigue: S58 (revisión final de la fase 2).

### 2026-12-08 21:18 (hora de Ciudad de México) — S58. Revisión final de la fase 2 (y fin de la sesión)

- Habilidades: `verification-before-completion`.
- **Guía para el maestro:** página y `GUIA_MAESTRO.md` con todas las prácticas y lecciones nuevas (R1–R4, E10–E12, S1–S3), sus
  contenidos del programa, notas para el maestro y el orden sugerido (A1–A22 → R1–R4 → ESP32 E1–E12; soldadura S1–S3 antes de
  soldar cualquier circuito). Rutas de los .ino corregidas (robótica en `codigos/arduino/`; las lecciones no tienen código).
- **Modo examen:** 135 preguntas, ahora con grupos **Arduino (76), Robótica (12), ESP32 (38), Soldadura (9) y Todo**. "Encuentra
  el error": 19 circuitos (R1, R2, R3 y R4 incluidos).
- **Contador de avance:** 47 módulos y prácticas (incluye robótica, E10–E12 y soldadura).
- **README:** resumen de todo lo que tiene el simulador y los archivos nuevos (`carrito.js`, `leccion.js`, `robotica.html`,
  `soldadura.html`).
- **Sin internet:** con el menú abierto una vez (aviso "Este equipo ya puede usar el simulador sin internet") y el navegador
  desconectado, cargan y funcionan robotica.html, R2, R4, soldadura.html, S1–S3, E10–E12, retos, editor (R3) y guía, con el 3D.
  Probado en local y **en el link en vivo**.
- **Recorrido en el link en vivo** (https://garyto88.github.io/simulador-electronica-3d/, versión `4f8401a2885f` ya publicada):
  58 páginas a 390 y 1366 px (116 revisiones): 0 errores de JavaScript, 0 desplazamiento horizontal. Además, en vivo: R3
  esquiva obstáculos, R4 sigue la línea, el simulador de S2 da 10 con el procedimiento correcto, E11 guarda 2 registros y
  avisa sin internet, E12 obedece la orden del celular y el examen de Soldadura arranca.
- `node pruebas/mini-cpp.prueba.mjs`: **206 bien, 0 con falla**. Todos los .ino nuevos compilan (UNO con arduino:avr 1.8.8;
  ESP32 con esp32:esp32 4.0.0).
- **Fase 2 terminada.** No quedan pendientes sin marcar en PENDIENTES.md.
- Resumen de esta sesión (8 de diciembre, 17:56 a 21:2x): S47 verificado y corregido (rebote al soltar el botón de A22),
  S48–S51 (robótica completa), S52–S54 (Internet de las cosas con ThingSpeak), S55–S57 (soldadura) y S58.
- Preguntas para Edgar nuevas (arriba): foto del L298N, energía del carrito y tipo de módulo puente H, cuenta y canales de
  ThingSpeak para varios equipos, y comprobar un enlace de escritura de ThingSpeak antes de la clase de E12.
