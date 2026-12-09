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
  const r = prepararPrograma(texto, { placa: op.placa });
  const cambios = [];
  const serie = [];
  const avisos = [...r.avisos];
  const ard = crearArduino({
    programa: r.crear({ alAviso: (a) => avisos.push(a), pulseIn: op.pulseIn && ((...x) => op.pulseIn(...x)), dht: op.dht }),
    alCambiarPin: (pin, valor, tipo) => cambios.push([ard ? ard.reloj : 0, pin, valor, tipo]),
    alImprimir: (t) => serie.push(t),
    leerDigital: op.leerDigital,
    leerAnalogico: op.leerAnalogico,
    oled: op.oled,
    placa: op.placa,
    leerTactil: op.leerTactil,
    leerSensor: op.leerSensor,
  });
  for (let t = 0; t < ms; t += 10) {
    if (op.cada) op.cada(ard.reloj);
    ard.avanzar(10);
  }
  return { cambios, serie, avisos, ard };
}
/** Debe fallar con un ErrorPrograma cuyo texto contenga `parte` (y en esa línea, si se da). */
function error(texto, parte, linea, placa) {
  try {
    const r = prepararPrograma(texto, { placa });
    const ard = crearArduino({ programa: r.crear({}), alCambiarPin() {}, alImprimir() {}, placa });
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
prueba('error: tres dimensiones', () => error(prog('', '', 'int a[2][3][2];'), 'tres dimensiones', 1));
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

// ---------- S40a: editor en A6, A9, A10, A11, A12 y A15 ----------
// El código original de cada práctica (el mismo que carga el editor) con la simulación de su práctica.
const codigoDe = async (id) => {
  const def = (await import(`../js/practicas/${id}.js`)).default;
  return { def, texto: `${def.codigo.bloques.flatMap((b) => b.lineas.map((l) => l[0])).join('\n')}\n` };
};
const P = {};
for (const id of ['a6', 'a9', 'a10', 'a11', 'a12', 'a15']) P[id] = await codigoDe(id);
/** Corre con las entradas de la simulación de la práctica (estado = controles). */
const correrSim = (id, texto, ms, estado = {}, cada) => {
  const sim = P[id].def.simulacion;
  return correr(texto, ms, {
    leerDigital: (pin) => (sim.leerDigital ? sim.leerDigital(pin, estado) : undefined),
    leerAnalogico: (pin) => (sim.leerAnalogico ? sim.leerAnalogico(pin, estado) : 0),
    cada: cada && ((t) => cada(t, estado)),
  });
};
const valorEn = (cambios, pin, t) => { let v; cambios.forEach((c) => { if (c[1] === pin && c[0] <= t) v = c[2]; }); return v; };

prueba('A6 original: con luz apagado, tapada prendido', () => {
  const claro = correrSim('a6', P.a6.texto, 500, { luz: 75 });
  igual(valorEn(claro.cambios, 13, 400), 0, 'con luz');
  if (!claro.serie[0].startsWith('Luz: ')) throw new Error(claro.serie[0]);
  const tapada = correrSim('a6', P.a6.texto, 500, { luz: 75, tapar: true });
  igual(valorEn(tapada.cambios, 13, 400), 1, 'tapada');
  igual(claro.avisos, [], 'sin avisos');
});
prueba('A9 original: rojo, verde, azul… cada segundo', () => {
  const { cambios } = correrSim('a9', P.a9.texto, 8100);
  const rgb = (t) => [11, 10, 9].map((pin) => valorEn(cambios, pin, t));
  igual([rgb(500), rgb(1500), rgb(2500), rgb(3500), rgb(7500)], [[255, 0, 0], [0, 255, 0], [0, 0, 255], [255, 255, 0], [255, 60, 0]]);
});
prueba('A10 original: cada tecla su nota y silencio al soltar', () => {
  const { cambios } = correrSim('a10', P.a10.texto, 1000, {}, (t, e) => {
    e.tecla0 = t >= 100 && t < 300; e.tecla2 = t >= 400 && t < 600;
  });
  igual([valorEn(cambios, 8, 200), valorEn(cambios, 8, 350), valorEn(cambios, 8, 500), valorEn(cambios, 8, 900)], [262, 0, 330, 0]);
});
prueba('A11 original: 120, 255 y 0 cada 2 s', () => {
  const { cambios, serie } = correrSim('a11', P.a11.texto, 6100);
  igual([valorEn(cambios, 9, 1000), valorEn(cambios, 9, 3000), valorEn(cambios, 9, 5000)], [120, 255, 0]);
  igual(serie.slice(0, 3), ['Lento', 'Rapido', 'Apagado']);
});
prueba('A12 original: a 24 °C, lectura, grados y LED apagado', () => {
  const frio = correrSim('a12', P.a12.texto, 600, { cuarto: 24 });
  igual(valorEn(frio.cambios, 13, 500), 0);
  if (!/^Lectura: \d+  Temperatura: 2\d\.\d C$/.test(frio.serie[0])) throw new Error(frio.serie[0]);
});
prueba('A15 original: niveles de fuerza', () => {
  const leds = (fuerza) => { const { cambios } = correrSim('a15', P.a15.texto, 300, { fuerza }); return [5, 6, 7].map((p) => valorEn(cambios, p, 250)); };
  const niveles = [0, 30, 60, 100].map(leds);
  igual(niveles[0], [0, 0, 0], 'sin tocar');
  igual(niveles[3], [1, 1, 1], 'muy fuerte');
});

Object.assign(SOLUCIONES, {
  a6_histeresis: `const int LDR = A0;
const int LED = 13;
bool prendido = false;
void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  int luz = analogRead(LDR);
  int porcentaje = map(luz, 0, 1023, 0, 100);
  Serial.print(porcentaje);
  Serial.println(" %");
  if (luz < 350) {
    prendido = true;
  } else if (luz > 450) {
    prendido = false;
  }
  digitalWrite(LED, prendido ? HIGH : LOW);
  delay(200);
}
`,
  a9_arcoiris: `const int ROJO = 11;
const int VERDE = 10;
const int AZUL = 9;
void color(int r, int g, int b) {
  analogWrite(ROJO, r);
  analogWrite(VERDE, g);
  analogWrite(AZUL, b);
}
void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(AZUL, OUTPUT);
}
void loop() {
  for (int i = 0; i <= 255; i++) {
    color(255 - i, i, 0);
    delay(5);
  }
  color(random(256), random(256), random(256));
  delay(500);
}
`,
  a10_arreglos: `const int BUZZER = 8;
const int DO = 262;
const int RE = 294;
const int MI = 330;
const int FA = 349;
int botones[] = {2, 3, 4, 5};
int notas[] = {DO, RE, MI, FA};
int notaAnterior = 0;
void setup() {
  for (int i = 0; i < 4; i++) {
    pinMode(botones[i], INPUT_PULLUP);
  }
  pinMode(13, OUTPUT);
}
void loop() {
  int nota = 0;
  for (int i = 0; i < 4; i++) {
    if (digitalRead(botones[i]) == LOW) {
      nota = notas[i];
    }
  }
  if (nota != notaAnterior) {
    if (nota > 0) {
      tone(BUZZER, nota);
      digitalWrite(13, HIGH);
    } else {
      noTone(BUZZER);
      digitalWrite(13, LOW);
    }
    notaAnterior = nota;
  }
  delay(10);
}
`,
  a11_rampa: `const int MOTOR = 9;
void setup() {
  pinMode(MOTOR, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  for (int v = 0; v <= 255; v += 5) {
    analogWrite(MOTOR, v);
    Serial.println(v);
    delay(50);
  }
  for (int v = 255; v >= 0; v -= 5) {
    analogWrite(MOTOR, v);
    delay(50);
  }
}
`,
  a12_promedio: `const int SENSOR = A0;
const int LED = 13;
float maxima = 0;
void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}
void loop() {
  long suma = 0;
  for (int i = 0; i < 10; i++) {
    suma += analogRead(SENSOR);
    delay(10);
  }
  float lectura = suma / 10.0;
  float temperatura = lectura * 5.0 / 1024.0 * 100.0;
  float fahrenheit = temperatura * 9.0 / 5.0 + 32.0;
  if (temperatura > maxima) {
    maxima = temperatura;
  }
  if (temperatura < 20) {
    Serial.println("Frio");
  } else if (temperatura <= 30) {
    Serial.println("Agradable");
  } else {
    Serial.println("Calor");
  }
  Serial.println(fahrenheit, 1);
  Serial.println(maxima, 1);
  delay(400);
}
`,
  a15_arreglos: `const int FSR = A0;
int leds[] = {5, 6, 7};
int limites[] = {100, 400, 700};
void setup() {
  for (int i = 0; i < 3; i++) {
    pinMode(leds[i], OUTPUT);
  }
}
void loop() {
  int fuerza = analogRead(FSR);
  for (int i = 0; i < 3; i++) {
    if (fuerza > limites[i]) {
      digitalWrite(leds[i], HIGH);
    } else {
      digitalWrite(leds[i], LOW);
    }
  }
  delay(100);
}
`,
});

prueba('idea A6: porcentaje y sin parpadeos (histéresis)', () => {
  // Lectura que oscila entre 380 y 420: ya prendido, no se apaga.
  let lect = 300;
  const { cambios, serie } = correr(SOLUCIONES.a6_histeresis, 2000, { leerAnalogico: () => lect, cada: (t) => { lect = t < 500 ? 300 : (Math.floor(t / 200) % 2 ? 380 : 420); } });
  igual(valorEn(cambios, 13, 1900), 1);
  igual(serie[0], '29 %');
});
prueba('idea A9: arcoíris y color al azar', () => {
  const { cambios, avisos } = correr(SOLUCIONES.a9_arcoiris, 1500);
  igual([valorEn(cambios, 11, 5), valorEn(cambios, 10, 5)], [254, 1]);
  igual(avisos, []);
});
prueba('aviso A9: analogWrite fuera de 0 a 255', () => {
  const { avisos, cambios } = correr(prog('', 'analogWrite(11, 300);\ndelay(100);'), 300);
  igual(avisos.length, 1);
  if (!avisos[0].mensaje.includes('de 0 a 255')) throw new Error(avisos[0].mensaje);
  igual(avisos[0].linea, 6);
  igual(valorEn(cambios, 11, 50), 255);
});
prueba('idea A10: arreglos con constantes y LED "L"', () => {
  const estado = {};
  const sim = P.a10.def.simulacion;
  const { cambios } = correr(SOLUCIONES.a10_arreglos, 600, {
    leerDigital: (pin) => sim.leerDigital(pin, estado),
    cada: (t) => { estado.tecla3 = t >= 100 && t < 300; },
  });
  igual([valorEn(cambios, 8, 200), valorEn(cambios, 13, 200), valorEn(cambios, 8, 500), valorEn(cambios, 13, 500)], [349, 1, 0, 0]);
});
prueba('idea A11: rampa de subida y bajada', () => {
  const { cambios, serie } = correr(SOLUCIONES.a11_rampa, 5300);
  igual([valorEn(cambios, 9, 0), valorEn(cambios, 9, 2550), valorEn(cambios, 9, 5150)], [0, 255, 0]);
  igual(serie.slice(0, 3), ['0', '5', '10']);
});
prueba('idea A12: error clásico 5 / 1024 da 0 grados', () => {
  const t = P.a12.texto.replace('lectura * 5.0 / 1024.0', 'lectura * 5 / 1024');
  const { serie } = correrSim('a12', t, 100, { cuarto: 24 });
  if (!serie[0].endsWith('Temperatura: 0.0 C')) throw new Error(serie[0]);
});
prueba('idea A12: promedio, Fahrenheit, máxima y zonas', () => {
  const { serie } = correrSim('a12', SOLUCIONES.a12_promedio, 300, { cuarto: 24 });
  igual(serie[0], 'Agradable');
  const f = Number(serie[1]);
  if (!(f > 72 && f < 78)) throw new Error(serie[1]);
});
prueba('idea A15: arreglos con for', () => {
  const { cambios } = correr(SOLUCIONES.a15_arreglos, 300, { leerAnalogico: () => 500 });
  igual([5, 6, 7].map((p) => valorEn(cambios, p, 250)), [1, 1, 0]);
});
prueba('idea A15: analogWrite en el pin 7 avisa que no tiene ~', () => {
  const t = P.a15.texto.replace('digitalWrite(ROJO, HIGH);', 'analogWrite(ROJO, map(fuerza, 0, 1023, 0, 255));');
  const { avisos } = correrSim('a15', t, 300, { fuerza: 100 });
  if (!avisos.some((a) => a.mensaje.includes('no tiene ~'))) throw new Error(JSON.stringify(avisos));
});

// ---------- S40b: pulseIn y el sensor ultrasónico (A8 y A16) ----------
const { crearUltrasonico } = await import('../js/comun/ultrasonico.js');
const { tiempoEco } = await import('../js/practicas/a8.js');
for (const id of ['a8', 'a16']) P[id] = await codigoDe(id);
/** Corre con un HC-SR04 (TRIG 9, ECHO 10) y una caja a `cm` (puede cambiar con `cada`). */
const conSensor = (texto, ms, estado, cada) => {
  const sensor = crearUltrasonico({ trig: 9, echo: 10, duracion: () => tiempoEco(estado.cm) });
  return { ...correr(texto, ms, { pulseIn: sensor.medir, cada: cada && ((t) => cada(t, estado)) }), sensor };
};
/** «Distancia: 5.01 cm» está a menos de 0.05 cm de `cm` (el eco se redondea a µs enteros). */
const cercaDe = (linea, cm) => {
  const m = /^Distancia: (\d+\.\d+) cm$/.exec(linea);
  if (!m || Math.abs(Number(m[1]) - cm) > 0.05) throw new Error(`esperaba unos ${cm} cm y salió «${linea}»`);
};
const claves = (avisos) => avisos.map((a) => a.mensaje);
const tiene = (avisos, parte) => { if (!avisos.some((a) => a.mensaje.includes(parte))) throw new Error(`falta el aviso «${parte}»: ${JSON.stringify(claves(avisos))}`); };

prueba('A8 y A16: el código del editor es el mismo que el .ino', () => {
  igual(P.a8.texto.trim(), ino('a8_distancia_ultrasonico.ino').trim());
  igual(P.a16.texto.trim(), ino('a16_alarma_estacionamiento.ino').trim());
});
prueba('A8 original: mide 20 cm y 5 cm; LED solo cerca', () => {
  const lejos = conSensor(P.a8.texto, 1000, { cm: 20 });
  igual(lejos.serie[0], 'Distancia: 20.00 cm');
  igual(valorEn(lejos.cambios, 13, 900), 0);
  igual(lejos.avisos, [], 'sin avisos');
  // 5 medidas por segundo (cada vuelta: 200 ms + unos 1.6 ms del eco)
  igual(lejos.serie.length, 5);
  const cerca = conSensor(P.a8.texto, 500, { cm: 5 });
  cercaDe(cerca.serie[0], 5);
  igual(valorEn(cerca.cambios, 13, 400), 1);
});
prueba('A8: sin la orden en TRIG, pulseIn espera 1 s y da 0 (y el LED se prende)', () => {
  const t = P.a8.texto.replace('  digitalWrite(TRIG, HIGH);\n', '');
  const r = conSensor(t, 2500, { cm: 30 });
  tiene(r.avisos, 'no recibió la orden');
  igual(r.serie[0], 'Distancia: 0.00 cm');
  igual(r.serie.length, 2, 'una medida cada 1.2 s');
  igual(valorEn(r.cambios, 13, 2400), 1);
});
prueba('A8: orden de 3 µs no mide; orden que se queda en HIGH tampoco', () => {
  const corta = conSensor(P.a8.texto.replace('delayMicroseconds(10);', 'delayMicroseconds(3);'), 1300, { cm: 20 });
  tiene(corta.avisos, 'duró 3 microsegundos');
  igual(corta.serie[0], 'Distancia: 0.00 cm');
  const alto = conSensor(P.a8.texto.replace('  delayMicroseconds(10);\n  digitalWrite(TRIG, LOW);', '  delayMicroseconds(10);'), 1300, { cm: 20 });
  tiene(alto.avisos, 'se quedó en HIGH');
});
prueba('A8: pulseIn(ECHO, LOW), pulseIn en TRIG y en otro pin explican el error', () => {
  tiene(conSensor(P.a8.texto.replace('pulseIn(ECHO, HIGH)', 'pulseIn(ECHO, LOW)'), 1300, { cm: 20 }).avisos, 'pulso HIGH');
  tiene(conSensor(P.a8.texto.replace('pulseIn(ECHO, HIGH)', 'pulseIn(TRIG, HIGH)'), 1300, { cm: 20 }).avisos, 'que es TRIG');
  tiene(conSensor(P.a8.texto.replace('pulseIn(ECHO, HIGH)', 'pulseIn(4, HIGH)'), 1300, { cm: 20 }).avisos, 'no llega ningún pulso');
});
prueba('A8: dos pulseIn con una sola orden: el segundo da 0', () => {
  const t = P.a8.texto.replace('  long tiempo = pulseIn(ECHO, HIGH);', '  long tiempo = pulseIn(ECHO, HIGH);\n  tiempo = pulseIn(ECHO, HIGH);');
  const r = conSensor(t, 1500, { cm: 20 });
  tiene(r.avisos, 'ya se midió');
  igual(r.serie[0], 'Distancia: 0.00 cm');
});
prueba('A8 idea: promedio de 3 medidas', () => {
  const t = P.a8.texto.replace(/  digitalWrite\(TRIG, LOW\);\n  delayMicroseconds\(2\);[\s\S]*?long tiempo = pulseIn\(ECHO, HIGH\);[^\n]*\n/, `  long suma = 0;
  for (int i = 0; i < 3; i++) {
    digitalWrite(TRIG, LOW);
    delayMicroseconds(2);
    digitalWrite(TRIG, HIGH);
    delayMicroseconds(10);
    digitalWrite(TRIG, LOW);
    suma += pulseIn(ECHO, HIGH);
  }
  long tiempo = suma / 3;
`);
  if (!t.includes('suma / 3')) throw new Error('no se aplicó el cambio');
  const r = conSensor(t, 500, { cm: 12 });
  igual(r.avisos, []);
  cercaDe(r.serie[0], 12);
});
prueba('A16 original: zonas verde, amarilla, roja y alto', () => {
  const zona = (cm) => {
    const r = conSensor(P.a16.texto, 700, { cm });
    return [[5, 6, 7].map((p) => valorEn(r.cambios, p, 650)), valorEn(r.cambios, 8, 650) > 0 || r.cambios.some((c) => c[1] === 8 && c[2] > 0), r.serie[0]];
  };
  igual(zona(40), [[1, 0, 0], false, 'Distancia: 40.0 cm']);
  igual(zona(20).slice(0, 2), [[0, 1, 0], true]);
  igual(zona(10).slice(0, 2), [[0, 0, 1], true]);
  igual(zona(3)[0], [0, 0, 1]);
});
prueba('A16: pulseIn en TRIG da 400 cm (verde aunque la pared esté cerca)', () => {
  const r = conSensor(P.a16.texto.replace('pulseIn(ECHO, HIGH, 30000)', 'pulseIn(TRIG, HIGH, 30000)'), 300, { cm: 8 });
  igual(r.serie[0], 'Distancia: 400.0 cm');
  igual(valorEn(r.cambios, 5, 250), 1);
  tiene(r.avisos, 'que es TRIG');
});
prueba('A16: con espera entre la orden y pulseIn, el eco ya pasó', () => {
  const r = conSensor(P.a16.texto.replace('  long tiempo = pulseIn', '  delay(50);\n  long tiempo = pulseIn'), 400, { cm: 20 });
  tiene(r.avisos, 'el eco ya había empezado');
  igual(r.serie[0], 'Distancia: 400.0 cm');
});
prueba('A16: tiempo máximo de 1000 µs solo alcanza de cerca', () => {
  const t = P.a16.texto.replace('pulseIn(ECHO, HIGH, 30000)', 'pulseIn(ECHO, HIGH, 1000)');
  igual(conSensor(t, 300, { cm: 20 }).serie[0], 'Distancia: 400.0 cm');
  cercaDe(conSensor(t, 300, { cm: 6 }).serie[0], 6);
  const r = conSensor(t, 300, { cm: 20 });
  igual(r.avisos, [], 'un tiempo máximo corto no es un error');
});
prueba('micros y delayMicroseconds avanzan el reloj', () => {
  const { serie } = correr(prog('Serial.begin(9600);', 'unsigned long t0 = micros();\ndelayMicroseconds(500);\ndelayMicroseconds(250);\nSerial.println(micros() - t0);\ndelay(100);'), 150);
  igual(serie[0], '750');
});
prueba('pulseIn: errores de escritura', () => {
  error(prog('', 'long t = pulseIn(10);'), 'pulseIn necesita 2 o 3 datos', 6);
  error(prog('', 'delayMicroseconds(-5);'), 'negativos', 6);
  error(prog('', 'long t = pulseIn(10, HIGH, -1);'), 'no puede ser negativo', 6);
});
prueba('pulseIn sin sensor: espera el tiempo máximo y da 0', () => {
  const { serie, ard } = correr(prog('Serial.begin(9600);', 'Serial.println(pulseIn(7, HIGH, 20000));\ndelay(80);'), 205);
  igual(serie, ['0', '0']);
  if (ard.reloj < 200) throw new Error(String(ard.reloj));
});

// ---------- S40c: biblioteca Servo (A7) ----------
P.a7 = await codigoDe('a7');
const servoEn = (cambios, t) => { let v; cambios.forEach((c) => { if (c[3] === 'servo' && c[0] <= t) v = c[2]; }); return v; };
const conServo = (setup, loop, arriba = '') => prog(setup, loop, `#include <Servo.h>\nServo brazo;\n${arriba}`);

prueba('A7: el código del editor es el mismo que el .ino', () => igual(P.a7.texto.trim(), ino('a7_servomotor.ino').trim()));
prueba('A7 original: 0, 90, 180 y regreso grado por grado', () => {
  const { cambios, avisos } = correr(P.a7.texto, 7000);
  igual(avisos, []);
  igual([servoEn(cambios, 0), servoEn(cambios, 500), servoEn(cambios, 1500), servoEn(cambios, 2500)], [0, 0, 90, 180]);
  // El for baja 1 grado cada 15 ms: a los 3000 + 90 × 15 ms va en 90.
  igual(servoEn(cambios, 3000 + 90 * 15 + 1), 90);
  igual(servoEn(cambios, 5800), 0);
  igual(cambios.filter((c) => c[3] === 'servo').length > 180, true);
});
prueba('Servo: attach lleva el brazo a 90° y read() regresa el ángulo (como la biblioteca)', () => {
  const { cambios, serie } = correr(conServo('Serial.begin(9600);\nbrazo.attach(9);', 'Serial.println(brazo.read());\nfor (int a = 0; a <= 180; a++) {\n  brazo.write(a);\n  if (brazo.read() != a) Serial.println(a);\n}\nSerial.println(brazo.readMicroseconds());\nSerial.println(brazo.attached());\ndelay(1000);'), 500);
  igual(servoEn(cambios, 0), 180);
  igual(cambios.find((c) => c[3] === 'servo')[2], 93); // 1500 µs al hacer attach (la biblioteca dice 93°)
  igual(serie, ['93', '2400', '1']); // sin write, read() = 93 en la biblioteca real (1502 µs)
});
prueba('Servo: write antes de attach no mueve, y attach va al último ángulo', () => {
  const { cambios, avisos } = correr(conServo('brazo.write(30);\ndelay(100);\nbrazo.attach(9);', 'delay(100);'), 300);
  igual(cambios.filter((c) => c[3] === 'servo').map((c) => [Math.round(c[0]), c[2]]), [[100, 30]]);
  tiene(avisos, 'sin brazo.attach(9)');
});
prueba('Servo: write(200) se queda en 180 y write(1500) son microsegundos', () => {
  const a = correr(conServo('brazo.attach(9);', 'brazo.write(200);\ndelay(100);'), 200);
  igual(servoEn(a.cambios, 150), 180);
  tiene(a.avisos, 'de 0 a 180 grados');
  const b = correr(conServo('brazo.attach(9);', 'brazo.write(1500);\ndelay(100);'), 200);
  tiene(b.avisos, 'microsegundos');
  igual(servoEn(b.cambios, 150), 92);
  const c = correr(conServo('brazo.attach(9);', 'brazo.writeMicroseconds(1000);\ndelay(100);\nbrazo.writeMicroseconds(2000);\ndelay(100);'), 250);
  igual([servoEn(c.cambios, 50), servoEn(c.cambios, 150)], [44, 141]);
  igual(c.avisos, []);
});
prueba('Servo: detach deja de moverlo y attach(pin, mín, máx) cambia el rango', () => {
  const a = correr(conServo('brazo.attach(9);\nbrazo.write(10);\nbrazo.detach();', 'brazo.write(170);\ndelay(100);'), 200);
  igual(servoEn(a.cambios, 150), 10);
  tiene(a.avisos, 'desconectado (detach)');
  const b = correr(conServo('Serial.begin(9600);\nbrazo.attach(9, 1000, 2000);\nbrazo.write(180);', 'Serial.println(brazo.readMicroseconds());\ndelay(500);'), 100);
  igual(b.serie[0], '2000');
});
prueba('Servo: dos servos y la variable del for con el mismo nombre de otra cosa', () => {
  const t = '#include <Servo.h>\nServo brazo, pinza;\nvoid setup() {\n  brazo.attach(9);\n  pinza.attach(10);\n}\nvoid loop() {\n  brazo.write(20);\n  pinza.write(160);\n  delay(100);\n}\n';
  const { cambios } = correr(t, 200);
  const ult = (pin) => { let v; cambios.forEach((c) => { if (c[1] === pin && c[3] === 'servo') v = c[2]; }); return v; };
  igual([ult(9), ult(10)], [20, 160]);
});
prueba('Servo: errores en español con su línea', () => {
  error('Servo brazo;\nvoid setup() {}\nvoid loop() {}\n', '#include <Servo.h>', 1);
  error('#include <Servo.h>\nServo brazo();\nvoid setup() {}\nvoid loop() {}\n', 'sin paréntesis', 2);
  error('#include <Servo.h>\nvoid setup() {\n  Servo brazo;\n}\nvoid loop() {}\n', 'arriba de setup', 3);
  error(conServo('brazo = 5;', ''), 'es un servo, no un número', 5);
  error(conServo('int x = brazo;', ''), 'es un servo, no un número', 5);
  error(conServo('brazo.wirte(90);', ''), '¿Quisiste decir write?', 5);
  error(conServo('brazo.Write(90);', ''), 'se escribe brazo.write', 5);
  error(conServo('brazo.write();', ''), 'brazo.write necesita 1 dato', 5);
  error(conServo('brazo.attach(9, 1000);', ''), 'attach lleva 1 dato', 5);
  error(conServo('pinza.write(90);', ''), 'Servo pinza;', 5);
  error(conServo('', '', 'int x = 3;\nvoid mover() { x.write(4); }'), 'es una variable, no un objeto', 4);
  error('#include <NewPing.h>\nvoid setup() {}\nvoid loop() {}\n', 'solo entiende las bibliotecas Servo.h, Stepper.h', 1);
  error('#include <Servo.h>\nServo brazo;\nint brazo = 3;\nvoid setup() {}\nvoid loop() {}\n', 'ya existe', 3);
  error('#include <Servo.h>\nServo brazo;\nvoid setup() { brazo.attach(9, 2000, 1000); }\nvoid loop() {}\n', 'debe ser menor', 3);
  error('#include <Servo.h>\nservo brazo;\nvoid setup() {}\nvoid loop() {}\n', '¿Quisiste decir Servo?', 2);
});

// ---------- S40d: biblioteca Stepper (A13) ----------
P.a13 = await codigoDe('a13');
const { seguirBobina } = await import('../js/practicas/a13.js');
/** Pasa los cambios de los pines 8–11 por el modelo del motor de la práctica: { pasos, vibra } a los `t` ms. */
const motorEn = (cambios, t) => {
  const estado = {};
  cambios.forEach((c) => { if (c[0] <= t) seguirBobina(estado, c[1], c[2]); });
  return { pasos: estado.pasos || 0, vibra: estado.vibra || 0 };
};
const conStepper = (setup, loop, arriba = '') => prog(setup, loop, `#include <Stepper.h>\nStepper motor(2048, 8, 10, 9, 11);\n${arriba}`);

prueba('A13: el código del editor es el mismo que el .ino', () => igual(P.a13.texto.trim(), ino('a13_motor_paso_a_paso.ino').trim()));
prueba('A13 original: una vuelta en unos 6 s y regresa en 4 cuartos', () => {
  const { cambios, serie, avisos } = correr(P.a13.texto, 16500);
  igual(avisos, []);
  // 2048 pasos × 2.929 ms = 6.0 s
  igual(motorEn(cambios, 3000).pasos > 1000 && motorEn(cambios, 3000).pasos < 1050, true, 'a la mitad del tiempo, media vuelta');
  igual(motorEn(cambios, 6100), { pasos: 2048, vibra: 0 });
  igual(motorEn(cambios, 15500), { pasos: 0, vibra: 0 });
  igual(serie.slice(0, 3), ['Una vuelta completa', 'Cuarto de vuelta de regreso: 1', 'Cuarto de vuelta de regreso: 2']);
});
prueba('A13: con los pines en orden 8, 9, 10, 11 el motor vibra', () => {
  const { cambios } = correr(P.a13.texto.replace('(PASOS_POR_VUELTA, 8, 10, 9, 11)', '(PASOS_POR_VUELTA, 8, 9, 10, 11)'), 3000);
  if (motorEn(cambios, 3000).vibra === 0) throw new Error('no vibró');
});
prueba('A13: avisos de setSpeed (falta o muy rápido) y error con 0', () => {
  tiene(correr(conStepper('', 'motor.step(100);\ndelay(100);'), 300).avisos, 'sin motor.setSpeed(10)');
  tiene(correr(conStepper('motor.setSpeed(20);', 'motor.step(100);'), 300).avisos, 'unas 15 vueltas por minuto');
  error(conStepper('motor.setSpeed(0);', 'motor.step(10);'), 'mayor que 0', 5);
});
prueba('A13: step es int (40000 da la vuelta) y la idea de girar grados', () => {
  const a = correr(conStepper('motor.setSpeed(15);', 'motor.step(40000);\ndelay(100000);'), 100000);
  igual(motorEn(a.cambios, 100000).pasos, 40000 - 65536);
  // 90 * 2048 no cabe en int: sin (long) da −34 pasos; con (long) da 512
  const sin = correr(conStepper('motor.setSpeed(10);', 'girar(90);\ndelay(5000);', 'void girar(int grados) {\n  motor.step(grados * 2048 / 360);\n}'), 3000);
  igual(motorEn(sin.cambios, 3000).pasos, -34);
  const con = correr(conStepper('motor.setSpeed(10);', 'girar(90);\ndelay(5000);', 'void girar(int grados) {\n  motor.step((long)grados * 2048 / 360);\n}'), 3000);
  igual(motorEn(con.cambios, 3000).pasos, 512);
});
prueba('A13 idea: segundero de 34 pasos por segundo', () => {
  const { cambios } = correr(conStepper('motor.setSpeed(10);', 'motor.step(2048 / 60);\ndelay(1000);'), 3500);
  igual(motorEn(cambios, 3500).pasos, 34 * 4);
});
prueba('Stepper: errores en español con su línea', () => {
  error('Stepper motor(2048, 8, 10, 9, 11);\nvoid setup() {}\nvoid loop() {}\n', '#include <Stepper.h>', 1);
  error('#include <Stepper.h>\nStepper motor;\nvoid setup() {}\nvoid loop() {}\n', 'van entre paréntesis', 2);
  error('#include <Stepper.h>\nStepper motor(2048, 8, 9);\nvoid setup() {}\nvoid loop() {}\n', 'solo entiende el motor de 4 cables', 2);
  error('#include <Stepper.h>\nStepper motor(8, 10, 9, 11);\nvoid setup() {}\nvoid loop() {}\n', 'lleva 5 datos', 2);
  error('#include <Stepper.h>\nStepper motor(2048, 8, 8, 9, 11);\nvoid setup() {}\nvoid loop() {}\n', 'deben ser distintos', 2);
  error('#include <Stepper.h>\nvoid setup() {\n  Stepper motor(2048, 8, 10, 9, 11);\n}\nvoid loop() {}\n', 'arriba de setup', 3);
  error(conStepper('motor.paso(5);', ''), 'no entiende paso', 5);
  error(conStepper('motor.Step(5);', ''), 'se escribe motor.step', 5);
  error(conStepper('int x = motor;', ''), 'es un motor paso a paso, no un número', 5);
  error(conStepper('motor.step();', ''), 'motor.step necesita 1 dato', 5);
});

// ---------- S40d2: pantalla OLED (A14) ----------
P.a14 = await codigoDe('a14');
/** Pantalla falsa: guarda las órdenes y lo que se "ve" (el texto del último display). */
function oledFalsa() {
  const o = { ordenes: [], encendida: false, texto: '', mostrado: null, buf: '' };
  const api = new Proxy({}, {
    get: (_, k) => (...a) => {
      o.ordenes.push([k, ...a]);
      if (k === 'begin') o.encendida = true;
      if (k === 'clearDisplay') o.buf = '';
      if (k === 'print') o.buf += a[0];
      if (k === 'println') o.buf += `${a[0]}\n`;
      if (k === 'display' && o.encendida) o.mostrado = o.buf;
      if (k === 'getCursorX' || k === 'getCursorY') return 0;
      return undefined;
    },
  });
  o.api = api;
  return o;
}
const conOled = (setup, loop, arriba = '') => prog(setup, loop, `#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\nAdafruit_SSD1306 pantalla(128, 64, &Wire, -1);\n${arriba}`);

prueba('A14: el código del editor es el mismo que el .ino', () => igual(P.a14.texto.trim(), ino('a14_planta_inteligente.ino').trim()));
prueba('A14 original: porcentaje, mensaje y barra en la pantalla', () => {
  const sim = P.a14.def.simulacion;
  const pant = oledFalsa();
  const seca = correr(P.a14.texto, 1500, { oled: pant.api, leerAnalogico: (pin) => sim.leerAnalogico(pin, { humedad: 10 }) });
  igual(seca.avisos, []);
  if (!/^Mi planta\n\d+%\nRiegame, por favor!\n$/.test(pant.mostrado)) throw new Error(JSON.stringify(pant.mostrado));
  if (!seca.serie[0].startsWith('Lectura: ')) throw new Error(seca.serie[0]);
  igual(pant.ordenes.filter((o) => o[0] === 'display').length, 2, 'un display por segundo');
  const barra = pant.ordenes.filter((o) => o[0] === 'fillRect').pop();
  igual(barra.slice(0, 3), ['fillRect', 0, 54]);
  const pant2 = oledFalsa();
  correr(P.a14.texto, 500, { oled: pant2.api, leerAnalogico: (pin) => sim.leerAnalogico(pin, { humedad: 80 }) });
  if (!pant2.mostrado.endsWith('Estoy bien :)\n')) throw new Error(pant2.mostrado);
  igual(pant.ordenes.find((o) => o[0] === 'drawLine'), ['drawLine', 0, 10, 127, 10, 1]);
});
prueba('OLED: sin display no se ve nada; sin begin avisa; dirección 0x3D', () => {
  const p1 = oledFalsa();
  correr(P.a14.texto.replace('  pantalla.display();  // ahora sí se ve\n', ''), 1500, { oled: p1.api, leerAnalogico: () => 400 });
  igual(p1.mostrado, null);
  const p2 = oledFalsa();
  const r2 = correr(conOled('', 'pantalla.clearDisplay();\npantalla.display();\ndelay(100);'), 300, { oled: p2.api });
  tiene(r2.avisos, 'antes de pantalla.begin');
  igual(p2.ordenes.length, 0);
  const p3 = oledFalsa();
  const r3 = correr(P.a14.texto.replace('0x3C', '0x3D'), 1500, { oled: p3.api, leerAnalogico: () => 400 });
  tiene(r3.avisos, 'dirección 0x3C y aquí escribiste 0x3D');
  igual(p3.mostrado, null);
  const p4 = oledFalsa();
  tiene(correr(conOled('pantalla.begin(SSD1306_SWITCHCAPVCC);', 'delay(100);'), 200, { oled: p4.api }).avisos, 'sin la dirección, begin usa 0x3D');
});
prueba('OLED: print con números, F(), colores, figuras e invertDisplay', () => {
  const p = oledFalsa();
  const r = correr(conOled('pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C);', 'pantalla.clearDisplay();\npantalla.setTextColor(SSD1306_BLACK, SSD1306_WHITE);\npantalla.print(F("T: "));\npantalla.print(23.456, 1);\npantalla.println(7 / 2);\npantalla.drawCircle(110, 28, 10, SSD1306_WHITE);\npantalla.fillTriangle(0, 0, 5, 5, 0, 5, WHITE);\npantalla.invertDisplay(true);\npantalla.display();\ndelay(100);'), 150, { oled: p.api });
  igual(r.avisos, []);
  igual(p.mostrado, 'T: 23.53\n'); // print(23.456, 1) → 23.5 y luego println(7 / 2) → 3
  igual(p.ordenes.find((o) => o[0] === 'setTextColor'), ['setTextColor', 0, 1]);
  igual(p.ordenes.find((o) => o[0] === 'drawCircle'), ['drawCircle', 110, 28, 10, 1]);
  igual(p.ordenes.find((o) => o[0] === 'invertDisplay'), ['invertDisplay', 1]);
});
prueba('OLED: en una práctica sin pantalla, avisa', () => {
  tiene(correr(conOled('pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C);', 'pantalla.display();\ndelay(100);'), 200).avisos, 'no hay ninguna pantalla');
});
prueba('OLED: errores en español con su línea', () => {
  error('Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);\nvoid setup() {}\nvoid loop() {}\n', '#include <Adafruit_SSD1306.h>', 1);
  error(conOled('', '', '').replace('(128, 64, &Wire, -1)', '(128, 32, &Wire, -1)'), '128 × 64', 4);
  error(conOled('', '', '').replace('(128, 64, &Wire, -1)', '(128, 64, Wire, -1)'), '&Wire', 4);
  error(conOled('pantalla.drawLine(0, 10, 127, 10);', ''), 'drawLine necesita 5 datos', 7);
  error(conOled('pantalla.setcursor(0, 0);', ''), 'se escribe pantalla.setCursor', 7);
  error(conOled('pantalla.drawStar(1, 2);', ''), 'la pantalla no entiende drawStar', 7);
  error(conOled('pantalla.print(F(23));', ''), 'F( ) solo sirve con texto', 7);
  error(conOled('pantalla.setCursor("a", 0);', ''), 'texto entre comillas', 7);
  error(conOled('int x = pantalla;', ''), 'es la pantalla, no un número', 7);
  error(prog('int c = SSD1306_WHITE;', ''), '#include <Adafruit_SSD1306.h>', 3);
  error(conOled('Wire.write(5);', ''), 'solo entiende Wire.begin()', 7);
});
prueba('OLED: Wire.begin() y #define con el tamaño', () => {
  const p = oledFalsa();
  const t = '#include <SPI.h>\n#include <Wire.h>\n#include <Adafruit_GFX.h>\n#include <Adafruit_SSD1306.h>\n#define ANCHO 128\n#define ALTO 64\nAdafruit_SSD1306 display(ANCHO, ALTO, &Wire, -1);\nvoid setup() {\n  Wire.begin();\n  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n  display.clearDisplay();\n  display.setTextSize(2);\n  display.setTextColor(WHITE);\n  display.setCursor(0, 0);\n  display.println("Hola");\n  display.display();\n}\nvoid loop() {\n}\n';
  const r = correr(t, 100, { oled: p.api });
  igual(r.avisos, []);
  igual(p.mostrado, 'Hola\n');
});

// ---------- S41a: modo ESP32 (E1 y E2) ----------
P.e1 = await codigoDe('e1');
P.e2 = await codigoDe('e2');
const inoEsp = (n) => readFileSync(new URL(`../codigos/esp32/${n}`, import.meta.url), 'utf8');
const esp = (texto, ms, op = {}) => correr(texto, ms, { ...op, placa: 'esp32' });

prueba('E1 y E2: el código del editor es el mismo que el .ino', () => {
  igual(P.e1.texto.trim(), inoEsp('e1_parpadeo_esp32.ino').trim());
  igual(P.e2.texto.trim(), inoEsp('e2_sensor_tactil.ino').trim());
});
prueba('E1 original: azul y rojo por turnos cada 500 ms', () => {
  const { cambios, serie, avisos } = esp(P.e1.texto, 2100);
  igual(avisos, []);
  igual([valorEn(cambios, 2, 100), valorEn(cambios, 4, 100), valorEn(cambios, 2, 600), valorEn(cambios, 4, 600)], [1, 0, 0, 1]);
  igual(serie.slice(0, 3), ['Azul', 'Rojo', 'Azul']);
});
prueba('ESP32: int de 32 bits, sizeof(int) = 4 y LED_BUILTIN = 2', () => {
  const t = prog('Serial.begin(115200);\nint grande = 30000 + 10000;\nSerial.println(grande);\nint x = 2000000000;\nSerial.println(x + x);\nSerial.println(sizeof(int));\nSerial.println(LED_BUILTIN);\nSerial.println(A0);', 'delay(1000);');
  igual(esp(t, 100).serie, ['40000', '-294967296', '4', '2', '36']);
  igual(correr(prog('Serial.begin(9600);\nint grande = 30000 + 10000;\nSerial.println(grande);\nSerial.println(sizeof(int));\nSerial.println(LED_BUILTIN);', ''), 100).serie, ['-25536', '2', '13'], 'el UNO sigue igual');
});
prueba('ESP32: pines que no existen, flash, solo entrada y sin pinMode', () => {
  error(prog('pinMode(40, OUTPUT);', ''), 'no existe en el ESP32', 3, 'esp32');
  error(prog('pinMode(7, OUTPUT);', ''), 'memoria del ESP32 (flash)', 3, 'esp32');
  error(prog('int x = analogRead(A1);', ''), 'A1 no existe en el ESP32', 3, 'esp32');
  const a = esp(prog('pinMode(34, OUTPUT);', 'digitalWrite(34, HIGH);\ndelay(100);'), 200);
  tiene(a.avisos, 'solo puede ser entrada');
  const b = esp(prog('', 'digitalWrite(23, HIGH);\ndelay(100);'), 200);
  tiene(b.avisos, 'En el ESP32 el pin no cambia');
  tiene(esp(prog('pinMode(35, INPUT_PULLUP);', 'delay(100);'), 200).avisos, 'no tienen resistencia interna');
});
prueba('ESP32: analogRead de 0 a 4095 solo con ADC; analogWrite en cualquier salida', () => {
  const r = esp(prog('Serial.begin(115200);', 'Serial.println(analogRead(34));\nSerial.println(analogRead(5));\nanalogWrite(23, 128);\ndelay(1000);'), 100, { leerAnalogico: (pin) => (pin === 34 ? 5000 : 777) });
  igual(r.serie, ['4095', '0']);
  tiene(r.avisos, 'no puede medir voltajes');
  igual(r.avisos.length, 1, 'analogWrite(23) sin aviso');
  igual(valorEn(r.cambios, 23, 50), 128);
});
prueba('E2 original: tocar prende el LED; touchRead y sus avisos', () => {
  const sim = P.e2.def.simulacion;
  const estado = {};
  const { cambios, avisos } = esp(P.e2.texto, 1000, { leerTactil: (pin) => sim.leerTactil(pin, estado), cada: (t) => { estado.tocar = t >= 300 && t < 600; } });
  igual(avisos, []);
  igual([valorEn(cambios, 23, 250), valorEn(cambios, 23, 550), valorEn(cambios, 23, 900)], [0, 1, 0]);
  const t0 = esp(P.e2.texto.replace('touchRead(TACTIL)', 'touchRead(T0)'), 300, { leerTactil: () => 12 });
  igual(valorEn(t0.cambios, 23, 250), 1);
  tiene(esp(P.e2.texto.replace('const int TACTIL = 4;', 'const int TACTIL = 5;'), 300, { leerTactil: () => 12 }).avisos, 'no es táctil');
  error(prog('', 'int x = touchRead(4);'), 'solo existe en el ESP32', 6);
});
prueba('ESP32: Servo.h no funciona (usa ledc)', () => {
  error('#include <Servo.h>\nServo brazo;\nvoid setup() {}\nvoid loop() {}\n', 'no funciona en el ESP32', 2, 'esp32');
});

// ---------- S41b: ledc (E8) ----------
P.e8 = await codigoDe('e8');
prueba('E8: el código del editor es el mismo que el .ino', () => igual(P.e8.texto.trim(), inoEsp('e8_servo_pwm.ino').trim()));
prueba('E8 original: duty de 0°, 90° y 180° con int de 32 bits', () => {
  const { cambios, serie, avisos, ard } = esp(P.e8.texto, 3100);
  igual(avisos, []);
  igual(ard.pines[13].ledc, { frecuencia: 50, bits: 16 });
  // 500 µs → 500 × 65535 / 20000 = 1638; 1450 µs → 4751; 2400 µs → 7864
  igual([valorEn(cambios, 13, 500), valorEn(cambios, 13, 1500), valorEn(cambios, 13, 2500)], [1638, 4751, 7864]);
  igual(serie[0], 'Angulo: 0  pulso: 500 us  duty: 1638');
});
prueba('ledc: sin ledcAttach, bits de más, duty fuera de rango, ledcRead y ledcDetach', () => {
  tiene(esp(P.e8.texto.replace('  ledcAttach(SERVO, FRECUENCIA, BITS);  // PWM de 50 Hz en el GPIO 13\n', ''), 500).avisos, 'sin ledcAttach(13');
  tiene(esp(prog('ledcAttach(13, 50, 21);', 'delay(100);'), 200).avisos, 'los bits van de 1 a 20');
  tiene(esp(prog('ledcAttach(13, 5000, 16);', 'delay(100);'), 200).avisos, 'no alcanza el reloj');
  const r = esp(prog('Serial.begin(115200);\nSerial.println(ledcAttach(13, 50, 10));\nledcWrite(13, 2000);\nSerial.println(ledcRead(13));\nSerial.println(ledcDetach(13));\nSerial.println(ledcWrite(13, 5));', 'delay(100);'), 200);
  igual(r.serie, ['1', '1023', '1', '0']);
  tiene(r.avisos, 'el duty va de 0 a 1023');
  tiene(r.avisos, 'sin ledcAttach(13');
});
prueba('ledc: solo en el ESP32 y las funciones del núcleo 2 explican el cambio', () => {
  error(prog('ledcAttach(9, 50, 16);', ''), 'solo existe en el ESP32', 3);
  error(prog('ledcSetup(0, 50, 16);', ''), 'núcleo 2', 3, 'esp32');
  error(prog('ledcAttachPin(13, 0);', ''), 'ledcAttach(pin, frecuencia, bits)', 3, 'esp32');
});

// ---------- S41c: sensor DHT (E3 y E4) ----------
P.e3 = await codigoDe('e3');
P.e4 = await codigoDe('e4');
const DHT11 = { pin: 4, tipo: 11 };
const clima = (estado) => (n) => P.e3.def.simulacion.leerSensor(n, estado);
prueba('E3 y E4: el código del editor es el mismo que el .ino', () => {
  igual(P.e3.texto.trim(), inoEsp('e3_dht11_monitor.ino').trim());
  igual(P.e4.texto.trim(), inoEsp('e4_oled_dht11.ino').trim());
});
prueba('E3 original: una medida cada 2 s y mensaje si se desconecta', () => {
  const estado = { temp: 24, hum: 55 };
  const r = esp(P.e3.texto, 6500, { dht: DHT11, leerSensor: clima(estado), cada: (t) => { estado.suelto = t > 4100 && t < 6200; } });
  igual(r.avisos, []);
  igual(r.serie, ['Temperatura: 24.00 °C   Humedad: 55.00 %', 'Temperatura: 24.00 °C   Humedad: 55.00 %', 'No se pudo leer el DHT11. Revisa los cables.']);
});
prueba('DHT: la biblioteca repite la medida si no han pasado 2 s', () => {
  const estado = { temp: 20, hum: 50 };
  const t = P.e3.texto.replace('delay(2000);', 'delay(500);');
  const r = esp(t, 2600, { dht: DHT11, leerSensor: clima(estado), cada: (ms) => { estado.temp = ms < 700 ? 20 : 30; } });
  // lee a los 0.5 s (20 °C); a los 1, 1.5 y 2 s repite; a los 2.5 s ya lee 30 °C
  igual(r.serie.map((x) => x.slice(13, 18)), ['20.00', '20.00', '20.00', '20.00', '30.00']);
});
prueba('DHT: Fahrenheit, sensación térmica, DHT22 por error, pin equivocado y sin begin', () => {
  const estado = { temp: 35, hum: 60 };
  const base = prog('Serial.begin(115200);\ndht.begin();', 'delay(2000);\nfloat t = dht.readTemperature();\nfloat h = dht.readHumidity();\nSerial.println(dht.readTemperature(true));\nSerial.println(dht.computeHeatIndex(t, h, false), 1);\nSerial.println(isnan(t));', '#include <DHT.h>\nDHT dht(4, DHT11);');
  const r = esp(base, 2100, { dht: DHT11, leerSensor: clima(estado) });
  igual(r.serie, ['95.00', '45.0', '0']); // sensación térmica de la biblioteca: 45.05 °C
  const r22 = esp(base.replace('DHT11', 'DHT22'), 2100, { dht: DHT11, leerSensor: clima(estado) });
  igual(r22.serie[0], `${((35 * 256 * 0.1) * 1.8 + 32).toFixed(2)}`);
  tiene(r22.avisos, 'DHT22');
  const pin = esp(base.replace('DHT dht(4', 'DHT dht(5'), 2100, { dht: DHT11, leerSensor: clima(estado) });
  igual(pin.serie[0], 'nan');
  tiene(pin.avisos, 'conectado al pin 4');
  const sinBegin = esp(prog('Serial.begin(115200);', 'Serial.println(dht.readTemperature());\ndelay(1000);', '#include <DHT.h>\nDHT dht(4, DHT11);'), 2100, { dht: DHT11, leerSensor: clima(estado) });
  igual(sinBegin.serie, ['nan', 'nan', '35.00']);
  tiene(sinBegin.avisos, 'falta dht.begin()');
});
prueba('DHT: errores en español', () => {
  error('DHT dht(4, DHT11);\nvoid setup() {}\nvoid loop() {}\n', '#include <DHT.h>', 1, 'esp32');
  error('#include <DHT.h>\nDHT dht(4);\nvoid setup() {}\nvoid loop() {}\n', 'lleva 2 datos', 2, 'esp32');
  error('#include <DHT.h>\nDHT dht(4, DHT11);\nvoid setup() { dht.readTemp(); }\nvoid loop() {}\n', 'readTemperature', 3, 'esp32');
  error('#include <DHT.h>\nDHT dht(4, DHT11);\nvoid setup() { float x = dht; }\nvoid loop() {}\n', 'es el sensor, no un número', 3, 'esp32');
  error(prog('int x = DHT11;', ''), '#include <DHT.h>', 3, 'esp32');
});
prueba('E4 original: saludo, temperatura y humedad en la pantalla', () => {
  const estado = { temp: 27, hum: 40 };
  const pant = oledFalsa();
  const r = esp(P.e4.texto, 4200, { dht: DHT11, leerSensor: clima(estado), oled: pant.api });
  igual(r.avisos, []);
  igual(pant.mostrado, 'Estacion del clima\n27 C\n40 %\n');
  const pant2 = oledFalsa();
  esp(P.e4.texto, 1000, { dht: DHT11, leerSensor: clima(estado), oled: pant2.api });
  igual(pant2.mostrado, 'Hola!\n');
});

// ---------- S42: A17, sensor de movimiento PIR ----------
const pirMod = await import('../js/practicas/a17.js');
const { salidaPir, CALENTAR_MS } = pirMod;
P.a17 = await codigoDe('a17');
/** Corre A17 con el PIR simulado; `cada(t, estado)` mueve la mano. */
const conPir = (texto, ms, estado, cada) => {
  let ahora = 0;
  return correr(texto, ms, {
    leerDigital: (pin) => (pin === 2 ? salidaPir(estado, ahora) : undefined),
    cada: (t) => { ahora = t; if (cada) cada(t, estado); },
  });
};
const primero = (cambios, pin, valor, desde = 0) => cambios.find(([t, p, v]) => p === pin && v === valor && t >= desde);
prueba('A17: el código del editor es el mismo que el .ino', () => {
  igual(P.a17.texto.trim(), ino('a17_sensor_movimiento_pir.ino').trim());
});
prueba('A17 original: cuenta regresiva, la salida falsa del calentamiento no hace sonar la alarma', () => {
  const r = conPir(P.a17.texto, 31000, { tiempo: 5 });
  igual(r.avisos, [], 'sin avisos');
  igual(r.serie[0], 'Calentando el sensor. No te muevas frente a él...');
  igual(r.serie.slice(1, 4), ['30', '29', '28']);
  igual(r.serie[30], '1');
  igual(r.serie[31], 'Alarma lista');
  igual(primero(r.cambios, 12, 1), undefined, 'LED apagado');
  igual(r.cambios.some(([, p, v, tipo]) => p === 8 && tipo === 'tono' && v > 0), false, 'buzzer callado');
});
prueba('A17 original: la mano a los 35 s prende la alarma; se calla 5 s después de quitarla', () => {
  const r = conPir(P.a17.texto, 45000, { tiempo: 5 }, (t, e) => { e.movimiento = t >= 35000 && t < 36000; });
  const i = r.serie.indexOf('¡Movimiento detectado!');
  if (i < 0) throw new Error(`no detectó: ${r.serie.slice(-3)}`);
  igual(r.serie.slice(i), ['¡Movimiento detectado!', 'Todo tranquilo'], 'un mensaje por cambio');
  const led = primero(r.cambios, 12, 1);
  if (!led || led[0] < 35000 || led[0] > 35020) throw new Error(`LED a destiempo: ${led}`);
  igual(r.cambios.some(([t, p, v, tipo]) => p === 8 && tipo === 'tono' && v === 2000 && t > 35000), true, 'pitido de 2000 Hz');
  // La salida dura 5 s desde el último movimiento (36 s): después de 41.3 s ya no hay pitidos.
  igual(r.cambios.some(([t, p, v, tipo]) => p === 8 && tipo === 'tono' && v > 0 && t > 41300), false, 'callado después de 41 s');
  igual(r.cambios.some(([t, p, v, tipo]) => p === 8 && tipo === 'tono' && v > 0 && t > 40500), true, 'todavía pita a los 40.5 s');
});
prueba('A17 idea: con una cuenta de 3 s la alarma suena sola cerca de los 9 s', () => {
  const r = conPir(P.a17.texto.replace('for (int i = 30;', 'for (int i = 3;'), 14000, { tiempo: 5 });
  const led = primero(r.cambios, 12, 1);
  if (!led || led[0] < 9000 || led[0] > 9100) throw new Error(`esperaba el LED a los 9 s: ${led}`);
  igual(r.serie.filter((x) => x === '¡Movimiento detectado!').length, 1);
});
prueba('A17: puente H alarga la salida con movimiento seguido; puente L la corta y descansa', () => {
  const sigue = (e) => { const s = []; for (let t = CALENTAR_MS; t < CALENTAR_MS + 20000; t += 100) { e.movimiento = true; s.push([t, salidaPir(e, t)]); } return s; };
  const h = sigue({ tiempo: 3 });
  igual(h.every(([, v]) => v === 1), true, 'H: siempre HIGH');
  const l = sigue({ tiempo: 3, jumperL: true });
  const bajo = l.find(([, v]) => v === 0);
  igual(bajo[0], CALENTAR_MS + 3000, 'L: baja a los 3 s');
  const otra = l.find(([t, v]) => v === 1 && t > bajo[0]);
  igual(otra[0], CALENTAR_MS + 3000 + 2500, 'L: vuelve a detectar después del descanso de 2.5 s');
  const e = { tiempo: 3 };
  e.movimiento = true; salidaPir(e, 30000); e.movimiento = false;
  igual(salidaPir(e, 32999), 1); igual(salidaPir(e, 33000), 0);
  e.movimiento = true;
  igual(salidaPir(e, 34000), 0, 'descansando: no detecta');
  igual(salidaPir(e, 35500), 1, 'después del descanso sí');
  igual(e._pir.detecciones, 2);
});
prueba('A17: la traducción en JavaScript hace lo mismo que el código', () => {
  const estado = { tiempo: 5 };
  let ahora = 0;
  const serie = [];
  const ard = crearArduino({
    programa: P.a17.def.programa, alCambiarPin() {}, alImprimir: (t) => serie.push(t),
    leerDigital: (pin) => (pin === 2 ? salidaPir(estado, ahora) : undefined),
  });
  for (let t = 0; t < 45000; t += 10) { ahora = ard.reloj; estado.movimiento = ahora >= 35000 && ahora < 36000; ard.avanzar(10); }
  const r = conPir(P.a17.texto, 45000, { tiempo: 5 }, (t, e) => { e.movimiento = t >= 35000 && t < 36000; });
  igual(serie, r.serie);
});
prueba('A17 reto: contador de personas', () => {
  const t = P.a17.texto.replace('int anterior = LOW;', 'int anterior = LOW;\nint contador = 0;')
    .replace('      Serial.println("¡Movimiento detectado!");', '      Serial.println("¡Movimiento detectado!");\n      contador++;\n      Serial.print("Personas que pasaron: ");\n      Serial.println(contador);');
  const r = conPir(t, 60000, { tiempo: 3 }, (tt, e) => { e.movimiento = (tt >= 31000 && tt < 31500) || (tt >= 45000 && tt < 45500); });
  igual(r.avisos, []);
  igual(r.serie.filter((x) => x.startsWith('Personas')), ['Personas que pasaron: 1', 'Personas que pasaron: 2']);
});

// ---------- S43a: pantalla LCD 16x2 con módulo I2C (A18) ----------
const { crearMemoriaLcd } = await import('../js/comun/lcd-sim.js');
const nuevaLcd = (dirModulo = 0x27) => { const m = crearMemoriaLcd({ direccionModulo: () => dirModulo }); m.encender(); return m; };
prueba('LCD: al conectar, luz prendida y cuadritos; init limpia y apaga la luz', () => {
  const m = nuevaLcd();
  igual(m.texto(), ['████████████████', '']);
  igual(m.estado.luz, true);
  m.api.conectar(0x27, 16, 2); m.api.init();
  igual(m.texto(), [' '.repeat(16), ' '.repeat(16)]);
  igual(m.estado.luz, false, 'init apaga la luz');
  m.api.backlight();
  igual(m.estado.luz, true);
});
prueba('LCD: con otra dirección no contesta (cuadritos y sin cambios)', () => {
  const m = nuevaLcd(0x3F);
  m.api.conectar(0x27, 16, 2); m.api.init(); m.api.noBacklight(); m.api.print('Hola');
  igual(m.texto(), ['████████████████', '']);
  igual(m.estado.luz, true, 'la luz sigue como al conectar');
});
prueba('LCD: lo que sobra se queda; más de 16 letras no se ven; después de 40 sigue en la otra fila', () => {
  const m = nuevaLcd(); m.api.conectar(0x27, 16, 2); m.api.init();
  m.api.print('Temp: 10.0C'); m.api.setCursor(0, 0); m.api.print('Temp: 9.5C');
  igual(m.texto()[0], 'Temp: 9.5CC     ');
  m.api.clear(); m.api.print('Hola, esto es un texto largo');
  igual(m.texto(), ['Hola, esto es un', ' '.repeat(16)]);
  m.api.clear(); m.api.setCursor(38, 0); m.api.print('abcd');
  igual(m.texto()[1].slice(0, 2), 'cd');
});
prueba('LCD: ° del programa (UTF-8) y println salen como letras raras; (char)223 es °', () => {
  const m = nuevaLcd(); m.api.conectar(0x27, 16, 2); m.api.init();
  m.api.print('25°C'); igual(m.texto()[0].slice(0, 5), '25▒▒C');
  m.api.clear(); m.api.print(25.04, 1); m.api.write(223); m.api.println('C');
  igual(m.texto()[0].slice(0, 8), '25.0°C▒▒');
});
prueba('LCD: setCursor como la biblioteca (fila 2 = columna 20 de arriba, fila 5 = la de abajo)', () => {
  const m = nuevaLcd(); m.api.conectar(0x27, 16, 2); m.api.init();
  m.api.setCursor(0, 2); m.api.print('X');
  igual(m.texto(), [' '.repeat(16), ' '.repeat(16)], 'no se ve');
  igual(m.estado.memoria[0][20], 88);
  m.api.setCursor(3, 5); m.api.print('Y');
  igual(m.texto()[1], '   Y            ');
  m.api.scrollDisplayLeft(); m.api.scrollDisplayLeft(); m.api.scrollDisplayLeft();
  igual(m.texto()[1].slice(0, 1), 'Y');
});
{
  const def18 = (await import('../js/practicas/a18.js')).default;
  const { lecturaLm35 } = await import('../js/practicas/a12.js');
  const correr18 = (modulo, gradosC, ms = 1500) => {
    const lcd = crearMemoriaLcd({ direccionModulo: () => modulo });
    lcd.encender();
    const ard = crearArduino({ programa: def18.programa, alCambiarPin() {}, alImprimir() {}, lcd: lcd.api, leerAnalogico: (pin) => (pin === 14 ? lecturaLm35(gradosC) : 0) });
    for (let t = 0; t < ms; t += 10) ard.avanzar(10);
    return lcd;
  };
  prueba('A18: título y temperatura en la pantalla', () => {
    const lcd = correr18(0x27, 24);
    igual(lcd.texto(), ['Termometro LM35 ', 'Temp: 23.9°C    ']);
    igual(lcd.estado.luz, true);
    igual(correr18(0x27, 9.4).texto()[1], 'Temp: 9.3°C     ');
  });
  prueba('A18: con un módulo 0x3F solo hay cuadritos', () => {
    igual(correr18(0x3F, 24).texto(), ['████████████████', '']);
  });
}

// ---------- S43b: LiquidCrystal_I2C en el intérprete (A18) ----------
P.a18 = await codigoDe('a18');
const { lecturaLm35: lm35 } = await import('../js/practicas/a12.js');
/** Corre un programa con la pantalla LCD (módulo en `modulo`) y el LM35 a `gradosC` (puede cambiar con `cada`). */
const conLcd = (texto, ms, { modulo = 0x27, gradosC = 24, cada } = {}) => {
  const lcd = crearMemoriaLcd({ direccionModulo: () => modulo });
  lcd.encender();
  const estado = { gradosC };
  const r = prepararPrograma(texto, {});
  const avisos = [...r.avisos];
  const serie = [];
  const ard = crearArduino({
    programa: r.crear({ alAviso: (x) => avisos.push(x) }), alCambiarPin() {}, alImprimir: (x) => serie.push(x),
    lcd: lcd.api, leerAnalogico: (pin) => (pin === 14 ? lm35(estado.gradosC) : 0),
  });
  for (let t = 0; t < ms; t += 10) { if (cada) cada(ard.reloj, estado); ard.avanzar(10); }
  return { lcd, avisos, serie };
};
prueba('A18: el código del editor es el mismo que el .ino', () => {
  igual(P.a18.texto.trim(), ino('a18_pantalla_lcd_i2c.ino').trim());
});
prueba('A18 en el intérprete: igual que la traducción a JavaScript', () => {
  const r = conLcd(P.a18.texto, 1500);
  igual(r.avisos, []);
  igual(r.lcd.texto(), ['Termometro LM35 ', 'Temp: 23.9°C    ']);
  igual(r.lcd.estado.luz, true);
});
prueba('A18 ideas: sin espacios queda una C pegada; "°" y acentos salen raros con aviso', () => {
  const sin = conLcd(P.a18.texto.replace('lcd.print("C   ");', 'lcd.print("C");'), 3000, { gradosC: 12, cada: (t, e) => { if (t > 1500) e.gradosC = 5; } });
  igual(sin.lcd.texto()[1], 'Temp: 4.9°CC    ');
  const grado = conLcd(P.a18.texto.replace('lcd.print((char)223);', 'lcd.print("°");').replace('"Termometro LM35"', '"Termómetro"'), 1500);
  igual(grado.lcd.texto(), ['Term▒▒metro     ', 'Temp: 23.9▒▒C   ']);
  tiene(grado.avisos, 'no tiene acentos');
});
prueba('A18: sin backlight la luz queda apagada; con 0x3F avisa y salen cuadritos', () => {
  igual(conLcd(P.a18.texto.replace('  lcd.backlight();  // prende la luz de fondo\n', ''), 1500).lcd.estado.luz, false);
  const mal = conLcd(P.a18.texto, 1500, { modulo: 0x3F });
  tiene(mal.avisos, 'tiene la dirección 0x3F y tu programa usa 0x27');
  igual(mal.lcd.texto(), ['████████████████', '']);
  igual(conLcd(P.a18.texto.replace('lcd(0x27', 'lcd(0x3F'), 1500, { modulo: 0x3F }).avisos, []);
});
prueba('LCD en el intérprete: println, setCursor fuera, antes de init y (char) en Serial', () => {
  const base = (setup, loop = '') => prog(setup, loop, '#include <Wire.h>\n#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);');
  const r1 = conLcd(base('  lcd.init();\n  lcd.backlight();\n  lcd.println("Hola");\n  lcd.setCursor(0, 2);\n  lcd.print("X");\n  Serial.begin(9600);\n  Serial.print((char)65);\n  Serial.println((char)66);'), 300);
  tiene(r1.avisos, 'fin de línea');
  tiene(r1.avisos, 'columnas 0 a 15');
  igual(r1.lcd.texto()[0], 'Hola▒▒          ');
  igual(r1.serie, ['AB']);
  const r2 = conLcd(base('  lcd.print("Hola");\n  lcd.init();'), 300);
  tiene(r2.avisos, 'antes de lcd.init()');
  igual(r2.lcd.texto()[0], ' '.repeat(16));
  const r3 = conLcd(base('  lcd.init();\n  lcd.backlight();\n  lcd.write(223);\n  lcd.print(3.14159, 3);\n  lcd.print(7);'), 300);
  igual(r3.lcd.texto()[0], '°3.1427         ');
});
prueba('LCD en el intérprete: errores con explicación', () => {
  error('LiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() {}\nvoid loop() {}\n', '#include <LiquidCrystal_I2C.h>', 1);
  error('#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27);\nvoid setup() {}\nvoid loop() {}\n', 'lleva 3 datos', 2);
  error('#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() { lcd.prin("x"); }\nvoid loop() {}\n', 'no entiende prin', 3);
  error('#include <LiquidCrystal_I2C.h>\nLiquidCrystal_I2C lcd(0x27, 16, 2);\nvoid setup() { lcd.setcursor(0, 1); }\nvoid loop() {}\n', 'lcd.setCursor', 3);
  error('#include <LiquidCrystal_I2C.h>\nvoid setup() { LiquidCrystal_I2C lcd(0x27, 16, 2); }\nvoid loop() {}\n', 'arriba de setup', 2);
});
prueba('A18 reto: temperatura máxima en la fila de arriba', () => {
  const t = P.a18.texto.replace('const int SENSOR = A0;', 'const int SENSOR = A0;\nfloat maxima = 0;')
    .replace('  lcd.setCursor(0, 1);  // columna 0, fila 1 (la de abajo)', '  if (grados > maxima) {\n    maxima = grados;\n  }\n  lcd.setCursor(0, 0);\n  lcd.print("Max: ");\n  lcd.print(maxima, 1);\n  lcd.print("       ");\n  lcd.setCursor(0, 1);');
  const r = conLcd(t, 4000, { gradosC: 30, cada: (tt, e) => { if (tt > 2000) e.gradosC = 20; } });
  igual(r.avisos, []);
  igual(r.lcd.texto(), ['Max: 29.8       ', 'Temp: 19.5°C    ']);
});

// ---------- S44: joystick (A19) ----------
P.a19 = await codigoDe('a19');
const J = await import('../js/practicas/a19.js');
/**
 * Corre A19 (programa en C++ si se da `texto`; si no, la traducción a JavaScript) con la palanca y el botón
 * que diga `mover(t)` → { x, y, sw }. Regresa la pantalla, el monitor serie y los avisos.
 */
const correr19 = (texto, ms, mover = () => ({})) => {
  const lcd = crearMemoriaLcd({ direccionModulo: () => 0x27 });
  lcd.encender();
  let e = { x: 0, y: 0, sw: false };
  const avisos = [];
  const serie = [];
  let programa = J.default.programa;
  if (texto) { const r = prepararPrograma(texto, {}); avisos.push(...r.avisos); programa = r.crear({ alAviso: (x) => avisos.push(x) }); }
  const ard = crearArduino({
    programa, alCambiarPin() {}, alImprimir: (x) => serie.push(x), lcd: lcd.api,
    leerAnalogico: (pin) => (pin === 14 ? J.lecturaX(e) : pin === 15 ? J.lecturaY(e) : 0),
    leerDigital: (pin) => (pin === 2 ? (e.sw ? 0 : 1) : undefined),
  });
  for (let t = 0; t < ms; t += 10) { e = { x: 0, y: 0, sw: false, ...mover(ard.reloj) }; ard.avanzar(10); }
  return { lcd, serie, avisos };
};
const fila19 = (col, f = 0) => [0, 1].map((i) => (i === f ? `${' '.repeat(col)}█${' '.repeat(15 - col)}` : ' '.repeat(16)));
prueba('A19: lecturas del joystick (reposo, topes y diagonal dentro del círculo)', () => {
  igual([J.lecturaX({ x: 0, y: 0 }), J.lecturaY({ x: 0, y: 0 })], [503, 518]);
  igual([J.lecturaX({ x: 1, y: 0 }), J.lecturaX({ x: -1, y: 0 })], [1023, 0]);
  igual([J.lecturaY({ x: 0, y: 1 }), J.lecturaY({ x: 0, y: -1 })], [0, 1023], 'arriba baja, abajo sube');
  igual(J.direccionPalanca(503, 518), 'en medio (zona muerta)');
  igual(J.direccionPalanca(1023, 0), 'arriba y derecha');
});
prueba('LCD: (char)255 es un cuadro lleno', () => {
  const m = nuevaLcd(); m.api.conectar(0x27, 16, 2); m.api.init(); m.api.write(255);
  igual(m.texto()[0][0], '█');
});
prueba('A19: el código del editor es el mismo que el .ino', () => {
  igual(P.a19.texto.trim(), ino('a19_joystick.ino').trim());
});
for (const [nombre, texto] of [['traducción a JavaScript', null], ['intérprete', P.a19.texto]]) {
  prueba(`A19 (${nombre}): en reposo el cuadro no se mueve y el monitor muestra 503, 518 y 1`, () => {
    const r = correr19(texto, 2000);
    igual(r.avisos, []);
    igual(r.lcd.texto(), fila19(7));
    igual(r.serie[0], 'X: 503  Y: 518  Boton: 1');
    igual(r.lcd.estado.luz, true);
  });
  prueba(`A19 (${nombre}): a la derecha llega a la columna 15 y ahí se queda; abajo, arriba y el botón`, () => {
    // Derecha 600 ms: 1 paso en el loop de t=0 y otro cada 150 ms → columna 7 + 4 = 11 (pasos en 0, 150, 300, 450).
    igual(correr19(texto, 600, (t) => (t < 600 ? { x: 1 } : {})).lcd.texto(), fila19(11));
    igual(correr19(texto, 3000, () => ({ x: 1 })).lcd.texto(), fila19(15), 'tope derecho');
    igual(correr19(texto, 3000, () => ({ x: -1, y: -1 })).lcd.texto(), fila19(0, 1), 'izquierda y abajo');
    const vuelta = correr19(texto, 2000, (t) => (t < 600 ? { x: -0.9, y: -0.9 } : t < 1000 ? { y: 1 } : t < 1200 ? {} : t < 1400 ? { sw: true } : {}));
    igual(vuelta.lcd.texto(), fila19(7), 'el botón lo regresa al centro');
    if (!vuelta.serie.some((l) => l.endsWith('Boton: 0'))) throw new Error('el monitor no mostró Boton: 0');
  });
  prueba(`A19 (${nombre}): un movimiento chiquito (dentro de la zona muerta) no mueve el cuadro`, () => {
    igual(correr19(texto, 2000, () => ({ x: 0.3, y: -0.3 })).lcd.texto(), fila19(7));
  });
}
prueba('A19 ideas: zona muerta de 510 → se va solo; sin borrar deja rastro; INPUT deja el botón al aire', () => {
  igual(correr19(P.a19.texto.replace('x < 300', 'x < 510'), 3000).lcd.texto(), fila19(0));
  const rastro = correr19(P.a19.texto.replace('  lcd.print(" ");\n', ''), 600, (t) => (t < 600 ? { x: 1 } : {}));
  igual(rastro.lcd.texto()[0], '       █████    ');
  const orilla = correr19(P.a19.texto.replace('x < 300 && columna > 0', 'x < 300'), 3000, () => ({ x: -1 }));
  tiene(orilla.avisos, 'columnas 0 a 15');
});
prueba('A19 reto: meta en la columna 15 de abajo y GANASTE', () => {
  const t = P.a19.texto
    .replace('  lcd.setCursor(columna, fila);\n  lcd.print((char)255);  // un cuadro lleno', '  lcd.setCursor(15, 1);\n  lcd.print("*");\n  lcd.setCursor(columna, fila);\n  lcd.print((char)255);  // un cuadro lleno')
    .replace('  delay(150);', '  if (columna == 15 && fila == 1) {\n    lcd.setCursor(0, 0);\n    lcd.print("GANASTE");\n    Serial.println("GANASTE");\n  }\n  delay(150);');
  const antes = correr19(t, 500);
  igual(antes.lcd.texto(), ['       █        ', '               *']);
  const r = correr19(t, 3000, () => ({ x: 1, y: -1 }));
  igual(r.avisos, []);
  igual(r.lcd.texto(), ['GANASTE         ', '               █']);
  if (!r.serie.includes('GANASTE')) throw new Error('falta GANASTE en el monitor serie');
});

// ---------- S45a: control remoto infrarrojo (A20) ----------
{
  const IR = await import('../js/practicas/a20.js');
  prueba('A20: señales del control (toque rápido, tecla presionada con repeticiones, otro control)', () => {
    const e = { control: { tecla: '1', nombre: '1', desde: 1000, hasta: null } };
    igual(IR.senalIr(e, 1030), null, 'todavía no termina la señal');
    igual(IR.senalIr(e, 1070), { tecla: '1', command: 0x45, repetida: false, protocolo: 'NEC', address: 0 });
    igual(IR.senalIr(e, 1100), null);
    igual(IR.senalIr(e, 1180).repetida, true, 'primera repetición a los 176 ms');
    igual(IR.senalIr(e, 1500).command, 0x45, 'las que se juntan cuentan como una');
    igual(IR.senalIr(e, 1510), null);
    e.control = { tecla: null, nombre: '2', desde: 2000, hasta: 2030 }; // toque de 30 ms
    igual(IR.senalIr(e, 2100).command, 0x46, 'un toque rápido manda una señal completa');
    igual(IR.senalIr(e, 2300), null);
    e.otroControl = true;
    e.control = { tecla: null, nombre: '1', desde: 3000, hasta: 3100 };
    igual(IR.senalIr(e, 3200).command, 0x04);
    igual(e._ir.total, 3);
    igual(IR.hex(0x0d), '0xD', 'hex sin ceros a la izquierda');
  });
  /** Corre la traducción de A20 con las teclas de `teclas(t)` (t = ms del Arduino, que aquí es el mismo reloj). */
  const correr20 = (ms, teclas, otro = false) => {
    const e = { otroControl: otro, control: { tecla: null, nombre: null, desde: 0, hasta: null } };
    const cambios = []; const serie = [];
    let reloj = 0;
    const ard = crearArduino({
      programa: IR.default.programa, alCambiarPin: (pin, v) => cambios.push([pin, v]), alImprimir: (x) => serie.push(x),
      leerSensor: (n) => (n === 'ir' ? IR.senalIr(e, reloj) : NaN),
    });
    let anterior = null;
    for (let t = 0; t < ms; t += 10) {
      reloj = t;
      const tecla = teclas(t);
      if (tecla !== anterior) {
        e.control = tecla ? { tecla, nombre: tecla, desde: t, hasta: null } : { ...e.control, tecla: null, hasta: t };
        anterior = tecla;
      }
      ard.avanzar(10);
    }
    const leds = Object.fromEntries([12, 10, 8].map((pin) => [pin, (cambios.filter((c) => c[0] === pin).pop() || [pin, 0])[1]]));
    return { serie, leds };
  };
  prueba('A20: 1 prende el rojo, mantener 2 no lo hace parpadear, 1 otra vez lo apaga, 0 apaga todos', () => {
    const r = correr20(3000, (t) => (t >= 100 && t < 150 ? '1' : t >= 400 && t < 1200 ? '2' : t >= 1500 && t < 1600 ? '3' : null));
    igual(r.leds, { 12: 1, 10: 1, 8: 1 });
    igual(r.serie, ['Listo: apunta el control al receptor', 'Codigo: 0x45', 'Codigo: 0x46', 'Codigo: 0x47']);
    const r2 = correr20(3000, (t) => (t >= 100 && t < 150 ? '1' : t >= 400 && t < 450 ? '1' : t >= 700 && t < 750 ? '2' : t >= 1000 && t < 1050 ? '0' : null));
    igual(r2.leds, { 12: 0, 10: 0, 8: 0 });
    igual(r2.serie.slice(-1), ['Codigo: 0x19']);
  });
  prueba('A20: con otro control salen otros códigos y los LEDs no cambian', () => {
    const r = correr20(1000, (t) => (t >= 100 && t < 150 ? '1' : null), true);
    igual(r.serie.slice(-1), ['Codigo: 0x4']);
    igual(r.leds, { 12: 0, 10: 0, 8: 0 });
  });
}

// ---------- S45b: IRremote en el intérprete (A20) ----------
P.a20 = await codigoDe('a20');
{
  const IR = await import('../js/practicas/a20.js');
  /**
   * Corre un programa con el control remoto: `teclas(t)` dice qué tecla está presionada a los t ms
   * (el reloj del Arduino hace de performance.now()). Receptor en el pin 2.
   */
  const conIr = (texto, ms, teclas = () => null, { otro = false, pinReceptor = 2 } = {}) => {
    const e = { otroControl: otro, control: { tecla: null, nombre: null, desde: 0, hasta: null } };
    const r = prepararPrograma(texto, {});
    const avisos = [...r.avisos]; const serie = []; const cambios = [];
    let reloj = 0;
    const ard = crearArduino({
      programa: r.crear({ alAviso: (x) => avisos.push(x), ir: { pin: pinReceptor } }),
      alCambiarPin: (pin, v) => cambios.push([reloj, pin, v]), alImprimir: (x) => serie.push(x),
      leerSensor: (n) => (n === 'ir' ? IR.senalIr(e, reloj) : NaN),
    });
    let anterior = null;
    for (let t = 0; t < ms; t += 10) {
      reloj = t;
      const tecla = teclas(t);
      if (tecla !== anterior) {
        e.control = tecla ? { tecla, nombre: tecla, desde: t, hasta: null } : { ...e.control, tecla: null, hasta: t };
        anterior = tecla;
      }
      ard.avanzar(10);
    }
    const leds = Object.fromEntries([12, 10, 8].map((pin) => [pin, (cambios.filter((c) => c[1] === pin).pop() || [0, pin, 0])[2]]));
    return { avisos, serie, cambios, leds };
  };
  const pulsar = (lista) => (t) => { for (const [desde, hasta, tecla] of lista) if (t >= desde && t < hasta) return tecla; return null; };
  prueba('A20: el código del editor es el mismo que el .ino', () => {
    igual(P.a20.texto.trim(), ino('a20_control_remoto.ino').trim());
  });
  prueba('A20 en el intérprete: igual que la traducción (1, 2 mantenida, 3, 1 y 0)', () => {
    const r = conIr(P.a20.texto, 3000, pulsar([[100, 150, '1'], [400, 1200, '2'], [1500, 1550, '3']]));
    igual(r.avisos, []);
    igual(r.serie, ['Listo: apunta el control al receptor', 'Codigo: 0x45', 'Codigo: 0x46', 'Codigo: 0x47']);
    igual(r.leds, { 12: 1, 10: 1, 8: 1 });
    const r2 = conIr(P.a20.texto, 2000, pulsar([[100, 150, '1'], [400, 450, '1'], [700, 750, '2'], [1000, 1050, '0']]));
    igual(r2.leds, { 12: 0, 10: 0, 8: 0 });
    igual(r2.serie.slice(-1), ['Codigo: 0x19']);
  });
  prueba('A20 ideas: otro control, sin ignorar repeticiones, sin resume, DEC, rawData y pin equivocado', () => {
    const otro = conIr(P.a20.texto, 800, pulsar([[100, 150, '1']]), { otro: true });
    igual(otro.serie.slice(-1), ['Codigo: 0x4']);
    igual(otro.leds, { 12: 0, 10: 0, 8: 0 });
    const cambiado = P.a20.texto.replace('const int TECLA_1 = 0x45;', 'const int TECLA_1 = 0x4;');
    igual(conIr(cambiado, 800, pulsar([[100, 150, '1']]), { otro: true }).leds[12], 1, 'con el código de ese control sí prende');
    // Sin ignorar las repeticiones: 0.6 s presionada = 1 señal + 4 repeticiones → el LED cambia 5 veces.
    const rep = conIr(P.a20.texto.replace('if (repetida == 0) {', 'if (true) {'), 1500, pulsar([[100, 700, '1']]));
    igual(rep.cambios.filter((c) => c[1] === 12).length, 5);
    igual(rep.leds[12], 1);
    // Sin resume: la misma tecla una y otra vez.
    const sin = conIr(P.a20.texto.replace('    IrReceiver.resume();  // listo para la siguiente señal\n', ''), 500, pulsar([[100, 150, '1']]));
    tiene(sin.avisos, 'falta IrReceiver.resume()');
    if (sin.serie.filter((l) => l === 'Codigo: 0x45').length < 20) throw new Error('debía repetir la tecla muchas veces');
    igual(conIr(P.a20.texto.replace('Serial.println(codigo, HEX);', 'Serial.println(codigo, DEC);'), 500, pulsar([[100, 150, '1']])).serie.slice(-1), ['Codigo: 0x69']);
    const raw = conIr(P.a20.texto.replace('Serial.println(codigo, HEX);', 'Serial.println(codigo, HEX);\n      Serial.println(IrReceiver.decodedIRData.decodedRawData, HEX);'), 500, pulsar([[100, 150, '1']]));
    igual(raw.serie.slice(-1), ['BA45FF00']);
    const mal = conIr(P.a20.texto.replace('IrReceiver.begin(RECEPTOR,', 'IrReceiver.begin(3,'), 500, pulsar([[100, 150, '1']]));
    tiene(mal.avisos, 'el receptor está conectado al pin 2 y el programa escucha el pin 3');
    igual(mal.serie, ['Listo: apunta el control al receptor']);
  });
  prueba('A20 reto: OK prende los tres', () => {
    const t = P.a20.texto.replace('const int TECLA_0 = 0x19;', 'const int TECLA_0 = 0x19;\nconst int TECLA_OK = 0x1C;')
      .replace('        digitalWrite(LED_VERDE, LOW);\n      }', '        digitalWrite(LED_VERDE, LOW);\n      } else if (codigo == TECLA_OK) {\n        rojo = HIGH;\n        amarillo = HIGH;\n        verde = HIGH;\n        digitalWrite(LED_ROJO, HIGH);\n        digitalWrite(LED_AMARILLO, HIGH);\n        digitalWrite(LED_VERDE, HIGH);\n        Serial.println("Todos prendidos");\n      }');
    const r = conIr(t, 800, pulsar([[100, 150, 'OK']]));
    igual(r.avisos, []);
    igual(r.leds, { 12: 1, 10: 1, 8: 1 });
    igual(r.serie.slice(-1), ['Todos prendidos']);
  });
}
prueba('Serial con base (HEX, DEC, OCT, BIN) y operadores de bits & | ^', () => {
  const { serie } = correr(prog('  Serial.begin(9600);\n  Serial.println(255, HEX);\n  Serial.println(10, BIN);\n  Serial.println(8, OCT);\n  Serial.println(42, DEC);\n  int n = -1;\n  Serial.println(n, HEX);\n  Serial.println(12 & 10);\n  Serial.println(12 | 3);\n  Serial.println(6 ^ 3);\n  Serial.println(5 & 1 == 1);\n  Serial.println(3.14159, 3);', ''), 50);
  igual(serie, ['FF', '1010', '10', '42', 'FFFFFFFF', '8', '15', '5', '1', '3.142']);
  error(prog('  float x = 2.5;\n  int y = x & 1;', ''), 'solo funciona con números enteros', 4);
});
prueba('IRremote: errores con explicación', () => {
  error(prog('  IrReceiver.begin(2);', ''), '#include <IRremote.hpp>', 3);
  const inc = '#include <IRremote.hpp>';
  error(prog('', '', `${inc}\nIRrecv receptor(2);`), 'versión vieja (2)', 2);
  error(prog('  decode_results r;', '', inc), 'versión vieja (2)', 3);
  error(prog('  IrReceiver.enableIRIn();', '', inc), 'IrReceiver.begin(2, ENABLE_LED_FEEDBACK)', 3);
  error(prog('  IrReceiver.Decode();', '', inc), 'se escribe IrReceiver.decode', 3);
  error(prog('  int c = IrReceiver.decodedIRData.Command;', '', inc), 'decodedIRData.command', 3);
  error(prog('  int c = IrReceiver.decodedIRData.value;', '', inc), 'decodedIRData no tiene value', 3);
  error(prog('  IrReceiver.printIRResultShort(&Serial);', '', inc), 'no se puede usar en este editor', 3);
  error(prog('  IrReceiver.begin();', '', inc), 'IrReceiver.begin lleva el pin', 3);
  error(prog('  irReceiver.begin(2);', '', inc), 'se escribe IrReceiver', 3);
  const sinBegin = correr(prog('', '  if (IrReceiver.decode()) { IrReceiver.resume(); }', inc), 50);
  tiene(sinBegin.avisos, 'falta IrReceiver.begin');
});

// ---------- S46a: teclado 4x4 (A21) ----------
{
  const KP = await import('../js/practicas/a21.js');
  prueba('A21: getKey entrega cada tecla una sola vez y pierde las que se soltaron mientras el programa esperaba', () => {
    const e = { teclado: { tecla: '5', nombre: '5', desde: 100, hasta: null } };
    igual(KP.teclaNueva(e, 110), '5');
    igual(KP.teclaNueva(e, 300), null, 'sigue apretada: no se repite');
    e.teclado = { tecla: null, nombre: '7', desde: 400, hasta: 460 };
    igual(KP.teclaNueva(e, 470), '7', 'toque rápido');
    e.teclado = { tecla: null, nombre: '8', desde: 500, hasta: 560 };
    igual(KP.teclaNueva(e, 3000), null, 'se soltó hace mucho: la biblioteca no la vio');
  });
  /** Corre la traducción de A21 con las teclas de la lista [[ms, tecla], ...] (cada una apretada 60 ms). */
  const correr21 = (ms, lista) => {
    const e = {}; const serie = []; const cambios = [];
    let reloj = 0;
    const ard = crearArduino({
      programa: KP.default.programa, alCambiarPin: (pin, v, tipo) => cambios.push([reloj, pin, v, tipo]),
      alImprimir: (x) => serie.push(x), leerSensor: (n) => (n === 'teclado' ? KP.teclaNueva(e, reloj) : NaN),
    });
    for (let t = 0; t < ms; t += 10) {
      reloj = t;
      for (const [cuando, tecla] of lista) {
        if (t === cuando) e.teclado = { tecla, nombre: tecla, desde: t, hasta: null };
        if (t === cuando + 60) e.teclado = { ...e.teclado, tecla: null, hasta: t };
      }
      ard.avanzar(10);
    }
    const ultimo = (pin) => (cambios.filter((c) => c[1] === pin && c[3] !== 'tono').pop() || [0, pin, 0])[2];
    return { serie, cambios, verde: ultimo(11), rojo: ultimo(12) };
  };
  const escribir = (texto, desde = 100) => [...texto].map((t, i) => [desde + i * 200, t]);
  prueba('A21: 2580# abre 3 s; clave equivocada, de 5 teclas y * borran o niegan', () => {
    const r = correr21(2000, escribir('2580#'));
    igual(r.serie, ['Escribe la clave y presiona #', '****  Clave correcta: abierto']);
    igual([r.verde, r.rojo], [1, 0], 'abierto');
    const r2 = correr21(5000, escribir('2580#'));
    igual(r2.serie.slice(-1), ['Cerrado otra vez']);
    igual([r2.verde, r2.rojo], [0, 1], 'se cierra solo');
    igual(correr21(3000, escribir('1234#')).serie.slice(-1), ['****  Clave incorrecta']);
    igual(correr21(3000, escribir('25801#')).serie.slice(-1), ['*****  Clave incorrecta']);
    igual(correr21(3000, escribir('258#')).serie.slice(-1), ['***  Clave incorrecta']);
    igual(correr21(4000, escribir('99*2580#')).serie.slice(1), ['**  (borrado)', '****  Clave correcta: abierto']);
    const tonos = correr21(800, escribir('2')).cambios.filter((c) => c[1] === 10 && c[3] === 'tono' && c[2] > 0);
    igual(tonos[0][2], 2000, 'clic de la tecla');
  });
}

// ---------- S46b1: char en el intérprete ----------
prueba('char: letras entre comillas sencillas, variables char, arreglos con texto y Serial.print', () => {
  const t = prog(`  Serial.begin(9600);
  char letra = 'A';
  Serial.println(letra);
  Serial.println(letra + 1);
  letra = letra + 2;
  Serial.println(letra);
  Serial.print('*');
  Serial.println('#' == 35);
  char clave[] = "2580";
  Serial.println(clave);
  Serial.println(clave[1]);
  Serial.println(sizeof(clave));
  char nombre[8] = "Ana";
  nombre[0] = 'E';
  Serial.println(nombre);
  unsigned char u = 200;
  Serial.println(u);
  char c = 200;
  Serial.println((int)c);
  char vacia = '\\0';
  if (!vacia) { Serial.println("cero"); }`, '');
  const r = correr(t, 50);
  igual(r.avisos, []);
  igual(r.serie, ['A', '66', 'C', '*1', '2580', '5', '5', 'Ena', '200', '-56', 'cero']);
});
prueba('char: comparar letra por letra (como la cerradura de A21)', () => {
  const t = prog(`  Serial.begin(9600);
  char clave[] = "2580";
  char escrito[] = "2581";
  bool correcta = true;
  for (int i = 0; i < 4; i++) {
    if (escrito[i] != clave[i]) {
      correcta = false;
    }
  }
  Serial.println(correcta);`, '');
  igual(correr(t, 50).serie, ['0']);
});
prueba('char: errores con explicación', () => {
  error(prog("  char c = 'AB';", ''), 'UNA sola letra', 3);
  error(prog("  char c = 'ñ';", ''), 'no cabe en un char', 3);
  error(prog("  char c = '';", ''), 'va una letra', 3);
  error(prog("  char c = 'A;", ''), 'no se cerró', 3);
  error(prog('  char c = \'#\';\n  if (c == "#") {}', ''), "usa comillas sencillas: '#'", 4);
  error(prog('  char clave[4] = "2580";', ''), 'necesita 5 casillas', 3);
  error(prog('  int numeros[] = "123";', ''), 'solo se puede guardar en un arreglo char', 3);
});

// ---------- S46b2: tablas de dos dimensiones y Keypad (A21) ----------
prueba('tablas de dos dimensiones: valores, filas incompletas, cambiar una casilla y sizeof', () => {
  const t = `const byte F = 2;
char tabla[F][3] = { {'a', 'b', 'c'}, {'d', 'e'} };
int m[][2] = { {1, 2}, {3, 4}, {5, 6} };
void setup() {
  Serial.begin(9600);
  Serial.println(tabla[1][1]);
  Serial.println((int)tabla[1][2]);
  m[2][1] = 60;
  int s = 0;
  for (int i = 0; i < 3; i++) {
    for (int j = 0; j < 2; j++) {
      s += m[i][j];
    }
  }
  Serial.println(s);
  Serial.println(sizeof(m));
}
void loop() {}
`;
  const r = correr(t, 30);
  igual(r.avisos, []);
  igual(r.serie, ['e', '0', '75', '12']);
});
prueba('tablas: errores con explicación', () => {
  error('int m[2][3] = { {1, 2, 3, 4}, {5} };\nvoid setup() {}\nvoid loop() {}\n', 'tiene 4 valores y la tabla solo tiene 3 columnas', 1);
  error('int m[2][2] = { {1}, {2}, {3} };\nvoid setup() {}\nvoid loop() {}\n', 'tiene 2 filas, pero le pusiste 3', 1);
  error('int m[2][] = { {1}, {2} };\nvoid setup() {}\nvoid loop() {}\n', 'el segundo tamaño', 1);
  error('int m[2][2] = {1, 2, 3, 4};\nvoid setup() {}\nvoid loop() {}\n', 'cada fila de la tabla m va entre sus propias llaves', 1);
  error('int m[2][2];\nvoid setup() { m[0] = 1; }\nvoid loop() {}\n', 'escribe la fila y la columna', 2);
  error('int m[2][2];\nvoid setup() { m[0][2] = 1; }\nvoid loop() {}\n', 'la columna 2 no existe', 2);
  error('int a[3];\nvoid setup() { a[0][1] = 1; }\nvoid loop() {}\n', 'una sola dimensión', 2);
  error('int m[2][2][2];\nvoid setup() {}\nvoid loop() {}\n', 'tres dimensiones', 1);
  error('int m[2][2];\nvoid setup() { int i = 3; m[i][0] = 1; }\nvoid loop() {}\n', 'tiene 2 filas y 2 columnas', 2);
});
P.a21 = await codigoDe('a21');
{
  const KP = await import('../js/practicas/a21.js');
  const KEYPAD = { filas: [9, 8, 7, 6], columnas: [5, 4, 3, 2], mapa: KP.TECLAS_4X4 };
  /** Corre un programa con el teclado; `lista` = [[ms, tecla], ...] (cada una apretada 60 ms). */
  const conTeclado = (texto, ms, lista) => {
    const r = prepararPrograma(texto, {});
    const avisos = [...r.avisos]; const serie = []; const cambios = [];
    const e = {}; let reloj = 0;
    const ard = crearArduino({
      programa: r.crear({ alAviso: (x) => avisos.push(x), keypad: KEYPAD }),
      alCambiarPin: (pin, v, tipo) => cambios.push([reloj, pin, v, tipo]), alImprimir: (x) => serie.push(x),
      leerSensor: (n) => (n === 'teclado' ? KP.teclaNueva(e, reloj) : NaN),
    });
    for (let t = 0; t < ms; t += 10) {
      reloj = t;
      for (const [cuando, tecla] of lista) {
        if (t === cuando) e.teclado = { tecla, nombre: tecla, desde: t, hasta: null };
        if (t === cuando + 60) e.teclado = { ...e.teclado, tecla: null, hasta: t };
      }
      ard.avanzar(10);
    }
    const ultimo = (pin) => (cambios.filter((c) => c[1] === pin && c[3] !== 'tono').pop() || [0, pin, 0])[2];
    return { avisos, serie, verde: ultimo(11), rojo: ultimo(12) };
  };
  const escribir = (texto, desde = 100) => [...texto].map((t, i) => [desde + i * 200, t]);
  prueba('A21: el código del editor es el mismo que el .ino', () => {
    igual(P.a21.texto.trim(), ino('a21_cerradura_teclado.ino').trim());
  });
  prueba('A21 en el intérprete: igual que la traducción (abre, se cierra, niega, borra)', () => {
    const r = conTeclado(P.a21.texto, 5000, escribir('2580#'));
    igual(r.avisos, []);
    igual(r.serie, ['Escribe la clave y presiona #', '****  Clave correcta: abierto', 'Cerrado otra vez']);
    igual([r.verde, r.rojo], [0, 1]);
    igual(conTeclado(P.a21.texto, 3000, escribir('25801#')).serie.slice(-1), ['*****  Clave incorrecta']);
    igual(conTeclado(P.a21.texto, 4000, escribir('99*2580#')).serie.slice(1), ['**  (borrado)', '****  Clave correcta: abierto']);
  });
  prueba('A21 ideas: otra clave con letras, mostrar la tecla, pines al revés, tabla cambiada y salirse de la clave', () => {
    igual(conTeclado(P.a21.texto.replace('"2580"', '"AB12"'), 3000, escribir('AB12#')).serie.slice(-1), ['****  Clave correcta: abierto']);
    igual(conTeclado(P.a21.texto.replace("Serial.print('*');", 'Serial.print(tecla);'), 3000, escribir('2580#')).serie.slice(-1), ['2580  Clave correcta: abierto']);
    // Filas al revés en el programa: la tecla 2 (fila 1, pin 9) la lee como la fila 4 → '0'.
    const reves = conTeclado(P.a21.texto.replace("Serial.print('*');", 'Serial.println(tecla);').replace('{9, 8, 7, 6}', '{6, 7, 8, 9}'), 1000, escribir('2A'));
    igual(reves.serie.slice(-2), ['0', 'D']);
    igual(conTeclado(P.a21.texto.replace("Serial.print('*');", 'Serial.println(tecla);').replace("{'1', '2', '3', 'A'}", "{'1', '2', '3', '+'}"), 800, escribir('A')).serie.slice(-1), ['+']);
    const pinFuera = conTeclado(P.a21.texto.replace('{5, 4, 3, 2}', '{5, 4, 3, 13}'), 800, escribir('A'));
    tiene(pinFuera.avisos, 'su columna está conectada al pin 2');
    try {
      conTeclado(P.a21.texto.replace('posicion >= 4 || ', ''), 3000, escribir('2580123#'));
      throw new Error('debía salirse del arreglo');
    } catch (err) {
      if (!(err instanceof ErrorPrograma) || !err.message.includes('el arreglo clave tiene 5 casillas')) throw err;
    }
  });
  prueba('Keypad: errores con explicación', () => {
    const base = `char teclas[4][4] = { {'1', '2', '3', 'A'}, {'4', '5', '6', 'B'}, {'7', '8', '9', 'C'}, {'*', '0', '#', 'D'} };
byte pf[4] = {9, 8, 7, 6};
byte pc[4] = {5, 4, 3, 2};
`;
    const fin = '\nvoid setup() {}\nvoid loop() {}\n';
    error(`${base}Keypad k = Keypad(makeKeymap(teclas), pf, pc, 4, 4);${fin}`, '#include <Keypad.h>', 4);
    const inc = '#include <Keypad.h>\n';
    error(`${inc}${base}Keypad k = Keypad(makeKeymap(teclas), pf, pc, 4, 3);${fin}`, 'es de 4 × 4 y al teclado le dices 4 × 3', 5);
    error(`${inc}${base}Keypad k = Keypad(teclas, pf, pc, 4, 4);${fin}`, 'makeKeymap', 5);
    error(`${inc}${base}Keypad k = Keypad(makeKeymap(mapa), pf, pc, 4, 4);${fin}`, 'no conozco la tabla «mapa»', 5);
    error(`${inc}int t[4][4];\nbyte pf[4] = {9, 8, 7, 6};\nbyte pc[4] = {5, 4, 3, 2};\nKeypad k = Keypad(makeKeymap(t), pf, pc, 4, 4);${fin}`, 'tabla de letras', 5);
    error(`${inc}${base}Keypad k = Keypad(makeKeymap(teclas), pf, pc, 4, 4);\nvoid setup() { k.getkey(); }\nvoid loop() {}\n`, 'se escribe k.getKey', 6);
    error(`${inc}${base}byte pocos[2] = {9, 8};\nKeypad k = Keypad(makeKeymap(teclas), pocos, pc, 4, 4);${fin}`, 'solo tiene 2 pines', 6);
  });
}

// ---------- S47: relevador (A22) ----------
P.a22 = await codigoDe('a22');
{
  const RL = await import('../js/practicas/a22.js');
  /** Corre A22 (C++ si se da `texto`; si no, la traducción) con el botón presionado en los intervalos de `presiones`. */
  const correr22 = (texto, ms, presiones, modoInput) => {
    let programa = RL.default.programa; const avisos = [];
    if (texto) { const r = prepararPrograma(texto, {}); avisos.push(...r.avisos); programa = r.crear({ alAviso: (x) => avisos.push(x) }); }
    const serie = []; const cambios = [];
    let reloj = 0; let presionado = false;
    const ard = crearArduino({
      programa, alCambiarPin: (pin, v) => cambios.push([reloj, pin, v]), alImprimir: (x) => serie.push(x),
      leerDigital: (pin) => (pin === 2 ? (presionado ? 0 : 1) : undefined),
    });
    for (let t = 0; t < ms; t += 10) { reloj = t; presionado = presiones.some(([a, b]) => t >= a && t < b); ard.avanzar(10); }
    const rele = cambios.filter((c) => c[1] === 7).map((c) => [c[0], c[2]]);
    return { serie, rele, avisos };
  };
  prueba('A22: relevador pegado o suelto según el módulo (nivel alto o bajo)', () => {
    igual([RL.relevadorActivo(1, {}), RL.relevadorActivo(0, {}), RL.relevadorActivo(0, { nivelBajo: true })], [true, false, true]);
  });
  prueba('A22: el código del editor es el mismo que el .ino', () => {
    igual(P.a22.texto.trim(), ino('a22_relevador_motor.ino').trim());
  });
  for (const [nombre, texto] of [['traducción', null], ['intérprete', P.a22.texto]]) {
    prueba(`A22 (${nombre}): cada presión cambia el relevador una sola vez, aunque se mantenga`, () => {
      const r = correr22(texto, 3000, [[200, 900], [1500, 1600]]);
      igual(r.avisos, []);
      igual(r.rele.map((c) => c[1]), [0, 1, 0], 'empieza apagado, se prende y se apaga');
      igual(r.rele[1][0], 200);
      igual(r.serie, ['Presiona el boton para prender o apagar el motor', 'Relevador cerrado: motor prendido', 'Relevador abierto: motor apagado']);
    });
    prueba(`A22 (${nombre}): los rebotes al presionar y al soltar no cuentan como otra presión`, () => {
      // Al presionar: LOW 10 ms, HIGH 10 ms y luego LOW. Al soltar: HIGH 10 ms, LOW 10 ms y luego HIGH.
      for (const corrimiento of [0, 10, 20, 30, 40]) {
        const a = 200 + corrimiento;
        const r = correr22(texto, 2000, [[a, a + 10], [a + 20, a + 700], [a + 710, a + 720]]);
        igual(r.rele.map((c) => c[1]), [0, 1], `una sola presión (corrimiento ${corrimiento} ms)`);
      }
    });
  }
  prueba('A22 reto: temporizador de 5 s', () => {
    const t = P.a22.texto.replace(/    encendido = !encendido;[\s\S]*?motor apagado"\);\n    \}\n/, '    digitalWrite(RELEVADOR, HIGH);\n    Serial.println("Motor prendido 5 s");\n    delay(5000);\n    digitalWrite(RELEVADOR, LOW);\n    Serial.println("Motor apagado");\n');
    const r = correr22(t, 7000, [[300, 400]]);
    igual(r.avisos, []);
    igual(r.rele, [[0, 0], [300, 1], [5300, 0]]);
  });
}

// ---------- S48: puente H L298N (R1) ----------
P.r1 = await codigoDe('r1');
{
  const R1 = await import('../js/practicas/r1.js');
  prueba('R1: qué hace el motor con ENA, IN1 e IN2 (hoja de datos del L298)', () => {
    const m = (ena, in1, in2) => { const e = R1.estadoMotor({ ena, in1, in2 }); return [e.modo, Math.sign(e.giro)]; };
    igual(m(200, 1, 0), ['adelante', 1]);
    igual(m(200, 0, 1), ['atras', -1]);
    igual(m(200, 0, 0), ['freno', 0], 'IN1 = IN2 con ENA prendido frena');
    igual(m(200, 1, 1), ['freno', 0]);
    igual(m(0, 0, 0), ['libre', 0], 'ENA en 0: suelto');
    igual(m(R1.ARRANQUE - 1, 1, 0), ['adelante', 0], 'muy poco PWM: no arranca');
    igual(R1.estadoMotor({ ena: 255, in1: 1, in2: 0 }).giro, 1);
  });
  prueba('R1: el .ino es el mismo que el código de la página', () => {
    igual(P.r1.texto.trim(), ino('r1_puente_h.ino').trim());
  });
  prueba('R1: el intérprete corre el C++ igual que la simulación (funciones con parámetro definidas después de loop)', () => {
    const correrR1 = (texto) => {
      let programa = R1.default.programa; const avisos = [];
      if (texto) { const r = prepararPrograma(texto, {}); avisos.push(...r.avisos); programa = r.crear({ alAviso: (x) => avisos.push(x) }); }
      const cambios = []; const serie = [];
      const ard = crearArduino({ programa, alCambiarPin: (pin, v, tipo) => cambios.push([ard ? ard.reloj : 0, pin, v, tipo]), alImprimir: (x) => serie.push(x) });
      ard.avanzar(16500);
      return { cambios, serie, avisos };
    };
    const a = correrR1(null); const b = correrR1(P.r1.texto);
    igual(b.avisos, []);
    igual(b.serie, a.serie);
    igual(b.cambios, a.cambios);
    igual(a.serie.slice(0, 5), ['Adelante, lento', 'Adelante, rapido', 'Alto', 'Atras', 'Alto']);
    // A los 6 s (atrás): IN1 LOW, IN2 HIGH y ENA 200.
    const en = (pin, t) => { let v; a.cambios.forEach((c) => { if (c[1] === pin && c[0] <= t) v = c[2]; }); return v; };
    igual([en(5, 6000), en(7, 6000), en(8, 6000)], [200, 0, 1]);
    igual([en(5, 1000), en(7, 1000), en(8, 1000)], [150, 1, 0]);
  });
  // Ideas del editor (S48b).
  const correrIdea = (texto, ms) => {
    const r = prepararPrograma(texto, {}); const avisos = [...r.avisos]; const cambios = []; const serie = [];
    const ard = crearArduino({ programa: r.crear({ alAviso: (x) => avisos.push(x) }), alCambiarPin: (pin, v, tipo) => cambios.push([ard ? ard.reloj : 0, pin, v, tipo]), alImprimir: (x) => serie.push(x) });
    ard.avanzar(ms);
    return { cambios, serie, avisos };
  };
  const sim = (cambios) => { const e = {}; cambios.forEach(([, pin, v, tipo]) => R1.default.simulacion.seguirPin(pin, v, tipo, e)); return R1.estadoMotor(e._r1); };
  prueba('R1 editor: reto del arranque suave con for (sube de 5 en 5 hasta 255)', () => {
    const t = P.r1.texto.replace('  Serial.println("Adelante, lento");\n  adelante(150);\n  delay(2000);\n',
      '  for (int v = 0; v <= 255; v = v + 5) {\n    adelante(v);\n    delay(30);\n  }\n');
    const r = correrIdea(t, 1600);
    igual(r.avisos, []);
    const enas = r.cambios.filter((c) => c[1] === 5).map((c) => c[2]);
    igual([enas[0], enas[1], enas[51], enas.length >= 52], [0, 5, 255, true]);
  });
  prueba('R1 editor: función freno() (IN1 e IN2 en HIGH con ENA prendido) se ve como freno', () => {
    const t = P.r1.texto.replace('  Serial.println("Alto");\n  alto();', '  Serial.println("Freno");\n  freno();')
      + '\nvoid freno() {\n  digitalWrite(IN1, HIGH);\n  digitalWrite(IN2, HIGH);\n  analogWrite(ENA, 255);\n}\n';
    const r = correrIdea(t, 4500);
    igual(r.avisos, []);
    igual(r.serie[2], 'Freno');
    igual(sim(r.cambios).modo, 'freno');
  });
  prueba('R1 editor: ENA en un pin sin ~ da aviso', () => {
    const r = correrIdea(P.r1.texto.replace('const int ENA = 5;', 'const int ENA = 4;'), 500);
    igual(r.avisos.some((x) => /PWM|~/.test(typeof x === 'string' ? x : JSON.stringify(x))), true, JSON.stringify(r.avisos));
  });
}

// ---------- S49: carrito con dos motores (R2) ----------
P.r2 = await codigoDe('r2');
{
  const R2 = await import('../js/practicas/r2.js');
  const { estadoMotor } = await import('../js/practicas/r1.js');
  prueba('R2: el .ino es el mismo que el código de la página', () => {
    igual(P.r2.texto.trim(), ino('r2_carrito.ino').trim());
  });
  const correrR2 = (texto, ms) => {
    let programa = R2.default.programa; const avisos = [];
    if (texto) { const r = prepararPrograma(texto, {}); avisos.push(...r.avisos); programa = r.crear({ alAviso: (x) => avisos.push(x) }); }
    const cambios = []; const serie = [];
    const ard = crearArduino({ programa, alCambiarPin: (pin, v, tipo) => cambios.push([ard ? ard.reloj : 0, pin, v, tipo]), alImprimir: (x) => serie.push(x) });
    ard.avanzar(ms);
    return { cambios, serie, avisos };
  };
  prueba('R2: el intérprete corre el C++ igual que la simulación (abs, velocidades negativas)', () => {
    const a = correrR2(null, 22000); const b = correrR2(P.r2.texto, 22000);
    igual(b.avisos, []);
    igual(b.serie, a.serie);
    igual(b.cambios, a.cambios);
    igual(a.serie.slice(0, 4), ['Adelante', 'Atras', 'Gira a la izquierda', 'Gira a la derecha']);
  });
  prueba('R2: qué hace el carrito con cada combinación de llantas', () => {
    igual([R2.textoCarrito(0.7, 0.7), R2.textoCarrito(-0.7, -0.7), R2.textoCarrito(-0.7, 0.7), R2.textoCarrito(0.7, -0.7), R2.textoCarrito(0, 0)],
      ['avanza derecho', 'retrocede derecho', 'gira a la izquierda en su lugar', 'gira a la derecha en su lugar', 'parado']);
    igual(R2.textoCarrito(0.4, 0.8), 'avanza dando vuelta a la izquierda');
  });
  prueba('R2: con el programa, el carrito avanza ~30 cm, regresa y cada giro es de unos 90°', () => {
    // Misma física que la pieza "conducción": tracción diferencial con VMAX y VIA.
    const r = correrR2(null, 9300);
    const e = {}; let t = 0, x = 0, ang = 0, maxX = 0, angIzq = 0;
    const paso = 5;
    let i = 0;
    for (t = 0; t <= 9300; t += paso) {
      while (i < r.cambios.length && r.cambios[i][0] <= t) { const [, pin, v, tipo] = r.cambios[i]; R2.default.simulacion.seguirPin(pin, v, tipo, e); i++; }
      const s = e._r2 || {};
      const gI = estadoMotor(s.izq).giro, gD = estadoMotor(s.der).giro;
      const vI = gI * R2.VMAX, vD = gD * R2.VMAX;
      ang += ((vD - vI) / R2.VIA) * (paso / 1000);
      x += ((vI + vD) / 2) * Math.cos(ang) * (paso / 1000);
      maxX = Math.max(maxX, x);
      if (t === 7600) angIzq = ang;
    }
    igual(maxX > 0.28 && maxX < 0.36, true, `avanzó ${maxX.toFixed(3)} m`);
    igual(Math.abs(x) < 0.01, true, `regresó a ${x.toFixed(3)} m`);
    const grados = (angIzq * 180) / Math.PI;
    igual(grados > 80 && grados < 100, true, `giro a la izquierda de ${grados.toFixed(0)}°`);
    igual(Math.abs(ang) < 0.02, true, 'el giro a la derecha lo regresa');
  });
}

// ---------- S50: carrito que evita obstáculos (R3) ----------
P.r3 = await codigoDe('r3');
{
  const R3 = await import('../js/practicas/r3.js');
  const { estadoMotor } = await import('../js/practicas/r1.js');
  const { moverCarrito } = await import('../js/comun/carrito.js');
  const { tiempoEco } = await import('../js/practicas/a8.js');
  prueba('R3: el .ino es el mismo que el código de la página', () => {
    igual(P.r3.texto.trim(), ino('r3_evita_obstaculos.ino').trim());
  });
  prueba('R3: el sensor mide la caja de enfrente y las paredes; el carrito no atraviesa nada', () => {
    // Desde la salida, mirando a +X, la primera caja (x = 0.60 − 0.08) queda a 0.52 − 0.113 = 40.7 cm.
    igual(Math.round(R3.distanciaSensor({ x: 0, z: 0, ang: 0 })), 41);
    // Mirando hacia atrás (−X): la pared de atrás está a 32 − 11.3 = 20.7 cm (está a 0.32 − 0.59 = −0.27 m).
    igual(Math.round(R3.distanciaSensor({ x: 0, z: 0, ang: Math.PI })), 16);
    igual([R3.choca(0, 0), R3.choca(0.45, 0.04), R3.choca(-0.15, 0), R3.choca(-0.17, 0)].map((v) => v > 0), [false, true, false, true]);
  });
  // Lazo cerrado sin 3D: programa → pines → motores → física → sensor → programa.
  const correrR3 = (texto, ms) => {
    let programa = R3.default.programa; const avisos = [];
    if (texto) { const r = prepararPrograma(texto, {}); avisos.push(...r.avisos); programa = r.crear({ alAviso: (x) => avisos.push(x) }); }
    const sim = R3.default.simulacion; const e = {}; const serie = [];
    const ard = crearArduino({
      programa, alCambiarPin: (pin, v, tipo) => sim.seguirPin(pin, v, tipo, e), alImprimir: (x) => serie.push(x),
      pulseIn: (pin) => { if (pin !== 11) return 0; const cm = R3.distanciaSensor(e._pose || R3.POSE_SALIDA); return cm ? tiempoEco(cm) : 0; },
    });
    let empujando = 0, maxEmpujando = 0;
    for (let t = 0; t < ms; t += 10) {
      ard.avanzar(10);
      const s = e._r2 || {};
      e._pose = moverCarrito(e._pose || R3.POSE_SALIDA, estadoMotor(s.izq).giro, estadoMotor(s.der).giro, 0.01, R3.choca);
      if (e._pose.choco) { empujando += 10; maxEmpujando = Math.max(maxEmpujando, empujando); } else empujando = 0;
    }
    return { serie, avisos, maxEmpujando, pose: e._pose };
  };
  prueba('R3: el intérprete corre el C++ como la simulación (pulseIn con tiempo máximo, return, tiempo / 58)', () => {
    // En lazo cerrado el intérprete es más fiel al tiempo (pulseIn espera el eco, delayMicroseconds cuenta):
    // las distancias pueden diferir en 1 cm, pero las decisiones son las mismas.
    const a = correrR3(null, 15000); const b = correrR3(P.r3.texto, 15000);
    igual(b.avisos, []);
    const hastaEsquivar = (x) => x.slice(0, x.indexOf('Obstaculo: esquivar') + 1);
    igual(hastaEsquivar(b.serie), hastaEsquivar(a.serie));
    igual(a.serie[0], '40');
    const esquivas = (x) => x.filter((l) => l.startsWith('Obstaculo')).length;
    igual(Math.abs(esquivas(a.serie) - esquivas(b.serie)) <= 1, true, `${esquivas(a.serie)} contra ${esquivas(b.serie)}`);
  });
  for (const [nombre, texto] of [['traducción', null], ['intérprete', P.r3.texto]]) {
    prueba(`R3 (${nombre}): en 2 minutos esquiva muchas veces y nunca se queda rozando más de 3 s`, () => {
      const r = correrR3(texto, 120000);
      const esquivas = r.serie.filter((x) => x.startsWith('Obstaculo')).length;
      igual(esquivas >= 15, true, `esquivó ${esquivas} veces`);
      igual(r.maxEmpujando < 3000, true, `rozó ${r.maxEmpujando} ms seguidos`);
    });
  }
}

// ---------- S51: robot seguidor de línea (R4) ----------
P.r4 = await codigoDe('r4');
{
  const R4 = await import('../js/practicas/r4.js');
  const { estadoMotor } = await import('../js/practicas/r1.js');
  const { moverCarrito } = await import('../js/comun/carrito.js');
  prueba('R4: el .ino es el mismo que el código de la página', () => {
    igual(P.r4.texto.trim(), ino('r4_seguidor_linea.ino').trim());
  });
  prueba('R4: la pista y lo que ven los sensores', () => {
    const d = (x, z) => Math.round(R4.distanciaALinea(x, z) * 1000);
    igual([d(0, 0), d(0.1, -0.5), d(0.5, -0.25), d(-0.5, -0.25), d(0, -0.25), d(0.25, 0.05)], [0, 0, 0, 0, 250, 50]);
    igual(R4.sensoresSobreLinea({ x: 0, z: 0, ang: 0 }), { izq: false, der: false }, 'al salir la cinta queda entre los dos');
    igual(R4.sensoresSobreLinea({ x: 0, z: -0.015, ang: 0 }).der, true, 'carrito corrido a la izquierda: el derecho ve la línea');
  });
  for (const [nombre, texto] of [['traducción', null], ['intérprete', P.r4.texto]]) {
    prueba(`R4 (${nombre}): en 60 s da más de 2 vueltas al óvalo sin salirse de la línea`, () => {
      let programa = R4.default.programa; const avisos = [];
      if (texto) { const r = prepararPrograma(texto, {}); avisos.push(...r.avisos); programa = r.crear({ alAviso: (x) => avisos.push(x) }); }
      const sim = R4.default.simulacion; const e = {};
      const ard = crearArduino({ programa, alCambiarPin: (pin, v, tipo) => sim.seguirPin(pin, v, tipo, e), leerDigital: (pin) => sim.leerDigital(pin, e) });
      let maxD = 0;
      for (let t = 0; t < 60000; t += 5) {
        ard.avanzar(5);
        const s = e._r2 || {};
        e._pose = moverCarrito(e._pose, estadoMotor(s.izq).giro, estadoMotor(s.der).giro, 0.005);
        maxD = Math.max(maxD, R4.distanciaALinea(e._pose.x, e._pose.z));
      }
      igual(avisos, []);
      const vueltas = e._pose.ang / (2 * Math.PI);
      igual(vueltas > 2, true, `dio ${vueltas.toFixed(2)} vueltas`);
      igual(maxD < 0.05, true, `se alejó ${(maxD * 100).toFixed(1)} cm`);
    });
  }
}

// ---------- S52: lección E10 (Internet de las cosas) ----------
{
  const E10 = await import('../js/practicas/e10.js');
  prueba('E10: cada viaje tiene un texto por parada y pasa por los 6 lugares; 3 preguntas bien formadas', () => {
    for (const v of Object.values(E10.VIAJES)) {
      igual(v.textos.length, v.orden.length);
      igual([...v.orden].sort(), [0, 1, 2, 3, 4, 5]);
    }
    igual(E10.VIAJES.ordenar.orden, [...E10.VIAJES.medir.orden].reverse(), 'la orden hace el camino de regreso');
    const d = E10.default;
    igual([d.tipo, d.preguntas.length, d.preguntas.every((q) => q.correcta >= 0 && q.correcta < q.opciones.length)], ['leccion', 3, true]);
  });
}

// ---------- S53: enviar datos a internet (E11) ----------
{
  const E11 = await import('../js/practicas/e11.js');
  prueba('E11: el ThingSpeak simulado guarda, rechaza datos muy seguidos o con otra clave', () => {
    const d = { registros: [] };
    const url = (clave, t) => `http://api.thingspeak.com/update?api_key=${clave}&field1=${t}&field2=50.00`;
    const r = [
      E11.contestarThingSpeak(url(E11.CLAVE_API, '24.00'), d, 1000).cuerpo,
      E11.contestarThingSpeak(url(E11.CLAVE_API, '25.00'), d, 1000 + E11.MINIMO_MS - 1).cuerpo,
      E11.contestarThingSpeak(url('OTRACLAVE0000000', '25.00'), d, 40000).cuerpo,
      E11.contestarThingSpeak(url(E11.CLAVE_API, '26.00'), d, 1000 + E11.MINIMO_MS).cuerpo,
      E11.contestarThingSpeak('http://ejemplo.com/', d, 90000).codigo,
    ];
    igual(r, ['1', '0', '0', '2', 404]);
    igual(d.registros.map((x) => x.f1), [24, 26]);
  });
  prueba('E11: el programa se conecta, manda cada 20 s y avisa sin internet', () => {
    const def = E11.default; const e = { temp: 24, hum: 55 }; const serie = [];
    const ard = crearArduino({
      programa: def.programa, placa: 'esp32', redes: def.simulacion.redes, alImprimir: (x) => serie.push(x),
      leerSensor: (n) => def.simulacion.leerSensor(n, e), http: (url, reloj) => def.simulacion.http(url, e, reloj),
    });
    ard.avanzar(45000);
    e.sinInternet = true;
    ard.avanzar(20000);
    igual(serie, ['Conectando... listo', 'Registro guardado: 1', 'Registro guardado: 2', 'Registro guardado: 3', 'Error al enviar, codigo -1']);
    igual(e._canal.registros.length, 3);
  });
  prueba('E11: sin WiFi conectado, A.http da -1', () => {
    let r = null;
    const ard = crearArduino({ programa: { *setup() {}, *loop(A) { r = A.http('http://api.thingspeak.com/update?api_key=x'); yield A.delay(10); } }, placa: 'esp32', http: () => ({ codigo: 200, cuerpo: '1' }) });
    ard.avanzar(20);
    igual(r, { codigo: -1, cuerpo: '' });
  });
}

// ---------- S54: controlar un LED por internet (E12) ----------
{
  const E12 = await import('../js/practicas/e12.js');
  const leer = (clave = E12.CLAVE_LECTURA, canal = E12.CANAL) => `http://api.thingspeak.com/channels/${canal}/fields/1/last.txt?api_key=${clave}`;
  prueba('E12: el canal guarda órdenes (con 15 s entre ellas) y entrega la última; -1 sin permiso', () => {
    const d = { registros: [] };
    const r = [
      E12.servidorControl(leer(), d, 0).cuerpo,
      E12.servidorControl(E12.enlaceOrden(1), d, 1000).cuerpo,
      E12.servidorControl(E12.enlaceOrden(0), d, 5000).cuerpo,
      E12.servidorControl(leer(), d, 6000).cuerpo,
      E12.servidorControl(leer('OTRA'), d, 6000).cuerpo,
      E12.servidorControl(leer(E12.CLAVE_LECTURA, '999'), d, 6000).cuerpo,
      E12.servidorControl(E12.enlaceOrden(0), d, 16000).cuerpo,
      E12.servidorControl(leer(), d, 17000).cuerpo,
    ];
    igual(r, ['', '1', '0', '1', '-1', '-1', '2', '0']);
  });
  prueba('E12: el ESP32 obedece la orden la siguiente vez que pregunta y sin internet avisa', () => {
    const def = E12.default; const e = {}; const serie = []; const pines = {};
    const ard = crearArduino({
      programa: def.programa, placa: 'esp32', redes: def.simulacion.redes, alImprimir: (x) => serie.push(x),
      alCambiarPin: (pin, v) => { pines[pin] = v; }, http: (url, reloj) => def.simulacion.http(url, e, reloj),
    });
    ard.avanzar(3000);
    E12.servidorControl(E12.enlaceOrden(1), e._ctrl || (e._ctrl = { registros: [] }), 3000);
    ard.avanzar(1000);
    const antes = pines[4];
    ard.avanzar(5000);
    igual([antes, pines[4], pines[2]], [0, 1, 1], 'tarda hasta 5 s; el azul indica conexión');
    e.sinInternet = true;
    ard.avanzar(5000);
    igual(serie, ['Conectando... listo', 'Nueva orden: 1', 'Error al leer, codigo -1']);
  });
}

// ---------- S55: lección S1 (soldadura: seguridad y herramientas) ----------
{
  const S1 = await import('../js/practicas/s1.js');
  prueba('S1: 6 herramientas con ficha completa, lista de seguridad y 3 preguntas', () => {
    igual(S1.HERRAMIENTAS.map((h) => h.id), ['cautin', 'base', 'soldadura', 'extractor', 'lentes', 'desoldador']);
    igual(S1.HERRAMIENTAS.every((h) => h.para.length > 40 && h.cuidado.length > 40), true);
    igual(S1.REGLAS.some((r) => r.includes('127 V')) && S1.REGLAS.some((r) => r.includes('DESCONECTADO')), true, 'avisa de los 127 V y de soldar sin corriente');
    const d = S1.default;
    igual([d.tipo, d.seccion, d.preguntas.length, d.preguntas.every((q) => q.correcta < q.opciones.length)], ['leccion', 'soldadura', 3, true]);
  });
}

// ---------- S56: simulador de soldadura (S2) ----------
{
  const S2 = await import('../js/practicas/s2.js');
  const sim = (pasos) => { const u = S2.crearUnion(); for (const [seg, h] of pasos) { for (let t = 0; t < seg - 1e-9; t += 0.05) S2.avanzarUnion(u, 0.05, h); } return [S2.evaluarUnion(u), u]; };
  prueba('S2: el procedimiento correcto da un volcán y 10', () => {
    const [e, u] = sim([[0.5, { esponja: true }], [1.4, { cautin: true }], [1.2, { cautin: true, soldadura: true }], [0.5, { cautin: true }], [6, {}]]);
    igual([e.puntos, e.forma, u.terminada], [10, 'volcan', true]);
  });
  prueba('S2: sin calentar, la soldadura no se derrite; calentar poco da soldadura fría', () => {
    const u = S2.crearUnion();
    S2.avanzarUnion(u, 0.3, { cautin: true, soldadura: true });
    igual(u.cantidad, 0, 'a 0.3 s la unión está fría');
    const [e] = sim([[0.5, { esponja: true }], [0.9, { cautin: true }], [0.4, { cautin: true, soldadura: true }], [0.1, { soldadura: true }], [6, {}]]);
    igual(e.forma, 'fria');
    igual(e.notas.some((n) => n.includes('alambre se queda pegado')), true, 'quitó el cautín con la soldadura tocando');
  });
  prueba('S2: sobrecalentar, poca y demasiada soldadura, y punta sucia', () => {
    igual(sim([[0.5, { esponja: true }], [6, { cautin: true }], [1.2, { cautin: true, soldadura: true }], [0.3, { cautin: true }], [6, {}]])[0].puntos, 7);
    igual(sim([[0.5, { esponja: true }], [1.4, { cautin: true }], [0.4, { cautin: true, soldadura: true }], [0.3, { cautin: true }], [6, {}]])[0].forma, 'poca');
    igual(sim([[0.5, { esponja: true }], [1.4, { cautin: true }], [2.5, { cautin: true, soldadura: true }], [0.3, { cautin: true }], [6, {}]])[0].forma, 'exceso');
    const [e, u] = sim([[1.4, { cautin: true }], [1.2, { cautin: true, soldadura: true }], [0.3, { cautin: true }], [6, {}]]);
    igual([u.puntaLimpia, e.puntos < 10], [false, true], 'punta sucia: calienta más lento y resta');
  });
}

// ---------- S57: galería de soldaduras (S3) ----------
{
  const S3 = await import('../js/practicas/s3.js');
  prueba('S3: la buena y los 4 errores (fría, puente, exceso, poca) con cómo se ve, por qué y cómo corregir', () => {
    igual(S3.TIPOS.map((t) => t.id), ['buena', 'fria', 'puente', 'exceso', 'poca']);
    igual(S3.TIPOS.every((t) => t.seVe.length > 40 && t.porque.length > 20 && t.corrige.length > 30), true);
    const d = S3.default;
    igual([d.tipo, d.seccion, d.preguntas.length], ['leccion', 'soldadura', 3]);
  });
}

console.log(`Pruebas: ${bien} bien, ${fallas.length} con falla.`);
fallas.forEach((f) => console.log(`  ✘ ${f}`));
process.exit(fallas.length ? 1 : 0);
