// ==========================================================
// Pruebas del mini intérprete de Arduino (js/comun/mini-cpp.js).
// Uso (desde la carpeta del proyecto):  node pruebas/mini-cpp.prueba.mjs
// Termina con código 1 si alguna prueba falla.
// ==========================================================
import { readFileSync, readdirSync } from 'node:fs';
import { prepararPrograma, ErrorPrograma } from '../js/comun/mini-cpp.js';
import { crearArduino } from '../js/comun/arduino-sim.js';

let bien = 0;
const fallas = [];
function prueba(nombre, fn) {
  try { fn(); bien++; } catch (e) { fallas.push(`${nombre}: ${e.message}`); }
}
function igual(a, b, que = '') {
  const ja = JSON.stringify(a); const jb = JSON.stringify(b);
  if (ja !== jb) throw new Error(`${que} esperaba ${jb} y salió ${ja}`);
}

/** Ejecuta un programa `ms` milisegundos virtuales y regresa lo que pasó. */
function correr(texto, ms = 1000, op = {}) {
  const r = prepararPrograma(texto);
  const cambios = [];
  const serie = [];
  const avisos = [...r.avisos];
  const ard = crearArduino({
    programa: r.crear({ alAviso: (a) => avisos.push(a) }),
    alCambiarPin: (pin, valor, tipo) => cambios.push([ard ? ard.reloj : 0, pin, valor, tipo]),
    alImprimir: (t) => serie.push(t),
    leerDigital: op.leerDigital,
    leerAnalogico: op.leerAnalogico,
  });
  for (let t = 0; t < ms; t += 10) {
    if (op.cada) op.cada(ard.reloj);
    ard.avanzar(10);
  }
  return { cambios, serie, avisos, ard };
}
/** Debe fallar con un ErrorPrograma cuyo texto contenga `parte` (y en esa línea, si se da). */
function error(texto, parte, linea) {
  try {
    const r = prepararPrograma(texto);
    const ard = crearArduino({ programa: r.crear({}), alCambiarPin() {}, alImprimir() {} });
    ard.avanzar(2000);
  } catch (e) {
    if (!(e instanceof ErrorPrograma)) throw new Error(`no fue ErrorPrograma: ${e.stack}`);
    if (!e.message.includes(parte)) throw new Error(`mensaje distinto: «${e.message}» (esperaba «${parte}»)`);
    if (linea !== undefined && e.linea !== linea) throw new Error(`línea ${e.linea}, esperaba ${linea} («${e.message}»)`);
    return e;
  }
  throw new Error(`no dio error (esperaba «${parte}»)`);
}
const prog = (setup, loop, arriba = '') => `${arriba}\nvoid setup() {\n${setup}\n}\nvoid loop() {\n${loop}\n}\n`;

// ---------- Las prácticas del editor, tal como vienen ----------
const ino = (n) => readFileSync(new URL(`../codigos/arduino/${n}`, import.meta.url), 'utf8');

prueba('A1 parpadeo exacto', () => {
  const { cambios } = correr(ino('a1_parpadeo.ino'), 4000);
  igual(cambios.slice(0, 4).map((c) => [c[0], c[2]]), [[0, 1], [1000, 0], [2000, 1], [3000, 0]]);
});

prueba('A2 semáforo: tiempos de un ciclo', () => {
  const { cambios } = correr(ino('a2_semaforo.ino'), 15100);
  const verde = cambios.filter((c) => c[1] === 10).map((c) => [c[0], c[2]]);
  igual(verde, [[0, 1], [5000, 0], [5500, 1], [6000, 0], [6500, 1], [7000, 0], [7500, 1], [8000, 0], [15000, 1]], 'verde');
  igual(cambios.filter((c) => c[1] === 11).map((c) => [c[0], c[2]]), [[8000, 1], [10000, 0]], 'amarillo');
  igual(cambios.filter((c) => c[1] === 12).map((c) => [c[0], c[2]]), [[10000, 1], [15000, 0]], 'rojo');
});

prueba('A3 botón: presionado y suelto', () => {
  let presionado = false;
  const { cambios, serie } = correr(ino('a3_boton_led.ino'), 1000, {
    leerDigital: (pin) => (pin === 2 ? (presionado ? 0 : 1) : undefined),
    cada: (t) => { presionado = t >= 300 && t < 600; },
  });
  if (!serie.includes('Presionado') || !serie.includes('Suelto')) throw new Error(`serie: ${serie.join(',')}`);
  const led = cambios.filter((c) => c[1] === 13);
  if (!led.some((c) => c[2] === 1 && c[0] >= 300 && c[0] < 600)) throw new Error('el LED no se encendió al presionar');
  if (led[led.length - 1][2] !== 0) throw new Error('el LED no se apagó al soltar');
});

prueba('A4 potenciómetro: map y PWM', () => {
  const { cambios, serie } = correr(ino('a4_potenciometro_brillo.ino'), 300, { leerAnalogico: (pin) => (pin === 14 ? 512 : 0) });
  igual(cambios[0].slice(1), [9, 127, 'pwm']);
  igual(serie[0], 'Lectura: 512   Brillo: 127');
});

prueba('A5 alarma: sirena al presionar y silencio al soltar', () => {
  let presionado = false;
  const { cambios } = correr(ino('a5_alarma_buzzer.ino'), 1500, {
    leerDigital: (pin) => (pin === 2 ? (presionado ? 0 : 1) : undefined),
    cada: (t) => { presionado = t >= 100 && t < 1100; },
  });
  const tonos = cambios.filter((c) => c[1] === 8).map((c) => c[2]);
  if (!tonos.includes(1000) || !tonos.includes(500)) throw new Error(`tonos: ${tonos}`);
  if (tonos[tonos.length - 1] !== 0) throw new Error('no se calló al soltar');
});

prueba('Todos los .ino de A1–A6, A9–A12 y A15 se entienden', () => {
  const nombres = readdirSync(new URL('../codigos/arduino/', import.meta.url))
    .filter((n) => /^a(1|2|3|4|5|6|9|10|11|12|15)_/.test(n));
  igual(nombres.length, 11, 'cuántos');
  nombres.forEach((n) => { try { prepararPrograma(ino(n)); } catch (e) { throw new Error(`${n}: ${e.message}`); } });
});

// ---------- Arreglos ----------
prueba('arreglo con tamaño y valores; for recorre', () => {
  const { cambios } = correr(prog(
    'for (int i = 0; i < 3; i++) pinMode(luces[i], OUTPUT);',
    'for (int i = 0; i < 3; i++) { digitalWrite(luces[i], HIGH); delay(100); digitalWrite(luces[i], LOW); }',
    'int luces[3] = {12, 11, 10};'), 250);
  igual(cambios.map((c) => [c[0], c[1], c[2]]), [[0, 12, 1], [100, 12, 0], [100, 11, 1], [200, 11, 0], [200, 10, 1]]);
});

prueba('arreglo sin tamaño toma el número de valores; sizeof', () => {
  const { serie } = correr(prog('Serial.begin(9600);\nSerial.println(sizeof(notas));\nSerial.println(sizeof(notas) / sizeof(notas[0]));\nSerial.println(sizeof(int));\nSerial.println(sizeof(x));',
    'delay(1000);', 'const int notas[] = {262, 294, 330, 349, 392};\nlong x = 5;'), 10);
  igual(serie, ['10', '5', '2', '4']);
});

prueba('arreglo sin valores empieza en 0; guardar, +=, ++', () => {
  const { serie } = correr(prog('Serial.begin(9600);',
    'lecturas[1] = 7;\nlecturas[1] += 3;\nlecturas[2]++;\n++lecturas[2];\nint k = lecturas[2]--;\nSerial.println(lecturas[0]);\nSerial.println(lecturas[1]);\nSerial.println(lecturas[2]);\nSerial.println(k);\ndelay(5000);',
    'int lecturas[4];'), 10);
  igual(serie, ['0', '10', '1', '2']);
});

prueba('menos valores que casillas: el resto vale 0', () => {
  const { serie } = correr(prog('Serial.begin(9600);\nfor (int i = 0; i < 4; i++) Serial.println(a[i]);', '', 'int a[4] = {5, 6};'), 10);
  igual(serie, ['5', '6', '0', '0']);
});

prueba('tamaño con const int y #define', () => {
  const { serie } = correr(prog('Serial.begin(9600);\nSerial.println(sizeof(a));\nSerial.println(sizeof(b));', '',
    '#define CUANTOS 3\nconst int N = 2 * 4;\nint a[N];\nfloat b[CUANTOS + 1];'), 10);
  igual(serie, ['16', '16']);
});

prueba('arreglo byte se desborda como en el UNO; float con decimales', () => {
  const { serie } = correr(prog('Serial.begin(9600);\nb[0] = 300;\nSerial.println(b[0]);\nf[1] = 7 / 2.0;\nSerial.println(f[1]);', '',
    'byte b[2];\nfloat f[2];'), 10);
  igual(serie, ['44', '3.50']);
});

prueba('arreglo local se crea de nuevo en cada vuelta', () => {
  const { serie } = correr(prog('Serial.begin(9600);', 'int c[2] = {1};\nc[0]++;\nSerial.println(c[0]);\ndelay(100);'), 300);
  igual(serie.slice(0, 3), ['2', '2', '2']);
});

prueba('promedio de 10 lecturas con arreglo', () => {
  let v = 0;
  const { serie } = correr(prog('Serial.begin(9600);',
    'for (int i = 0; i < 10; i++) { datos[i] = analogRead(A0); delay(10); }\nlong suma = 0;\nfor (int i = 0; i < 10; i++) suma += datos[i];\nSerial.println(suma / 10);',
    'int datos[10];'), 150, { leerAnalogico: () => (v += 10) });
  igual(serie[0], '55');
});

prueba('melodía con dos arreglos y tone con duración', () => {
  const { cambios } = correr(prog('',
    'for (int i = 0; i < 3; i++) { tone(8, notas[i], duraciones[i]); delay(duraciones[i] + 50); }\ndelay(10000);',
    'int notas[] = {262, 330, 392};\nint duraciones[] = {200, 100, 300};'), 1000);
  igual(cambios.filter((c) => c[2] > 0).map((c) => [c[0], c[2]]), [[0, 262], [250, 330], [400, 392]]);
  igual(cambios.filter((c) => c[2] === 0).map((c) => c[0]), [200, 350, 700]);
});

prueba('una variable global y un arreglo en la misma línea', () => {
  const { serie } = correr(prog('Serial.begin(9600);\nSerial.println(a[1] + n);', '', 'int n = 1, a[] = {4, 5};'), 10);
  igual(serie, ['6']);
});

// ---------- Errores de arreglos (mensajes en español con su línea) ----------
prueba('error: casilla fuera del arreglo (al ejecutar)', () => {
  error(prog('', 'for (int i = 0; i <= 3; i++) digitalWrite(luces[i], HIGH);\ndelay(100);', 'int luces[3] = {12, 11, 10};'), 'pediste la casilla 3', 6);
});
prueba('error: casilla fija fuera del arreglo (antes de ejecutar)', () => {
  error(prog('luces[3] = 1;', '', 'int luces[3];'), 'la casilla 3 no existe', 3);
});
prueba('error: casilla negativa', () => error(prog('int k = -1;\nluces[k] = 1;', '', 'int luces[3];'), 'pediste la casilla -1', 4));
prueba('error: demasiados valores', () => error(prog('', '', 'int a[2] = {1, 2, 3};'), 'tiene 2 casillas, pero le pusiste 3 valores', 1));
prueba('error: sin tamaño ni valores', () => error(prog('', '', 'int a[];'), 'necesita su tamaño o sus valores', 1));
prueba('error: tamaño con variable', () => error(prog('', '', 'int n = 3;\nint a[n];'), 'número entero fijo', 2));
prueba('error: tamaño 0', () => error(prog('', '', 'int a[0];'), 'por lo menos 1 casilla', 1));
prueba('error: arreglo demasiado grande', () => error(prog('', '', 'long a[1000];'), '4000 bytes', 1));
prueba('error: valores sin llaves', () => error(prog('', '', 'int a[3] = 5;'), 'van entre llaves', 1));
prueba('error: falta la coma entre valores', () => error(prog('', '', 'int a[] = {1 2};'), 'va una coma', 1));
prueba('error: falta cerrar la llave de valores', () => error(prog('', '', 'int a[] = {1, 2;'), 'falta cerrar la llave }', 1));
prueba('error: usar el arreglo sin casilla', () => error(prog('digitalWrite(luces, HIGH);', '', 'int luces[3];'), 'luces[0]', 3));
prueba('error: corchetes a una variable normal', () => error(prog('x[0] = 1;', '', 'int x;'), 'x no es un arreglo', 3));
prueba('error: casilla con float', () => error(prog('a[1.5] = 1;', '', 'int a[3];'), 'debe ser entero', 3));
prueba('error: cambiar un arreglo constante', () => error(prog('a[0] = 1;', '', 'const int a[] = {1, 2};'), 'arreglo constante', 3));
prueba('error: arreglo constante sin valores', () => error(prog('', '', 'const int a[3];'), 'necesita sus valores', 1));
prueba('error: dos dimensiones', () => error(prog('', '', 'int a[2][3];'), 'dos dimensiones', 1));
prueba('error: pasar arreglo a función', () => error('void f(int a[]) {}\nvoid setup() {}\nvoid loop() {}', 'pasar arreglos a una función', 1));
prueba('error: corchetes vacíos al usarlo', () => error(prog('a[] = 1;', '', 'int a[3];'), 'número de casilla', 3));
prueba('error: falta ] ', () => error(prog('a[1 = 2;', '', 'int a[3];'), 'cerrar el corchete', 3));
prueba('error: corchete suelto', () => error(prog('int x = 5 ] ;', ''), 'sobra este corchete', 3));
prueba('error: llaves en variable normal', () => error(prog('', '', 'int a = {1, 2};'), 'son para arreglos', 1));
prueba('error: nombre de arreglo mal escrito', () => error(prog('lcues[0] = 1;', '', 'int luces[3];'), '¿Quisiste decir luces?', 3));
prueba('error: texto dentro de un arreglo', () => error(prog('', '', 'int a[] = {"hola"};'), 'texto entre comillas', 1));

// ---------- Lo de antes sigue igual ----------
prueba('int de 16 bits', () => igual(correr(prog('Serial.begin(9600);\nint a = 30000 + 10000;\nSerial.println(a);', ''), 10).serie, ['-25536']));
prueba('error: falta ;', () => error(prog('pinMode(13, OUTPUT)', ''), 'punto y coma', 3));
prueba('aviso: digitalWrite sin pinMode', () => {
  const { avisos } = correr(prog('', 'digitalWrite(13, HIGH);\ndelay(10);'), 50);
  if (!avisos.some((a) => a.mensaje.includes('sin pinMode'))) throw new Error('no avisó');
});

// ---------- Cambios al azar: nunca un error de JavaScript ----------
prueba('3000 programas con cambios al azar no rompen el intérprete', () => {
  const base = [ino('a2_semaforo.ino'), ino('a5_alarma_buzzer.ino'),
    prog('for (int i = 0; i < 3; i++) pinMode(luces[i], OUTPUT);\nSerial.begin(9600);',
      'for (int i = 0; i < 3; i++) { digitalWrite(luces[i], HIGH); Serial.println(sizeof(luces) / sizeof(luces[0])); delay(t[i]); luces[i] += 0; }',
      'int luces[3] = {12, 11, 10};\nconst int t[] = {100, 200, 300};')];
  const piezas = ['[', ']', '{', '}', ';', '(', ')', '0', '3', '-1', 'i', ',', '=', '++', 'luces', '[i]', 'sizeof', ' '];
  let semilla = 7;
  const azar = (n) => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla % n; };
  for (let k = 0; k < 3000; k++) {
    let t = base[k % base.length];
    for (let m = 0; m <= azar(3); m++) {
      const pos = azar(t.length);
      t = azar(2) ? t.slice(0, pos) + piezas[azar(piezas.length)] + t.slice(pos) : t.slice(0, pos) + t.slice(pos + 1 + azar(3));
    }
    try {
      const r = prepararPrograma(t);
      const ard = crearArduino({ programa: r.crear({}), alCambiarPin() {}, alImprimir() {}, leerDigital: () => 1, leerAnalogico: () => 300 });
      ard.avanzar(3000);
    } catch (e) {
      if (!(e instanceof ErrorPrograma)) throw new Error(`programa ${k}: ${e.stack}\n---\n${t}`);
    }
  }
});

// ---------- Soluciones de las "Ideas para probar" del editor (también compilan en el IDE) ----------
export const SOLUCIONES = {
  a2_carrusel: `int luces[] = {12, 11, 10};
void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(luces[i], OUTPUT);
  }
}
void loop() {
  for (int i = 0; i < 3; i++) {
    digitalWrite(luces[i], HIGH);
    delay(300);
    digitalWrite(luces[i], LOW);
  }
}
`,
  a3_interruptor: `const int BOTON = 2;
const int LED = 13;
bool encendido = false;
int anterior = HIGH;
void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}
void loop() {
  int actual = digitalRead(BOTON);
  if (anterior == HIGH && actual == LOW) {
    encendido = !encendido;
    delay(50);
  }
  anterior = actual;
  digitalWrite(LED, encendido ? HIGH : LOW);
}
`,
  a4_promedio: `const int POT = A0;
const int LED = 9;
int ultimas[5];
void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  long suma = 0;
  for (int i = 0; i < 5; i++) {
    ultimas[i] = analogRead(POT);
    suma += ultimas[i];
    delay(20);
  }
  int promedio = suma / 5;
  analogWrite(LED, map(promedio, 0, 1023, 0, 255));
  Serial.println(promedio);
}
`,
  a5_melodia: `const int BOTON = 2;
const int BUZZER = 8;
int notas[] = {262, 294, 330, 349, 392};
int duraciones[] = {200, 200, 400, 200, 600};
void setup() {
  pinMode(BOTON, INPUT_PULLUP);
}
void loop() {
  if (digitalRead(BOTON) == LOW) {
    for (int i = 0; i < sizeof(notas) / sizeof(notas[0]); i++) {
      tone(BUZZER, notas[i], duraciones[i]);
      delay(duraciones[i] + 50);
    }
  }
}
`,
  a5_alarma_fija: `const int BOTON = 2;
const int BUZZER = 8;
bool alarma = false;
void setup() {
  pinMode(BOTON, INPUT_PULLUP);
}
void loop() {
  if (digitalRead(BOTON) == LOW) {
    alarma = true;
  }
  if (alarma) {
    for (int f = 500; f < 1500; f += 50) {
      tone(BUZZER, f);
      delay(20);
    }
  } else {
    noTone(BUZZER);
  }
}
`,
};

prueba('idea A2: carrusel con arreglo', () => {
  const { cambios } = correr(SOLUCIONES.a2_carrusel, 950);
  igual(cambios.filter((c) => c[2] === 1).map((c) => [c[0], c[1]]), [[0, 12], [300, 11], [600, 10], [900, 12]]);
});
prueba('idea A3: interruptor (cambia con cada presión y se queda)', () => {
  let presionado = false;
  const { cambios } = correr(SOLUCIONES.a3_interruptor, 2000, {
    leerDigital: (pin) => (pin === 2 ? (presionado ? 0 : 1) : undefined),
    cada: (t) => { presionado = (t >= 200 && t < 400) || (t >= 1000 && t < 1200); },
  });
  const led = cambios.filter((c) => c[1] === 13);
  const en = (t) => { let v = 0; led.forEach((c) => { if (c[0] <= t) v = c[2]; }); return v; };
  igual([en(150), en(700), en(1500)], [0, 1, 0]);
});
prueba('idea A4: promedio de 5 lecturas en un arreglo', () => {
  const { serie, cambios } = correr(SOLUCIONES.a4_promedio, 150, { leerAnalogico: () => 1023 });
  igual(serie[0], '1023');
  igual(cambios.find((c) => c[1] === 9).slice(2), [255, 'pwm']);
});
prueba('idea A5: melodía con dos arreglos y sizeof', () => {
  let presionado = true;
  const { cambios } = correr(SOLUCIONES.a5_melodia, 2000, { leerDigital: (pin) => (pin === 2 ? (presionado ? 0 : 1) : undefined), cada: (t) => { presionado = t < 100; } });
  igual(cambios.filter((c) => c[2] > 0).map((c) => c[2]), [262, 294, 330, 349, 392]);
});
prueba('reto A5: la alarma sigue sonando al soltar', () => {
  let presionado = false;
  const { cambios } = correr(SOLUCIONES.a5_alarma_fija, 3000, { leerDigital: (pin) => (pin === 2 ? (presionado ? 0 : 1) : undefined), cada: (t) => { presionado = t >= 500 && t < 600; } });
  const tonos = cambios.filter((c) => c[1] === 8);
  if (!tonos.some((c) => c[0] > 2500 && c[2] > 0)) throw new Error('se calló al soltar');
});

console.log(`Pruebas: ${bien} bien, ${fallas.length} con falla.`);
fallas.forEach((f) => console.log(`  ✘ ${f}`));
process.exit(fallas.length ? 1 : 0);
