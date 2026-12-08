// ==========================================================
// Práctica A13. Motor paso a paso 28BYJ-48 con su driver ULN2003 y la biblioteca Stepper.
// Sin protoboard: cables hembra–macho del Arduino a los pines de la plaquita.
//   IN1 → pin 8 · IN2 → pin 9 · IN3 → pin 10 · IN4 → pin 11
//   − del driver → GND · + del driver → 5V (con el puente o "jumper" puesto)
//   El motor se conecta al conector blanco del driver (entra de una sola forma).
// Stepper(2048, 8, 10, 9, 11): con ese orden, las bobinas se prenden A-B, B-C, C-D, D-A, …
// La simulación "mira" las 4 bobinas (como el motor real) para saber hacia dónde gira cada paso.
// ==========================================================

const PASOS_POR_VUELTA = 2048;
const IN = { 8: 0, 9: 1, 10: 2, 11: 3 }; // pin → bobina (0 = A … 3 = D)

/** Posición del imán según las bobinas prendidas: 0 = A y B, 1 = B y C, 2 = C y D, 3 = D y A; null = otra cosa. */
export function faseDe(b) {
  const prendidas = b.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  if (prendidas.length !== 2) return null;
  const [x, y] = prendidas;
  if (y - x === 1) return x;          // A-B, B-C, C-D
  if (x === 0 && y === 3) return 3;   // D-A
  return null;                        // A-C o B-D: bobinas opuestas, el motor no sabe a dónde ir
}

/** Cambia una bobina y cuenta el paso si el imán se movió (+1, −1) o si el motor solo vibró. */
export function seguirBobina(estado, pin, valor) {
  if (!(pin in IN)) return;
  if (!estado.bobinas) Object.assign(estado, { bobinas: [0, 0, 0, 0], fase: 0, pasos: 0, vibra: 0 });
  estado.bobinas[IN[pin]] = valor ? 1 : 0;
  const f = faseDe(estado.bobinas);
  if (f === null || f === estado.fase) return;
  const d = (f - estado.fase + 4) % 4;
  if (d === 1) estado.pasos += 1;
  else if (d === 3) estado.pasos -= 1;
  else estado.vibra += 1; // saltó dos lugares: el imán no sabe para qué lado ir
  estado.fase = f;
}

const angulo = (pasos) => (pasos * 360) / PASOS_POR_VUELTA;

export default {
  id: 'a13',
  editable: true, // se puede programar en editor.html?p=a13
  placa: 'arduino',
  numero: 'A13',
  titulo: 'Motor paso a paso',
  objetivo: 'Girar un motor paso a paso 28BYJ-48 un número exacto de pasos, hacia un lado y hacia el otro, con su driver ULN2003.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Motor paso a paso 28BYJ-48 de 5 V con su driver ULN2003 (casi siempre se venden juntos)', ficha: null },
    { cantidad: 6, nombre: 'Cables hembra–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Un pedacito de cinta adhesiva (para hacerle una "manecilla" a la flecha)', ficha: null },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const driver = M.driverUln2003();
    driver.position.set(14 * MM, 0, -10 * MM);
    const motor = M.motorPasos();
    motor.position.set(78 * MM, 0, -12 * MM);
    [uno, driver, motor].forEach((o) => o.updateMatrix());
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    const pinDriver = (n) => driver.userData.pines[n].clone().applyMatrix4(driver.matrix);
    const salida = motor.userData.pines.cable.clone().applyMatrix4(motor.matrix);
    const arnes = M.cablePlano(salida, new THREE.Vector3(-1, 0, 0), pinDriver('conector'), new THREE.Vector3(-1, 0, 0));

    return {
      uno, driver, motor, arnes,
      cable8: M.cable(pinUno('D8'), pinDriver('IN1'), 'azul', { altura: 18 * MM }),
      cable9: M.cable(pinUno('D9'), pinDriver('IN2'), 'morado', { altura: 16 * MM }),
      cable10: M.cable(pinUno('D10'), pinDriver('IN3'), 'gris', { altura: 14 * MM }),
      cable11: M.cable(pinUno('D11'), pinDriver('IN4'), 'blanco', { altura: 12 * MM }),
      cableGnd: M.cable(pinUno('GND2'), pinDriver('GND'), 'negro', { altura: 14 * MM }),
      cable5v: M.cable(pinUno('5V'), pinDriver('VCC'), 'rojo', { altura: 18 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y el driver ULN2003 (la plaquita verde con 4 LEDs) sobre la mesa. No conectes el USB hasta el final.', piezas: ['uno', 'driver'], nuevo: 'Arduino y driver' },
    { texto: 'Conecta el motor al conector blanco del driver. Solo entra de una forma: fíjate en las pestañas y no lo fuerces.', piezas: ['motor', 'arnes'], nuevo: 'Motor → conector blanco' },
    { texto: 'Con cables hembra–macho une IN1 con el pin 8 y IN2 con el pin 9.', piezas: ['cable8', 'cable9'], nuevo: 'IN1 → 8, IN2 → 9' },
    { texto: 'Ahora IN3 con el pin 10 e IN4 con el pin 11. Los cuatro cables van en orden: 8, 9, 10 y 11.', piezas: ['cable10', 'cable11'], nuevo: 'IN3 → 10, IN4 → 11' },
    { texto: 'Une el pin − del driver con GND y el pin + con 5V. Deja puesto el puente negro (jumper) que está junto a ellos: sin él, el motor no recibe corriente.', piezas: ['cableGnd', 'cable5v'], nuevo: '− a GND, + a 5V' },
    { texto: 'Pega un pedacito de cinta en la flecha del motor para ver cuánto gira. Sube el programa: los LEDs A, B, C y D se prenden por turnos y el motor gira despacio. Si solo vibra, revisa el orden 8, 10, 9, 11 del código. Si el Arduino se reinicia, pide a tu maestro una fuente de 5 V para el driver (con su − unido al GND del Arduino).', piezas: [] },
  ],

  codigo: {
    archivo: 'a13_motor_paso_a_paso.ino',
    bloques: [
      {
        titulo: 'Biblioteca y nombres',
        explicacion: 'Un motor paso a paso no gira libre como el de A11: avanza a "pasitos" exactos. Por dentro tiene 4 bobinas (electroimanes); al prenderlas por turnos, jalan al imán del centro un pasito cada vez. El driver ULN2003 le da a cada bobina la corriente que el pin del Arduino no puede dar.',
        lineas: [
          ['// Práctica A13: motor paso a paso 28BYJ-48 con driver ULN2003', ''],
          ['// IN1 a pin 8, IN2 a pin 9, IN3 a pin 10, IN4 a pin 11.', ''],
          ['// - del driver a GND y + del driver a 5V.', ''],
          ['', ''],
          ['#include <Stepper.h>  // biblioteca para motores paso a paso', 'Stepper (motor de pasos) ya viene con el IDE de Arduino: no hay que instalar nada.'],
          ['', ''],
          [`const int PASOS_POR_VUELTA = ${PASOS_POR_VUELTA};  // el 28BYJ-48 da 2048 pasos por vuelta`, 'Por dentro tiene engranes que reducen la velocidad: por eso necesita 2048 pasitos para dar una vuelta completa de la flecha.'],
          ['', ''],
          ['// Ojo: el orden es IN1, IN3, IN2, IN4 (pines 8, 10, 9, 11)', 'Así la biblioteca prende las bobinas en el orden correcto (A-B, B-C, C-D, D-A). Con 8, 9, 10, 11 el motor solo vibra.'],
          [`Stepper motor(PASOS_POR_VUELTA, 8, 10, 9, 11);`, 'Creamos un motor llamado "motor": le decimos cuántos pasos da por vuelta y en qué pines están las bobinas.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  motor.setSpeed(10);  // 10 vueltas por minuto (máximo unas 15)', 'Velocidad en vueltas por minuto. Si le pides más de unas 15, el 28BYJ-48 se "salta" pasos o se queda zumbando.'],
          ['  Serial.begin(9600);', 'Para ver en el monitor serie qué está haciendo.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Girar exacto: loop()',
        explicacion: 'motor.step() da el número de pasos que le digas: positivo hacia un lado y negativo hacia el otro. Mientras gira, el programa espera.',
        lineas: [
          ['void loop() {', ''],
          ['  Serial.println("Una vuelta completa");', ''],
          ['  motor.step(PASOS_POR_VUELTA);  // 2048 pasos = 360 grados', 'Una vuelta completa hacia un lado. A 10 vueltas por minuto tarda unos 6 segundos.'],
          ['  delay(1000);', ''],
          ['', ''],
          ['  for (int i = 1; i <= 4; i++) {  // 4 veces', 'Un for repite lo que está entre llaves: aquí 4 veces, con i = 1, 2, 3 y 4.'],
          ['    Serial.print("Cuarto de vuelta de regreso: ");', ''],
          ['    Serial.println(i);', ''],
          ['    motor.step(-PASOS_POR_VUELTA / 4);  // -512 pasos = 90 grados al revés', 'El signo menos lo hace girar hacia el otro lado. 2048 ÷ 4 = 512 pasos, un cuarto de vuelta.'],
          ['    delay(500);', ''],
          ['  }', 'Después de 4 cuartos de vuelta, la manecilla regresa justo a donde empezó: así de exacto es un motor paso a paso.'],
          ['  delay(1000);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      // `motor` vive en el objeto A para que setup y loop usen el mismo (como la variable global del .ino).
      A.motor = A.crearStepper(PASOS_POR_VUELTA, 8, 10, 9, 11);
      A.motor.setSpeed(10);
      A.Serial.begin(9600);
    },
    *loop(A) {
      A.Serial.println('Una vuelta completa');
      yield* A.motor.step(PASOS_POR_VUELTA);
      yield A.delay(1000);
      for (let i = 1; i <= 4; i++) {
        A.Serial.print('Cuarto de vuelta de regreso: ');
        A.Serial.println(i);
        yield* A.motor.step(-PASOS_POR_VUELTA / 4);
        yield A.delay(500);
      }
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": mira cómo los LEDs A, B, C y D del driver se prenden de dos en dos y por turnos. La manecilla da una vuelta completa y luego regresa en 4 cuartos de vuelta, justo a donde empezó.',
    pines: [[8, 'IN1 (LED A)'], [9, 'IN2 (LED B)'], [10, 'IN3 (LED C)'], [11, 'IN4 (LED D)']],
    enfoque: ['driver', 'motor'],
    seguirPin: (pin, valor, tipo, estado) => seguirBobina(estado, pin, valor),
    reiniciarEstado(estado) { ['bobinas', 'fase', 'pasos', 'vibra'].forEach((k) => delete estado[k]); },
    lineasExtra(estado) {
      const pasos = estado.pasos || 0;
      const lineas = [['Motor', `${pasos} pasos desde el inicio → ${angulo(pasos).toFixed(1)}°`]];
      if (estado.vibra) lineas.push(['Ojo', 'las bobinas se prendieron en desorden: el motor vibra en vez de girar']);
      return lineas;
    },
    alPin(pin, valor, tipo, p, estado) {
      if (!(pin in IN) || !estado || !estado.bobinas) return;
      p.driver.userData.setLeds(estado.bobinas);
      p.motor.userData.setAngulo(angulo(estado.pasos));
    },
    reiniciar(p) {
      p.driver.userData.setLeds([0, 0, 0, 0]);
      p.motor.userData.setAngulo(0);
    },
  },

  preguntas: [
    {
      pregunta: '¿Cuántos pasos hay que darle al 28BYJ-48 para que gire media vuelta (180°)?',
      opciones: ['180', '1024', '2048'],
      correcta: 1,
      explicacion: 'Una vuelta son 2048 pasos; media vuelta es la mitad: 1024.',
    },
    {
      pregunta: '¿Qué hace el signo menos en motor.step(-512)?',
      opciones: ['Lo hace girar hacia el otro lado', 'Lo hace girar más despacio', 'Apaga el motor'],
      correcta: 0,
      explicacion: 'Con pasos positivos gira hacia un lado y con negativos hacia el otro. La velocidad la decide setSpeed.',
    },
    {
      pregunta: '¿Por qué en el código los pines van en el orden 8, 10, 9, 11?',
      opciones: ['Es un error, debería ser 8, 9, 10, 11', 'Para que la biblioteca prenda las bobinas en el orden correcto y el motor gire', 'Porque el pin 9 es más rápido'],
      correcta: 1,
      explicacion: 'La biblioteca Stepper prende las bobinas en un orden pensado para otros motores. Con 8, 10, 9, 11 la secuencia queda A-B, B-C, C-D, D-A; con 8, 9, 10, 11 se prenden bobinas opuestas y el motor solo vibra.',
    },
  ],
  reto: {
    texto: 'Haz que la manecilla apunte hacia donde gires un potenciómetro, como una aguja de tablero.',
    pista: 'Conecta el potenciómetro a A0 (como en A4). Antes del setup: int actual = 0; En el loop: int destino = map(analogRead(A0), 0, 1023, 0, 2048); motor.step(destino - actual); actual = destino; (borra lo demás del loop).',
  },
};
