// ==========================================================
// Práctica A7. Mover un servomotor (biblioteca Servo, attach, write y un for para el barrido).
// Sin protoboard: tres cables macho–macho del Arduino al conector del servo.
//   café (GND) → GND de abajo · rojo (5 V) → 5V · naranja (señal) → pin ~9.
// Bajo el brazo hay un transportador dibujado para leer el ángulo.
// ==========================================================

/** Velocidad del SG90 sin carga: unos 0.1 s por cada 60° → 600° por segundo. */
export const GRADOS_POR_SEGUNDO = 600;

/** Transportador (semicírculo de 0° a 180°) dibujado en un lienzo, para poner debajo del brazo. */
export function transportador(THREE, MM) {
  const T = 512, c = document.createElement('canvas');
  c.width = c.height = T;
  const ctx = c.getContext('2d');
  const cx = T / 2, cy = T / 2, R = T * 0.47;
  // En el lienzo: derecha = +x del mundo y abajo = +z. El brazo a "a" grados apunta a (sen a, cos a).
  const punto = (a, r) => [cx + r * Math.sin((a * Math.PI) / 180), cy + r * Math.cos((a * Math.PI) / 180)];
  ctx.fillStyle = 'rgba(255,214,90,0.55)'; // amarillo claro: el brazo blanco se distingue
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3d2a00'; ctx.lineWidth = 3; ctx.stroke();
  for (let a = 0; a <= 180; a += 10) {
    const largo = a % 90 === 0 ? 0.2 : a % 30 === 0 ? 0.13 : 0.07;
    ctx.lineWidth = a % 30 === 0 ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(...punto(a, R)); ctx.lineTo(...punto(a, R * (1 - largo))); ctx.stroke();
  }
  ctx.fillStyle = '#3d2a00';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [0, 45, 90, 135, 180].forEach((a) => ctx.fillText(`${a}°`, ...punto(a, R * 0.66)));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const lado = 46 * MM;
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(lado, lado),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  malla.rotation.x = -Math.PI / 2;
  return malla;
}

export default {
  id: 'a7',
  editable: true, // se puede programar en editor.html?p=a7
  placa: 'arduino',
  numero: 'A7',
  titulo: 'Mover un servomotor',
  objetivo: 'Usar la biblioteca Servo para mover el brazo de un servomotor a los ángulos que elijamos.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Servomotor SG90 con su brazo', ficha: 'servo' },
    { cantidad: 3, nombre: 'Cables macho–macho (negro, rojo y naranja)', ficha: 'cable' },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const servo = M.servomotor();
    servo.position.set(42 * MM, 0, 34 * MM);
    uno.updateMatrix(); servo.updateMatrix();
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    const pinServo = (n) => servo.userData.pines[n].clone().applyMatrix4(servo.matrix);

    // Transportador justo debajo del brazo (el eje está 5.35 mm a la derecha del centro del servo y a 29.9 mm de alto).
    // Es una pieza aparte para que la cámara pueda acercarse a él al simular.
    const escala = transportador(THREE, MM);
    escala.position.copy(servo.position).add(new THREE.Vector3(5.35 * MM, 29.4 * MM, 0));

    // El brazo se mueve poco a poco hacia el ángulo pedido, como un servo de verdad.
    servo.userData.objetivo = 90;
    servo.userData.actualizar = (dt) => {
      const u = servo.userData;
      const dif = u.objetivo - u.angulo;
      if (Math.abs(dif) < 0.01) return;
      const paso = Math.sign(dif) * Math.min(Math.abs(dif), GRADOS_POR_SEGUNDO * dt);
      u.setAngulo(u.angulo + paso);
    };

    // Los hoyos del conector del servo miran hacia −x: las puntas entran hacia +x.
    const deLado = new THREE.Vector3(1, 0, 0);
    return {
      uno, servo, escala,
      cableGnd: M.cable(pinUno('GND2'), pinServo('gnd'), 'negro', { altura: 10 * MM, entradaHasta: deLado }),
      cable5v: M.cable(pinUno('5V'), pinServo('vcc'), 'rojo', { altura: 14 * MM, entradaHasta: deLado }),
      cable9: M.cable(pinUno('D9'), pinServo('senal'), 'naranja', { altura: 22 * MM, entradaHasta: deLado }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y el servo sobre la mesa. Coloca el brazo blanco en el eje presionándolo hacia abajo. No gires el brazo con la mano: tiene engranes de plástico que se barren.', piezas: ['uno', 'servo', 'escala'], nuevo: 'Arduino y servo' },
    { texto: 'El conector del servo tiene 3 cables: café, rojo y naranja. Mete un cable negro en el hoyo del café y únelo con un GND de abajo del Arduino.', piezas: ['cableGnd'], nuevo: 'Café → GND' },
    { texto: 'Mete un cable rojo en el hoyo del cable rojo del servo y únelo con el pin 5V.', piezas: ['cable5v'], nuevo: 'Rojo → 5V' },
    { texto: 'Mete un cable naranja en el hoyo del naranja (la señal) y únelo con el pin ~9.', piezas: ['cable9'], nuevo: 'Naranja (señal) → pin 9' },
    { texto: 'Conecta el USB y sube el programa. Un servo pequeño sin carga funciona con el USB; si el Arduino se reinicia o el servo tiembla, necesitas una fuente de 5 V aparte (con su GND unido al del Arduino).', piezas: [] },
  ],

  codigo: {
    archivo: 'a7_servomotor.ino',
    bloques: [
      {
        titulo: 'Biblioteca y nombre',
        explicacion: 'Una biblioteca es código que alguien ya escribió para nosotros. La de Servo ya viene con el IDE de Arduino.',
        lineas: [
          ['// Práctica A7: mover un servomotor', ''],
          ['// Servo SG90: café a GND, rojo a 5V y naranja (señal) al pin 9.', ''],
          ['', ''],
          ['#include <Servo.h>  // biblioteca para controlar servos', '#include agrega la biblioteca Servo. Sin esta línea, el Arduino no sabría qué es un Servo. Esta línea no lleva punto y coma.'],
          ['', ''],
          ['Servo brazo;  // un servo llamado "brazo"', 'Creamos un servo y le ponemos de nombre brazo. Es como declarar una variable, pero de tipo Servo.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  brazo.attach(9);  // la señal está en el pin 9', 'attach = "conectar". Le dice al programa en qué pin está el cable naranja del servo. No hace falta pinMode.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Movimientos: loop()',
        explicacion: 'Primero salta a tres posiciones. Luego regresa despacio, grado por grado, con un ciclo for (como en el semáforo de A2).',
        lineas: [
          ['void loop() {', ''],
          ['  brazo.write(0);    // gira a 0 grados', 'write manda al servo a un ángulo de 0 a 180 grados. El servo va solo y se queda ahí.'],
          ['  delay(1000);', 'Esperamos 1 segundo para verlo quieto en esa posición.'],
          ['  brazo.write(90);   // al centro', 'A 90° el brazo queda a la mitad.'],
          ['  delay(1000);', ''],
          ['  brazo.write(180);  // al otro extremo', 'Media vuelta completa desde 0°.'],
          ['  delay(1000);', ''],
          ['', ''],
          ['  // De regreso, despacio: de 180 a 0, de 1 en 1 grado', ''],
          ['  for (int angulo = 180; angulo >= 0; angulo--) {', 'angulo empieza en 180; mientras sea mayor o igual a 0 se repite, y angulo-- le resta 1 cada vuelta.'],
          ['    brazo.write(angulo);', 'Cada vuelta mueve el brazo un grado.'],
          ['    delay(15);', '15 ms por grado: 181 grados tardan unos 2.7 segundos. Con un número más grande, va más despacio.'],
          ['  }', ''],
          ['  delay(1000);', 'Una pausa antes de volver a empezar.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      this.brazo = A.crearServo();
      this.brazo.attach(9);
    },
    *loop(A) {
      const brazo = this.brazo;
      brazo.write(0);
      yield A.delay(1000);
      brazo.write(90);
      yield A.delay(1000);
      brazo.write(180);
      yield A.delay(1000);
      for (let angulo = 180; angulo >= 0; angulo--) {
        brazo.write(angulo);
        yield A.delay(15);
      }
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el brazo salta a 0°, 90° y 180° (un segundo en cada uno) y luego regresa despacio, grado por grado. Lee el ángulo en el transportador amarillo (en tu mesa no hace falta: es una ayuda para ver los grados).',
    pines: [[9, 'servo (señal)']],
    enfoque: ['escala'],
    alPin(pin, valor, tipo, p) {
      if (pin === 9 && tipo === 'servo') p.servo.userData.objetivo = valor;
    },
    reiniciar(p) {
      p.servo.userData.objetivo = 90;
      p.servo.userData.setAngulo(90);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué hace brazo.write(90);?',
      opciones: ['Gira el servo 90 vueltas', 'Mueve el brazo al ángulo de 90 grados y lo deja ahí', 'Espera 90 milisegundos'],
      correcta: 1,
      explicacion: 'write recibe un ángulo de 0 a 180. El servo va a esa posición y la mantiene.',
    },
    {
      pregunta: '¿Para qué sirve la línea #include <Servo.h>?',
      opciones: ['Para agregar la biblioteca que sabe controlar servos', 'Para encender el servo', 'Es un comentario'],
      correcta: 0,
      explicacion: 'Sin la biblioteca, el programa no conoce el tipo Servo ni las funciones attach y write.',
    },
    {
      pregunta: 'Si cambias delay(15) por delay(30) dentro del for, ¿qué pasa?',
      opciones: ['El brazo regresa el doble de rápido', 'El brazo regresa el doble de lento', 'El brazo ya no se mueve'],
      correcta: 1,
      explicacion: 'Espera 30 ms en cada grado en lugar de 15: tarda el doble (unos 5.4 segundos en lugar de 2.7).',
    },
  ],
  reto: {
    texto: 'Controla el servo con un potenciómetro: al girar la perilla, el brazo gira igual.',
    pista: 'Conecta el potenciómetro como en A4 (orillas a 5V y GND, centro a A0). En el loop: int lectura = analogRead(A0); int angulo = map(lectura, 0, 1023, 0, 180); brazo.write(angulo); delay(15);',
  },
};
