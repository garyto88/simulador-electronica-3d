// ==========================================================
// Práctica A1. Encender y apagar un LED (el "Blink").
// Circuito: pin 13 → cable → c10 [resistencia 220 Ω] c14 → e14 (ánodo) [LED] e15 (cátodo) → a15 → cable → GND
// ==========================================================

export default {
  id: 'a1',
  placa: 'arduino',
  editable: true, // se puede programar en editor.html?p=a1
  numero: 'A1',
  titulo: 'Encender y apagar un LED',
  objetivo: 'Programar el Arduino para que un LED se encienda y se apague cada segundo.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const resistencia = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('c', 10), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI; // ánodo (patita larga) a la izquierda
    M.colocarEn(led, 'anodo', hoyo('e', 14), 3 * MM);

    return {
      uno,
      pb,
      resistencia,
      led,
      cable13: M.cable(pinUno('D13'), hoyo('a', 10), 'naranja', { altura: 16 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('a', 15), 'negro', { altura: 22 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el cable USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Coloca la resistencia de 220 Ω (rojo, rojo, café, dorado) de c10 a c14. No importa hacia qué lado.', piezas: ['resistencia'], nuevo: '220 Ω: c10 a c14' },
    { texto: 'Coloca el LED: la patita larga (ánodo, +) en e14, junto a la resistencia, y la patita corta (cátodo, −) en e15.', piezas: ['led'], nuevo: 'LED: larga en e14' },
    { texto: 'Con un cable, une el pin 13 del Arduino con a10 (la columna donde empieza la resistencia).', piezas: ['cable13'], nuevo: 'Pin 13 → a10' },
    { texto: 'Con un cable negro, une el pin GND (junto al 13) con a15 (la columna de la patita corta del LED).', piezas: ['cableGnd'], nuevo: 'GND → a15' },
    { texto: 'Revisa todo y conecta el cable USB a la computadora. En el IDE de Arduino elige la placa "Arduino Uno" y su puerto, y sube el programa (botón →).', piezas: [] },
  ],

  codigo: {
    archivo: 'a1_parpadeo.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Antes de todo, le ponemos nombre al pin para que el código se entienda.',
        lineas: [
          ['// Práctica A1: encender y apagar un LED', 'Las líneas que empiezan con // son comentarios: notas para personas.'],
          ['// El LED está en el pin 13 con una resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int LED = 13;  // el pin donde está el LED', 'Creamos el nombre LED y vale 13. "const int" significa número entero que no cambia.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Lo que está entre las llaves { } de setup se ejecuta una sola vez, al encender el Arduino.',
        lineas: [
          ['void setup() {', 'Empieza la preparación.'],
          ['  pinMode(LED, OUTPUT);  // el pin 13 será salida', 'pinMode dice cómo trabaja un pin. OUTPUT = salida: el Arduino manda voltaje por ahí.'],
          ['}', 'Termina setup.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Repetición: loop()',
        explicacion: 'Lo que está dentro de loop se repite una y otra vez, para siempre (mientras tenga corriente).',
        lineas: [
          ['void loop() {', 'Empieza la repetición.'],
          ['  digitalWrite(LED, HIGH);  // enciende el LED', 'HIGH manda 5 V al pin 13: pasa corriente por la resistencia y el LED, y se enciende.'],
          ['  delay(1000);              // espera 1 segundo', 'delay espera en milisegundos: 1000 ms = 1 segundo. Mientras, el LED sigue encendido.'],
          ['  digitalWrite(LED, LOW);   // apaga el LED', 'LOW manda 0 V: ya no pasa corriente y el LED se apaga.'],
          ['  delay(1000);              // espera otro segundo', 'Otro segundo apagado. Luego loop vuelve a empezar.'],
          ['}', 'Termina loop y regresa a su primera línea.'],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(13, A.OUTPUT);
    },
    *loop(A) {
      A.digitalWrite(13, A.HIGH);
      yield A.delay(1000);
      A.digitalWrite(13, A.LOW);
      yield A.delay(1000);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el LED rojo y el LED "L" de la placa (que también está en el pin 13) se encienden 1 segundo y se apagan 1 segundo.',
    pines: { 13: 'LED rojo y LED "L"' },
    enfoque: ['led', 'resistencia', 'cable13'],
    alPin(pin, valor, tipo, p) {
      if (pin !== 13) return;
      p.led.userData.setEncendido(valor ? 0.7 : 0);
      p.uno.userData.setLedL(!!valor);
    },
    reiniciar(p) { p.led.userData.setEncendido(0); p.uno.userData.setLedL(false); },
  },

  preguntas: [
    {
      pregunta: '¿Qué hace la instrucción delay(1000)?',
      opciones: ['Espera 1 segundo', 'Espera 1000 segundos', 'Enciende el LED 1000 veces'],
      correcta: 0,
      explicacion: 'delay cuenta en milisegundos y 1000 milisegundos son 1 segundo.',
    },
    {
      pregunta: '¿Para qué sirve la resistencia de 220 Ω?',
      opciones: ['Para que el LED brille más', 'Para limitar la corriente y que el LED no se queme', 'Para guardar el programa'],
      correcta: 1,
      explicacion: 'Sin resistencia pasaría demasiada corriente y el LED (y el pin) se dañarían. Puedes probarlo en "Ley de Ohm y multímetro".',
    },
    {
      pregunta: 'Si pones el LED al revés (la patita larga hacia GND), ¿qué pasa?',
      opciones: ['Se quema al instante', 'No enciende, pero no se daña: solo hay que voltearlo', 'Enciende igual'],
      correcta: 1,
      explicacion: 'El LED solo deja pasar la corriente en un sentido: de la patita larga (ánodo) a la corta (cátodo).',
    },
  ],
  reto: {
    texto: 'Haz que el LED parpadee rápido (200 ms encendido y 200 ms apagado). Después crea un "latido": dos parpadeos rápidos y una pausa de 1 segundo.',
    pista: 'Cambia los números de delay(). Para el latido, escribe dos veces encender–esperar–apagar–esperar con 150 ms, y al final agrega delay(1000).',
  },
};
