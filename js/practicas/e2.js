// ==========================================================
// Práctica E2. Sensor táctil con ESP32 (touchRead y umbral).
// ESP32 como en E1 (filas b e i, D23 en la columna 16).
//   GPIO 4 (T0) = columna 6 → cable desde j6 hasta un cuadro de papel aluminio enfrente de la protoboard.
//   GPIO 23 = columna 16 → cable j16 → j20 · resistencia 220 Ω g20–g24 · LED i24/i25 · j25 → j3 (GND).
// ==========================================================

const UMBRAL = 30;

/** Lectura de touchRead: unos 62 sin tocar y unos 12 tocando, con un poco de variación como la real. */
export function lecturaTactil(tocando) {
  return Math.round((tocando ? 12 : 62) + (Math.random() - 0.5) * 6);
}

export default {
  id: 'e2',
  editable: true, // se puede programar en editor.html?p=e2
  placa: 'esp32',
  numero: 'E2',
  titulo: 'Sensor táctil',
  objetivo: 'Usar un pin táctil del ESP32 con touchRead para encender un LED cuando tocas un cuadro de papel aluminio.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 3, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Cuadro de papel aluminio de 3 × 3 cm (o una moneda) y cinta adhesiva', ficha: null },
  ],

  montaje({ THREE, M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);

    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);
    const resistencia = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('g', 20), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI;
    M.colocarEn(led, 'anodo', hoyo('i', 24), 3 * MM);

    // Cuadro de papel aluminio pegado en la mesa, enfrente de la protoboard.
    const xAl = hoyo('j', 6).x;
    const zAl = 58 * MM;
    const matAl = new THREE.MeshStandardMaterial({ color: 0xe4e8ee, metalness: 0.25, roughness: 0.3, emissive: 0xffd21f, emissiveIntensity: 0 }) // poco metálico: sin reflejos se vería negro;
    const aluminio = new THREE.Mesh(new THREE.BoxGeometry(30 * MM, 0.3 * MM, 30 * MM), matAl);
    aluminio.position.set(xAl, 0.15 * MM, zAl);
    // Anillo que "late" cuando se toca (para que se note en la simulación).
    const anillo = new THREE.Mesh(new THREE.RingGeometry(17 * MM, 19 * MM, 40),
      new THREE.MeshBasicMaterial({ color: 0xffb300, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false }));
    anillo.rotation.x = -Math.PI / 2;
    anillo.position.y = 0.5 * MM;
    anillo.visible = false;
    aluminio.add(anillo);
    aluminio.userData = {
      nombre: 'Papel aluminio',
      setTocado(si) { matAl.emissiveIntensity = si ? 0.35 : 0; anillo.visible = !!si; },
      actualizar(dt, t) { if (anillo.visible) anillo.scale.setScalar(1 + 0.12 * Math.sin(t * 8)); },
    };
    // El cable llega acostado al aluminio (la punta queda encima, sujeta con cinta).
    const puntaEnAl = new THREE.Vector3(xAl, 1.4 * MM, zAl - 6 * MM);

    return {
      pb, esp, resistencia, led, aluminio,
      cable23: M.cable(hoyo('j', 16), hoyo('j', 20), 'naranja', { altura: 6 * MM }),
      cableGnd: M.cable(hoyo('j', 25), hoyo('j', 3), 'negro', { altura: 12 * MM }),
      cableTactil: M.cable(hoyo('j', 6), puntaEnAl, 'verde', { altura: 8 * MM, entradaHasta: new THREE.Vector3(0, 0, 1) }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Arma el LED como en E1: resistencia de 220 Ω de g20 a g24 y LED con la patita larga en i24 y la corta en i25.', piezas: ['resistencia', 'led'], nuevo: 'LED y resistencia' },
    { texto: 'Une j16 (columna del D23, GPIO 23) con j20, y j25 (patita corta del LED) con j3 (GND).', piezas: ['cable23', 'cableGnd'], nuevo: 'GPIO 23 y GND' },
    { texto: 'Pega con cinta el cuadro de papel aluminio en la mesa, enfrente de la protoboard. Va a ser tu "botón" táctil.', piezas: ['aluminio'], nuevo: 'Papel aluminio' },
    { texto: 'Mete un cable en j6 (columna del D4, que es el GPIO 4 o T0) y pega la otra punta sobre el aluminio con cinta. Las puntas metálicas deben tocarse.', piezas: ['cableTactil'], nuevo: 'GPIO 4 → aluminio' },
    { texto: 'Sube el programa y abre el monitor serie a 115200 baudios. Mira el número sin tocar y tocando el aluminio: con eso puedes ajustar el UMBRAL.', piezas: [] },
  ],

  codigo: {
    archivo: 'e2_sensor_tactil.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Varios pines del ESP32 pueden sentir el dedo sin botón. El GPIO 4 es el táctil T0.',
        lineas: [
          ['// Práctica E2: sensor táctil con ESP32', ''],
          ['// Cable del GPIO 4 (T0) a un cuadro de papel aluminio.', ''],
          ['// LED rojo en el GPIO 23 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int TACTIL = 4;  // T0: este pin siente el dedo', 'El GPIO 4 es táctil (T0). Otros táctiles: 2, 15, 13, 12, 14, 27, 33 y 32.'],
          ['const int LED = 23;', 'El LED rojo está en el GPIO 23.'],
          [`const int UMBRAL = ${UMBRAL};  // abajo de este número = lo están tocando`, 'El número que separa "tocando" de "sin tocar". Cada placa es un poco distinta: ajústalo con el monitor serie.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'El pin táctil no necesita pinMode: touchRead lo prepara solo.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', 'El LED es salida.'],
          ['  Serial.begin(115200);', 'Monitor serie a 115200 baudios, como en E1.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Sentir y decidir: loop()',
        explicacion: 'Es como la luz automática de A6, pero en lugar de luz medimos si hay un dedo.',
        lineas: [
          ['void loop() {', ''],
          ['  int valor = touchRead(TACTIL);  // baja cuando lo tocas', 'Tu cuerpo guarda un poquito de carga eléctrica. Al tocar el aluminio, el ESP32 lo nota y el número baja (por ejemplo, de 60 a 12).'],
          ['  Serial.println(valor);', 'Muestra el número para que veas cuánto cambia.'],
          ['', ''],
          ['  if (valor < UMBRAL) {  // ¿lo están tocando?', 'Si el número es menor que 30, hay un dedo.'],
          ['    digitalWrite(LED, HIGH);', 'Prende el LED.'],
          ['  } else {', ''],
          ['    digitalWrite(LED, LOW);', 'Sin dedo, lo apaga.'],
          ['  }', ''],
          ['  delay(100);', '10 lecturas por segundo.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(23, A.OUTPUT);
      A.Serial.begin(115200);
    },
    *loop(A) {
      const valor = A.touchRead(4);
      A.Serial.println(valor);
      A.digitalWrite(23, valor < UMBRAL ? A.HIGH : A.LOW);
      yield A.delay(100);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mantén presionado el botón de abajo (como si tocaras el aluminio): el número de touchRead baja de unos 60 a unos 12 y el LED se prende.',
    pines: [[4, 'táctil (aluminio)'], [23, 'LED rojo']],
    tactiles: [4],
    enfoque: ['esp', 'aluminio', 'led'],
    controles: [
      { tipo: 'boton', id: 'tocar', etiqueta: 'Mantén presionado para tocar el aluminio', alCambiar: (si, p) => p.aluminio.userData.setTocado(si) },
    ],
    leerTactil: (pin, estado) => (pin === 4 ? lecturaTactil(estado.tocar) : 60),
    alPin(pin, valor, tipo, p) {
      if (pin === 23) p.led.userData.setEncendido(valor ? 0.6 : 0);
    },
    reiniciar(p) {
      p.led.userData.setEncendido(0);
      p.aluminio.userData.setTocado(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué pasa con el número de touchRead cuando tocas el aluminio?',
      opciones: ['Sube', 'Baja', 'Se queda igual'],
      correcta: 1,
      explicacion: 'Tu cuerpo agrega carga y el ESP32 lo mide como un número más bajo (por ejemplo, de 60 a 12).',
    },
    {
      pregunta: '¿Por qué usamos el GPIO 4 y no el GPIO 34?',
      opciones: ['El 34 no es táctil', 'El 34 da 5 V', 'Da igual, los dos son táctiles'],
      correcta: 0,
      explicacion: 'Solo algunos pines son táctiles (4, 2, 15, 13, 12, 14, 27, 33 y 32). El 34 es "solo entrada" y no siente el dedo.',
    },
    {
      pregunta: '¿Para qué sirve ver los números en el monitor serie?',
      opciones: ['Para elegir un buen UMBRAL para tu placa', 'Para que el LED brille más', 'No sirve para nada'],
      correcta: 0,
      explicacion: 'Cada placa y cada cable dan números un poco distintos. Viendo el valor sin tocar y tocando, eliges un umbral a la mitad.',
    },
  ],
  reto: {
    texto: 'Convierte el aluminio en un interruptor: cada vez que lo toques, el LED cambia (de apagado a prendido o al revés) y se queda así al soltar.',
    pista: 'Guarda bool encendido = false; y bool tocandoAntes = false;. Cuando ahora esté tocando y antes no, haz encendido = !encendido;. Al final del loop: tocandoAntes = (valor < UMBRAL);',
  },
};
