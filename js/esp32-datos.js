// ==========================================================
// Datos de la página "Conoce el ESP32" (sin three.js).
// Placa: ESP32 DevKit V1 de 30 pines (DOIT). Los nombres de los pines son
// los del modelo 3D (D34, VP, TX2…); `gpio` es el número que se usa en el código.
// ==========================================================

/** Cada pin: nombre en la placa → número GPIO (null si no es GPIO). */
export const PINES = {
  EN: null, VP: 36, VN: 39, D34: 34, D35: 35, D32: 32, D33: 33, D25: 25, D26: 26, D27: 27,
  D14: 14, D12: 12, D13: 13, GND: null, VIN: null,
  D23: 23, D22: 22, TX0: 1, RX0: 3, D21: 21, D19: 19, D18: 18, D5: 5, TX2: 17, RX2: 16,
  D4: 4, D2: 2, D15: 15, GND2: null, '3V3': null,
};

/** Texto corto para el letrero de un pin en la placa. */
export function nombreCorto(pin) {
  if (pin === 'GND2') return 'GND';
  const g = PINES[pin];
  if (g === null || g === undefined) return pin;
  const enPlaca = pin.startsWith('D') ? '' : `${pin} = `;
  return `${enPlaca}GPIO ${g}`;
}

/**
 * Grupos de pines. `pines` usa los nombres del modelo 3D; `notas` explica cada uno (opcional).
 */
export const GRUPOS = [
  {
    id: 'energia',
    titulo: 'Energía',
    color: 'rojo',
    resumen: 'De aquí sale (o entra) la energía. No son entradas ni salidas.',
    pines: ['3V3', 'VIN', 'GND', 'GND2'],
    notas: {
      '3V3': 'Salida de 3.3 V para sensores pequeños.',
      VIN: 'Con el USB conectado hay unos 5 V. También sirve para alimentar la placa con 5 V.',
      GND: 'Tierra (0 V).',
      GND2: 'Otra tierra: todas las GND están unidas.',
    },
  },
  {
    id: 'libres',
    titulo: 'Para tus proyectos',
    color: 'verde',
    resumen: 'Entradas y salidas sin "trampas": úsalos primero para LEDs, botones, buzzers y servos.',
    pines: ['D4', 'D13', 'D14', 'D16', 'D17', 'D18', 'D19', 'D21', 'D22', 'D23', 'D25', 'D26', 'D27', 'D32', 'D33']
      .map((p) => ({ D16: 'RX2', D17: 'TX2' }[p] || p)),
    notas: {
      D21: 'También es SDA (I2C): la usaremos para la pantalla OLED.',
      D22: 'También es SCL (I2C): la usaremos para la pantalla OLED.',
      D25: 'También puede sacar un voltaje entre 0 y 3.3 V (DAC).',
      D26: 'También puede sacar un voltaje entre 0 y 3.3 V (DAC).',
      RX2: 'Se llama RX2 en la placa, pero en el código es el 16.',
      TX2: 'Se llama TX2 en la placa, pero en el código es el 17.',
    },
  },
  {
    id: 'entrada',
    titulo: 'Solo entrada',
    color: 'azul',
    resumen: 'Sirven para leer (botones, sensores), pero NO pueden encender un LED. Tampoco tienen resistencia interna (INPUT_PULLUP no funciona).',
    pines: ['VP', 'VN', 'D34', 'D35'],
    notas: {
      VP: 'En la placa dice VP; en el código es el 36.',
      VN: 'En la placa dice VN; en el código es el 39.',
    },
  },
  {
    id: 'analogicos',
    titulo: 'Analógicos',
    color: 'morado',
    resumen: 'Con analogRead dan de 0 a 4095 (no de 0 a 1023 como el Arduino UNO). Estos 6 funcionan aunque el WiFi esté encendido; otros (como el 25, 26 y 27) también leen, pero no mientras usas WiFi.',
    pines: ['VP', 'VN', 'D34', 'D35', 'D32', 'D33'],
    notas: {},
  },
  {
    id: 'tactiles',
    titulo: 'Táctiles',
    color: 'naranja',
    resumen: 'Detectan tu dedo sin botón: touchRead(pin) da un número más bajo cuando lo tocas. Los usaremos en la práctica E2.',
    pines: ['D4', 'D2', 'D15', 'D13', 'D12', 'D14', 'D27', 'D33', 'D32'],
    notas: {
      D4: 'T0', D2: 'T2', D15: 'T3', D13: 'T4', D12: 'T5', D14: 'T6', D27: 'T7', D33: 'T8', D32: 'T9',
    },
  },
  {
    id: 'cuidado',
    titulo: 'Con cuidado',
    color: 'amarillo',
    resumen: 'Funcionan, pero tienen un trabajo especial. Si algo falla al subir o al arrancar, revisa que no tengas nada conectado aquí.',
    pines: ['D2', 'D12', 'D5', 'D15', 'TX0', 'RX0', 'EN'],
    notas: {
      D2: 'Tiene el LED azul de la placa. Si está en HIGH al subir el programa, puede no cargar.',
      D12: 'Si está en HIGH al encender, la placa no arranca. Mejor evítalo.',
      D5: 'Se revisa al arrancar: no le conectes nada que lo fuerce a LOW o HIGH en ese momento.',
      D15: 'Se revisa al arrancar: no le conectes nada que lo fuerce a LOW o HIGH en ese momento.',
      TX0: 'Lo usa el USB para el monitor serie y para subir programas. No lo uses.',
      RX0: 'Lo usa el USB para el monitor serie y para subir programas. No lo uses.',
      EN: 'Reinicio (igual que el botón EN). No es un GPIO.',
    },
  },
];

/** Comparación con el Arduino UNO: [tema, Arduino UNO, ESP32, ¿qué significa para ti?] */
export const COMPARACION = [
  ['Voltaje de los pines', '5 V', '3.3 V', 'Nunca le metas 5 V a un pin del ESP32: se puede dañar.'],
  ['Velocidad', '16 MHz', '240 MHz, con 2 núcleos', 'El ESP32 hace las cuentas unas 15 veces más rápido.'],
  ['Memoria para el programa', '32 KB', '4 MB (más de 100 veces más)', 'Caben programas grandes, como una página web.'],
  ['Memoria para variables (RAM)', '2 KB', '520 KB', 'Puedes guardar mucho más texto y datos.'],
  ['WiFi', 'No', 'Sí', 'Puede crear una página web y controlarse desde el celular.'],
  ['Bluetooth', 'No', 'Sí (clásico y BLE)', 'Se conecta a una app del celular sin internet.'],
  ['analogRead', 'De 0 a 1023 (10 bits)', 'De 0 a 4095 (12 bits)', 'Si copias un programa del UNO, cambia los 1023 por 4095.'],
  ['Pines táctiles', 'No', '9', 'Puedes hacer "botones" que se activan con el dedo.'],
  ['Corriente por pin', 'Hasta 20 mA recomendados', 'Hasta 20 mA recomendados', 'Un LED con 220 Ω funciona en los dos; con 3.3 V brilla un poco menos.'],
  ['LED en la placa', 'Pin 13 ("L")', 'GPIO 2 (azul)', 'Para el Blink usa el 2 en lugar del 13.'],
];

/** Pasos para instalar el ESP32 en el IDE de Arduino 2. */
export const INSTALACION = [
  {
    titulo: 'Instala el IDE de Arduino',
    texto: 'Descárgalo gratis de arduino.cc (sección Software). Usa la versión 2.',
  },
  {
    titulo: 'Abre el Gestor de tarjetas',
    texto: 'En la barra de la izquierda, toca el ícono de la placa (el segundo), o ve al menú Herramientas → Placa → Gestor de tarjetas.',
  },
  {
    titulo: 'Busca "esp32" e instala el de Espressif',
    texto: 'Escribe esp32 y elige "esp32 by Espressif Systems" (no "Arduino ESP32 Boards", que es para otras placas). Presiona Instalar y espera: descarga bastante, puede tardar varios minutos.',
  },
  {
    titulo: 'Conecta la placa con un cable USB de datos',
    texto: 'Algunos cables solo cargan y no pasan datos. Si la computadora no detecta la placa, prueba con otro cable.',
  },
  {
    titulo: 'Elige la placa y el puerto',
    texto: 'Menú Herramientas → Placa → esp32 → "DOIT ESP32 DEVKIT V1" (si no aparece, "ESP32 Dev Module" también funciona). Luego Herramientas → Puerto: el que aparece al conectar la placa (COM3, COM4… en Windows).',
  },
  {
    titulo: 'Prueba con el Blink',
    texto: 'Abre Archivo → Ejemplos → 01.Basics → Blink, cambia LED_BUILTIN por 2 y presiona Subir (→). Si el LED azul parpadea, ¡ya quedó! (La práctica E1 lo explica paso a paso).',
  },
];

/** Problemas comunes al subir el programa: [lo que ves, qué hacer]. */
export const PROBLEMAS = [
  ['No aparece ningún puerto', 'Cambia el cable USB por uno de datos. Si sigue igual, instala el driver del chip USB de tu placa: CP210x (de Silicon Labs) o CH340 (lo dice el chip junto al conector USB).'],
  ['"Failed to connect to ESP32" o se queda en "Connecting……"', 'Cuando aparezca "Connecting…", mantén presionado el botón BOOT de la placa hasta que empiece a subir (verás porcentajes).'],
  ['Subió bien, pero no pasa nada', 'Presiona el botón EN para reiniciar la placa. Revisa que el monitor serie tenga 115200 baudios si tu programa usa esa velocidad.'],
  ['No aparece "esp32" en el Gestor de tarjetas', 'Ve a Archivo → Preferencias y en "URLs adicionales de gestor de tarjetas" pega https://espressif.github.io/arduino-esp32/package_esp32_index.json; luego vuelve a buscar.'],
];
