// ==========================================================
// Lista de prácticas para arduino.html y esp32.html.
// Cuando una práctica esté terminada, cambia `listo` a true.
// ==========================================================

export const PRACTICAS = {
  arduino: [
    { id: 'a1', numero: 'A1', titulo: 'Encender y apagar un LED', resumen: 'Tu primer programa: el LED parpadea cada segundo.', listo: true },
    { id: 'a2', numero: 'A2', titulo: 'Semáforo', resumen: 'Tres LEDs que cambian como un semáforo de verdad.', listo: true },
    { id: 'a3', numero: 'A3', titulo: 'Botón que enciende un LED', resumen: 'Lee un botón con digitalRead y decide con if.', listo: true },
    { id: 'a4', numero: 'A4', titulo: 'Potenciómetro y brillo de un LED', resumen: 'Gira la perilla y el LED brilla más o menos (PWM).', listo: true },
    { id: 'a5', numero: 'A5', titulo: 'Alarma con buzzer', resumen: 'Una sirena de dos tonos que suena al presionar un botón.', listo: true },
    { id: 'a6', numero: 'A6', titulo: 'Luz automática con LDR', resumen: 'Un LED que se prende solo cuando oscurece.', listo: true },
    { id: 'a7', numero: 'A7', titulo: 'Mover un servomotor', resumen: 'Mueve el brazo del servo a los ángulos que quieras.', listo: true },
    { id: 'a8', numero: 'A8', titulo: 'Medir distancia con sensor ultrasónico', resumen: 'Mide en centímetros con el HC-SR04.', listo: true },
    { id: 'a9', numero: 'A9', titulo: 'LED RGB', resumen: 'Mezcla rojo, verde y azul para hacer otros colores.', listo: true },
    { id: 'a10', numero: 'A10', titulo: 'Mini piano', resumen: 'Cuatro botones y un buzzer que tocan Do, Re, Mi y Fa.', listo: true },
    { id: 'a11', numero: 'A11', titulo: 'Motor de CD con transistor', resumen: 'Un transistor hace de llave para mover un motor.', listo: true },
    { id: 'a12', numero: 'A12', titulo: 'Sensor de temperatura', resumen: 'Mide los grados con un LM35 y avisa cuando hace calor.', listo: true },
    { id: 'a13', numero: 'A13', titulo: 'Motor paso a paso', resumen: 'Gira un número exacto de pasos con el 28BYJ-48.', listo: true },
    { id: 'a14', numero: 'A14', titulo: 'Planta inteligente', resumen: 'Mide la humedad de la tierra y la muestra en una pantalla OLED.', listo: true },
    { id: 'a15', numero: 'A15', titulo: 'Sensor de fuerza (FSR)', resumen: 'Entre más fuerte aprietas, más LEDs se prenden.', listo: true },
    { id: 'a16', numero: 'A16', titulo: 'Proyecto integrador: alarma de estacionamiento', resumen: 'Sensor de distancia, semáforo de LEDs y pitidos cada vez más rápidos.', listo: true },
    { id: 'a17', numero: 'A17', titulo: 'Sensor de movimiento PIR', resumen: 'Una alarma que prende un LED y pita cuando alguien se mueve.', listo: true },
    { id: 'a18', numero: 'A18', titulo: 'Pantalla LCD 16x2 con módulo I2C', resumen: 'Un termómetro que muestra los grados en una pantalla de 2 filas.', listo: true },
    { id: 'a19', numero: 'A19', titulo: 'Joystick', resumen: 'Mueve un cuadro por la pantalla LCD con una palanca de 2 ejes.', listo: true },
    { id: 'a20', numero: 'A20', titulo: 'Control remoto infrarrojo', resumen: 'Prende y apaga tres LEDs con las teclas de un control.', listo: true },
    { id: 'a21', numero: 'A21', titulo: 'Teclado 4x4: cerradura con contraseña', resumen: 'Escribe la clave correcta y se prende el LED verde.', listo: true },
    { id: 'a22', numero: 'A22', titulo: 'Módulo de relevador', resumen: 'El Arduino prende un motor que tiene su propia pila (bajo voltaje).', listo: true },
  ],
  // Robótica: usan el Arduino UNO, pero tienen su propia página (robotica.html).
  robotica: [
    { id: 'r1', numero: 'R1', titulo: 'Puente H: dirección y velocidad de un motor', resumen: 'El módulo L298N hace girar un motor hacia los dos lados, lento o rápido.', listo: true },
    { id: 'r2', numero: 'R2', titulo: 'Carrito con dos motores', resumen: 'Arma un carrito que avanza, regresa y gira en su lugar.', listo: true },
    { id: 'r3', numero: 'R3', titulo: 'Carrito que evita obstáculos', resumen: 'Con el sensor ultrasónico, el carrito ve las cajas y las esquiva.', listo: true },
    { id: 'r4', numero: 'R4', titulo: 'Robot seguidor de línea', resumen: 'Dos sensores infrarrojos guían al carrito por una pista de cinta negra.', listo: true },
  ],
  // Soldadura: lecciones y simuladores (soldadura.html).
  soldadura: [
    { id: 's1', numero: 'S1', titulo: 'Seguridad y herramientas', resumen: 'Conoce el cautín y sus compañeros, y las reglas para soldar sin quemarte.', listo: true },
    { id: 's2', numero: 'S2', titulo: 'Simulador paso a paso', resumen: 'Practica con el dedo o el ratón: calienta, aplica la soldadura y retira. Te califica.', listo: true },
    { id: 's3', numero: 'S3', titulo: 'Buenas y malas soldaduras', resumen: 'Galería 3D: reconoce una soldadura fría, un puente, exceso o poca, y corrígelas.', listo: true },
  ],
  esp32: [
    { id: 'e1', numero: 'E1', titulo: 'Parpadeo de LED con ESP32', resumen: 'Tu primer programa en el ESP32: el LED azul y uno externo.', listo: true },
    { id: 'e2', numero: 'E2', titulo: 'Sensor táctil', resumen: 'Enciende un LED tocando un pin con el dedo.', listo: true },
    { id: 'e3', numero: 'E3', titulo: 'Temperatura y humedad con DHT11', resumen: 'Lee el sensor y muestra los datos en el monitor serie.', listo: true },
    { id: 'e4', numero: 'E4', titulo: 'Pantalla OLED', resumen: 'Escribe texto y la lectura del sensor en una pantallita.', listo: true },
    { id: 'e5', numero: 'E5', titulo: 'Control por WiFi', resumen: 'Una página en tu celular que enciende y apaga un LED.', listo: true },
    { id: 'e6', numero: 'E6', titulo: 'Estación del clima por WiFi', resumen: 'Temperatura y humedad en una página web que se actualiza sola.', listo: true },
    { id: 'e7', numero: 'E7', titulo: 'Control por Bluetooth', resumen: 'Prende y apaga un LED desde una app gratuita del celular.', listo: true },
    { id: 'e8', numero: 'E8', titulo: 'Servomotor con PWM', resumen: 'Mueve un servo creando tú mismo la señal PWM.', listo: true },
    { id: 'e9', numero: 'E9', titulo: 'Lector de tarjetas RFID', resumen: 'Lee una tarjeta y enciende el LED verde o el rojo.', listo: true },
    { id: 'e10', numero: 'E10', titulo: '¿Qué es el Internet de las cosas?', resumen: 'Lección: sigue el viaje de un dato del sensor al celular, y de una orden de regreso.', listo: true },
    { id: 'e11', numero: 'E11', titulo: 'Enviar datos a internet', resumen: 'La temperatura viaja a un canal gratuito y la ves en gráficas desde donde estés.', listo: true },
    { id: 'e12', numero: 'E12', titulo: 'Controlar un LED por internet', resumen: 'Prende el LED del ESP32 desde el celular, estés donde estés.', listo: true },
  ],
};

/** Todas las prácticas (Arduino, robótica y ESP32), en el orden del menú. */
export const todasLasPracticas = () => [...PRACTICAS.arduino, ...PRACTICAS.robotica, ...PRACTICAS.esp32, ...PRACTICAS.soldadura];
