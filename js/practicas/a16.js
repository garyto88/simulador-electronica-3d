// ==========================================================
// Práctica A16. Proyecto integrador: alarma de estacionamiento.
// Junta lo de A2 (semáforo), A5 (buzzer), A8 (sensor ultrasónico) y A9 (funciones con parámetros),
// y agrega una función que REGRESA un valor (medirDistancia).
// Protoboard:
//   LEDs (mitad de atrás): pin → a[b] · 220 Ω c[b]–c[b+4] · LED ánodo e[b+4], cátodo e[b+5] · a[b+5] → línea − de arriba
//     verde en el pin 5 (b = 1), amarillo en el 6 (b = 7) y rojo en el 7 (b = 13). GND de arriba → línea − de arriba.
//   Buzzer (mitad de enfrente): pin 8 → f8 · 220 Ω j8–j12 · buzzer + en g12, − en g15 · i15 → línea − de abajo ← GND1
//   HC-SR04 en j20–j23 (VCC, TRIG, ECHO, GND) como en A8: 5V → f20 · pin 9 → g21 · pin 10 → h22 · GND2 → i23
// ==========================================================

import { escenaDistancia, tiempoEco } from './a8.js';

const LUCES = [
  { nombre: 'verde', pin: 5, base: 1, cable: 'verde' },
  { nombre: 'amarillo', pin: 6, base: 7, cable: 'amarillo' },
  { nombre: 'rojo', pin: 7, base: 13, cable: 'rojo' },
];
const TRIG = 9, ECHO = 10, BUZZER = 8;
const LEJOS = 30, CERCA = 15, ALTO = 5; // cm

/** Qué hace la alarma a cierta distancia (lo mismo que decide el loop). */
export function zona(cm) {
  if (cm > LEJOS) return 'lejos';
  if (cm > CERCA) return 'cerca';
  if (cm > ALTO) return 'muy cerca';
  return 'alto';
}

export default {
  id: 'a16',
  editable: true, // se puede programar en editor.html?p=a16
  placa: 'arduino',
  numero: 'A16',
  titulo: 'Proyecto integrador: alarma de estacionamiento',
  objetivo: 'Construir una alarma de estacionamiento que mide la distancia con el HC-SR04 y avisa con un semáforo de LEDs y pitidos cada vez más rápidos.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor ultrasónico HC-SR04', ficha: 'ultrasonico' },
    { cantidad: 3, nombre: 'LEDs: verde, amarillo y rojo', ficha: 'led' },
    { cantidad: 1, nombre: 'Buzzer (de preferencia pasivo, como en A5)', ficha: 'buzzer' },
    { cantidad: 4, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 14, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Una caja o un cuaderno (hace de pared) y un coche de juguete, si quieres', ficha: null },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    const rielCerca = (riel, col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo(riel, n).x - x) < Math.abs(hoyo(riel, mejor).x - x)) mejor = n;
      return hoyo(riel, mejor);
    };

    const piezas = { uno, pb, cableGnd: M.cable(pinUno('GND'), hoyo('sup-', 1), 'negro', { altura: 14 * MM }) };
    LUCES.forEach(({ nombre, pin, base, cable }) => {
      const r = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
      M.colocarEn(r, 'a', hoyo('c', base), 2.5 * MM);
      const led = M.led({ color: nombre });
      led.rotation.y = Math.PI; // ánodo a la izquierda
      M.colocarEn(led, 'anodo', hoyo('e', base + 4), 3 * MM);
      piezas[`r_${nombre}`] = r;
      piezas[`led_${nombre}`] = led;
      piezas[`cable_${nombre}`] = M.cable(pinUno(`D${pin}`), hoyo('a', base), cable, { altura: (12 + base * 0.6) * MM });
      piezas[`gnd_${nombre}`] = M.cable(hoyo('a', base + 5), rielCerca('sup-', base + 5), 'negro', { altura: 5 * MM });
    });

    const rBuzzer = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(rBuzzer, 'a', hoyo('j', 8), 2.5 * MM);
    const buzzer = M.buzzer();
    buzzer.rotation.y = Math.PI; // patita + a la izquierda, junto a la resistencia
    M.colocarEn(buzzer, 'positivo', hoyo('g', 12), 3 * MM);

    const sensor = M.sensorUltrasonico();
    M.colocarEn(sensor, 'VCC', hoyo('j', 20), 3 * MM);
    const { regla, obstaculo, pulso } = escenaDistancia({ THREE, MM, sensor, largoCm: 50 });

    Object.assign(piezas, {
      rBuzzer, buzzer, sensor, regla, obstaculo, pulso,
      cable8: M.cable(pinUno('D8'), hoyo('f', 8), 'naranja', { altura: 20 * MM }),
      buzzerGnd: M.cable(hoyo('i', 15), rielCerca('inf-', 15), 'negro', { altura: 5 * MM }),
      cableGnd1: M.cable(pinUno('GND1'), hoyo('inf-', 1), 'negro', { altura: 10 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('f', 20), 'rojo', { altura: 22 * MM }),
      cableTrig: M.cable(pinUno('D9'), hoyo('g', 21), 'morado', { altura: 18 * MM }),
      cableEcho: M.cable(pinUno('D10'), hoyo('h', 22), 'azul', { altura: 22 * MM }),
      cableGndSensor: M.cable(pinUno('GND2'), hoyo('i', 23), 'negro', { altura: 14 * MM }),
    });
    return piezas;
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Une el GND de arriba del Arduino con la línea − de arriba de la protoboard.', piezas: ['uno', 'pb', 'cableGnd'], nuevo: 'GND → línea − de arriba', enfoque: ['uno', 'pb'] },
    { texto: 'Arma el semáforo como en A2, pero más juntito: verde con resistencia de c1 a c5 y LED en e5 (larga) y e6 (corta); amarillo de c7 a c11 y LED en e11 y e12; rojo de c13 a c17 y LED en e17 y e18.', piezas: ['r_verde', 'led_verde', 'r_amarillo', 'led_amarillo', 'r_rojo', 'led_rojo'], nuevo: 'Semáforo de LEDs' },
    { texto: 'Patitas cortas a tierra: cables negros de a6, a12 y a18 a la línea − de arriba.', piezas: ['gnd_verde', 'gnd_amarillo', 'gnd_rojo'], nuevo: 'Cátodos a la línea −' },
    { texto: 'Une los pines: el 5 con a1 (verde), el 6 con a7 (amarillo) y el 7 con a13 (rojo).', piezas: ['cable_verde', 'cable_amarillo', 'cable_rojo'], nuevo: 'Pines 5, 6 y 7' },
    { texto: 'Buzzer en la mitad de enfrente: resistencia de 220 Ω de j8 a j12 y el buzzer con su patita + en g12 y la − en g15.', piezas: ['rBuzzer', 'buzzer'], nuevo: 'Buzzer: + en g12' },
    { texto: 'Une el pin 8 con f8, i15 con la línea − de abajo y el GND1 del Arduino con esa misma línea.', piezas: ['cable8', 'buzzerGnd', 'cableGnd1'], nuevo: 'Pin 8 y GND del buzzer' },
    { texto: 'Coloca el HC-SR04 en j20, j21, j22 y j23 con los "ojos" hacia afuera, como en A8. Une 5V con f20 y GND2 con i23.', piezas: ['sensor', 'cable5v', 'cableGndSensor'], nuevo: 'Sensor: 5V y GND' },
    { texto: 'Une el pin 9 con g21 (TRIG) y el pin 10 con h22 (ECHO).', piezas: ['cableTrig', 'cableEcho'], nuevo: 'TRIG → 9, ECHO → 10' },
    { texto: 'Sube el programa y acerca poco a poco una caja (la "pared") al sensor: verde, luego amarillo con pitidos lentos, rojo con pitidos rápidos y, a menos de 5 cm, ¡un pitido continuo!', piezas: ['regla', 'obstaculo'], nuevo: 'La "pared"', enfoque: ['sensor', 'regla'], direccion: [1, 0.75, 0.15] },
  ],

  codigo: {
    archivo: 'a16_alarma_estacionamiento.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Este proyecto junta piezas que ya conoces: el semáforo (A2), el buzzer (A5) y el sensor ultrasónico (A8). Los coches de verdad tienen un sensor así en la defensa.',
        lineas: [
          ['// Práctica A16: alarma de estacionamiento', ''],
          ['// HC-SR04: TRIG al pin 9 y ECHO al pin 10.', ''],
          ['// LEDs con 220 ohms: verde 5, amarillo 6, rojo 7. Buzzer con 220 ohms: pin 8.', ''],
          ['', ''],
          [`const int TRIG = ${TRIG};`, ''],
          [`const int ECHO = ${ECHO};`, ''],
          ['const int VERDE = 5;', ''],
          ['const int AMARILLO = 6;', ''],
          ['const int ROJO = 7;', ''],
          [`const int BUZZER = ${BUZZER};`, ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(TRIG, OUTPUT);', 'TRIG lanza el sonido: es salida.'],
          ['  pinMode(ECHO, INPUT);', 'ECHO avisa cuándo regresó el eco: es entrada.'],
          ['  pinMode(VERDE, OUTPUT);', ''],
          ['  pinMode(AMARILLO, OUTPUT);', ''],
          ['  pinMode(ROJO, OUTPUT);', ''],
          ['  Serial.begin(9600);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Funciones: medir y prender el semáforo',
        explicacion: 'Una función es un "paquete" de instrucciones con nombre. medirDistancia() hace todo lo de A8 y REGRESA el resultado con return; semaforo() recibe qué LED prender, como la función color() de A9. Así el loop queda corto y fácil de leer.',
        lineas: [
          ['// Mide la distancia en centímetros (como en la práctica A8)', ''],
          ['float medirDistancia() {', 'float antes del nombre quiere decir que la función regresa un número con decimales.'],
          ['  digitalWrite(TRIG, LOW);', ''],
          ['  delayMicroseconds(2);', ''],
          ['  digitalWrite(TRIG, HIGH);  // un "grito" de 10 microsegundos', 'Igual que en A8: un pulso corto en TRIG lanza el ultrasonido.'],
          ['  delayMicroseconds(10);', ''],
          ['  digitalWrite(TRIG, LOW);', ''],
          ['  long tiempo = pulseIn(ECHO, HIGH, 30000);  // espera máximo 30 ms', 'El tercer número es cuánto esperar el eco como máximo (30 000 microsegundos, unos 5 metros). Si no regresa, pulseIn da 0.'],
          ['  if (tiempo == 0) {', '== pregunta "¿es igual a?" (un solo = guarda un valor; dos = comparan).'],
          ['    return 400;  // no hubo eco: no hay nada cerca', 'Sin eco no hay nada enfrente: regresamos 400 cm para que el semáforo quede en verde.'],
          ['  }', ''],
          ['  return tiempo * 0.0343 / 2;  // en centímetros', 'La fórmula de A8: el sonido recorre 0.0343 cm cada microsegundo, y va y regresa (por eso entre 2). return entrega el resultado a quien llamó a la función.'],
          ['}', ''],
          ['', ''],
          ['// Prende los LEDs que le digas (HIGH) y apaga los demás (LOW)', ''],
          ['void semaforo(int verde, int amarillo, int rojo) {', 'void quiere decir que esta función no regresa nada: solo hace algo.'],
          ['  digitalWrite(VERDE, verde);', ''],
          ['  digitalWrite(AMARILLO, amarillo);', ''],
          ['  digitalWrite(ROJO, rojo);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Decidir: loop()',
        explicacion: 'De lejos a cerca, con else if: solo se cumple la primera condición verdadera. Mientras más cerca, más corta la pausa entre pitidos.',
        lineas: [
          ['void loop() {', ''],
          ['  float distancia = medirDistancia();', 'Llamamos a la función y guardamos lo que regresa.'],
          ['  Serial.print("Distancia: ");', ''],
          ['  Serial.print(distancia, 1);', ''],
          ['  Serial.println(" cm");', ''],
          ['', ''],
          [`  if (distancia > ${LEJOS}) {          // lejos: puedes avanzar`, `Más de ${LEJOS} cm: verde y en silencio.`],
          ['    semaforo(HIGH, LOW, LOW);', ''],
          ['    noTone(BUZZER);', ''],
          ['    delay(200);', ''],
          [`  } else if (distancia > ${CERCA}) {   // cerca: con cuidado`, `Entre ${CERCA} y ${LEJOS} cm: amarillo.`],
          ['    semaforo(LOW, HIGH, LOW);', ''],
          ['    tone(BUZZER, 1000, 100);     // pitido de 100 ms', 'Con un tercer número, tone suena esos milisegundos y se calla solo.'],
          ['    delay(500);                  // pitidos lentos', ''],
          [`  } else if (distancia > ${ALTO}) {    // muy cerca`, `Entre ${ALTO} y ${CERCA} cm: rojo.`],
          ['    semaforo(LOW, LOW, HIGH);', ''],
          ['    tone(BUZZER, 1000, 100);', ''],
          ['    delay(200);                  // pitidos rápidos', 'La pausa es más corta: los pitidos se oyen más seguido.'],
          ['  } else {                       // ¡alto!', `A ${ALTO} cm o menos.`],
          ['    semaforo(LOW, LOW, HIGH);', ''],
          ['    tone(BUZZER, 1500);          // sonido continuo', 'Sin duración: suena sin parar (más agudo) hasta que la distancia aumente y llegue a noTone.'],
          ['    delay(100);', ''],
          ['  }', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(TRIG, A.OUTPUT);
      A.pinMode(ECHO, A.INPUT);
      LUCES.forEach((l) => A.pinMode(l.pin, A.OUTPUT));
      A.Serial.begin(9600);
    },
    *loop(A) {
      // medirDistancia()
      A.digitalWrite(TRIG, A.LOW);
      A.delayMicroseconds(2);
      A.digitalWrite(TRIG, A.HIGH);
      A.delayMicroseconds(10);
      A.digitalWrite(TRIG, A.LOW);
      const tiempo = A.pulseIn(ECHO, A.HIGH, 30000);
      const distancia = tiempo === 0 ? 400 : (tiempo * 0.0343) / 2;
      const semaforo = (v, a, r) => { A.digitalWrite(5, v); A.digitalWrite(6, a); A.digitalWrite(7, r); };

      A.Serial.print('Distancia: ');
      A.Serial.print(distancia.toFixed(1));
      A.Serial.println(' cm');
      if (distancia > LEJOS) {
        semaforo(A.HIGH, A.LOW, A.LOW);
        A.noTone(BUZZER);
        yield A.delay(200);
      } else if (distancia > CERCA) {
        semaforo(A.LOW, A.HIGH, A.LOW);
        A.tone(BUZZER, 1000, 100);
        yield A.delay(500);
      } else if (distancia > ALTO) {
        semaforo(A.LOW, A.LOW, A.HIGH);
        A.tone(BUZZER, 1000, 100);
        yield A.delay(200);
      } else {
        semaforo(A.LOW, A.LOW, A.HIGH);
        A.tone(BUZZER, 1500);
        yield A.delay(100);
      }
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar" (sube el volumen) y acerca la caja poco a poco: verde a más de ${LEJOS} cm, amarillo con pitidos lentos, rojo con pitidos rápidos y, a ${ALTO} cm o menos, un pitido continuo.`,
    pines: [[TRIG, 'TRIG'], [ECHO, 'ECHO'], [5, 'LED verde'], [6, 'LED amarillo'], [7, 'LED rojo'], [BUZZER, 'buzzer']],
    // Desde atrás del circuito (como si fueras en el coche): los LEDs y el buzzer quedan cerca y grandes,
    // y la regla con la caja se ve al fondo, enfrente del sensor.
    enfoque: ['sensor', 'led_verde', 'led_rojo', 'buzzer', 'obstaculo'],
    direccion: [0.15, 1.1, -1],
    controles: [
      {
        tipo: 'deslizador', id: 'cm', etiqueta: 'Distancia de la pared', min: 2, max: 45, valor: 35,
        formato: (v) => `${v} cm · ${zona(v)}`,
        alCambiar: (v, p) => p.obstaculo.userData.setDistancia(v),
      },
    ],
    pulseIn: (pin, nivel, estado) => (pin === ECHO ? tiempoEco(estado.cm ?? 40, (Math.random() - 0.5) * 24) : 0),
    alPin(pin, valor, tipo, p) {
      if (pin === TRIG && valor) p.pulso.userData.lanzar();
      const luz = LUCES.find((l) => l.pin === pin);
      if (luz) p[`led_${luz.nombre}`].userData.setEncendido(valor ? 0.9 : 0);
      if (pin === BUZZER && tipo === 'tono' && p.buzzer.userData.sonando !== valor > 0) p.buzzer.userData.setSonando(valor > 0);
    },
    reiniciar(p) {
      p.pulso.userData.apagar();
      LUCES.forEach((l) => p[`led_${l.nombre}`].userData.setEncendido(0));
      p.buzzer.userData.setSonando(false);
    },
  },

  preguntas: [
    {
      pregunta: 'Si la pared está a 20 cm, ¿qué hace la alarma?',
      opciones: ['Verde y en silencio', 'Amarillo con pitidos lentos', 'Rojo con pitidos rápidos'],
      correcta: 1,
      explicacion: `20 no es mayor que ${LEJOS}, pero sí es mayor que ${CERCA}: entra en el primer else if (amarillo, pitido cada medio segundo).`,
    },
    {
      pregunta: '¿Qué hace return en la función medirDistancia()?',
      opciones: ['Reinicia el Arduino', 'Entrega el resultado (la distancia) a quien llamó a la función', 'Regresa al principio del loop'],
      correcta: 1,
      explicacion: 'En el loop, float distancia = medirDistancia(); guarda en distancia el número que entregó return.',
    },
    {
      pregunta: '¿Qué diferencia hay entre tone(BUZZER, 1000, 100) y tone(BUZZER, 1500)?',
      opciones: ['Ninguna', 'El primero suena 100 milisegundos y se calla solo; el segundo suena sin parar hasta noTone', 'El primero suena más fuerte'],
      correcta: 1,
      explicacion: 'El tercer número es la duración. Sin él, el buzzer sigue sonando hasta que el programa llame a noTone.',
    },
  ],
  reto: {
    texto: 'Haz que los pitidos se aceleren poco a poco, como en los coches de verdad: entre más cerca, más corta la pausa (no solo en dos escalones).',
    pista: `Junta las zonas amarilla y roja en una sola: si distancia > ${ALTO}, haz tone(BUZZER, 1000, 80); y delay(map(distancia, ${ALTO}, ${LEJOS}, 80, 600)); (a ${ALTO} cm, pausa de 80 ms; a ${LEJOS} cm, de 600 ms). Deja el color del LED con los if de antes.`,
  },
};
