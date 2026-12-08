// ==========================================================
// Práctica A12. Sensor de temperatura LM35: analogRead, conversión a volts y a grados con float,
// y un LED que avisa cuando hace calor.
// Se eligió el LM35 (y no el TMP36) porque es el que más se consigue en México (Steren, tiendas de
// electrónica y kits); el TMP36 casi siempre hay que pedirlo por internet.
// Protoboard (mitad de atrás, filas a–e):
//   LED: pin 13 → a10 · 220 Ω c10–c14 · LED ánodo e14, cátodo e15 · a15 → GND (arriba)
//   LM35 con la cara plana hacia enfrente: VS e20, VOUT e21, GND e22
//   5V → a20 · A0 → a21 · GND (abajo) → a22
// LM35: 10 mV por cada °C (25 °C → 0.25 V). Con 5 V de referencia, cada escalón de analogRead ≈ 0.5 °C.
// ==========================================================

const LED = 13;
const LIMITE = 30; // °C: arriba de esto se prende el LED
const DEDOS = 34;  // temperatura de la piel de los dedos (a eso tiende el sensor si lo aprietas)

// ----------------------------------------------------------
// Modelo térmico sencillo para la simulación: el sensor no cambia de golpe,
// se va acercando poco a poco a la temperatura de lo que lo rodea.
// ----------------------------------------------------------
let tempSensor = null;
let ultimoMs = 0;
let sensor3d = null;

/** Temperatura del sensor (°C) en este momento, según el cuarto y si lo están tocando. */
export function temperaturaSensor(estado, ahora = performance.now()) {
  const cuarto = estado.cuarto ?? 24;
  if (tempSensor === null) { tempSensor = cuarto; ultimoMs = ahora; }
  const dt = Math.max(0, Math.min(2000, ahora - ultimoMs)) / 1000;
  ultimoMs = ahora;
  const meta = estado.tocar ? DEDOS : cuarto;
  const tau = estado.tocar ? 3 : 5; // segundos (en la vida real tarda más; aquí se acelera para verlo)
  tempSensor += (meta - tempSensor) * (1 - Math.exp(-dt / tau));
  if (sensor3d) sensor3d.userData.setCalor((tempSensor - 27) / 7);
  return tempSensor;
}

/** Lo que leería analogRead (de 0 a 1023) con el LM35 a esa temperatura y 5 V de referencia. */
export function lecturaLm35(temperatura, ruido = 0) {
  const volts = Math.max(0, temperatura) / 100; // 10 mV por °C
  return Math.max(0, Math.min(1023, Math.floor((volts / 5) * 1024) + ruido));
}

// Un escalón de "ruido" que cambia cada 0.7 s (como en el circuito real, el último número brinca un poco).
function ruidoActual(ahora = performance.now()) {
  const n = Math.floor(ahora / 700);
  const h = Math.sin(n * 12.9898) * 43758.5453;
  const f = h - Math.floor(h);
  return f < 0.2 ? -1 : f > 0.8 ? 1 : 0;
}

/** Cálculo del programa (igual que en el .ino). */
export const aGrados = (lectura) => ((lectura * 5.0) / 1024.0) * 100.0;

export default {
  id: 'a12',
  editable: true, // se puede programar en editor.html?p=a12
  placa: 'arduino',
  numero: 'A12',
  titulo: 'Sensor de temperatura',
  objetivo: 'Medir la temperatura con un sensor LM35, convertir la lectura a grados Celsius y prender un LED cuando hace calor.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor de temperatura LM35 (LM35DZ, parece un transistor pequeño)', ficha: null },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const r220 = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(r220, 'a', hoyo('c', 10), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI; // ánodo (patita larga) a la izquierda
    M.colocarEn(led, 'anodo', hoyo('e', 14), 3 * MM);

    const sensor = M.lm35();
    M.colocarEn(sensor, 'VS', hoyo('e', 20), 3 * MM);
    sensor3d = sensor;

    return {
      uno, pb, r220, led, sensor,
      cable13: M.cable(pinUno('D13'), hoyo('a', 10), 'naranja', { altura: 16 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('a', 15), 'negro', { altura: 22 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('a', 20), 'rojo', { altura: 24 * MM }),
      cableA0: M.cable(pinUno('A0'), hoyo('a', 21), 'amarillo', { altura: 16 * MM }),
      cableGndSensor: M.cable(pinUno('GND2'), hoyo('a', 22), 'negro', { altura: 10 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el cable USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Arma el LED como en la práctica A1: resistencia de 220 Ω de c10 a c14 y LED con la patita larga (+) en e14 y la corta (−) en e15.', piezas: ['r220', 'led'], nuevo: 'LED y resistencia de 220 Ω' },
    { texto: 'Une el pin 13 con a10 y el GND de arriba con a15. Este LED será la alarma de "hace calor".', piezas: ['cable13', 'cableGnd'], nuevo: 'Pin 13 y GND' },
    { texto: 'Coloca el LM35 con la cara plana (donde están las letras) hacia ti. Sus patitas, de izquierda a derecha, son: + (VS), salida (VOUT) y − (GND). Ponlas en e20, e21 y e22.', piezas: ['sensor'], nuevo: 'LM35: +, salida, −' },
    { texto: 'Une el pin 5V con a20 (la patita + del sensor) y un GND de abajo con a22 (la patita −). Revisa dos veces: si el LM35 queda al revés, se calienta mucho.', piezas: ['cable5v', 'cableGndSensor'], nuevo: '5V y GND al sensor' },
    { texto: 'Une el pin A0 con a21, la patita del centro. Por ahí el sensor "dice" la temperatura con un voltaje.', piezas: ['cableA0'], nuevo: 'Salida → A0' },
    { texto: 'Conecta el USB, sube el programa y abre el monitor serie. Acerca la punta de un dedo al sensor con cuidado: si está muy caliente, desconecta el USB de inmediato (está al revés). Si solo está tibio, apriétalo con los dedos: la temperatura sube poco a poco y, al pasar de 30 °C, se prende el LED.', piezas: [] },
  ],

  codigo: {
    archivo: 'a12_sensor_temperatura.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Usamos el LM35 porque es el sensor de temperatura más fácil de conseguir en México. Su salida da 10 milivolts (0.01 V) por cada grado: a 25 °C entrega 0.25 V. Si tu kit trae un TMP36, se conecta igual, pero la fórmula cambia (lo verás en el último bloque).',
        lineas: [
          ['// Práctica A12: sensor de temperatura LM35', ''],
          ['// LM35 con la cara plana hacia ti: + a 5V, salida a A0, - a GND.', ''],
          ['// LED en el pin 13 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int SENSOR = A0;', 'La salida del LM35 es un voltaje que cambia poco a poco: se lee con una entrada analógica, como el potenciómetro de A4.'],
          ['const int LED = 13;', 'El LED de alarma (también se prende el LED "L" de la placa).'],
          [`const float LIMITE = ${LIMITE.toFixed(1)};  // grados: arriba de esto, "hace calor"`, 'float es una variable que guarda números con punto decimal (como 30.5). Hasta ahora usábamos int, que solo guarda enteros.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', 'El LED es una salida. A0 no necesita pinMode: ya es entrada.'],
          ['  Serial.begin(9600);  // para ver la temperatura', 'Abriremos el monitor serie para leer los grados.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'De número a grados: loop()',
        explicacion: 'Tres pasos: leer el número (0 a 1023), pasarlo a volts y pasar los volts a grados.',
        lineas: [
          ['void loop() {', ''],
          ['  int lectura = analogRead(SENSOR);  // de 0 a 1023', 'Con 25 °C el sensor da 0.25 V y analogRead devuelve más o menos 51.'],
          ['  float voltaje = lectura * 5.0 / 1024.0;  // en volts', 'El Arduino parte sus 5 V en 1024 escalones. Escribimos 5.0 y 1024.0 (con punto) para que haga la división con decimales; con 5 / 1024 (sin punto) el resultado sería 0.'],
          ['  float temperatura = voltaje * 100.0;  // 10 mV por grado', 'Como cada grado son 0.01 V, multiplicamos por 100: 0.25 V × 100 = 25 °C.'],
          ['', ''],
          ['  Serial.print("Lectura: ");', ''],
          ['  Serial.print(lectura);', ''],
          ['  Serial.print("  Temperatura: ");', ''],
          ['  Serial.print(temperatura, 1);  // con 1 decimal', 'El 1 indica cuántos decimales escribir. Fíjate que el número cambia de medio grado en medio grado: cada escalón de analogRead vale unos 0.5 °C.'],
          ['  Serial.println(" C");', 'Escribimos C (de Celsius) sin el símbolo ° para que se vea bien en cualquier monitor serie.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Alarma de calor',
        explicacion: 'Igual que la luz automática de A6, pero ahora comparamos grados en vez de luz.',
        lineas: [
          ['  if (temperatura > LIMITE) {  // ¿hace calor?', '> significa "mayor que". Si pasa de 30 °C, prende el LED.'],
          ['    digitalWrite(LED, HIGH);', ''],
          ['  } else {', ''],
          ['    digitalWrite(LED, LOW);', 'Si no, lo apaga.'],
          ['  }', ''],
          ['  delay(500);  // 2 lecturas por segundo', 'La temperatura cambia despacio: no hace falta medirla más rápido.'],
          ['}', ''],
          ['', ''],
          ['// Si usas un TMP36 en vez del LM35, cambia la fórmula por:', 'El TMP36 da 0.5 V a 0 °C (para poder medir temperaturas bajo cero), por eso hay que restarle 0.5 antes de multiplicar.'],
          ['// float temperatura = (voltaje - 0.5) * 100.0;', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(LED, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      const lectura = A.analogRead(A.A0);
      const temperatura = aGrados(lectura);
      A.Serial.print('Lectura: ');
      A.Serial.print(lectura);
      A.Serial.print('  Temperatura: ');
      A.Serial.print(temperatura.toFixed(1));
      A.Serial.println(' C');
      if (temperatura > LIMITE) A.digitalWrite(LED, A.HIGH);
      else A.digitalWrite(LED, A.LOW);
      yield A.delay(500);
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar" y mira el monitor serie. Mantén presionado el botón para apretar el sensor con los dedos: se calienta poco a poco y, al pasar de ${LIMITE} °C, se prende el LED. Suéltalo y se enfría solo. También puedes cambiar la temperatura del cuarto.`,
    pines: [[14, 'salida del LM35'], [LED, 'LED rojo y LED "L"']],
    enfoque: ['sensor', 'led', 'r220'],
    controles: [
      {
        tipo: 'deslizador', id: 'cuarto', etiqueta: 'Temperatura del cuarto', min: 10, max: 40, valor: 24,
        formato: (v) => `${v} °C`,
      },
      { tipo: 'boton', id: 'tocar', etiqueta: 'Mantén presionado para apretar el sensor con los dedos' },
    ],
    leerAnalogico: (pin, estado) => (pin === 14 ? lecturaLm35(temperaturaSensor(estado), ruidoActual()) : 0),
    textoPin: (pin, estado, arduino) => {
      if (pin !== 14 || !arduino) return null;
      const lectura = arduino.A.analogRead(14);
      return `analogRead = ${lectura} → ${((lectura * 5) / 1024).toFixed(3)} V → ${aGrados(lectura).toFixed(1)} °C`;
    },
    alPin(pin, valor, tipo, p) {
      if (pin !== LED) return;
      p.led.userData.setEncendido(valor ? 0.9 : 0);
      p.uno.userData.setLedL(!!valor);
    },
    reiniciar(p) {
      tempSensor = null;
      p.led.userData.setEncendido(0);
      p.uno.userData.setLedL(false);
      p.sensor.userData.setCalor(0);
    },
  },

  preguntas: [
    {
      pregunta: 'Si la salida del LM35 mide 0.28 V, ¿qué temperatura hay?',
      opciones: ['2.8 °C', '28 °C', '280 °C'],
      correcta: 1,
      explicacion: 'El LM35 da 0.01 V (10 mV) por cada grado: 0.28 V × 100 = 28 °C.',
    },
    {
      pregunta: '¿Por qué en el código escribimos 5.0 y 1024.0, con punto?',
      opciones: ['Para que la división se haga con decimales', 'Porque así el sensor mide mejor', 'Da lo mismo, es solo costumbre'],
      correcta: 0,
      explicacion: 'Si todos los números son enteros, el Arduino hace la división sin decimales: 5 / 1024 da 0 y la temperatura saldría siempre 0.',
    },
    {
      pregunta: '¿Por qué la temperatura del monitor serie cambia de medio grado en medio grado?',
      opciones: ['Porque el sensor está descompuesto', 'Porque cada escalón de analogRead (5 V ÷ 1024 ≈ 4.9 mV) equivale a casi 0.5 °C', 'Porque delay(500) es de medio segundo'],
      correcta: 1,
      explicacion: 'El número de analogRead solo puede subir de 1 en 1, y cada escalón son unos 4.9 mV: casi medio grado del LM35.',
    },
  ],
  reto: {
    texto: 'Haz que la temperatura no "brinque": calcula el promedio de 10 lecturas y muestra ese valor.',
    pista: 'Antes de convertir a volts: float suma = 0; for (int i = 0; i < 10; i++) { suma = suma + analogRead(SENSOR); delay(10); } float lectura = suma / 10.0; (y borra la línea int lectura = …).',
  },
};
