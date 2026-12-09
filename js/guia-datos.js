// ==========================================================
// Datos de la Guía para el maestro (guia.html y GUIA_MAESTRO.md).
// El objetivo, el tiempo y el material salen solos de cada práctica (js/practicas/<id>.js);
// aquí van la relación con el programa, lo que se aprende de programación y notas para el maestro.
//
// Contenidos de Tecnología del Programa sintético de la Fase 6 (Plan de estudio 2022, SEP),
// campo formativo "De lo Humano y lo Comunitario". Son los mismos 8 para 1°, 2° y 3°.
// La relación es una SUGERENCIA: el maestro la ajusta a su programa analítico.
// ==========================================================

export const CONTENIDOS = [
  'Herramientas, máquinas e instrumentos, como extensión corporal, en la satisfacción continua de intereses y necesidades humanas.',
  'Materiales, procesos técnicos y comunidad.',
  'Usos e implicaciones de la energía en los procesos técnicos.',
  'Factores que inciden en los procesos técnicos.',
  'Procesos técnicos.',
  'Comunicación y representación técnica.',
  'Pensamiento estratégico y creativo en la resolución de problemas.',
  'Evaluación de sistemas tecnológicos.',
];
/** Nombre corto de cada contenido (para tablas). */
export const CORTOS = ['Herramientas e instrumentos', 'Materiales y comunidad', 'Energía', 'Factores', 'Procesos técnicos', 'Comunicación y representación', 'Resolución de problemas', 'Evaluación'];

export const FUENTES = [
  { texto: 'SEP. Programa sintético de la Fase 6 (secundaria), Plan de estudio 2022.', url: 'https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/7.pdf' },
  { texto: 'SEP. Énfasis de la disciplina de Tecnología (catálogo de énfasis de secundarias generales y técnicas).', url: 'https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/08/b7.pdf' },
];
export const ENFASIS = 'En el catálogo de énfasis de Tecnología para secundarias técnicas, estas prácticas encajan sobre todo en "Electrónica, comunicación y sistemas de control" y "Programación y control de sistemas".';

/** Módulos básicos (antes de las prácticas). Índices de CONTENIDOS empiezan en 0. */
export const MODULOS = [
  { id: 'banco', titulo: 'Banco de componentes', pagina: 'banco.html', tiempo: '30–50 min', contenidos: [0, 1, 5],
    aprende: 'Nombre, función, patitas y error común de cada componente; fotos reales.',
    nota: 'Úselo como "catálogo" al inicio y cada vez que aparezca un componente nuevo. Funciona bien con el proyector (botón "Modo proyector").' },
  { id: 'protoboard', titulo: 'La protoboard por dentro', pagina: 'protoboard.html', tiempo: '30 min', contenidos: [0, 5],
    aprende: 'Qué agujeros están unidos por dentro; ejercicio "¿están conectados?".',
    nota: 'Es la causa número uno de circuitos que "no funcionan". Vale la pena hacer el ejercicio completo antes de A1.' },
  { id: 'resistencias', titulo: 'Código de colores', pagina: 'resistencias.html', tiempo: '30–50 min', contenidos: [1, 5],
    aprende: 'Leer el valor de una resistencia por sus bandas y al revés.',
    nota: 'Combine con resistencias reales: que los alumnos lean una y la comprueben con el multímetro.' },
  { id: 'ohm', titulo: 'Ley de Ohm y multímetro', pagina: 'ohm.html', tiempo: '50 min', contenidos: [0, 2, 7],
    aprende: 'Relación entre voltaje, corriente y resistencia; medir con el multímetro; por qué el LED lleva resistencia.',
    nota: 'Antes de las prácticas de Arduino. El LED virtual se "quema" sin resistencia: sirve para discutir seguridad sin dañar material.' },
  { id: 'editor', titulo: 'Programa tú mismo (editor de código)', pagina: 'editor.html?p=a1', tiempo: '20–40 min', contenidos: [4, 5, 6],
    aprende: 'Escribir y cambiar el código de 31 prácticas (todas las de Arduino y robótica, y las del ESP32 que no usan WiFi ni Bluetooth): A1 a A5 (LED, semáforo, botón, potenciómetro y buzzer), A6 (LDR), A7 (servomotor), A8 (sensor ultrasónico), A9 (LED RGB), A10 (mini piano), A11 (motor), A12 (LM35), A13 (motor paso a paso), A14 (planta con pantalla OLED), A15 (sensor de fuerza), A16 (alarma de estacionamiento), A17 (sensor de movimiento PIR), A18 (pantalla LCD), A19 (joystick), A20 (control remoto), A21 (cerradura con teclado), A22 (relevador), R1 (puente H), R2 (carrito), R3 (carrito que evita obstáculos) y R4 (seguidor de línea), más E1 (parpadeo), E2 (sensor táctil), E3 (DHT11), E4 (clima en la OLED) y E8 (servo con PWM) con el ESP32, leer mensajes de error (línea y causa) y probar ideas sin material: tiempos, variables, for, if, map, tone, Serial.println y arreglos (int luces[] = {12, 11, 10};).',
    nota: 'Úselo después de cada una de esas prácticas (en la práctica, botón "✎ Cambiar este código y ejecutarlo"), o como tarea en el celular; botones, perillas, luz, temperatura, fuerza, distancia, movimiento, la palanca del joystick, el control remoto y el teclado 4x4 se manejan en pantalla. Interpreta el código en el navegador (no compila): entiende lo básico del lenguaje y arreglos de una dimensión y las bibliotecas Servo.h, Stepper.h, DHT.h, las de las pantallas OLED y LCD, la del control remoto y la del teclado (otras bibliotecas, WiFi, Bluetooth y String todavía no). Pida que cada alumno resuelva las "Ideas para probar"; buenas para discutir: el aviso al borrar pinMode (A1), salirse del arreglo con i <= 3 (A2), el pin "al aire" con INPUT (A3 y A10), analogWrite fuera de 0 a 255 (A9), el error de 5 / 1024 con enteros (A12) y, en E1, por qué en el ESP32 30000 + 10000 sí da 40000 y qué pasa con el GPIO 34; en E8, qué pasa al cambiar la frecuencia sin cambiar el periodo; en E3, por qué medir cada medio segundo no da números nuevos y qué sale con DHT22; en A14, por qué sin display() no se ve nada y qué pasa con la dirección 0x3D; en A13, por qué 90 * 2048 no cabe en un int; en A7, qué hace write(200) y por qué sin attach el servo no se mueve, y en A8 y A16, qué pasa si falta la orden de 10 µs en TRIG o si pulseIn escucha el pin equivocado (la alarma dice "lejos" aunque la pared esté cerca); en A17, por qué la alarma suena sola si se borra la cuenta regresiva del setup; en A18, qué letra se queda pegada sin los espacios y qué sale con "°" o con acentos; en A19, por qué el cuadro camina solo si se achica la zona muerta (x < 510); en A20, qué pasa sin resume() o sin ignorar las repeticiones; en A21, qué tecla sale con los pines de las filas al revés.' },
  { id: 'esp32', titulo: 'Conoce el ESP32', pagina: 'esp32.html', tiempo: '50 min', contenidos: [0, 4, 5],
    aprende: 'Pines del ESP32, diferencias con el UNO (3.3 V, WiFi, Bluetooth) e instalación en el IDE.',
    nota: 'Instale el soporte del ESP32 en las computadoras antes de la clase: la descarga es grande y tarda.' },
  { id: 'retos', titulo: 'Retos (modo examen)', pagina: 'retos.html', tiempo: '20–30 min', contenidos: [6, 7],
    aprende: 'Examen de opción múltiple con calificación y "Encuentra el error" en circuitos 3D.',
    nota: 'Útil como evaluación diagnóstica o de cierre. El avance se guarda solo en el dispositivo del alumno: pida captura de pantalla de la calificación si la necesita.' },
];

/** Por práctica: contenidos relacionados, qué se aprende de programación/electrónica y nota para el maestro. */
export const PRACTICAS_GUIA = {
  a1: { contenidos: [0, 4, 5], aprende: 'Estructura setup/loop, pinMode, digitalWrite, delay. LED con resistencia en la protoboard.',
    nota: 'Revise la polaridad del LED en cada equipo: es el error más común. Si el LED externo no prende pero el "L" de la placa sí, el problema está en la protoboard.' },
  a2: { contenidos: [4, 5, 6], aprende: 'Varias salidas, constantes con nombre y ciclo for (parpadeo del verde).',
    nota: 'Buena práctica para relacionar con un sistema real de la comunidad (el semáforo de la esquina) y sus tiempos.' },
  a3: { contenidos: [0, 4, 6], aprende: 'Entradas digitales: digitalRead, INPUT_PULLUP e if/else.',
    nota: 'El botón debe cruzar el canal central de la protoboard. Explique que con INPUT_PULLUP presionado = LOW.' },
  a4: { contenidos: [0, 2, 4], aprende: 'Entrada analógica (analogRead 0–1023), salida PWM (analogWrite 0–255) y map.',
    nota: 'El LED debe ir en un pin con ~ (aquí el 9). La gráfica PWM de la simulación ayuda a explicar el "prendido una parte del tiempo".' },
  a5: { contenidos: [0, 4, 6], aprende: 'tone() y noTone(); frecuencia y sonido.',
    nota: 'Pida silencio y volumen bajo: 15 buzzers a la vez son ruidosos. Con buzzer activo la sirena suena distinto (vea la ficha del banco).' },
  a6: { contenidos: [2, 3, 4], aprende: 'Divisor de voltaje con LDR, umbral y decisión con if (sistema automático).',
    nota: 'Relacione con el alumbrado público automático. Cada salón tiene distinta luz: que cada equipo ajuste su UMBRAL con el monitor serie.' },
  a7: { contenidos: [0, 4, 5], aprende: 'Bibliotecas (#include), objetos (Servo) y ángulos con write.',
    nota: 'Si varios servos se mueven a la vez, el USB puede quedarse corto: un servo por Arduino.' },
  a8: { contenidos: [0, 2, 7], aprende: 'Sensor ultrasónico, pulseIn, variables long y float, fórmula con la velocidad del sonido.',
    nota: 'Compare la medida con una regla real: es una buena actividad de evaluación del instrumento (precisión).' },
  a9: { contenidos: [4, 5, 6], aprende: 'Tres salidas PWM y una función propia con parámetros: color(r, g, b).',
    nota: 'Revise si sus LEDs RGB son de cátodo común (la práctica) o de ánodo común: el último paso explica el cambio.' },
  a10: { contenidos: [4, 6, 1], aprende: 'Varias entradas, else if y una variable para recordar la nota anterior.',
    nota: 'Puede ligarse con Artes (escala musical). Pregunte qué pasa si se presionan dos teclas: gana la primera del if.' },
  a11: { contenidos: [0, 2, 3], aprende: 'Transistor como llave (TIP120), diodo de protección y velocidad con PWM.',
    nota: 'Revise la franja del diodo ANTES de conectar el USB (al revés hace un corto). Si el Arduino se reinicia, use un portapilas de 4 AA para el motor con GND común. Cuidado con la hélice.' },
  a12: { contenidos: [0, 2, 7], aprende: 'Variables float, conversión lectura → volts → grados, Serial.print con decimales.',
    nota: 'Se eligió el LM35 por ser el más fácil de conseguir en México. Si un LM35 se calienta al tocarlo, está al revés: desconectar de inmediato.' },
  a13: { contenidos: [0, 4, 5], aprende: 'Motor paso a paso, biblioteca Stepper, pasos exactos, signo para el sentido y ciclo for.',
    nota: 'El orden de pines 8, 10, 9, 11 en el código es a propósito (si no, el motor solo vibra). El motor y el driver casi siempre vienen juntos.' },
  a14: { contenidos: [1, 3, 6], aprende: 'Calibración de un sensor, map con escala invertida, constrain, pantalla OLED por I2C y la macro F().',
    nota: 'Proyecto que conecta con la comunidad (huertos, plantas del salón). Cuide que el agua no llegue al Arduino ni a la protoboard. Instalar antes las bibliotecas Adafruit SSD1306 y GFX.' },
  a15: { contenidos: [0, 4, 7], aprende: 'Sensor de fuerza en divisor de voltaje y tres if separados (barra de LEDs).',
    nota: 'El FSR no es una báscula: sirve para comparar "poco o mucho". No doblar la película junto a las patitas.' },
  a16: { contenidos: [6, 7, 4], aprende: 'Proyecto integrador: funciones que regresan un valor (return), funciones con parámetros, else if por zonas y tone con duración.',
    nota: 'Sirve como proyecto de cierre del bloque de Arduino: pida que cada equipo explique un sistema real parecido (sensores de reversa) y proponga una mejora.' },
  a17: { contenidos: [0, 4, 7], aprende: 'Sensor de movimiento PIR (infrarrojo pasivo), salida digital de 3.3 V, tiempo de calentamiento, for que cuenta hacia atrás y detectar cambios con una variable "anterior".',
    nota: 'Relacione con las luces y alarmas automáticas de la comunidad. Pida que ajusten antes la perilla T al mínimo (a la izquierda) o esperarán minutos entre pruebas. Con 15 sensores en un salón todos se activan entre sí: que cada equipo apunte su cúpula hacia una pared. Vale la pena discutir qué no detecta (una persona quieta, algo detrás de un vidrio).' },
  a18: { contenidos: [5, 0, 4], aprende: 'Pantalla LCD 16x2 por I2C (dirección, init, backlight, setCursor, print), columnas y filas desde 0, tapar con espacios y la tabla de letras de la pantalla ((char)223 para °).',
    nota: 'Instale antes la biblioteca "LiquidCrystal I2C" de Frank de Brabander. Casi todas las fallas son de contraste (perilla azul de atrás) o de dirección (0x27 o 0x3F): si con el contraste bien ajustado solo salen cuadritos, que prueben 0x3F. La pantalla no tiene acentos ni ñ.' },
  a19: { contenidos: [0, 6, 5], aprende: 'Joystick de 2 ejes (dos potenciómetros y un botón), leer dos entradas analógicas y una digital, zona muerta, el operador && ("y"), variables que guardan una posición y dibujar en la pantalla LCD borrando y volviendo a escribir.',
    nota: 'Reutiliza la pantalla de A18 (instale la biblioteca "LiquidCrystal I2C"). Pida que primero miren el monitor serie sin tocar la palanca: casi nunca da 512 exacto y eso explica la zona muerta. Si el cuadro se mueve al revés, el joystick está girado: no es error del programa. Relacione con los controles de videojuegos, grúas y sillas de ruedas eléctricas.' },
  a20: { contenidos: [5, 0, 7], aprende: 'Comunicación con luz infrarroja (códigos de un control remoto), biblioteca IRremote, números en hexadecimal (0x45 y HEX), el operador ! para cambiar de LOW a HIGH, else if y cómo ignorar las repeticiones de una tecla presionada.',
    nota: 'Instale antes la biblioteca "IRremote" (de Armin Joachimsmeyer, versión 4; los programas viejos de internet son de la versión 2 y con la 4 dan errores o avisos). Los controles de los kits son casi todos iguales, pero vale la pena que cada equipo lea en el monitor serie los códigos de su control (o del de su TV) y los cambie en el programa: es la parte más formativa. Con varios equipos apuntando a la vez, un control puede activar el circuito de otro equipo. Dato curioso: con la cámara de muchos celulares se ve la luz del control (morada).' },
  a21: { contenidos: [6, 7, 4], aprende: 'Teclado matricial (filas y columnas), biblioteca Keypad, el tipo char y las comillas sencillas, una tabla de 4 × 4, comparar letra por letra con un texto (clave[posicion]), los operadores && y ||, bool y funciones propias.',
    nota: 'Instale antes la biblioteca "Keypad" (de Mark Stanley y Alexander Brevig). La falla más común es el orden de los 8 cables: si salen teclas cambiadas, que revisen filas y columnas antes de tocar el programa. Buen momento para hablar de seguridad (por qué no se muestra la clave, por qué bloquear después de varios intentos) y de cerraduras y cajeros reales.' },
  a22: { contenidos: [2, 0, 7], aprende: 'Relevador: un interruptor movido por un electroimán que separa el circuito de control (Arduino) del de potencia (motor con su pila); contactos COM, NO y NC; módulos que se activan con HIGH o con LOW; detectar cuando se presiona un botón.',
    nota: 'SEGURIDAD: solo con pilas o eliminador de 5 a 12 V. Aunque el relevador diga 250 VAC, nunca se conecta a 127 V en el salón (soldaduras expuestas, protoboard y cables de prácticas). Vale la pena decirlo en voz alta y pedir que lo escriban. Revise si sus módulos son de nivel alto o bajo ("low level trigger"): con los de nivel bajo el motor arranca solo al encender. Relacione con el arranque de bombas, portones y luces automáticas, que en la vida real instala un electricista.' },
  r1: { contenidos: [2, 4, 5], aprende: 'Puente H: 4 interruptores en forma de H que cambian el sentido de la corriente y así el giro del motor; módulo L298N (ENA para la velocidad con PWM, IN1 e IN2 para la dirección); GND común entre dos fuentes de energía; funciones propias con parámetros (adelante, atras, alto) que se reutilizan en el carrito.',
    nota: 'Antes de clase revise los módulos: hay que QUITAR el puente (jumper) de ENA (si se queda, el pin 5 queda unido a 5 V) y, con 4 pilas AA, también el de 5V-EN (la parte lógica se alimenta del 5V del Arduino). Pida que guarden los puentes en una bolsita. La falla más común es olvidar el GND común: el LED del módulo prende pero el motor no obedece. El chip se calienta un poco: es normal. Con 4 AA el motor recibe unos 4 V (el L298N pierde unos 2 V); si gira muy lento, use pilas nuevas. Se puede relacionar con cómo se mueven los carritos de control remoto, las ventanas eléctricas y las bandas transportadoras.' },
  r2: { contenidos: [4, 6, 0], aprende: 'Armado de un carrito de tracción diferencial (dos motores y una rueda loca): girar en su lugar con las llantas en sentidos contrarios; los dos canales del L298N; funciones con números negativos para la dirección y abs(); constantes para ajustar; fuentes de energía separadas para motores (4 AA) y Arduino (9 V).',
    nota: 'Es la práctica más larga: conviene una sesión para armar el chasis, otra para el cableado y otra para programar y ajustar. Prepare cinta doble cara gruesa y revise que la parte de abajo del Arduino no toque metal. La falla más común es una llanta que gira al revés (se intercambian los dos cables de ese motor) o un tornillo flojo en la bornera. Cada carrito gira distinto: pida que ajusten el tiempo de giro hasta lograr 90° y lo anoten; es un buen ejercicio de medir y corregir. Para el reto del cuadrado se puede marcar el piso con cinta.' },
  r3: { contenidos: [6, 7, 3], aprende: 'Un robot que reacciona a su entorno: medir (sensor ultrasónico), decidir (if con un umbral) y moverse; una función que regresa un número (int medirDistancia() con return); pulseIn con tiempo máximo; distancia con números enteros (tiempo / 58); por qué ir más lento ayuda a reaccionar y los límites del sensor (cono de 30°, paredes inclinadas).',
    nota: 'Que primero comprueben el sensor solo, con el monitor serie y el carrito "de cabeza" (como en A8), y después en el piso. Revise que el sensor apunte derecho: si se inclina hacia abajo mide el piso y el carrito "esquiva" a cada rato. Los obstáculos deben ser más altos que el sensor y de superficie dura (las telas absorben el sonido). Buen tema para discutir: por qué el carrito a veces choca de lado y cómo lo resuelven los robots aspiradora (varios sensores, defensa con interruptores).' },
  r4: { contenidos: [6, 2, 4], aprende: 'Sensores infrarrojos de reflexión (TCRT5000): el blanco refleja la luz infrarroja y el negro la absorbe; salida digital HIGH/LOW calibrada con un potenciómetro; decisiones con 4 casos (if, else if, else) según dos sensores; control "de rebote" que corrige continuamente; velocidad contra precisión.',
    nota: 'La calibración es la parte clave: con el USB conectado, que ajusten el tornillito azul de cada sensor hasta que el LED verde prenda en blanco y se apague en negro, a la altura final (1 cm del piso). La luz del sol tiene mucho infrarrojo: si hay ventanas, la pista puede fallar; mejor en la sombra. Use cinta de aislar mate sobre cartulina o piso claro y curvas de radio grande (20 cm o más). Buen cierre: carreras con tiempo y que cada equipo ajuste VELOCIDAD y GIRO.' },
  e10: { contenidos: [5, 1, 7], aprende: 'Qué es el Internet de las cosas y sus 4 partes (la cosa: sensor o actuador; el cerebro: ESP32; la conexión: WiFi e internet; el servicio: servidor y app); diferencia entre la red de la casa e internet; el servidor como punto de encuentro; vocabulario (WiFi, módem, IP, servidor, nube, protocolo); cuidados de contraseñas, privacidad y seguridad eléctrica.',
    nota: 'Lección sin circuito: funciona bien con el proyector, recorriendo el diagrama paso a paso y preguntando al grupo qué pasa en cada parada. Conviene hacerla después de E5 y E6 (WiFi en la red de la casa) y antes de E11 y E12. El reto (buscar 3 aparatos IoT en su comunidad) sirve como tarea y para hablar de privacidad.' },
  e1: { contenidos: [0, 4, 5], aprende: 'Primer programa en el ESP32: GPIO, LED_BUILTIN (azul) y diferencias con el UNO.',
    nota: 'Si no sube el programa, mantenga presionado BOOT al empezar a cargar. Use un cable USB de datos (algunos solo cargan).' },
  e2: { contenidos: [0, 1, 4], aprende: 'Pines táctiles (touchRead) y umbral.',
    nota: 'El papel aluminio funciona mejor bien pegado y con el cable corto. El umbral cambia según la humedad del ambiente.' },
  e3: { contenidos: [0, 7, 5], aprende: 'Sensor DHT11 con biblioteca, float, isnan y monitor serie a 115200.',
    nota: 'Instalar la biblioteca "DHT sensor library" antes de la clase. El DHT11 mide como máximo cada 2 segundos.' },
  e4: { contenidos: [5, 4, 0], aprende: 'Pantalla OLED por I2C (Wire, Adafruit SSD1306/GFX), coordenadas de pixeles.',
    nota: 'Algunas OLED traen VCC y GND al revés: que lean las letras de su pantalla.' },
  e5: { contenidos: [5, 6, 3], aprende: 'WiFi en modo punto de acceso, servidor web y HTML básico.',
    nota: 'No depende de la red de la escuela: el ESP32 crea su propia red. Cada equipo debe usar un nombre de red distinto.' },
  e6: { contenidos: [5, 7, 3], aprende: 'WiFi en modo estación (red existente), página que se actualiza sola.',
    nota: 'Necesita una red de 2.4 GHz sin página de inicio de sesión (la de casa sirve; vea "Preguntas para Edgar" en la bitácora).' },
  e7: { contenidos: [5, 0, 4], aprende: 'Bluetooth clásico (BluetoothSerial) y lectura de letras.',
    nota: 'La app Serial Bluetooth Terminal es para Android; no funciona con iPhone. Organice equipos con al menos un Android.' },
  e8: { contenidos: [0, 4, 2], aprende: 'PWM con el periférico LEDC: frecuencia, resolución y ancho de pulso.',
    nota: 'Buena para profundizar en qué es PWM. Alimente el servo con 5 V (VIN) y GND común; la señal puede ser de 3.3 V.' },
  e9: { contenidos: [0, 3, 7], aprende: 'Lector RFID por SPI (MFRC522), UID de la tarjeta y comparación.',
    nota: 'El RC522 es de 3.3 V: con 5 V se daña. Abre la discusión sobre usos reales (control de acceso, transporte) y privacidad.' },
};
