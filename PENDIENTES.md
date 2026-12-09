# Pendientes — Simulador de Electrónica 3D

Se hacen en orden. Marcar con `- [x]` al terminar.

## Base

- [x] **S0. Estructura y menú principal:** `index.html` con tarjetas grandes para cada módulo, estilos para celular y proyector, utilidades 3D compartidas (escena, cámara, luces, controles para girar y acercar con dedo y ratón), README con instrucciones para activar GitHub Pages.
- [x] **S1. Modelos 3D de componentes** (`js/comun/modelos.js`): LED, resistencia (con bandas de color configurables), botón, potenciómetro, buzzer, LDR, servomotor, sensor ultrasónico HC-SR04, protoboard, cables, Arduino UNO y placa ESP32 DevKit.

## Módulos

- [x] **S2. Banco de componentes:** cada componente con modelo 3D que se gira y acerca, foto real (Wikimedia Commons), y ficha: para qué sirve, cómo se conecta, sus patitas y un error común.
- [x] **S3. Protoboard por dentro:** vista 3D transparente de las conexiones internas y ejercicio "¿están conectados estos dos puntos?".
- [x] **S4. Código de colores de resistencias:** resistencia 3D donde se cambian las bandas y se ve el valor, y el ejercicio al revés.
- [x] **S5. Ley de Ohm y multímetro virtual:** pila, resistencia y LED; deslizadores de voltaje y resistencia; multímetro que mide voltaje y corriente; el LED brilla más o menos y se "quema" si quitas la resistencia.
- [x] **S6. Plantilla de práctica** reutilizable: pasos de armado en 3D con "Siguiente", panel de código con explicación por línea, simulación, preguntas y reto.

## Prácticas con Arduino (cada una con su `.ino` en `codigos/arduino/`)

- [x] **S7. A1. Encender y apagar un LED**
- [x] **S8. A2. Semáforo**
- [x] **S9. A3. Botón que enciende un LED**
- [x] **S10. A4. Potenciómetro que controla el brillo de un LED**
- [x] **S11. A5. Alarma con buzzer**
- [x] **S12. A6. Luz automática con LDR**
- [x] **S13. A7. Mover un servomotor**
- [x] **S14. A8. Medir distancia con sensor ultrasónico**

## Apartado exclusivo de ESP32 (cada una con su `.ino` en `codigos/esp32/`)

- [x] **S15. Conoce el ESP32:** modelo 3D de la placa y sus pines, diferencias con el Arduino UNO (3.3 V, WiFi, Bluetooth) y cómo instalarlo en el IDE de Arduino, paso a paso.
- [x] **S16. E1. Parpadeo de LED con ESP32**
- [x] **S17. E2. Sensor táctil:** encender un LED tocando un pin
- [x] **S18. E3. Temperatura y humedad con DHT11** en el monitor serie
- [x] **S19. E4. Pantalla OLED:** texto y lectura del sensor
- [x] **S20. E5. Control por WiFi:** página web en el celular que enciende y apaga un LED
- [x] **S21. E6. Estación del clima por WiFi:** temperatura y humedad en una página web
- [x] **S22. E7. Control por Bluetooth** desde una app del celular (indicar qué app gratuita usar)
- [x] **S23. E8. Servomotor con PWM**
- [x] **S24. E9. Lector de tarjetas RFID RC522:** leer una tarjeta y encender LED verde o rojo

## Mejoras y prácticas nuevas (inspiradas en un curso de referencia, sin copiar su diseño, textos ni código)

- [x] **S28. Contador de avance:** cada práctica y módulo se marca como completado (guardado en el navegador del alumno con localStorage, dentro de try/catch); en el menú se ve "X de N completadas" y una barra de progreso.
- [x] **S29. Pestañas en cada componente** del Banco de componentes y de "Conoce el ESP32": **Resumen**, **Pines** (cada pin resaltado en el modelo 3D al tocarlo), **Ejemplo** (circuito y código mínimo) y **Especificaciones** (voltaje, corriente y medidas).
  - [x] **S29a.** Banco de componentes: pestañas Resumen, Pines (marcados en 3D), Ejemplo y Especificaciones en las 12 piezas.
  - [x] **S29b.** "Conoce el ESP32": las mismas 4 pestañas.
- [x] **S30. A9. LED RGB:** mezclar colores con tres salidas PWM.
- [x] **S31. A10. Mini piano:** botones y buzzer que tocan notas musicales.
- [x] **S32. A11. Motor de CD con transistor:** por qué el pin no puede mover un motor y cómo ayuda el transistor (con diodo de protección).
- [x] **S33. A12. Sensor de temperatura** (TMP36 o LM35, el que sea más fácil de conseguir en México; explicar cuál se eligió).
- [x] **S34. A13. Motor paso a paso** (28BYJ-48 con driver ULN2003).
- [x] **S35. A14. Planta inteligente:** sensor de humedad de suelo y pantalla OLED.
- [x] **S36. A15. Sensor de fuerza (FSR)** que enciende LEDs según la presión.
- [x] **S37. A16. Proyecto integrador:** sensor de distancia + semáforo de LEDs + buzzer (alarma de estacionamiento).

## Cierre

- [x] **S25. Retos (modo examen):** circuitos con un error para encontrarlo y preguntas de opción múltiple con calificación al final.
  - [x] **S25a.** Examen de opción múltiple con calificación (preguntas de todas las prácticas y de los módulos básicos).
  - [x] **S25b.** "Encuentra el error": circuitos 3D con un error para encontrarlo (incluir prácticas nuevas A9–A16).
- [x] **S26. Guía para el maestro:** objetivo, tiempo sugerido, material físico y relación con el programa de cada práctica (página web y `GUIA_MAESTRO.md`).
- [x] **S27. Funciona sin internet y revisión final:** service worker que guarde las páginas, three.js y las fotos ya vistas; recorrido completo sin errores; anotar el link de GitHub Pages en la bitácora.
  (Al hacer S25, S26 y S27, incluye también las prácticas y mejoras nuevas S28–S37.)

## Si alcanza el tiempo (el más grande; hacer al final)

- [x] **S38. Editor de código que se ejecuta:** el alumno modifica el código de una práctica (empezar por A1 Parpadeo) y lo ejecuta en el navegador, con monitor serie y el LED 3D respondiendo. Investigar la librería libre avr8js (licencia MIT) y si el código se puede compilar sin servidor; si no es posible sin un servidor de pago, documentarlo en la bitácora como pregunta para Edgar y hacer una versión simplificada (por ejemplo, cambiar tiempos y pines con controles y ver el resultado).
  - [x] **S38a.** Investigación (avr8js y compilar sin servidor) y editor para A1: el alumno edita el código de verdad y un
    intérprete de una parte del lenguaje de Arduino lo ejecuta (pinMode, digitalWrite, delay, Serial, variables,
    if/for/while y funciones propias), con mensajes de error en español, monitor serie y el LED 3D.
  - [x] **S38b.** Llevar el editor a más prácticas (A2 semáforo, A3 botón con digitalRead, A4 potenciómetro con
    analogRead/analogWrite, A5 buzzer con tone) y agregar arreglos.

## Fase 2 (agregada el 7 de diciembre de 2026)

Mismo formato de práctica de siempre (circuito 3D paso a paso, foto real, código explicado línea por línea, simulación, preguntas y reto) y su `.ino` en `codigos/`. Agregar cada práctica nueva al menú, al contador de avance y al modo examen.

### Editor de código en más prácticas
- [x] **S40. Editor de código en A6–A16** (las que el intérprete pueda simular; documentar en la bitácora las que no y por qué).
  - [x] **S40a.** Editor en las que el intérprete ya entiende: A6 (LDR), A9 (LED RGB), A10 (mini piano), A11 (motor),
    A12 (LM35) y A15 (FSR), con sus controles, ideas para probar y textos propios de pines.
  - [x] **S40b.** Agregar `pulseIn` al intérprete y llevar el editor a A8 (ultrasónico) y A16 (alarma de estacionamiento).
  - [x] **S40c.** Agregar la biblioteca Servo al intérprete (`#include <Servo.h>`, `Servo s; s.attach(9); s.write(90);`) y llevar el editor a A7.
  - [x] **S40d.** A13 (Stepper) y A14 (OLED): decidir si el intérprete puede imitar esas bibliotecas; hacerlo o documentar por qué no.
    - [x] **S40d1.** Biblioteca Stepper en el intérprete y editor para A13.
    - [x] **S40d2.** Pantalla OLED (Wire, Adafruit_GFX y Adafruit_SSD1306) en el intérprete y editor para A14, o documentar por qué no.
- [x] **S41. Editor de código en las prácticas de ESP32** que se puedan simular sin WiFi ni Bluetooth (E1–E4, E8).
  - [x] **S41a.** Modo ESP32 en el intérprete (int de 32 bits, GPIO, LED_BUILTIN = 2, analogRead de 12 bits, touchRead, pines solo de entrada) y editor para E1 y E2.
  - [x] **S41b.** ledcAttach / ledcWrite en el intérprete y editor para E8.
  - [x] **S41c.** Biblioteca DHT (DHT11) en el intérprete y editor para E3 y E4.

### Más prácticas con Arduino
- [x] **S42. A17. Sensor de movimiento PIR:** alarma que enciende LED y buzzer.
- [x] **S43. A18. Pantalla LCD 16x2 con módulo I2C:** mostrar texto y la lectura de un sensor.
  - [x] **S43a.** Pantalla LCD simulada (memoria de 2 × 40 letras como el chip HD44780, contraste, luz, dirección I2C), modelo 3D del LCD con su módulo I2C y práctica A18 (termómetro con LM35).
  - [x] **S43b.** Biblioteca LiquidCrystal_I2C en el intérprete y editor para A18.
- [x] **S44. A19. Joystick:** leer los ejes y el botón, y mover un punto en la pantalla del monitor serie o en la LCD.
- [x] **S45. A20. Control remoto infrarrojo:** encender y apagar LEDs con un control de TV.
  - [x] **S45a.** Modelos 3D del receptor (KY-022) y del control, control remoto en la simulación y práctica A20 (3 LEDs con las teclas 1, 2, 3 y 0; leer los códigos del propio control en el monitor serie).
  - [x] **S45b.** Biblioteca IRremote en el intérprete y editor para A20.
- [x] **S46. A21. Teclado matricial 4x4:** cerradura con contraseña (LED verde/rojo y buzzer).
  - [x] **S46a.** Modelo 3D del teclado de membrana, teclado 4x4 en la simulación y práctica A21 (clave de 4 teclas, # revisa, * borra).
  - [x] **S46b.** Biblioteca Keypad en el intérprete (char, comillas sencillas y la tabla de 4 × 4) y editor para A21.
    - [x] **S46b1.** char en el intérprete: letras entre comillas sencillas, variables char y arreglos char con texto.
    - [x] **S46b2.** Arreglos de dos dimensiones, biblioteca Keypad (makeKeymap, getKey) y editor para A21.
- [x] **S47. A22. Módulo de relevador:** encender un foco o motor **de bajo voltaje** (pila o eliminador de 5–12 V). Explicar qué es un relevador y por qué **nunca** se usa con 127 V en el salón.

### Robótica
- [x] **S48. R1. Puente H (L298N o L9110):** controlar dirección y velocidad de un motor de CD.
  - [x] **S48a.** Sección "Robótica" (página, menú, avance, guía, examen), modelo 3D del módulo L298N y práctica R1 (adelante, atrás y alto con velocidad).
  - [x] **S48b.** Editor de código para R1 (con controles e ideas) y un circuito de "Encuentra el error" de R1.
- [x] **S49. R2. Carrito con dos motores:** avanzar, retroceder y girar, con modelo 3D del carrito.
  - [x] **S49a.** Modelos 3D (motor TT con llanta y chasis), práctica R2 y simulación del carrito moviéndose en una pista.
  - [x] **S49b.** Editor de código para R2 y un circuito de "Encuentra el error" de R2.
- [x] **S50. R3. Carrito que evita obstáculos** con sensor ultrasónico.
  - [x] **S50a.** Sensor en el carrito, práctica R3 y simulación en un corral con cajas (el sensor mide según dónde está el carrito).
  - [x] **S50b.** Editor de código para R3 (con el sensor que contesta a pulseIn) y un circuito de "Encuentra el error" de R3.
- [x] **S51. R4. Robot seguidor de línea** con sensores infrarrojos (simulación en 3D de la pista).
  - [x] **S51a.** Modelo 3D del sensor TCRT5000, práctica R4 y simulación en una pista ovalada de cinta negra.
  - [x] **S51b.** Editor de código para R4 y un circuito de "Encuentra el error" de R4.

### ESP32 avanzado (Internet de las cosas)
- [x] **S52. E10. Qué es el Internet de las cosas:** explicación sencilla con diagrama (sensor → ESP32 → internet → celular).
- [x] **S53. E11. Enviar datos a internet:** temperatura a un servicio gratuito para ver gráficas (elegir uno que no pida tarjeta de crédito y explicar en la bitácora por qué se eligió).
- [x] **S54. E12. Controlar un LED desde el celular por internet** (fuera de la red de la casa), con un servicio gratuito o app sencilla.

### Simulador de soldadura (Laboratorio Virtual)
- [x] **S55. Soldadura 1: seguridad y herramientas:** cautín, soldadura, base, esponja, extractor de humo, lentes; reglas de seguridad.
- [ ] **S56. Soldadura 2: simulador paso a paso:** calentar la pista y la patita, aplicar soldadura, retirar; el alumno practica con el dedo o el ratón y el simulador evalúa (tiempo de calentamiento y cantidad de soldadura).
- [ ] **S57. Soldadura 3: buenas y malas soldaduras:** galería 3D (soldadura fría, puente, exceso, poca) con cómo corregir cada una.

### Cierre de la fase 2
- [ ] **S58. Revisión final de la fase 2:** guía para el maestro, modo examen y contador de avance actualizados con todo lo nuevo; funciona sin internet; recorrido completo en el link en vivo sin errores.

