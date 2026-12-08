// ==========================================================
// Práctica E8. Servomotor con PWM: el ESP32 hace él mismo la señal del servo con ledcAttach/ledcWrite
// (50 Hz, 16 bits), sin biblioteca. El ancho del pulso (0.5 a 2.4 ms) dice el ángulo.
// ESP32 como en E1 (filas b e i; D23 en la columna 16). La fila de atrás queda en la fila b:
//   VIN en la columna 2, GND en la 3 y D13 (GPIO 13) en la 4 → se usan a2, a3 y a4.
// Servo SG90 detrás de la protoboard; su conector hembra recibe tres cables:
//   a3 (GND) → café · a2 (VIN, 5 V del USB) → rojo · a4 (GPIO 13) → naranja (señal).
// ==========================================================

import { transportador, GRADOS_POR_SEGUNDO } from './a7.js';

const SERVO = 13;
const FRECUENCIA = 50;
const BITS = 16;
const PULSO_MIN = 500;   // µs para 0°
const PULSO_MAX = 2400;  // µs para 180°

/** Ángulo al que va un SG90 con un pulso de `us` microsegundos (fuera del rango se queda en la orilla). */
export function anguloDePulso(us) {
  return Math.max(0, Math.min(180, ((us - PULSO_MIN) * 180) / (PULSO_MAX - PULSO_MIN)));
}

export default {
  id: 'e8',
  editable: true, // se puede programar en editor.html?p=e8
  placa: 'esp32',
  numero: 'E8',
  titulo: 'Servomotor con PWM',
  objetivo: 'Mover un servomotor con el ESP32 haciendo nosotros mismos la señal PWM, para entender cómo el ancho del pulso decide el ángulo.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Servomotor SG90 con su brazo', ficha: 'servo' },
    { cantidad: 3, nombre: 'Cables macho–macho (negro, rojo y naranja)', ficha: 'cable' },
  ],

  montaje({ THREE, M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);

    // Servo detrás de la protoboard: su conector (60 mm a la izquierda del centro) queda unos 2 cm a la derecha
    // de las columnas 2 a 4, así los cables entran derechito por su cara izquierda.
    const servo = M.servomotor();
    servo.position.set(hoyo('a', 3).x + 84 * MM, 0, -46 * MM);
    servo.updateMatrix();
    const pinServo = (n) => servo.userData.pines[n].clone().applyMatrix4(servo.matrix);
    const escala = transportador(THREE, MM);
    escala.position.copy(servo.position).add(new THREE.Vector3(5.35 * MM, 29.4 * MM, 0));

    // El brazo se mueve poco a poco hacia el ángulo pedido, como un servo de verdad.
    servo.userData.objetivo = 90;
    servo.userData.actualizar = (dt) => {
      const u = servo.userData;
      const dif = u.objetivo - u.angulo;
      if (Math.abs(dif) < 0.01) return;
      u.setAngulo(u.angulo + Math.sign(dif) * Math.min(Math.abs(dif), GRADOS_POR_SEGUNDO * dt));
    };

    // Los hoyos del conector miran hacia −x: las puntas entran hacia +x.
    const deLado = new THREE.Vector3(1, 0, 0);
    return {
      pb, esp, servo, escala,
      cableGnd: M.cable(hoyo('a', 3), pinServo('gnd'), 'negro', { altura: 8 * MM, entradaHasta: deLado }),
      cableVin: M.cable(hoyo('a', 2), pinServo('vcc'), 'rojo', { altura: 12 * MM, entradaHasta: deLado }),
      cableSenal: M.cable(hoyo('a', 4), pinServo('senal'), 'naranja', { altura: 16 * MM, entradaHasta: deLado }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16. Esta vez usaremos la fila de atrás: ahí están VIN (columna 2), GND (columna 3) y D13 (columna 4).', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Pon el servo detrás de la protoboard y coloca su brazo blanco en el eje, presionándolo. No gires el brazo con la mano: los engranes de plástico se barren.', piezas: ['servo', 'escala'], nuevo: 'Servo SG90' },
    { texto: 'Mete un cable negro en el hoyo del cable café del servo y llévalo a a3 (GND).', piezas: ['cableGnd'], nuevo: 'Café → GND' },
    { texto: 'Mete un cable rojo en el hoyo del rojo y llévalo a a2 (VIN). Con el USB conectado, VIN tiene unos 5 V: el servo necesita más que los 3.3 V de los pines.', piezas: ['cableVin'], nuevo: 'Rojo → VIN (5 V)' },
    { texto: 'Mete un cable naranja en el hoyo del naranja (la señal) y llévalo a a4 (D13, GPIO 13). La señal de 3.3 V del ESP32 sí le alcanza al SG90.', piezas: ['cableSenal'], nuevo: 'Naranja → GPIO 13' },
    { texto: 'Sube el programa y abre el monitor serie a 115200 baudios. Si el ESP32 se reinicia solo o el servo tiembla, el USB no da suficiente corriente: prueba otro puerto o un cargador, o usa una fuente de 5 V para el servo (con su GND unido al del ESP32).', piezas: [] },
  ],

  codigo: {
    archivo: 'e8_servo_pwm.ino',
    bloques: [
      {
        titulo: 'La señal del servo',
        explicacion: 'Un servo recibe un pulso cada 20 milisegundos (50 por segundo). Lo que importa es cuánto dura cada pulso: 0.5 ms = 0°, 1.45 ms = 90° y 2.4 ms = 180°. Esa señal de pulsos es PWM.',
        lineas: [
          ['// Práctica E8: servomotor con PWM', ''],
          ['// El ESP32 hace la señal del servo SG90 sin biblioteca, con su PWM (LEDC).', ''],
          ['// Servo: café a GND, rojo a VIN (5 V del USB) y naranja (señal) al GPIO 13.', ''],
          ['', ''],
          ['const int SERVO = 13;       // el cable naranja (señal)', 'El GPIO 13 está en la fila de atrás de la placa (dice D13).'],
          ['const int FRECUENCIA = 50;  // 50 pulsos por segundo: uno cada 20 ms', 'Frecuencia = cuántas veces por segundo se repite el pulso. 1000 ms ÷ 50 = 20 ms entre pulsos.'],
          ['const int BITS = 16;        // el duty va de 0 a 65535', 'Resolución: con 16 bits podemos partir cada periodo de 20 ms en 65 536 pedacitos. Así el ángulo queda muy preciso.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Mover el servo: moverServo()',
        explicacion: 'Convertimos el ángulo en el ancho del pulso, y el ancho del pulso en el "duty": la parte de los 20 ms que el pin está en HIGH.',
        lineas: [
          ['void moverServo(int angulo) {', 'Una función nuestra que recibe el ángulo (de 0 a 180) entre paréntesis.'],
          ['  int pulso = map(angulo, 0, 180, 500, 2400);  // en microsegundos', 'map pasa el ángulo a microsegundos (µs): 0° → 500 µs y 180° → 2400 µs. 1 ms = 1000 µs.'],
          ['  int duty = pulso * 65535 / 20000;            // parte de los 20 ms', 'Regla de tres: si 20 000 µs (todo el periodo) son 65 535, ¿cuánto es el pulso? Para 90°: 1450 × 65535 ÷ 20000 = 4751.'],
          ['  ledcWrite(SERVO, duty);', 'Desde ahora, el pin manda ese pulso 50 veces por segundo, solito, aunque el programa haga otras cosas.'],
          ['  Serial.print("Angulo: ");', ''],
          ['  Serial.print(angulo);', ''],
          ['  Serial.print("  pulso: ");', ''],
          ['  Serial.print(pulso);', ''],
          ['  Serial.print(" us  duty: ");', 'us = microsegundos (la letra µ no siempre se ve bien).'],
          ['  Serial.println(duty);', 'Así ves en el monitor serie los tres números de cada movimiento.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'En el Arduino UNO usábamos la biblioteca Servo. Aquí le pedimos al ESP32 un PWM a la medida del servo. (También existe la biblioteca ESP32Servo, que lo hace por ti.)',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(115200);', ''],
          ['  ledcAttach(SERVO, FRECUENCIA, BITS);  // PWM de 50 Hz en el GPIO 13', 'ledcAttach prepara el PWM del ESP32 en ese pin, con esa frecuencia y esa resolución. No hace falta pinMode.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Movimientos: loop()',
        explicacion: 'Tres posiciones, un segundo en cada una.',
        lineas: [
          ['void loop() {', ''],
          ['  moverServo(0);    // pulso de 0.5 ms', 'Usamos nuestra función: el brazo va a 0°.'],
          ['  delay(1000);', ''],
          ['  moverServo(90);   // pulso de 1.45 ms', 'Al centro.'],
          ['  delay(1000);', ''],
          ['  moverServo(180);  // pulso de 2.4 ms', 'Al otro extremo.'],
          ['  delay(1000);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.Serial.begin(115200);
      A.ledcAttach(SERVO, FRECUENCIA, BITS);
    },
    *loop(A) {
      const moverServo = (angulo) => {
        const pulso = A.map(angulo, 0, 180, PULSO_MIN, PULSO_MAX);
        const duty = Math.trunc((pulso * 65535) / 20000);
        A.ledcWrite(SERVO, duty);
        A.Serial.print('Angulo: ');
        A.Serial.print(angulo);
        A.Serial.print('  pulso: ');
        A.Serial.print(pulso);
        A.Serial.print(' us  duty: ');
        A.Serial.println(duty);
      };
      moverServo(0);
      yield A.delay(1000);
      moverServo(90);
      yield A.delay(1000);
      moverServo(180);
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el brazo va a 0°, 90° y 180°, un segundo en cada uno. Mira en la gráfica cómo el pulso se hace más ancho cuando el ángulo crece, aunque siempre se repite cada 20 ms.',
    pines: [[SERVO, 'servo (señal)']],
    enfoque: ['escala', 'servo'],
    graficaPwm: {
      pin: SERVO,
      nombre: 'servo',
      nota: (ms) => `El servo lo lee como ${Math.round(anguloDePulso(ms * 1000))}°.`,
    },
    alPin(pin, valor, tipo, p) {
      if (pin !== SERVO || tipo !== 'ledc') return;
      const us = (valor / 2 ** BITS) * (1e6 / FRECUENCIA);
      p.servo.userData.objetivo = anguloDePulso(us);
    },
    reiniciar(p) {
      p.servo.userData.objetivo = 90;
      p.servo.userData.setAngulo(90);
    },
  },

  preguntas: [
    {
      pregunta: 'Con FRECUENCIA = 50, ¿cada cuánto le llega un pulso al servo?',
      opciones: ['Cada 50 ms', 'Cada 20 ms', 'Cada segundo'],
      correcta: 1,
      explicacion: '50 pulsos en 1000 ms: 1000 ÷ 50 = 20 ms entre uno y otro.',
    },
    {
      pregunta: '¿Qué le dice al servo a qué ángulo ir?',
      opciones: ['Cuántos pulsos recibe por segundo', 'Cuánto dura cada pulso en HIGH: más largo, más ángulo', 'El voltaje del cable rojo'],
      correcta: 1,
      explicacion: 'La frecuencia siempre es 50 Hz. Lo que cambia es el ancho del pulso: 0.5 ms para 0° y 2.4 ms para 180°.',
    },
    {
      pregunta: '¿Por qué el cable rojo del servo va a VIN y no a 3V3?',
      opciones: ['Porque el servo necesita unos 5 V y bastante corriente', 'Porque VIN es más bonito', 'Porque 3V3 es la señal'],
      correcta: 0,
      explicacion: 'El motor del SG90 trabaja con unos 5 V. Con el USB conectado, VIN tiene esos 5 V; el 3V3 se quedaría corto.',
    },
  ],
  reto: {
    texto: 'Haz que el brazo regrese de 180° a 0° despacio, de grado en grado, como en la práctica A7.',
    pista: 'Después del último delay agrega: for (int angulo = 180; angulo >= 0; angulo--) { moverServo(angulo); delay(15); }. Cada vuelta escribe en el monitor serie: fíjate cómo baja el pulso.',
  },
};
