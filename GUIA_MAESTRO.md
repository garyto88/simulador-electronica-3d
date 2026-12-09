# Guía para el maestro — Simulador de Electrónica 3D

> Archivo generado con `node herramientas/generar-guia.mjs` a partir de las prácticas y de `js/guia-datos.js`.
> Para cambiarlo, edita esos archivos y vuelve a generarlo. La misma guía se ve en `guia.html`.

## Cómo usarlo en clase

- **Con proyector:** activa "Modo proyector" (letra más grande y más contraste) y recorre el armado con "Siguiente" mientras los equipos arman el circuito real.
- **En casa, desde el celular:** los alumnos repasan el armado, el código explicado y la simulación sin material.
- **Sin internet:** abra el menú una vez con internet en cada computadora o celular y espere el aviso "Este equipo ya puede usar el simulador sin internet" (al pie del menú). Desde entonces funciona sin conexión: páginas, 3D, simulación, código y .ino. Las fotos reales solo se ven sin internet si ya se habían abierto antes.
- **Orden sugerido:** módulos básicos (protoboard, colores, ley de Ohm) → A1 a A22 → R1 a R4 (robótica) → "Conoce el ESP32" → E1 a E12. Soldadura (S1 a S3) antes de soldar cualquier circuito.
- **Cada práctica** trae objetivo, material, armado 3D paso a paso, código explicado, simulación, 3 preguntas y un reto. El código se descarga como `.ino` (`codigos/arduino` y `codigos/esp32`).
- **Evaluación:** "Retos" tiene un examen con calificación y circuitos con un error para encontrar. El avance se guarda solo en el dispositivo de cada alumno.
- **Seguridad:** todo es de bajo voltaje (5 V del USB o pilas AA). Nunca 127 V. Revisa las piezas con polaridad antes de conectar el USB.

## Relación con el programa

Contenidos de la disciplina de Tecnología del Programa sintético de la Fase 6 (Plan de estudio 2022), campo formativo "De lo Humano y lo Comunitario". Son los mismos para 1°, 2° y 3°.

1. Herramientas, máquinas e instrumentos, como extensión corporal, en la satisfacción continua de intereses y necesidades humanas.
2. Materiales, procesos técnicos y comunidad.
3. Usos e implicaciones de la energía en los procesos técnicos.
4. Factores que inciden en los procesos técnicos.
5. Procesos técnicos.
6. Comunicación y representación técnica.
7. Pensamiento estratégico y creativo en la resolución de problemas.
8. Evaluación de sistemas tecnológicos.

En el catálogo de énfasis de Tecnología para secundarias técnicas, estas prácticas encajan sobre todo en "Electrónica, comunicación y sistemas de control" y "Programación y control de sistemas".

*La relación de cada práctica con estos contenidos es una sugerencia: ajústala a tu programa analítico y a tu codiseño.*

Fuentes:

- [SEP. Programa sintético de la Fase 6 (secundaria), Plan de estudio 2022.](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/7.pdf)
- [SEP. Énfasis de la disciplina de Tecnología (catálogo de énfasis de secundarias generales y técnicas).](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/b7.pdf)

## Resumen: tiempo y contenidos

| Módulo o práctica | Tiempo | Contenidos |
|---|---|---|
| Banco de componentes | 30–50 min | 1, 2, 6 |
| La protoboard por dentro | 30 min | 1, 6 |
| Código de colores | 30–50 min | 2, 6 |
| Ley de Ohm y multímetro | 50 min | 1, 3, 8 |
| Programa tú mismo (editor de código) | 20–40 min | 5, 6, 7 |
| Conoce el ESP32 | 50 min | 1, 5, 6 |
| Retos (modo examen) | 20–30 min | 7, 8 |
| A1. Encender y apagar un LED | 50 min | 1, 5, 6 |
| A2. Semáforo | 50 min | 5, 6, 7 |
| A3. Botón que enciende un LED | 50 min | 1, 5, 7 |
| A4. Potenciómetro y brillo de un LED | 50 min | 1, 3, 5 |
| A5. Alarma con buzzer | 50 min | 1, 5, 7 |
| A6. Luz automática con LDR | 50 min | 3, 4, 5 |
| A7. Mover un servomotor | 50 min | 1, 5, 6 |
| A8. Medir distancia con sensor ultrasónico | 50 min | 1, 3, 8 |
| A9. LED RGB | 50 min | 5, 6, 7 |
| A10. Mini piano | 50 min | 2, 5, 7 |
| A11. Motor de CD con transistor | 2 sesiones de 50 min | 1, 3, 4 |
| A12. Sensor de temperatura | 50 min | 1, 3, 8 |
| A13. Motor paso a paso | 50 min | 1, 5, 6 |
| A14. Planta inteligente | 2 sesiones de 50 min | 2, 4, 7 |
| A15. Sensor de fuerza (FSR) | 50 min | 1, 5, 8 |
| A16. Proyecto integrador: alarma de estacionamiento | 2 sesiones de 50 min | 5, 7, 8 |
| A17. Sensor de movimiento PIR | 50 min | 1, 5, 8 |
| A18. Pantalla LCD 16x2 con módulo I2C | 50 min | 1, 5, 6 |
| A19. Joystick | 50 min | 1, 6, 7 |
| A20. Control remoto infrarrojo | 2 sesiones de 50 min | 1, 6, 8 |
| A21. Teclado 4x4: cerradura con contraseña | 2 sesiones de 50 min | 5, 7, 8 |
| A22. Módulo de relevador | 50 min | 1, 3, 8 |
| R1. Puente H: dirección y velocidad de un motor | 2 sesiones de 50 min | 3, 5, 6 |
| R2. Carrito con dos motores | 3 sesiones de 50 min | 1, 5, 7 |
| R3. Carrito que evita obstáculos | 2 sesiones de 50 min | 4, 7, 8 |
| R4. Robot seguidor de línea | 2 sesiones de 50 min | 3, 5, 7 |
| E1. Parpadeo de LED con ESP32 | 50 min | 1, 5, 6 |
| E2. Sensor táctil | 50 min | 1, 2, 5 |
| E3. Temperatura y humedad con DHT11 | 50 min | 1, 6, 8 |
| E4. Pantalla OLED | 2 sesiones de 50 min | 1, 5, 6 |
| E5. Control por WiFi | 2 sesiones de 50 min | 4, 6, 7 |
| E6. Estación del clima por WiFi | 50 min | 4, 6, 8 |
| E7. Control por Bluetooth | 50 min | 1, 5, 6 |
| E8. Servomotor con PWM | 50 min | 1, 3, 5 |
| E9. Lector de tarjetas RFID | 2 sesiones de 50 min | 1, 4, 8 |
| E10. ¿Qué es el Internet de las cosas? | 50 min | 2, 6, 8 |
| E11. Enviar datos a internet | 2 sesiones de 50 min | 4, 5, 6 |
| E12. Controlar un LED por internet | 2 sesiones de 50 min | 6, 7, 8 |
| S1. Seguridad y herramientas | 50 min | 1, 2, 4 |
| S2. Simulador paso a paso | 50 min | 1, 5, 8 |
| S3. Buenas y malas soldaduras | 50 min | 5, 7, 8 |

## Módulos básicos

### Banco de componentes (30–50 min)

- **Qué se ve:** Nombre, función, patitas y error común de cada componente; fotos reales.
- **Contenidos:** Herramientas e instrumentos · Materiales y comunidad · Comunicación y representación
- **Para el maestro:** Úselo como "catálogo" al inicio y cada vez que aparezca un componente nuevo. Funciona bien con el proyector (botón "Modo proyector").
- Página: `banco.html`

### La protoboard por dentro (30 min)

- **Qué se ve:** Qué agujeros están unidos por dentro; ejercicio "¿están conectados?".
- **Contenidos:** Herramientas e instrumentos · Comunicación y representación
- **Para el maestro:** Es la causa número uno de circuitos que "no funcionan". Vale la pena hacer el ejercicio completo antes de A1.
- Página: `protoboard.html`

### Código de colores (30–50 min)

- **Qué se ve:** Leer el valor de una resistencia por sus bandas y al revés.
- **Contenidos:** Materiales y comunidad · Comunicación y representación
- **Para el maestro:** Combine con resistencias reales: que los alumnos lean una y la comprueben con el multímetro.
- Página: `resistencias.html`

### Ley de Ohm y multímetro (50 min)

- **Qué se ve:** Relación entre voltaje, corriente y resistencia; medir con el multímetro; por qué el LED lleva resistencia.
- **Contenidos:** Herramientas e instrumentos · Energía · Evaluación
- **Para el maestro:** Antes de las prácticas de Arduino. El LED virtual se "quema" sin resistencia: sirve para discutir seguridad sin dañar material.
- Página: `ohm.html`

### Programa tú mismo (editor de código) (20–40 min)

- **Qué se ve:** Escribir y cambiar el código de 31 prácticas (todas las de Arduino y robótica, y las del ESP32 que no usan WiFi ni Bluetooth): A1 a A5 (LED, semáforo, botón, potenciómetro y buzzer), A6 (LDR), A7 (servomotor), A8 (sensor ultrasónico), A9 (LED RGB), A10 (mini piano), A11 (motor), A12 (LM35), A13 (motor paso a paso), A14 (planta con pantalla OLED), A15 (sensor de fuerza), A16 (alarma de estacionamiento), A17 (sensor de movimiento PIR), A18 (pantalla LCD), A19 (joystick), A20 (control remoto), A21 (cerradura con teclado), A22 (relevador), R1 (puente H), R2 (carrito), R3 (carrito que evita obstáculos) y R4 (seguidor de línea), más E1 (parpadeo), E2 (sensor táctil), E3 (DHT11), E4 (clima en la OLED) y E8 (servo con PWM) con el ESP32, leer mensajes de error (línea y causa) y probar ideas sin material: tiempos, variables, for, if, map, tone, Serial.println y arreglos (int luces[] = {12, 11, 10};).
- **Contenidos:** Procesos técnicos · Comunicación y representación · Resolución de problemas
- **Para el maestro:** Úselo después de cada una de esas prácticas (en la práctica, botón "✎ Cambiar este código y ejecutarlo"), o como tarea en el celular; botones, perillas, luz, temperatura, fuerza, distancia, movimiento, la palanca del joystick, el control remoto y el teclado 4x4 se manejan en pantalla. Interpreta el código en el navegador (no compila): entiende lo básico del lenguaje y arreglos de una dimensión y las bibliotecas Servo.h, Stepper.h, DHT.h, las de las pantallas OLED y LCD, la del control remoto y la del teclado (otras bibliotecas, WiFi, Bluetooth y String todavía no). Pida que cada alumno resuelva las "Ideas para probar"; buenas para discutir: el aviso al borrar pinMode (A1), salirse del arreglo con i <= 3 (A2), el pin "al aire" con INPUT (A3 y A10), analogWrite fuera de 0 a 255 (A9), el error de 5 / 1024 con enteros (A12) y, en E1, por qué en el ESP32 30000 + 10000 sí da 40000 y qué pasa con el GPIO 34; en E8, qué pasa al cambiar la frecuencia sin cambiar el periodo; en E3, por qué medir cada medio segundo no da números nuevos y qué sale con DHT22; en A14, por qué sin display() no se ve nada y qué pasa con la dirección 0x3D; en A13, por qué 90 * 2048 no cabe en un int; en A7, qué hace write(200) y por qué sin attach el servo no se mueve, y en A8 y A16, qué pasa si falta la orden de 10 µs en TRIG o si pulseIn escucha el pin equivocado (la alarma dice "lejos" aunque la pared esté cerca); en A17, por qué la alarma suena sola si se borra la cuenta regresiva del setup; en A18, qué letra se queda pegada sin los espacios y qué sale con "°" o con acentos; en A19, por qué el cuadro camina solo si se achica la zona muerta (x < 510); en A20, qué pasa sin resume() o sin ignorar las repeticiones; en A21, qué tecla sale con los pines de las filas al revés.
- Página: `editor.html?p=a1`

### Conoce el ESP32 (50 min)

- **Qué se ve:** Pines del ESP32, diferencias con el UNO (3.3 V, WiFi, Bluetooth) e instalación en el IDE.
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Comunicación y representación
- **Para el maestro:** Instale el soporte del ESP32 en las computadoras antes de la clase: la descarga es grande y tarda.
- Página: `esp32.html`

### Retos (modo examen) (20–30 min)

- **Qué se ve:** Examen de opción múltiple con calificación y "Encuentra el error" en circuitos 3D.
- **Contenidos:** Resolución de problemas · Evaluación
- **Para el maestro:** Útil como evaluación diagnóstica o de cierre. El avance se guarda solo en el dispositivo del alumno: pida captura de pantalla de la calificación si la necesita.
- Página: `retos.html`

## Prácticas con Arduino UNO

### A1. Encender y apagar un LED (50 min)

- **Objetivo:** Programar el Arduino para que un LED se encienda y se apague cada segundo.
- **Qué se aprende:** Estructura setup/loop, pinMode, digitalWrite, delay. LED con resistencia en la protoboard.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 2 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Comunicación y representación
- **Para el maestro:** Revise la polaridad del LED en cada equipo: es el error más común. Si el LED externo no prende pero el "L" de la placa sí, el problema está en la protoboard.
- Página: `practicas/a1.html` · Código: `codigos/arduino/a1_parpadeo.ino`

### A2. Semáforo (50 min)

- **Objetivo:** Controlar tres LEDs con tiempos distintos para imitar un semáforo, usando un ciclo for para el parpadeo.
- **Qué se aprende:** Varias salidas, constantes con nombre y ciclo for (parpadeo del verde).
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 3 × LEDs: rojo, amarillo y verde
  - 3 × Resistencias de 220 Ω
  - 7 × Cables macho–macho
- **Contenidos:** Procesos técnicos · Comunicación y representación · Resolución de problemas
- **Para el maestro:** Buena práctica para relacionar con un sistema real de la comunidad (el semáforo de la esquina) y sus tiempos.
- Página: `practicas/a2.html` · Código: `codigos/arduino/a2_semaforo.ino`

### A3. Botón que enciende un LED (50 min)

- **Objetivo:** Leer un botón con digitalRead y usar if/else para encender el LED solo mientras está presionado.
- **Qué se aprende:** Entradas digitales: digitalRead, INPUT_PULLUP e if/else.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Botón (push button)
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω
  - 4 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Resolución de problemas
- **Para el maestro:** El botón debe cruzar el canal central de la protoboard. Explique que con INPUT_PULLUP presionado = LOW.
- Página: `practicas/a3.html` · Código: `codigos/arduino/a3_boton_led.ino`

### A4. Potenciómetro y brillo de un LED (50 min)

- **Objetivo:** Leer un potenciómetro con analogRead y usar ese valor para cambiar el brillo de un LED con analogWrite (PWM).
- **Qué se aprende:** Entrada analógica (analogRead 0–1023), salida PWM (analogWrite 0–255) y map.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Potenció­metro de 10 kΩ
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 5 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Energía · Procesos técnicos
- **Para el maestro:** El LED debe ir en un pin con ~ (aquí el 9). La gráfica PWM de la simulación ayuda a explicar el "prendido una parte del tiempo".
- Página: `practicas/a4.html` · Código: `codigos/arduino/a4_potenciometro_brillo.ino`

### A5. Alarma con buzzer (50 min)

- **Objetivo:** Hacer sonar una sirena de dos tonos con tone() y noTone() cuando se presiona un botón.
- **Qué se aprende:** tone() y noTone(); frecuencia y sonido.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Buzzer pasivo
  - 1 × Botón (push button)
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 4 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Resolución de problemas
- **Para el maestro:** Pida silencio y volumen bajo: 15 buzzers a la vez son ruidosos. Con buzzer activo la sirena suena distinto (vea la ficha del banco).
- Página: `practicas/a5.html` · Código: `codigos/arduino/a5_alarma_buzzer.ino`

### A6. Luz automática con LDR (50 min)

- **Objetivo:** Medir la luz con una fotorresistencia (LDR) y encender un LED automáticamente cuando oscurece.
- **Qué se aprende:** Divisor de voltaje con LDR, umbral y decisión con if (sistema automático).
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Fotorresistencia (LDR)
  - 1 × Resistencia de 10 kΩ (café, negro, naranja, dorado)
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 5 × Cables macho–macho
- **Contenidos:** Energía · Factores · Procesos técnicos
- **Para el maestro:** Relacione con el alumbrado público automático. Cada salón tiene distinta luz: que cada equipo ajuste su UMBRAL con el monitor serie.
- Página: `practicas/a6.html` · Código: `codigos/arduino/a6_luz_automatica_ldr.ino`

### A7. Mover un servomotor (50 min)

- **Objetivo:** Usar la biblioteca Servo para mover el brazo de un servomotor a los ángulos que elijamos.
- **Qué se aprende:** Bibliotecas (#include), objetos (Servo) y ángulos con write.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Servomotor SG90 con su brazo
  - 3 × Cables macho–macho (negro, rojo y naranja)
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Comunicación y representación
- **Para el maestro:** Si varios servos se mueven a la vez, el USB puede quedarse corto: un servo por Arduino.
- Página: `practicas/a7.html` · Código: `codigos/arduino/a7_servomotor.ino`

### A8. Medir distancia con sensor ultrasónico (50 min)

- **Objetivo:** Medir en centímetros la distancia a un objeto con el sensor HC-SR04 y mostrarla en el monitor serie.
- **Qué se aprende:** Sensor ultrasónico, pulseIn, variables long y float, fórmula con la velocidad del sonido.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Sensor ultrasónico HC-SR04
  - 4 × Cables macho–macho
  - 1 × Una caja o un cuaderno (para medir)
- **Contenidos:** Herramientas e instrumentos · Energía · Evaluación
- **Para el maestro:** Compare la medida con una regla real: es una buena actividad de evaluación del instrumento (precisión).
- Página: `practicas/a8.html` · Código: `codigos/arduino/a8_distancia_ultrasonico.ino`

### A9. LED RGB (50 min)

- **Objetivo:** Mezclar luz roja, verde y azul en un LED RGB con tres salidas PWM para formar otros colores.
- **Qué se aprende:** Tres salidas PWM y una función propia con parámetros: color(r, g, b).
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × LED RGB de 5 mm de cátodo común (4 patitas)
  - 3 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 5 × Cables macho–macho
- **Contenidos:** Procesos técnicos · Comunicación y representación · Resolución de problemas
- **Para el maestro:** Revise si sus LEDs RGB son de cátodo común (la práctica) o de ánodo común: el último paso explica el cambio.
- Página: `practicas/a9.html` · Código: `codigos/arduino/a9_led_rgb.ino`

### A10. Mini piano (50 min)

- **Objetivo:** Tocar las notas Do, Re, Mi y Fa con cuatro botones y un buzzer, usando if, else if y la función tone().
- **Qué se aprende:** Varias entradas, else if y una variable para recordar la nota anterior.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Buzzer pasivo (por abajo se ve la plaquita verde)
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 4 × Botones de 4 patitas
  - 11 × Cables macho–macho
- **Contenidos:** Procesos técnicos · Resolución de problemas · Materiales y comunidad
- **Para el maestro:** Puede ligarse con Artes (escala musical). Pregunte qué pasa si se presionan dos teclas: gana la primera del if.
- Página: `practicas/a10.html` · Código: `codigos/arduino/a10_mini_piano.ino`

### A11. Motor de CD con transistor (2 sesiones de 50 min)

- **Objetivo:** Encender un motor y cambiar su velocidad usando un transistor como llave, porque el pin del Arduino solo no puede moverlo.
- **Qué se aprende:** Transistor como llave (TIP120), diodo de protección y velocidad con PWM.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Motor de CD pequeño de 3 a 6 V (de juguete) con una hélice o un pedazo de cinta en la flecha
  - 1 × Transistor TIP120
  - 1 × Diodo 1N4007 (o 1N4001)
  - 1 × Resistencia de 1 kΩ (café, negro, rojo, dorado)
  - 6 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Energía · Factores
- **Para el maestro:** Revise la franja del diodo ANTES de conectar el USB (al revés hace un corto). Si el Arduino se reinicia, use un portapilas de 4 AA para el motor con GND común. Cuidado con la hélice.
- Página: `practicas/a11.html` · Código: `codigos/arduino/a11_motor_transistor.ino`

### A12. Sensor de temperatura (50 min)

- **Objetivo:** Medir la temperatura con un sensor LM35, convertir la lectura a grados Celsius y prender un LED cuando hace calor.
- **Qué se aprende:** Variables float, conversión lectura → volts → grados, Serial.print con decimales.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Sensor de temperatura LM35 (LM35DZ, parece un transistor pequeño)
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 5 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Energía · Evaluación
- **Para el maestro:** Se eligió el LM35 por ser el más fácil de conseguir en México. Si un LM35 se calienta al tocarlo, está al revés: desconectar de inmediato.
- Página: `practicas/a12.html` · Código: `codigos/arduino/a12_sensor_temperatura.ino`

### A13. Motor paso a paso (50 min)

- **Objetivo:** Girar un motor paso a paso 28BYJ-48 un número exacto de pasos, hacia un lado y hacia el otro, con su driver ULN2003.
- **Qué se aprende:** Motor paso a paso, biblioteca Stepper, pasos exactos, signo para el sentido y ciclo for.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Motor paso a paso 28BYJ-48 de 5 V con su driver ULN2003 (casi siempre se venden juntos)
  - 6 × Cables hembra–macho
  - 1 × Un pedacito de cinta adhesiva (para hacerle una "manecilla" a la flecha)
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Comunicación y representación
- **Para el maestro:** El orden de pines 8, 10, 9, 11 en el código es a propósito (si no, el motor solo vibra). El motor y el driver casi siempre vienen juntos.
- Página: `practicas/a13.html` · Código: `codigos/arduino/a13_motor_paso_a_paso.ino`

### A14. Planta inteligente (2 sesiones de 50 min)

- **Objetivo:** Medir la humedad de la tierra de una maceta y mostrar en una pantalla OLED el porcentaje y si la planta necesita agua.
- **Qué se aprende:** Calibración de un sensor, map con escala invertida, constrain, pantalla OLED por I2C y la macro F().
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Sensor de humedad de suelo capacitivo v1.2 (con su cable de 3 hilos)
  - 1 × Pantalla OLED 0.96" I2C de 4 pines (128 × 64, SSD1306)
  - 1 × Maceta con tierra y una planta (y un vaso con agua para regarla)
  - 9 × Cables macho–macho (6 para el circuito y 3 para alargar el cable del sensor)
- **Contenidos:** Materiales y comunidad · Factores · Resolución de problemas
- **Para el maestro:** Proyecto que conecta con la comunidad (huertos, plantas del salón). Cuide que el agua no llegue al Arduino ni a la protoboard. Instalar antes las bibliotecas Adafruit SSD1306 y GFX.
- Página: `practicas/a14.html` · Código: `codigos/arduino/a14_planta_inteligente.ino`

### A15. Sensor de fuerza (FSR) (50 min)

- **Objetivo:** Medir qué tan fuerte aprietas un sensor de fuerza (FSR) y prender uno, dos o tres LEDs según la presión.
- **Qué se aprende:** Sensor de fuerza en divisor de voltaje y tres if separados (barra de LEDs).
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Sensor de fuerza FSR 402 (el redondo)
  - 1 × Resistencia de 10 kΩ (café, negro, naranja, dorado)
  - 3 × LEDs: verde, amarillo y rojo
  - 3 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 10 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Evaluación
- **Para el maestro:** El FSR no es una báscula: sirve para comparar "poco o mucho". No doblar la película junto a las patitas.
- Página: `practicas/a15.html` · Código: `codigos/arduino/a15_sensor_fuerza.ino`

### A16. Proyecto integrador: alarma de estacionamiento (2 sesiones de 50 min)

- **Objetivo:** Construir una alarma de estacionamiento que mide la distancia con el HC-SR04 y avisa con un semáforo de LEDs y pitidos cada vez más rápidos.
- **Qué se aprende:** Proyecto integrador: funciones que regresan un valor (return), funciones con parámetros, else if por zonas y tone con duración.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Sensor ultrasónico HC-SR04
  - 3 × LEDs: verde, amarillo y rojo
  - 1 × Buzzer (de preferencia pasivo, como en A5)
  - 4 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 14 × Cables macho–macho
  - 1 × Una caja o un cuaderno (hace de pared) y un coche de juguete, si quieres
- **Contenidos:** Resolución de problemas · Evaluación · Procesos técnicos
- **Para el maestro:** Sirve como proyecto de cierre del bloque de Arduino: pida que cada equipo explique un sistema real parecido (sensores de reversa) y proponga una mejora.
- Página: `practicas/a16.html` · Código: `codigos/arduino/a16_alarma_estacionamiento.ino`

### A17. Sensor de movimiento PIR (50 min)

- **Objetivo:** Hacer una alarma que prende un LED y hace sonar un buzzer cuando un sensor PIR detecta que alguien se mueve.
- **Qué se aprende:** Sensor de movimiento PIR (infrarrojo pasivo), salida digital de 3.3 V, tiempo de calentamiento, for que cuenta hacia atrás y detectar cambios con una variable "anterior".
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Sensor de movimiento PIR HC-SR501 (placa verde con cúpula blanca)
  - 1 × LED rojo de 5 mm
  - 1 × Buzzer (de preferencia pasivo, como en A5)
  - 2 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 8 × Cables macho–macho
  - 1 × Desarmador pequeño de cruz (para las perillas del sensor)
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Evaluación
- **Para el maestro:** Relacione con las luces y alarmas automáticas de la comunidad. Pida que ajusten antes la perilla T al mínimo (a la izquierda) o esperarán minutos entre pruebas. Con 15 sensores en un salón todos se activan entre sí: que cada equipo apunte su cúpula hacia una pared. Vale la pena discutir qué no detecta (una persona quieta, algo detrás de un vidrio).
- Página: `practicas/a17.html` · Código: `codigos/arduino/a17_sensor_movimiento_pir.ino`

### A18. Pantalla LCD 16x2 con módulo I2C (50 min)

- **Objetivo:** Escribir texto en una pantalla LCD de 16 × 2 con solo 4 cables (I2C) y mostrar en ella la temperatura que mide un LM35.
- **Qué se aprende:** Pantalla LCD 16x2 por I2C (dirección, init, backlight, setCursor, print), columnas y filas desde 0, tapar con espacios y la tabla de letras de la pantalla ((char)223 para °).
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Pantalla LCD 16x2 (1602) con módulo I2C ya soldado atrás (4 pines: GND, VCC, SDA, SCL)
  - 1 × Sensor de temperatura LM35 (el de la práctica A12)
  - 5 × Cables macho–macho
  - 4 × Cables hembra–macho (para los pines de la pantalla)
  - 1 × Desarmador pequeño (para la perilla de contraste)
- **Contenidos:** Comunicación y representación · Herramientas e instrumentos · Procesos técnicos
- **Para el maestro:** Instale antes la biblioteca "LiquidCrystal I2C" de Frank de Brabander. Casi todas las fallas son de contraste (perilla azul de atrás) o de dirección (0x27 o 0x3F): si con el contraste bien ajustado solo salen cuadritos, que prueben 0x3F. La pantalla no tiene acentos ni ñ.
- Página: `practicas/a18.html` · Código: `codigos/arduino/a18_pantalla_lcd_i2c.ino`

### A19. Joystick (50 min)

- **Objetivo:** Leer los dos ejes y el botón de un joystick y usarlos para mover un cuadro por la pantalla LCD.
- **Qué se aprende:** Joystick de 2 ejes (dos potenciómetros y un botón), leer dos entradas analógicas y una digital, zona muerta, el operador && ("y"), variables que guardan una posición y dibujar en la pantalla LCD borrando y volviendo a escribir.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard (solo para repartir 5V y GND)
  - 1 × Módulo joystick KY-023 (5 pines: GND, +5V, VRx, VRy, SW)
  - 1 × Pantalla LCD 16x2 con módulo I2C (la de la práctica A18)
  - 2 × Cables macho–macho
  - 9 × Cables hembra–macho (para los pines del joystick y de la pantalla)
- **Contenidos:** Herramientas e instrumentos · Resolución de problemas · Comunicación y representación
- **Para el maestro:** Reutiliza la pantalla de A18 (instale la biblioteca "LiquidCrystal I2C"). Pida que primero miren el monitor serie sin tocar la palanca: casi nunca da 512 exacto y eso explica la zona muerta. Si el cuadro se mueve al revés, el joystick está girado: no es error del programa. Relacione con los controles de videojuegos, grúas y sillas de ruedas eléctricas.
- Página: `practicas/a19.html` · Código: `codigos/arduino/a19_joystick.ino`

### A20. Control remoto infrarrojo (2 sesiones de 50 min)

- **Objetivo:** Prender y apagar tres LEDs con las teclas de un control remoto, leyendo su luz infrarroja con un receptor.
- **Qué se aprende:** Comunicación con luz infrarroja (códigos de un control remoto), biblioteca IRremote, números en hexadecimal (0x45 y HEX), el operador ! para cambiar de LOW a HIGH, else if y cómo ignorar las repeticiones de una tecla presionada.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Receptor infrarrojo KY-022 (o el sensor VS1838B solo) y un control remoto: el del kit o el de una TV
  - 3 × LEDs: rojo, amarillo y verde
  - 3 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 10 × Cables macho–macho
- **Contenidos:** Comunicación y representación · Herramientas e instrumentos · Evaluación
- **Para el maestro:** Instale antes la biblioteca "IRremote" (de Armin Joachimsmeyer, versión 4; los programas viejos de internet son de la versión 2 y con la 4 dan errores o avisos). Los controles de los kits son casi todos iguales, pero vale la pena que cada equipo lea en el monitor serie los códigos de su control (o del de su TV) y los cambie en el programa: es la parte más formativa. Con varios equipos apuntando a la vez, un control puede activar el circuito de otro equipo. Dato curioso: con la cámara de muchos celulares se ve la luz del control (morada).
- Página: `practicas/a20.html` · Código: `codigos/arduino/a20_control_remoto.ino`

### A21. Teclado 4x4: cerradura con contraseña (2 sesiones de 50 min)

- **Objetivo:** Hacer una cerradura electrónica que se abre (LED verde) solo si escribes la contraseña correcta en un teclado 4x4.
- **Qué se aprende:** Teclado matricial (filas y columnas), biblioteca Keypad, el tipo char y las comillas sencillas, una tabla de 4 × 4, comparar letra por letra con un texto (clave[posicion]), los operadores && y ||, bool y funciones propias.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Teclado matricial 4x4 de membrana (8 hoyos en su conector)
  - 2 × LEDs: verde y rojo
  - 1 × Buzzer (de preferencia pasivo, como en A5)
  - 3 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 15 × Cables macho–macho
- **Contenidos:** Resolución de problemas · Evaluación · Procesos técnicos
- **Para el maestro:** Instale antes la biblioteca "Keypad" (de Mark Stanley y Alexander Brevig). La falla más común es el orden de los 8 cables: si salen teclas cambiadas, que revisen filas y columnas antes de tocar el programa. Buen momento para hablar de seguridad (por qué no se muestra la clave, por qué bloquear después de varios intentos) y de cerraduras y cajeros reales.
- Página: `practicas/a21.html` · Código: `codigos/arduino/a21_cerradura_teclado.ino`

### A22. Módulo de relevador (50 min)

- **Objetivo:** Usar un relevador para que el Arduino prenda y apague un motor que funciona con su propia pila, sin que esa corriente pase por el Arduino.
- **Qué se aprende:** Relevador: un interruptor movido por un electroimán que separa el circuito de control (Arduino) del de potencia (motor con su pila); contactos COM, NO y NC; módulos que se activan con HIGH o con LOW; detectar cuando se presiona un botón.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Protoboard
  - 1 × Módulo de relevador de 1 canal de 5 V (por ejemplo KY-019, con relevador SRD-05VDC-SL-C)
  - 1 × Botón (push button)
  - 1 × Motor de CD pequeño (el de la práctica A11)
  - 1 × Portapilas de 4 pilas AA (6 V) con sus pilas
  - 5 × Cables macho–macho
  - 1 × Cables con punta pelada (o caimanes) para el motor y el portapilas, y un desarmador chico para los tornillos
- **Contenidos:** Energía · Herramientas e instrumentos · Evaluación
- **Para el maestro:** SEGURIDAD: solo con pilas o eliminador de 5 a 12 V. Aunque el relevador diga 250 VAC, nunca se conecta a 127 V en el salón (soldaduras expuestas, protoboard y cables de prácticas). Vale la pena decirlo en voz alta y pedir que lo escriban. Revise si sus módulos son de nivel alto o bajo ("low level trigger"): con los de nivel bajo el motor arranca solo al encender. Relacione con el arranque de bombas, portones y luces automáticas, que en la vida real instala un electricista.
- Página: `practicas/a22.html` · Código: `codigos/arduino/a22_relevador_motor.ino`

## Robótica (con Arduino UNO)

### R1. Puente H: dirección y velocidad de un motor (2 sesiones de 50 min)

- **Objetivo:** Usar un puente H L298N para que el Arduino decida hacia dónde gira un motor de CD y qué tan rápido.
- **Qué se aprende:** Puente H: 4 interruptores en forma de H que cambian el sentido de la corriente y así el giro del motor; módulo L298N (ENA para la velocidad con PWM, IN1 e IN2 para la dirección); GND común entre dos fuentes de energía; funciones propias con parámetros (adelante, atras, alto) que se reutilizan en el carrito.
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Módulo puente H L298N (placa roja con disipador negro)
  - 1 × Motor de CD pequeño de 3 a 6 V (el de la práctica A11) con su hélice o un pedazo de cinta en la flecha
  - 1 × Portapilas de 4 pilas AA (6 V) con sus pilas
  - 3 × Cables hembra–macho (pines 5, 7 y 8 a ENA, IN1 e IN2)
  - 2 × Cables macho–macho (5V y GND del Arduino a los tornillos del módulo)
  - 1 × Desarmador chico (para los tornillos de las borneras)
- **Contenidos:** Energía · Procesos técnicos · Comunicación y representación
- **Para el maestro:** Antes de clase revise los módulos: hay que QUITAR el puente (jumper) de ENA (si se queda, el pin 5 queda unido a 5 V) y, con 4 pilas AA, también el de 5V-EN (la parte lógica se alimenta del 5V del Arduino). Pida que guarden los puentes en una bolsita. La falla más común es olvidar el GND común: el LED del módulo prende pero el motor no obedece. El chip se calienta un poco: es normal. Con 4 AA el motor recibe unos 4 V (el L298N pierde unos 2 V); si gira muy lento, use pilas nuevas. Se puede relacionar con cómo se mueven los carritos de control remoto, las ventanas eléctricas y las bandas transportadoras.
- Página: `practicas/r1.html` · Código: `codigos/arduino/r1_puente_h.ino`

### R2. Carrito con dos motores (3 sesiones de 50 min)

- **Objetivo:** Armar un carrito con dos motores y un puente H, y programarlo para avanzar, retroceder y girar.
- **Qué se aprende:** Armado de un carrito de tracción diferencial (dos motores y una rueda loca): girar en su lugar con las llantas en sentidos contrarios; los dos canales del L298N; funciones con números negativos para la dirección y abs(); constantes para ajustar; fuentes de energía separadas para motores (4 AA) y Arduino (9 V).
- **Material por equipo:**
  - 1 × Arduino UNO con su cable USB
  - 1 × Chasis de carrito 2WD (placa de acrílico, rueda loca y tornillos)
  - 2 × Motores amarillos con reductor (TT) de 3 a 6 V, con sus llantas
  - 1 × Módulo puente H L298N (el de la práctica R1)
  - 1 × Portapilas de 4 pilas AA (6 V) con sus pilas, para los motores
  - 1 × Pila de 9 V con su broche con plug (conector redondo), para el Arduino
  - 6 × Cables hembra–macho (pines 5 a 10 a ENA, IN1, IN2, ENB, IN3 e IN4)
  - 2 × Cables macho–macho (5V y GND del Arduino a los tornillos del módulo)
  - 1 × Desarmador chico y cinta doble cara (o tornillos con separadores) para fijar las placas
- **Contenidos:** Procesos técnicos · Resolución de problemas · Herramientas e instrumentos
- **Para el maestro:** Es la práctica más larga: conviene una sesión para armar el chasis, otra para el cableado y otra para programar y ajustar. Prepare cinta doble cara gruesa y revise que la parte de abajo del Arduino no toque metal. La falla más común es una llanta que gira al revés (se intercambian los dos cables de ese motor) o un tornillo flojo en la bornera. Cada carrito gira distinto: pida que ajusten el tiempo de giro hasta lograr 90° y lo anoten; es un buen ejercicio de medir y corregir. Para el reto del cuadrado se puede marcar el piso con cinta.
- Página: `practicas/r2.html` · Código: `codigos/arduino/r2_carrito.ino`

### R3. Carrito que evita obstáculos (2 sesiones de 50 min)

- **Objetivo:** Agregar un sensor ultrasónico al carrito para que mida qué tan cerca está un obstáculo y lo esquive solo.
- **Qué se aprende:** Un robot que reacciona a su entorno: medir (sensor ultrasónico), decidir (if con un umbral) y moverse; una función que regresa un número (int medirDistancia() con return); pulseIn con tiempo máximo; distancia con números enteros (tiempo / 58); por qué ir más lento ayuda a reaccionar y los límites del sensor (cono de 30°, paredes inclinadas).
- **Material por equipo:**
  - 1 × El carrito de la práctica R2, armado y funcionando
  - 1 × Sensor ultrasónico HC-SR04 (el de la práctica A8)
  - 1 × Soporte para el sensor (de plástico, o un pedazo de cartón grueso con cinta)
  - 4 × Cables hembra–macho (VCC, TRIG, ECHO y GND del sensor)
  - 3 × Cajas de cartón (de zapatos o de leche) para usarlas como obstáculos
- **Contenidos:** Resolución de problemas · Evaluación · Factores
- **Para el maestro:** Que primero comprueben el sensor solo, con el monitor serie y el carrito "de cabeza" (como en A8), y después en el piso. Revise que el sensor apunte derecho: si se inclina hacia abajo mide el piso y el carrito "esquiva" a cada rato. Los obstáculos deben ser más altos que el sensor y de superficie dura (las telas absorben el sonido). Buen tema para discutir: por qué el carrito a veces choca de lado y cómo lo resuelven los robots aspiradora (varios sensores, defensa con interruptores).
- Página: `practicas/r3.html` · Código: `codigos/arduino/r3_evita_obstaculos.ino`

### R4. Robot seguidor de línea (2 sesiones de 50 min)

- **Objetivo:** Agregar dos sensores infrarrojos al carrito para que siga una línea negra en el piso sin ayuda.
- **Qué se aprende:** Sensores infrarrojos de reflexión (TCRT5000): el blanco refleja la luz infrarroja y el negro la absorbe; salida digital HIGH/LOW calibrada con un potenciómetro; decisiones con 4 casos (if, else if, else) según dos sensores; control "de rebote" que corrige continuamente; velocidad contra precisión.
- **Material por equipo:**
  - 1 × El carrito de la práctica R2, armado y funcionando
  - 2 × Sensores infrarrojos de línea (módulo TCRT5000 de 3 pines: VCC, GND y OUT)
  - 1 × Soporte para los sensores (una tira de acrílico o de cartón grueso con 2 tornillos y separadores)
  - 6 × Cables hembra–macho
  - 1 × Cinta de aislar negra (de 19 mm) y un piso o cartulina blanca para la pista
  - 1 × Desarmador chico (para el tornillito azul de cada sensor)
- **Contenidos:** Resolución de problemas · Energía · Procesos técnicos
- **Para el maestro:** La calibración es la parte clave: con el USB conectado, que ajusten el tornillito azul de cada sensor hasta que el LED verde prenda en blanco y se apague en negro, a la altura final (1 cm del piso). La luz del sol tiene mucho infrarrojo: si hay ventanas, la pista puede fallar; mejor en la sombra. Use cinta de aislar mate sobre cartulina o piso claro y curvas de radio grande (20 cm o más). Buen cierre: carreras con tiempo y que cada equipo ajuste VELOCIDAD y GIRO.
- Página: `practicas/r4.html` · Código: `codigos/arduino/r4_seguidor_linea.ino`

## Prácticas con ESP32

### E1. Parpadeo de LED con ESP32 (50 min)

- **Objetivo:** Programar el ESP32 para que su LED azul y un LED rojo en la protoboard se prendan por turnos.
- **Qué se aprende:** Primer programa en el ESP32: GPIO, LED_BUILTIN (azul) y diferencias con el UNO.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 2 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Comunicación y representación
- **Para el maestro:** Si no sube el programa, mantenga presionado BOOT al empezar a cargar. Use un cable USB de datos (algunos solo cargan).
- Página: `practicas/e1.html` · Código: `codigos/esp32/e1_parpadeo_esp32.ino`

### E2. Sensor táctil (50 min)

- **Objetivo:** Usar un pin táctil del ESP32 con touchRead para encender un LED cuando tocas un cuadro de papel aluminio.
- **Qué se aprende:** Pines táctiles (touchRead) y umbral.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 3 × Cables macho–macho
  - 1 × Cuadro de papel aluminio de 3 × 3 cm (o una moneda) y cinta adhesiva
- **Contenidos:** Herramientas e instrumentos · Materiales y comunidad · Procesos técnicos
- **Para el maestro:** El papel aluminio funciona mejor bien pegado y con el cable corto. El umbral cambia según la humedad del ambiente.
- Página: `practicas/e2.html` · Código: `codigos/esp32/e2_sensor_tactil.ino`

### E3. Temperatura y humedad con DHT11 (50 min)

- **Objetivo:** Leer la temperatura y la humedad del aire con el sensor DHT11 y mostrarlas en el monitor serie.
- **Qué se aprende:** Sensor DHT11 con biblioteca, float, isnan y monitor serie a 115200.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × Sensor DHT11 en módulo de 3 pines (S, +, −)
  - 3 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Evaluación · Comunicación y representación
- **Para el maestro:** Instalar la biblioteca "DHT sensor library" antes de la clase. El DHT11 mide como máximo cada 2 segundos.
- Página: `practicas/e3.html` · Código: `codigos/esp32/e3_dht11_monitor.ino`

### E4. Pantalla OLED (2 sesiones de 50 min)

- **Objetivo:** Escribir texto en una pantalla OLED y mostrar en ella la temperatura y la humedad del DHT11.
- **Qué se aprende:** Pantalla OLED por I2C (Wire, Adafruit SSD1306/GFX), coordenadas de pixeles.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × Pantalla OLED 0.96" I2C de 4 pines (128 × 64, SSD1306)
  - 1 × Sensor DHT11 en módulo de 3 pines (de la práctica E3)
  - 7 × Cables macho–macho
- **Contenidos:** Comunicación y representación · Procesos técnicos · Herramientas e instrumentos
- **Para el maestro:** Algunas OLED traen VCC y GND al revés: que lean las letras de su pantalla.
- Página: `practicas/e4.html` · Código: `codigos/esp32/e4_oled_dht11.ino`

### E5. Control por WiFi (2 sesiones de 50 min)

- **Objetivo:** Hacer que el ESP32 cree su propia red WiFi y una página web con botones para prender y apagar un LED desde el celular.
- **Qué se aprende:** WiFi en modo punto de acceso, servidor web y HTML básico.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 2 × Cables macho–macho
  - 1 × Celular o computadora con WiFi (no necesita internet ni saldo)
- **Contenidos:** Comunicación y representación · Resolución de problemas · Factores
- **Para el maestro:** No depende de la red de la escuela: el ESP32 crea su propia red. Cada equipo debe usar un nombre de red distinto.
- Página: `practicas/e5.html` · Código: `codigos/esp32/e5_control_wifi.ino`

### E6. Estación del clima por WiFi (50 min)

- **Objetivo:** Conectar el ESP32 a la red WiFi de la casa y ver la temperatura y la humedad del DHT11 en una página web desde el celular.
- **Qué se aprende:** WiFi en modo estación (red existente), página que se actualiza sola.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × Sensor DHT11 en módulo de 3 pines (S, +, −)
  - 3 × Cables macho–macho
  - 1 × Red WiFi de 2.4 GHz (la de tu casa) y un celular conectado a ella
- **Contenidos:** Comunicación y representación · Evaluación · Factores
- **Para el maestro:** Necesita una red de 2.4 GHz sin página de inicio de sesión (la de casa sirve; vea "Preguntas para Edgar" en la bitácora).
- Página: `practicas/e6.html` · Código: `codigos/esp32/e6_clima_wifi.ino`

### E7. Control por Bluetooth (50 min)

- **Objetivo:** Prender y apagar un LED mandando letras por Bluetooth desde una app gratuita del celular.
- **Qué se aprende:** Bluetooth clásico (BluetoothSerial) y lectura de letras.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 2 × Cables macho–macho
  - 1 × Celular Android con la app gratuita "Serial Bluetooth Terminal" (de Kai Morich, en Google Play)
- **Contenidos:** Comunicación y representación · Herramientas e instrumentos · Procesos técnicos
- **Para el maestro:** La app Serial Bluetooth Terminal es para Android; no funciona con iPhone. Organice equipos con al menos un Android.
- Página: `practicas/e7.html` · Código: `codigos/esp32/e7_control_bluetooth.ino`

### E8. Servomotor con PWM (50 min)

- **Objetivo:** Mover un servomotor con el ESP32 haciendo nosotros mismos la señal PWM, para entender cómo el ancho del pulso decide el ángulo.
- **Qué se aprende:** PWM con el periférico LEDC: frecuencia, resolución y ancho de pulso.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × Servomotor SG90 con su brazo
  - 3 × Cables macho–macho (negro, rojo y naranja)
- **Contenidos:** Herramientas e instrumentos · Procesos técnicos · Energía
- **Para el maestro:** Buena para profundizar en qué es PWM. Alimente el servo con 5 V (VIN) y GND común; la señal puede ser de 3.3 V.
- Página: `practicas/e8.html` · Código: `codigos/esp32/e8_servo_pwm.ino`

### E9. Lector de tarjetas RFID (2 sesiones de 50 min)

- **Objetivo:** Leer el número de una tarjeta RFID con el lector RC522 y encender el LED verde si es la tarjeta permitida o el rojo si no lo es.
- **Qué se aprende:** Lector RFID por SPI (MFRC522), UID de la tarjeta y comparación.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × Lector RFID RC522 (13.56 MHz) con su tarjeta blanca y su llavero
  - 1 × LED verde y LED rojo de 5 mm
  - 2 × Resistencias de 220 Ω (rojo, rojo, café, dorado)
  - 7 × Cables hembra–macho (para el lector)
  - 5 × Cables macho–macho
- **Contenidos:** Herramientas e instrumentos · Factores · Evaluación
- **Para el maestro:** El RC522 es de 3.3 V: con 5 V se daña. Abre la discusión sobre usos reales (control de acceso, transporte) y privacidad.
- Página: `practicas/e9.html` · Código: `codigos/esp32/e9_lector_rfid.ino`

### E10. ¿Qué es el Internet de las cosas? (50 min)

- **Objetivo:** Entender cómo viaja un dato desde un sensor hasta tu celular por internet, y cómo regresa una orden, antes de programarlo en E11 y E12.
- **Qué se aprende:** Qué es el Internet de las cosas y sus 4 partes (la cosa: sensor o actuador; el cerebro: ESP32; la conexión: WiFi e internet; el servicio: servidor y app); diferencia entre la red de la casa e internet; el servidor como punto de encuentro; vocabulario (WiFi, módem, IP, servidor, nube, protocolo); cuidados de contraseñas, privacidad y seguridad eléctrica.
- **Material por equipo:**
  - 1 × Nada más el celular o la computadora: es una lección para explorar y leer
- **Contenidos:** Comunicación y representación · Materiales y comunidad · Evaluación
- **Para el maestro:** Lección sin circuito: funciona bien con el proyector, recorriendo el diagrama paso a paso y preguntando al grupo qué pasa en cada parada. Conviene hacerla después de E5 y E6 (WiFi en la red de la casa) y antes de E11 y E12. El reto (buscar 3 aparatos IoT en su comunidad) sirve como tarea y para hablar de privacidad.
- Página: `practicas/e10.html`

### E11. Enviar datos a internet (2 sesiones de 50 min)

- **Objetivo:** Mandar la temperatura y la humedad del DHT11 a un servicio gratuito en internet y verlas en gráficas desde cualquier lugar.
- **Qué se aprende:** Mandar datos de un sensor a un servicio en internet (ThingSpeak) con HTTPClient: armar una dirección con datos (?api_key=…&field1=…), leer el código de respuesta (200 o negativo) y la respuesta del servidor; claves de escritura como contraseñas; límites de un servicio gratuito (un dato cada 15 s); gráficas de datos en el tiempo.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × Sensor DHT11 en módulo de 3 pines (S, +, −)
  - 3 × Cables macho–macho
  - 1 × Red WiFi de 2.4 GHz con internet (la de tu casa)
  - 1 × Cuenta gratuita de ThingSpeak (la abre el maestro o un adulto con su correo) y un canal
- **Contenidos:** Comunicación y representación · Procesos técnicos · Factores
- **Para el maestro:** Antes de clase, cree una cuenta gratuita en thingspeak.com (cuenta MathWorks con su correo; el plan gratuito es para uso no comercial y no pide tarjeta) y pruebe un canal. El plan gratuito permite 4 canales y un dato cada 15 s por canal: varios equipos NO pueden escribir en el mismo canal a la vez. Opciones: que los equipos se turnen, que cada equipo use uno de sus canales, o que lo hagan de tarea con la cuenta de un adulto. Haga el canal público ("Sharing") para verlo en el proyector. Recuerde que las claves de WiFi y la Write API Key no se publican.
- Página: `practicas/e11.html` · Código: `codigos/esp32/e11_datos_a_internet.ino`

### E12. Controlar un LED por internet (2 sesiones de 50 min)

- **Objetivo:** Prender y apagar un LED del ESP32 desde el celular estando en cualquier lugar, usando un canal de internet como punto de encuentro.
- **Qué se aprende:** Controlar un actuador desde cualquier lugar: el canal de internet como punto de encuentro (el celular escribe la orden y el ESP32 pregunta cada 5 s por la última); leer un valor con last.txt y HTTPClient; claves distintas para leer y escribir (mínimo permiso); estado seguro ante errores; comparar Strings y detectar cambios (ordenAnterior); por qué hay un retraso.
- **Material por equipo:**
  - 1 × ESP32 DevKit V1 con cable USB de datos
  - 1 × Protoboard
  - 1 × LED rojo de 5 mm
  - 1 × Resistencia de 220 Ω (rojo, rojo, café, dorado)
  - 2 × Cables macho–macho
  - 1 × Red WiFi de 2.4 GHz con internet y la cuenta de ThingSpeak de E11
  - 1 × Un celular con internet (datos o cualquier WiFi)
- **Contenidos:** Comunicación y representación · Resolución de problemas · Evaluación
- **Para el maestro:** Usa la misma cuenta de ThingSpeak de E11, con un segundo canal "Control del LED". Pruebe primero los enlaces de favoritos (deben mostrar un número; 0 quiere decir que no se guardó). La prueba más convincente es dar la orden desde un celular con datos (no conectado al WiFi del salón). Recuerde el límite de 15 s entre órdenes del plan gratuito. Si varios equipos usan el mismo canal, todos sus LEDs obedecen la misma orden: puede ser divertido para cerrar la clase.
- Página: `practicas/e12.html` · Código: `codigos/esp32/e12_led_por_internet.ino`

## Soldadura

### S1. Seguridad y herramientas (50 min)

- **Objetivo:** Conocer las herramientas para soldar, para qué sirve cada una y las reglas de seguridad, antes de tocar un cautín.
- **Qué se aprende:** Herramientas para soldar (cautín, base con esponja, soldadura con fundente, extractor de humo, lentes y desoldador) y para qué sirve cada una; temperaturas de trabajo; reglas de seguridad antes, durante y después; primeros auxilios para quemaduras.
- **Material por equipo:**
  - 1 × Para ver y tocar (con el maestro): cautín de lápiz de 30 W con base y esponja, soldadura sin plomo de 0.8 mm, extractor de humo, lentes de seguridad y desoldador
- **Contenidos:** Herramientas e instrumentos · Materiales y comunidad · Factores
- **Para el maestro:** Lección para hacer ANTES de que toquen un cautín, con las herramientas reales a la vista. El cautín se conecta a 127 V: revise los cables y decida quién lo conecta. Recomendable soldadura sin plomo; con plomo, insista en lavarse las manos y no comer en el taller. Pida que firmen o palomeen la lista de seguridad en su libreta y deje el cartel del reto en la pared del taller.
- Página: `practicas/s1.html`

### S2. Simulador paso a paso (50 min)

- **Objetivo:** Practicar los pasos para soldar una patita (calentar, aplicar la soldadura y retirar) hasta lograr una buena unión, antes de hacerlo con un cautín de verdad.
- **Qué se aprende:** Los 5 pasos para soldar una patita de agujero pasante (limpiar la punta, calentar pista y patita 1–2 s, aplicar la soldadura en la unión, retirar primero la soldadura y luego el cautín, no mover mientras enfría); por qué se calienta primero (la soldadura solo se pega a metal caliente); soldadura fría, poca, exceso y sobrecalentamiento.
- **Material por equipo:**
  - 1 × Solo el celular o la computadora (después, con el maestro: placa perforada, resistencias y el equipo de S1)
- **Contenidos:** Procesos técnicos · Herramientas e instrumentos · Evaluación
- **Para el maestro:** Que practiquen en el simulador hasta sacar 10 varias veces antes de usar el cautín real; en el proyector, un alumno puede guiar y el grupo decir el siguiente paso. Las temperaturas y tiempos son aproximados (cautín de 30 W y soldadura sin plomo). Después, práctica real en placa perforada con resistencias, supervisada y con la lista de seguridad de S1.
- Página: `practicas/s2.html`

### S3. Buenas y malas soldaduras (50 min)

- **Objetivo:** Reconocer a simple vista una buena soldadura y los 4 errores más comunes (fría, puente, exceso y poca), y saber cómo corregir cada uno.
- **Qué se aprende:** Reconocer una buena soldadura (volcán brillante que cubre la pista) y los errores comunes: fría, puente (corto), exceso y poca; por qué pasa cada uno y cómo se corrige; revisar con lupa y con el multímetro en continuidad; quitar soldadura con desoldador o malla desoldante.
- **Material por equipo:**
  - 1 × Tus soldaduras de práctica (placa perforada), una lupa, el equipo de S1, desoldador y multímetro
- **Contenidos:** Evaluación · Procesos técnicos · Resolución de problemas
- **Para el maestro:** Ideal después de la primera práctica real de soldadura: que cada equipo clasifique sus uniones con la galería y corrija las malas. El multímetro en continuidad se usa SIEMPRE con el circuito desconectado. Si no hay malla desoldante, basta el desoldador.
- Página: `practicas/s3.html`
