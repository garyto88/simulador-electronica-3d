// ==========================================================
// Práctica A21. Teclado matricial 4x4: cerradura con contraseña (LED verde, LED rojo y buzzer).
// LED verde: pin 11 → a2 · 220 Ω c2–c6 · LED ánodo e6, cátodo e7 · a7 → línea − de arriba.
// LED rojo:  pin 12 → a10 · 220 Ω c10–c14 · LED ánodo e14, cátodo e15 · a15 → línea − de arriba.
// Buzzer:    pin 10 → a18 · 220 Ω c18–c22 · buzzer + e22, − e25 · a25 → línea − de arriba.
// GND (arriba) del Arduino → línea − de arriba.
// Teclado detrás del Arduino, con la cinta hacia él: F1–F4 → pines 9, 8, 7, 6 · C1–C4 → pines 5, 4, 3, 2.
// Biblioteca: "Keypad" (de Mark Stanley y Alexander Brevig).
// ==========================================================

export const TECLAS_4X4 = [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']];
export const CLAVE = '2580';
const PIN_VERDE = 11;
const PIN_ROJO = 12;
const PIN_BUZZER = 10;
const PINES_FILAS = [9, 8, 7, 6];
const PINES_COLUMNAS = [5, 4, 3, 2];
/** Cuánto tiempo se queda abierta la cerradura (ms). */
const ABIERTO_MS = 3000;

/**
 * Tecla nueva que lee teclado.getKey() (o null): como la biblioteca Keypad, cada vez que aprietas
 * una tecla la entrega UNA sola vez, aunque la sigas apretando. Si el programa estaba ocupado (en un delay)
 * y la tecla ya se soltó hace rato, la biblioteca no la vio: se pierde.
 * estado.teclado = lo que guarda el teclado de la simulación ({ tecla, nombre, desde, hasta }); ahora en ms.
 */
export function teclaNueva(estado, ahora) {
  const t = estado.teclado;
  if (!t || !t.nombre) return null;
  if (estado._kp === t.desde) return null;
  estado._kp = t.desde;
  if (t.hasta !== null && ahora - t.hasta > 50) return null;
  return t.nombre;
}

export default {
  id: 'a21',
  editable: true, // se puede programar en editor.html?p=a21
  placa: 'arduino',
  numero: 'A21',
  titulo: 'Teclado matricial 4x4: cerradura con contraseña',
  objetivo: 'Hacer una cerradura electrónica que se abre (LED verde) solo si escribes la contraseña correcta en un teclado 4x4.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Teclado matricial 4x4 de membrana (8 hoyos en su conector)', ficha: null },
    { cantidad: 2, nombre: 'LEDs: verde y rojo', ficha: 'led' },
    { cantidad: 1, nombre: 'Buzzer (de preferencia pasivo, como en A5)', ficha: 'buzzer' },
    { cantidad: 3, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 15, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    const rielCerca = (col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo('sup-', n).x - x) < Math.abs(hoyo('sup-', mejor).x - x)) mejor = n;
      return hoyo('sup-', mejor);
    };
    const resistencia = (col) => {
      const r = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
      M.colocarEn(r, 'a', hoyo('c', col), 2.5 * MM);
      return r;
    };
    const ledEn = (color, col) => {
      const led = M.led({ color });
      led.rotation.y = Math.PI; // ánodo a la izquierda, junto a la resistencia
      M.colocarEn(led, 'anodo', hoyo('e', col), 3 * MM);
      return led;
    };
    const buzzer = M.buzzer();
    buzzer.rotation.y = Math.PI; // patita + a la izquierda
    M.colocarEn(buzzer, 'positivo', hoyo('e', 22), 3 * MM);

    // Teclado detrás del Arduino, con su conector cerca de los pines digitales.
    const teclado = M.tecladoMatricial();
    teclado.position.set(-40 * MM, 0, -132 * MM);
    teclado.updateMatrix();
    const pinTeclado = (n) => teclado.userData.pines[n].clone().applyMatrix4(teclado.matrix);
    const haciaAtras = new THREE.Vector3(0, 0, -1);
    const COLORES = ['cafe', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'morado', 'gris'];
    const cablesTeclado = {};
    [...PINES_FILAS, ...PINES_COLUMNAS].forEach((pin, i) => {
      const nombre = i < 4 ? `F${i + 1}` : `C${i - 3}`;
      cablesTeclado[`k${nombre}`] = M.cable(pinUno(`D${pin}`), pinTeclado(nombre), COLORES[i], { altura: (10 + i * 1.2) * MM, entradaHasta: haciaAtras });
    });

    return {
      uno, pb, teclado, buzzer,
      rVerde: resistencia(2), ledVerde: ledEn('verde', 6),
      rRojo: resistencia(10), ledRojo: ledEn('rojo', 14),
      rBuzzer: resistencia(18),
      cableGnd: M.cable(pinUno('GND'), hoyo('sup-', 1), 'negro', { altura: 14 * MM }),
      gndVerde: M.cable(hoyo('a', 7), rielCerca(7), 'negro', { altura: 5 * MM }),
      gndRojo: M.cable(hoyo('a', 15), rielCerca(15), 'negro', { altura: 5 * MM }),
      gndBuzzer: M.cable(hoyo('a', 25), rielCerca(25), 'negro', { altura: 5 * MM }),
      cable11: M.cable(pinUno('D11'), hoyo('a', 2), 'verde', { altura: 14 * MM }),
      cable12: M.cable(pinUno('D12'), hoyo('a', 10), 'rojo', { altura: 18 * MM }),
      cable10: M.cable(pinUno('D10'), hoyo('a', 18), 'blanco', { altura: 22 * MM }),
      ...cablesTeclado,
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Une un GND de arriba del Arduino con la línea − (azul) de arriba.', piezas: ['uno', 'pb', 'cableGnd'], nuevo: 'GND → línea − de arriba' },
    { texto: 'LED verde: resistencia de 220 Ω de c2 a c6, LED con la patita larga en e6 y la corta en e7, y un cable de a7 a la línea −. LED rojo igual, 8 columnas a la derecha: c10–c14, e14/e15 y a15 a la línea −.', piezas: ['rVerde', 'ledVerde', 'gndVerde', 'rRojo', 'ledRojo', 'gndRojo'], nuevo: 'LED verde y LED rojo' },
    { texto: 'Buzzer: resistencia de c18 a c22, buzzer con su patita + en e22 y la otra en e25, y un cable de a25 a la línea −.', piezas: ['rBuzzer', 'buzzer', 'gndBuzzer'], nuevo: 'Buzzer' },
    { texto: 'Cables de las salidas: pin 11 a a2 (LED verde), pin 12 a a10 (LED rojo) y pin ~10 a a18 (buzzer).', piezas: ['cable11', 'cable12', 'cable10'], nuevo: 'Pines 11, 12 y 10' },
    { texto: 'Pon el teclado detrás del Arduino, con las teclas hacia arriba y la cinta hacia el Arduino. Su conector tiene 8 hoyos: mirando el teclado de frente, los 4 de la izquierda son las FILAS (F1 a F4) y los 4 de la derecha son las COLUMNAS (C1 a C4).', piezas: ['teclado'], nuevo: 'Teclado 4x4' },
    { texto: 'Filas: F1 al pin 9, F2 al 8, F3 al 7 y F4 al 6.', piezas: ['kF1', 'kF2', 'kF3', 'kF4'], nuevo: 'Filas → 9, 8, 7, 6' },
    { texto: 'Columnas: C1 al pin 5, C2 al 4, C3 al 3 y C4 al 2. Son 8 cables seguidos: ve despacio y revisa que no se crucen.', piezas: ['kC1', 'kC2', 'kC3', 'kC4'], nuevo: 'Columnas → 5, 4, 3, 2' },
    { texto: 'Instala la biblioteca "Keypad" (de Mark Stanley y Alexander Brevig) desde el Administrador de bibliotecas, sube el programa y abre el monitor serie (9600). Escribe 2580 y presiona #: se prende el LED verde. Con * borras lo que llevas. ¿Salen teclas cambiadas (por ejemplo, 4 en lugar de 2)? Revisa el orden de los 8 cables: algunos teclados traen las filas y las columnas en otro orden.', piezas: [] },
  ],

  codigo: {
    archivo: 'a21_cerradura_teclado.ino',
    bloques: [
      {
        titulo: 'Biblioteca y mapa del teclado',
        explicacion: 'El teclado tiene 16 teclas pero solo 8 cables: 4 filas y 4 columnas. Al apretar una tecla se une su fila con su columna. La biblioteca revisa las filas y las columnas muy rápido para saber cuál fue.',
        lineas: [
          ['// Práctica A21: cerradura con contraseña y teclado 4x4', ''],
          ['// Teclado: filas F1-F4 a los pines 9, 8, 7, 6; columnas C1-C4 a los pines 5, 4, 3, 2.', ''],
          ['// LED verde al pin 11, LED rojo al 12 y buzzer al 10 (cada uno con 220 ohm).', ''],
          ['// Biblioteca: "Keypad" (de Mark Stanley y Alexander Brevig).', ''],
          ['', ''],
          ['#include <Keypad.h>', ''],
          ['', ''],
          ['const byte FILAS = 4;', 'byte es un número chico (de 0 a 255): aquí basta.'],
          ['const byte COLUMNAS = 4;', ''],
          ['char teclas[FILAS][COLUMNAS] = {', 'char guarda UNA letra o símbolo, entre comillas sencillas: \'1\', \'A\', \'#\'. Esta tabla de 4 × 4 es el "mapa" del teclado: dice qué letra hay en cada fila y columna.'],
          ["  {'1', '2', '3', 'A'},", ''],
          ["  {'4', '5', '6', 'B'},", ''],
          ["  {'7', '8', '9', 'C'},", ''],
          ["  {'*', '0', '#', 'D'}", ''],
          ['};', ''],
          ['byte pinesFilas[FILAS] = {9, 8, 7, 6};', 'Dónde conectaste F1, F2, F3 y F4.'],
          ['byte pinesColumnas[COLUMNAS] = {5, 4, 3, 2};', 'Dónde conectaste C1, C2, C3 y C4.'],
          ['Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS, COLUMNAS);', 'Creamos el teclado con su mapa y sus pines. Desde aquí, teclado.getKey() nos dice qué tecla se apretó.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Pines y contraseña',
        explicacion: 'La contraseña se guarda como texto. El programa compara cada tecla con la letra que toca de la contraseña.',
        lineas: [
          ['const int LED_VERDE = 11;', ''],
          ['const int LED_ROJO = 12;', ''],
          ['const int BUZZER = 10;', ''],
          ['', ''],
          [`char clave[] = "${CLAVE}";  // la contraseña (4 teclas)`, `clave[0] es '2', clave[1] es '5', clave[2] es '8' y clave[3] es '0'. Cámbiala por la tuya (que sean 4).`],
          ['int posicion = 0;        // cuántas teclas lleva escritas', ''],
          ['bool correcta = true;    // ¿todas las teclas han coincidido?', 'bool solo guarda true (verdadero) o false (falso). Empieza en true y se vuelve false con la primera tecla equivocada.'],
          ['', ''],
          ['void setup() {', ''],
          ['  pinMode(LED_VERDE, OUTPUT);', ''],
          ['  pinMode(LED_ROJO, OUTPUT);', ''],
          ['  Serial.begin(9600);', ''],
          ['  Serial.println("Escribe la clave y presiona #");', ''],
          ['  digitalWrite(LED_ROJO, HIGH);  // rojo = cerrado', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Leer las teclas: loop()',
        explicacion: '# revisa la clave, * borra y cualquier otra tecla se va comparando con la contraseña.',
        lineas: [
          ['void loop() {', ''],
          ['  char tecla = teclado.getKey();  // la tecla que se acaba de apretar (o nada)', 'getKey() regresa la tecla UNA vez cada que la aprietas. Si no se apretó nada, regresa "nada" (el carácter 0).'],
          ['  if (tecla) {  // ¿se apretó alguna?', 'Si tecla no es "nada", el if se cumple.'],
          ['    tone(BUZZER, 2000, 40);  // "clic" de la tecla', 'Un pitido cortito de 40 ms para saber que sí se apretó.'],
          ["    if (tecla == '#') {  // revisar la clave", ''],
          ['      if (posicion == 4 && correcta) {', 'Se abre solo si escribiste exactamente 4 teclas y todas coincidieron.'],
          ['        abrir();', ''],
          ['      } else {', ''],
          ['        negar();', ''],
          ['      }', ''],
          ['      posicion = 0;     // empezar de nuevo', ''],
          ['      correcta = true;', ''],
          ["    } else if (tecla == '*') {  // borrar", ''],
          ['      posicion = 0;', ''],
          ['      correcta = true;', ''],
          ['      Serial.println("  (borrado)");', ''],
          ['    } else {', ''],
          ["      Serial.print('*');  // no mostramos la tecla: es secreta", "Como en un cajero: se ve un * por cada tecla."],
          ['      if (posicion >= 4 || tecla != clave[posicion]) {', '|| quiere decir "o". Es incorrecta si ya llevabas 4 teclas O si esta tecla no es la que tocaba.'],
          ['        correcta = false;', ''],
          ['      }', ''],
          ['      posicion = posicion + 1;', ''],
          ['    }', ''],
          ['  }', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Abrir o negar',
        explicacion: 'Dos funciones propias, para que el loop se lea fácil.',
        lineas: [
          ['void abrir() {', ''],
          ['  Serial.println("  Clave correcta: abierto");', ''],
          ['  digitalWrite(LED_ROJO, LOW);', ''],
          ['  digitalWrite(LED_VERDE, HIGH);', ''],
          ['  tone(BUZZER, 1500, 150);', 'Dos tonos que suben: "¡correcto!".'],
          ['  delay(200);', ''],
          ['  tone(BUZZER, 2500, 300);', ''],
          ['  delay(3000);  // queda abierta 3 segundos', ''],
          ['  digitalWrite(LED_VERDE, LOW);', ''],
          ['  digitalWrite(LED_ROJO, HIGH);', ''],
          ['  Serial.println("Cerrado otra vez");', ''],
          ['}', ''],
          ['', ''],
          ['void negar() {', ''],
          ['  Serial.println("  Clave incorrecta");', ''],
          ['  for (int i = 0; i < 3; i++) {  // el rojo parpadea 3 veces con un tono grave', ''],
          ['    digitalWrite(LED_ROJO, LOW);', ''],
          ['    tone(BUZZER, 300, 150);', ''],
          ['    delay(200);', ''],
          ['    digitalWrite(LED_ROJO, HIGH);', ''],
          ['    delay(200);', ''],
          ['  }', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      g.posicion = 0; g.correcta = true;
      A.pinMode(PIN_VERDE, A.OUTPUT);
      A.pinMode(PIN_ROJO, A.OUTPUT);
      A.Serial.begin(9600);
      A.Serial.println('Escribe la clave y presiona #');
      A.digitalWrite(PIN_ROJO, A.HIGH);
    },
    *loop(A) {
      const g = A.globales;
      const t = A.sensor('teclado');
      if (typeof t === 'string' && t) {
        A.tone(PIN_BUZZER, 2000, 40);
        if (t === '#') {
          if (g.posicion === 4 && g.correcta) {
            A.Serial.println('  Clave correcta: abierto');
            A.digitalWrite(PIN_ROJO, A.LOW);
            A.digitalWrite(PIN_VERDE, A.HIGH);
            A.tone(PIN_BUZZER, 1500, 150);
            yield A.delay(200);
            A.tone(PIN_BUZZER, 2500, 300);
            yield A.delay(ABIERTO_MS);
            A.digitalWrite(PIN_VERDE, A.LOW);
            A.digitalWrite(PIN_ROJO, A.HIGH);
            A.Serial.println('Cerrado otra vez');
          } else {
            A.Serial.println('  Clave incorrecta');
            for (let i = 0; i < 3; i++) {
              A.digitalWrite(PIN_ROJO, A.LOW);
              A.tone(PIN_BUZZER, 300, 150);
              yield A.delay(200);
              A.digitalWrite(PIN_ROJO, A.HIGH);
              yield A.delay(200);
            }
          }
          g.posicion = 0; g.correcta = true;
        } else if (t === '*') {
          g.posicion = 0; g.correcta = true;
          A.Serial.println('  (borrado)');
        } else {
          A.Serial.print('*');
          if (g.posicion >= 4 || t !== CLAVE[g.posicion]) g.correcta = false;
          g.posicion += 1;
        }
      }
      yield A.delay(1);
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar" y escribe la clave ${CLAVE} en el teclado; luego presiona #. Se prende el verde 3 segundos. Prueba también una clave equivocada, una de 5 teclas y borrar con *. Sube el volumen.`,
    pines: [[PIN_VERDE, 'LED verde (abierto)'], [PIN_ROJO, 'LED rojo (cerrado)'], [PIN_BUZZER, 'buzzer'], [9, 'fila 1 del teclado (F1)'], [2, 'columna 4 del teclado (C4)']],
    enfoque: ['teclado', 'ledVerde', 'ledRojo'],
    pantallaArriba: true,
    controles: [
      {
        tipo: 'teclado', id: 'teclado', etiqueta: 'Teclado 4x4 (toca las teclas)',
        teclas: TECLAS_4X4.flatMap((fila, f) => fila.map((t, c) => [t, f, c])),
        especiales: { A: 'tecla-letra', B: 'tecla-letra', C: 'tecla-letra', D: 'tecla-letra', '*': 'tecla-simbolo', '#': 'tecla-simbolo' },
        nombreTecla: (n) => `Tecla ${({ '*': 'asterisco', '#': 'gato' })[n] || n}`,
        alCambiar: (tecla, p) => p.teclado.userData.setTecla(tecla),
      },
    ],
    leerSensor: (nombre, estado) => (nombre === 'teclado' ? teclaNueva(estado, performance.now()) : NaN),
    textoPin(pin, estado) {
      if (PINES_FILAS.includes(pin) || PINES_COLUMNAS.includes(pin)) {
        return estado.teclado?.tecla ? `la biblioteca encontró la tecla ${estado.teclado.tecla}` : 'la biblioteca lo revisa muchas veces por segundo';
      }
      return null;
    },
    alPin(pin, valor, tipo, p) {
      if (pin === PIN_VERDE) p.ledVerde.userData.setEncendido(valor ? 0.9 : 0);
      else if (pin === PIN_ROJO) p.ledRojo.userData.setEncendido(valor ? 0.9 : 0);
      else if (pin === PIN_BUZZER && tipo === 'tono') {
        if (p.buzzer.userData.sonando !== valor > 0) p.buzzer.userData.setSonando(valor > 0);
      }
    },
    reiniciarEstado(estado) { delete estado._kp; },
    reiniciar(p) {
      p.ledVerde.userData.setEncendido(0);
      p.ledRojo.userData.setEncendido(0);
      p.buzzer.userData.setSonando(false);
      p.teclado.userData.setTecla(null);
    },
  },

  preguntas: [
    {
      pregunta: '¿Cómo sabe el Arduino qué tecla se apretó, si el teclado tiene 16 teclas y solo 8 cables?',
      opciones: ['Cada tecla tiene su propio cable escondido', 'Cada tecla une una fila con una columna: la biblioteca revisa las filas y columnas muy rápido y encuentra cuáles se unieron', 'El teclado manda el nombre de la tecla por Bluetooth'],
      correcta: 1,
      explicacion: 'Es como un juego de "batalla naval": fila 1 y columna 2 es la tecla 2. Con 4 + 4 cables se leen 4 × 4 = 16 teclas.',
    },
    {
      pregunta: `La clave es ${CLAVE}. Escribes 25801 y presionas #. ¿Se abre?`,
      opciones: ['Sí, porque las primeras 4 teclas están bien', 'No: la quinta tecla hace que correcta sea false (posicion ya era 4)', 'Solo si presionas # dos veces'],
      correcta: 1,
      explicacion: 'Con posicion >= 4, cualquier tecla de más vuelve incorrecta la clave. Así nadie puede escribir muchas teclas para "atinarle".',
    },
    {
      pregunta: "¿Por qué la tecla va entre comillas sencillas: tecla == '#'?",
      opciones: ['Porque # es un número', "Porque '#' es una letra o símbolo (char); con comillas dobles \"#\" sería un texto y no se compara igual", 'Da lo mismo usar comillas o no'],
      correcta: 1,
      explicacion: "getKey() regresa un char: una sola letra. Las letras sueltas se escriben con comillas sencillas: '1', 'A', '#'.",
    },
  ],
  reto: {
    texto: 'Haz la cerradura más segura: después de 3 claves equivocadas seguidas, bloquéala 10 segundos (el rojo parpadea rápido) sin dejar escribir.',
    pista: 'Arriba: int errores = 0; En negar(): errores = errores + 1; if (errores >= 3) { for de 20 vueltas que prenda y apague el rojo cada 250 ms; errores = 0; } En abrir(): errores = 0; (Las teclas que aprietes durante el bloqueo no cuentan: el programa está ocupado en el for.)',
  },
};
