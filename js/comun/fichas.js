// ==========================================================
// Fichas del banco de componentes.
// Cada ficha dice: para qué sirve, cómo se conecta, sus patitas
// y un error común. También trae la foto real (Wikimedia Commons,
// los créditos están en CREDITOS.md) y los letreros que se dibujan
// junto a las patitas del modelo 3D.
//
// Campos:
//   id        → se usa en la dirección: banco.html#led
//   modelo    → nombre de la función en js/comun/modelos.js
//   nombre    → nombre para mostrar
//   tambien   → otros nombres con los que lo vas a encontrar
//   sirve     → ¿para qué sirve? (1 o 2 oraciones)
//   conecta   → pasos cortos para conectarlo
//   patitas   → [nombre, explicación]
//   error     → { titulo, texto } error común y cómo evitarlo
//   letreros  → letreros del 3D: { pin, texto, d: [x, y, z] en mm }
//               (d es hacia dónde se aleja el letrero de la patita)
//   probar    → texto del botón para ver el componente funcionando
//   foto      → { archivo, url, pagina, autor, licencia, alt }
// ==========================================================

export const FICHAS = [
  {
    id: 'led',
    modelo: 'led',
    nombre: 'LED',
    tambien: 'Diodo emisor de luz',
    sirve: 'Da luz cuando la corriente pasa por él en el sentido correcto. Lo usamos como foco indicador: encendido, apagado, alarma, semáforo.',
    conecta: [
      'La patita larga (ánodo, +) va hacia el pin del Arduino o hacia el positivo.',
      'La patita corta (cátodo, −) va hacia GND (tierra).',
      'Siempre ponle una resistencia en serie: de 220 Ω a 330 Ω si usas 5 V.',
    ],
    patitas: [
      ['Ánodo (+)', 'La patita más larga.'],
      ['Cátodo (−)', 'La patita más corta. Del lado del cátodo el borde del LED es plano.'],
    ],
    error: {
      titulo: 'Conectarlo sin resistencia',
      texto: 'Sin resistencia pasa demasiada corriente y el LED se quema en segundos (también puede dañar el pin del Arduino). Si lo pones al revés no se quema, simplemente no enciende: dale la vuelta.',
    },
    letreros: [
      { pin: 'anodo', texto: 'Ánodo (+) · larga', d: [9, -2, 0] },
      { pin: 'catodo', texto: 'Cátodo (−) · corta', d: [-9, -2, 0] },
    ],
    probar: 'Encender / apagar',
    foto: {
      archivo: 'File:5mm Red LED.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/5mm_Red_LED.jpg/960px-5mm_Red_LED.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:5mm_Red_LED.jpg',
      autor: 'oomlout',
      licencia: 'CC BY-SA 2.0',
      alt: 'Foto de un LED rojo de 5 mm con sus dos patitas, una más larga que la otra.',
    },
  },
  {
    id: 'resistencia',
    modelo: 'resistencia',
    nombre: 'Resistencia',
    tambien: 'Resistor',
    sirve: 'Pone un "freno" a la corriente para proteger a otros componentes, como el LED. Su valor se mide en ohms (Ω) y se lee con las bandas de colores.',
    conecta: [
      'No tiene polaridad: puede ir en cualquier sentido.',
      'Se conecta en serie: una patita al componente que protege y la otra al pin o a la alimentación.',
      'Para un LED con 5 V usa 220 Ω (rojo, rojo, café, dorado).',
    ],
    patitas: [
      ['Patita 1', 'Igual a la otra. No importa cuál conectes primero.'],
      ['Patita 2', 'Igual a la otra.'],
    ],
    error: {
      titulo: 'Confundir 220 Ω con 22 kΩ',
      texto: 'Rojo-rojo-café es 220 Ω, pero rojo-rojo-naranja es 22 000 Ω (22 kΩ): con esa el LED casi no prende. Lee las bandas empezando por el lado contrario a la banda dorada.',
    },
    letreros: [
      { pin: 'a', texto: 'Patita (sin polaridad)', d: [-6, -3, 0] },
      { pin: 'b', texto: 'Patita', d: [6, -3, 0] },
    ],
    probar: 'Cambiar valor',
    foto: {
      archivo: 'File:220 ohms 5% axial resistor.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9b/220_ohms_5%25_axial_resistor.jpg/960px-220_ohms_5%25_axial_resistor.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:220_ohms_5%25_axial_resistor.jpg',
      autor: 'oomlout',
      licencia: 'CC BY-SA 2.0',
      alt: 'Foto de una resistencia de 220 ohms con bandas roja, roja, café y dorada.',
    },
  },
  {
    id: 'boton',
    modelo: 'boton',
    nombre: 'Botón',
    tambien: 'Push button, pulsador',
    sirve: 'Une dos partes del circuito solo mientras lo presionas. Sirve para darle órdenes al Arduino: encender, cambiar de modo, contar.',
    conecta: [
      'Colócalo cruzando el canal central de la protoboard.',
      'Un lado va al pin del Arduino y el otro a GND.',
      'En el programa usa pinMode(pin, INPUT_PULLUP): el pin lee LOW cuando presionas.',
    ],
    patitas: [
      ['A y A', 'Estas dos patitas siempre están unidas por dentro.'],
      ['B y B', 'Estas dos también están unidas por dentro.'],
      ['Al presionar', 'El lado A se une con el lado B.'],
    ],
    error: {
      titulo: 'Ponerlo girado',
      texto: 'Si lo giras 90°, usas dos patitas que ya están unidas por dentro y el Arduino cree que siempre está presionado. También falla si el pin queda "al aire": usa INPUT_PULLUP o una resistencia de 10 kΩ.',
    },
    letreros: [
      { pin: 'a1', texto: 'A', d: [-5, -2, -4] },
      { pin: 'a2', texto: 'A', d: [-5, -7, 4] },
      { pin: 'b1', texto: 'B', d: [5, -2, -4] },
      { pin: 'b2', texto: 'B', d: [5, -7, 4] },
    ],
    probar: 'Presionar',
    foto: {
      archivo: 'File:Tactile switch disassembled.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Tactile_switch_disassembled.jpg/960px-Tactile_switch_disassembled.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:Tactile_switch_disassembled.jpg',
      autor: 'Pabloab',
      licencia: 'CC BY-SA 4.0',
      alt: 'Foto de un botón de 4 patitas completo y otro desarmado, con sus piezas: la laminita de metal que hace contacto, el émbolo y la tapa.',
    },
  },
  {
    id: 'potenciometro',
    modelo: 'potenciometro',
    nombre: 'Potenciómetro',
    tambien: 'Resistencia variable, perilla',
    sirve: 'Es una resistencia que cambia al girar la perilla. Con él le das al Arduino un valor que tú controlas, como el volumen de una bocina o el brillo de un LED.',
    conecta: [
      'Una patita de los extremos va a 5 V y la otra a GND.',
      'La patita del centro va a una entrada analógica, por ejemplo A0.',
      'analogRead(A0) da un número de 0 a 1023 según la posición de la perilla.',
    ],
    patitas: [
      ['Extremo', 'Va a GND (o a 5 V).'],
      ['Centro (cursor)', 'Da el voltaje que cambia. Va a A0.'],
      ['Extremo', 'Va a 5 V (o a GND).'],
    ],
    error: {
      titulo: 'Conectar 5 V en la patita del centro',
      texto: 'Si el centro va a 5 V y un extremo a GND, al girar la perilla hasta el tope haces un corto: el potenciómetro se calienta. El centro siempre va a la entrada analógica.',
    },
    letreros: [
      { pin: 'izquierda', texto: 'Extremo (GND)', d: [-8, -2, 0] },
      { pin: 'centro', texto: 'Centro → A0', d: [0, -7, 5] },
      { pin: 'derecha', texto: 'Extremo (5 V)', d: [8, -12, 0] },
    ],
    probar: 'Girar perilla',
    foto: {
      archivo: 'File:10k Ohm Breadboard Compatible Potentiometer.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/10k_Ohm_Breadboard_Compatible_Potentiometer.jpg/960px-10k_Ohm_Breadboard_Compatible_Potentiometer.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:10k_Ohm_Breadboard_Compatible_Potentiometer.jpg',
      autor: 'oomlout',
      licencia: 'CC BY-SA 2.0',
      alt: 'Foto de un potenciómetro azul con perilla blanca y tres patitas para protoboard.',
    },
  },
  {
    id: 'buzzer',
    modelo: 'buzzer',
    nombre: 'Buzzer',
    tambien: 'Zumbador, chicharra',
    sirve: 'Hace un sonido. El buzzer activo suena solo con darle voltaje; el pasivo necesita que el Arduino le mande una nota con tone().',
    conecta: [
      'La patita larga (+) va al pin del Arduino.',
      'La patita corta (−) va a GND.',
      'Activo: digitalWrite(pin, HIGH) y suena. Pasivo: tone(pin, 440) toca la nota La.',
    ],
    patitas: [
      ['Positivo (+)', 'La patita larga. Arriba del buzzer hay un signo +.'],
      ['Negativo (−)', 'La patita corta.'],
    ],
    error: {
      titulo: 'Confundir el activo con el pasivo',
      texto: 'Por fuera se ven casi iguales. Pista: el activo suele traer una calcomanía arriba y por abajo está cerrado con resina negra; el pasivo deja ver la plaquita verde. Si con HIGH no suena, probablemente es pasivo: usa tone().',
    },
    letreros: [
      { pin: 'positivo', texto: '+ · larga', d: [8, -2, 0] },
      { pin: 'negativo', texto: '− · corta', d: [-8, -2, 0] },
    ],
    probar: 'Hacer sonar',
    foto: {
      archivo: 'File:Electromagnetic buzzer 02.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Electromagnetic_buzzer_02.jpg/960px-Electromagnetic_buzzer_02.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:Electromagnetic_buzzer_02.jpg',
      autor: 'jdx',
      licencia: 'CC BY-SA 3.0',
      alt: 'Foto de dos buzzers negros de 12 mm; uno muestra el signo + junto a su patita.',
    },
  },
  {
    id: 'ldr',
    modelo: 'ldr',
    nombre: 'Fotorresistencia (LDR)',
    tambien: 'LDR, fotocelda',
    sirve: 'Es una resistencia que cambia con la luz: con mucha luz su resistencia baja y en la oscuridad sube mucho. Sirve para hacer luces que se prenden solas de noche.',
    conecta: [
      'Una patita a 5 V y la otra a A0.',
      'De A0 pon una resistencia de 10 kΩ a GND (esto se llama divisor de voltaje).',
      'analogRead(A0) da un número más alto cuando hay más luz.',
    ],
    patitas: [
      ['Patita 1', 'No tiene polaridad.'],
      ['Patita 2', 'No tiene polaridad.'],
    ],
    error: {
      titulo: 'Olvidar la resistencia de 10 kΩ',
      texto: 'Si conectas la LDR sola entre 5 V y A0, la lectura casi no cambia aunque la tapes. Necesita su compañera de 10 kΩ hacia GND para que el voltaje en A0 cambie con la luz.',
    },
    letreros: [
      { pin: 'a', texto: 'Patita', d: [-7, -2, 0] },
      { pin: 'b', texto: 'Patita', d: [7, -2, 0] },
    ],
    probar: null,
    foto: {
      archivo: 'File:LDR 1480405 6 7 HDR Enhancer 1.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/LDR_1480405_6_7_HDR_Enhancer_1.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:LDR_1480405_6_7_HDR_Enhancer_1.jpg',
      autor: 'Nevit Dilmen',
      licencia: 'CC BY-SA 3.0',
      alt: 'Foto de cerca de una fotorresistencia: un disco con una línea en zigzag y dos patitas.',
    },
  },
  {
    id: 'servo',
    modelo: 'servomotor',
    nombre: 'Servomotor SG90',
    tambien: 'Servo, micro servo',
    sirve: 'Es un motor que gira a la posición exacta que le pidas, de 0° a 180°. Sirve para barreras, brazos robóticos y compuertas.',
    conecta: [
      'Cable café → GND.',
      'Cable rojo → 5 V.',
      'Cable naranja (señal) → un pin digital, por ejemplo el 9. En el código usa la biblioteca Servo.',
    ],
    patitas: [
      ['Café', 'Tierra (GND).'],
      ['Rojo', 'Alimentación de 5 V.'],
      ['Naranja', 'Señal: le dice al servo a qué ángulo ir.'],
    ],
    error: {
      titulo: 'Girar el brazo con la mano',
      texto: 'Por dentro tiene engranes de plástico muy pequeños. Si fuerzas el brazo, se barren los dientes y el servo ya no gira bien. Muévelo siempre con el programa.',
    },
    letreros: [
      { pin: 'gnd', texto: 'Café: GND', d: [-10, 4, -4] },
      { pin: 'vcc', texto: 'Rojo: 5 V', d: [-10, 11, 0] },
      { pin: 'senal', texto: 'Naranja: señal', d: [-10, 18, 4] },
    ],
    probar: 'Mover brazo',
    foto: {
      archivo: 'File:Tower Pro SG90 micro servo motor.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Tower_Pro_SG90_micro_servo_motor.jpg/960px-Tower_Pro_SG90_micro_servo_motor.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:Tower_Pro_SG90_micro_servo_motor.jpg',
      autor: 'Suyash Dwivedi',
      licencia: 'CC BY-SA 4.0',
      alt: 'Foto de un servomotor pequeño azul con su cable café, rojo y naranja.',
    },
  },
  {
    id: 'ultrasonico',
    modelo: 'sensorUltrasonico',
    nombre: 'Sensor ultrasónico HC-SR04',
    tambien: 'Sensor de distancia',
    sirve: 'Mide la distancia a un objeto, de 2 cm a unos 4 m. Uno de sus "ojos" lanza un sonido que no oímos (ultrasonido) y el otro escucha el eco, como los murciélagos.',
    conecta: [
      'VCC → 5 V y GND → GND.',
      'TRIG → un pin digital (lanza el sonido).',
      'ECHO → otro pin digital (avisa cuando regresa el eco).',
      'Con ESP32, ECHO necesita un divisor de voltaje porque el ESP32 trabaja con 3.3 V.',
    ],
    patitas: [
      ['VCC', 'Alimentación de 5 V.'],
      ['TRIG', 'Disparo: el Arduino le pide que lance el sonido.'],
      ['ECHO', 'Eco: se queda en HIGH el tiempo que tardó el sonido en ir y volver.'],
      ['GND', 'Tierra.'],
    ],
    error: {
      titulo: 'Olvidar dividir entre 2',
      texto: 'El sonido va hasta el objeto y regresa, así que recorre el doble de la distancia. La fórmula es: distancia (cm) = tiempo (µs) × 0.0343 ÷ 2. Si no divides entre 2, te sale el doble.',
    },
    letreros: [
      { pin: 'VCC', texto: 'VCC', d: [-9, -6, -4] },
      { pin: 'TRIG', texto: 'TRIG', d: [-3, -10, -4] },
      { pin: 'ECHO', texto: 'ECHO', d: [3, -14, -4] },
      { pin: 'GND', texto: 'GND', d: [9, -18, -4] },
    ],
    probar: null,
    foto: {
      archivo: 'File:HC SR04 Ultrasonic Module.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/HC_SR04_Ultrasonic_Module.jpg/960px-HC_SR04_Ultrasonic_Module.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:HC_SR04_Ultrasonic_Module.jpg',
      autor: 'Suyash Dwivedi',
      licencia: 'CC BY-SA 4.0',
      alt: 'Foto del sensor ultrasónico HC-SR04: placa azul con dos cilindros plateados y cuatro pines.',
    },
  },
  {
    id: 'protoboard',
    modelo: 'protoboard',
    nombre: 'Protoboard',
    tambien: 'Tablilla de prototipos, breadboard',
    sirve: 'Sirve para armar circuitos sin soldar: metes las patitas en los agujeros y por dentro hay laminitas de metal que unen unos agujeros con otros.',
    conecta: [
      'Cada columna de 5 agujeros (a–e) está unida por dentro; lo mismo la de f–j.',
      'El canal del centro separa la parte de arriba de la de abajo.',
      'Las líneas largas de los bordes (rieles) son para la alimentación: rojo = +, azul = −.',
    ],
    patitas: [
      ['Columna a–e', 'Los 5 agujeros de una columna están unidos.'],
      ['Canal central', 'Separa: a–e no está unido con f–j.'],
      ['Riel + y riel −', 'Toda la línea está unida a lo largo.'],
    ],
    error: {
      titulo: 'Poner las dos patitas en la misma columna',
      texto: 'Si las dos patitas de un LED quedan en la misma columna, están unidas por la laminita de metal: la corriente se va por ahí y el LED no prende. Cada patita debe ir en una columna distinta.',
    },
    letreros: [
      { hoyo: ['sup+', 3], texto: 'Riel + (rojo)', d: [0, 6, -6] },
      { hoyo: ['sup-', 10], texto: 'Riel − (azul)', d: [0, 13, -6] },
      { hoyo: ['a', 20], texto: 'Columna a–e: unidos', d: [0, 20, -4] },
      { hoyo: ['f', 26], texto: 'Columna f–j: unidos', d: [0, 27, 4] },
    ],
    probar: null,
    foto: {
      archivo: 'File:400 points breadboard.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/73/400_points_breadboard.jpg/960px-400_points_breadboard.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:400_points_breadboard.jpg',
      autor: 'oomlout',
      licencia: 'CC BY-SA 2.0',
      alt: 'Foto de una protoboard blanca de 400 puntos con líneas roja y azul en los bordes.',
    },
  },
  {
    id: 'cable',
    modelo: 'cable',
    nombre: 'Cables dupont',
    tambien: 'Jumpers, cables de conexión',
    sirve: 'Llevan la corriente y las señales de un lugar a otro: del Arduino a la protoboard o entre dos puntos de la protoboard.',
    conecta: [
      'Macho–macho: de la protoboard al Arduino.',
      'Macho–hembra: de la protoboard o el Arduino a un sensor con pines.',
      'Usa colores con orden: rojo para +, negro o café para GND. Así encuentras errores más rápido.',
    ],
    patitas: [
      ['Punta macho', 'Tiene un pin que se mete en el agujero.'],
      ['Punta hembra', 'Tiene un agujero donde entra un pin.'],
    ],
    error: {
      titulo: 'Un cable roto por dentro',
      texto: 'Por fuera se ve bien, pero el alambre se rompió por dentro y el circuito no funciona. Si todo parece bien conectado, revisa el cable con la prueba de continuidad del multímetro o cámbialo.',
    },
    letreros: [],
    probar: null,
    foto: {
      archivo: 'File:A few Jumper Wires.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5c/A_few_Jumper_Wires.jpg/960px-A_few_Jumper_Wires.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:A_few_Jumper_Wires.jpg',
      autor: 'oomlout',
      licencia: 'CC BY-SA 2.0',
      alt: 'Foto de varios cables de conexión de colores con puntas macho.',
    },
  },
  {
    id: 'arduino',
    modelo: 'arduinoUno',
    nombre: 'Arduino UNO',
    tambien: 'Placa de desarrollo, microcontrolador',
    sirve: 'Es una pequeña computadora que ejecuta el programa que tú escribes. Lee botones y sensores y controla LEDs, buzzers y motores.',
    conecta: [
      'Se conecta a la computadora con un cable USB (también le da corriente).',
      'Pines 0 a 13: digitales (HIGH o LOW). Los marcados con ~ (3, 5, 6, 9, 10, 11) dan PWM.',
      'Pines A0 a A5: entradas analógicas (0 a 1023).',
      'Corriente: 5V, 3.3V y GND. Trabaja con 5 V.',
    ],
    patitas: [
      ['D0–D13', 'Entradas y salidas digitales. El pin 13 tiene el LED "L" de la placa.'],
      ['A0–A5', 'Entradas analógicas para sensores y potenciómetros.'],
      ['5V y 3.3V', 'Salidas de alimentación para tus circuitos.'],
      ['GND', 'Tierra: el negativo de todo el circuito.'],
      ['VIN', 'Entrada de 7 a 12 V si usas eliminador en lugar del USB.'],
    ],
    error: {
      titulo: 'Usar los pines 0 y 1',
      texto: 'Los pines 0 (RX) y 1 (TX) los usa el USB para cargar el programa. Si conectas algo ahí, puede fallar la carga o el monitor serie. Empieza a usar pines desde el 2. Y nunca unas 5V con GND directo: es un corto.',
    },
    letreros: [
      { pin: 'D13', texto: 'D13 (LED L)', d: [0, 10, -5] },
      { pin: 'GND', texto: 'GND', d: [-3, 19, -5] },
      { pin: '5V', texto: '5V', d: [-2, 10, 5] },
      { pin: 'A0', texto: 'A0', d: [2, 19, 5] },
    ],
    probar: 'Parpadear LED L',
    foto: {
      archivo: 'File:Arduino Uno - R3.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/3/38/Arduino_Uno_-_R3.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:Arduino_Uno_-_R3.jpg',
      autor: 'SparkFun Electronics',
      licencia: 'CC BY 2.0',
      alt: 'Foto de una placa Arduino UNO azul vista desde arriba en diagonal.',
    },
  },
  {
    id: 'esp32',
    modelo: 'esp32DevKit',
    nombre: 'ESP32 DevKit',
    tambien: 'ESP32, placa WiFi',
    sirve: 'Es como un Arduino más rápido que además trae WiFi y Bluetooth. Con él puedes controlar cosas desde el celular o mandar datos a una página web.',
    conecta: [
      'Se conecta a la computadora con un cable USB.',
      'Trabaja con 3.3 V: sus pines dan y aceptan máximo 3.3 V.',
      'Los pines se llaman GPIO con un número (por ejemplo GPIO 2 = "D2" en la placa).',
      'Cabe en la protoboard dejando una fila libre de cada lado.',
    ],
    patitas: [
      ['GPIO (D2, D4, D5…)', 'Entradas y salidas. El GPIO 2 tiene el LED azul de la placa.'],
      ['3V3', 'Salida de 3.3 V para sensores.'],
      ['VIN', 'Recibe 5 V (con USB conectado, aquí hay unos 5 V).'],
      ['GND', 'Tierra.'],
      ['EN y BOOT', 'Botones: EN reinicia; BOOT se presiona si la carga del programa no conecta.'],
    ],
    error: {
      titulo: 'Meterle 5 V a un pin',
      texto: 'Los pines del ESP32 trabajan con 3.3 V. Si le llega una señal de 5 V (por ejemplo, el ECHO del sensor ultrasónico) puedes dañarlo. Usa un divisor de voltaje. Además, los GPIO 34, 35, 36 (VP) y 39 (VN) solo sirven como entrada.',
    },
    letreros: [
      { pin: 'D2', texto: 'GPIO 2 (LED azul)', d: [0, 17, 5] },
      { pin: '3V3', texto: '3V3', d: [-3, 25, 5] },
      { pin: 'GND', texto: 'GND', d: [0, 17, -5] },
      { pin: 'VIN', texto: 'VIN (5 V)', d: [-3, 25, -5] },
    ],
    probar: 'Parpadear LED azul',
    foto: {
      archivo: 'File:ESP32 Dev Board.jpg',
      url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/ESP32_Dev_Board.jpg/960px-ESP32_Dev_Board.jpg',
      pagina: 'https://commons.wikimedia.org/wiki/File:ESP32_Dev_Board.jpg',
      autor: 'Edwiyanto',
      licencia: 'CC BY-SA 4.0',
      alt: 'Foto de una placa ESP32 de color negro montada en una protoboard.',
    },
  },
];
