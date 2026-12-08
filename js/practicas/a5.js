// ==========================================================
// Práctica A5. Alarma con buzzer (tone y noTone).
// Buzzer: pin 8 → a5 · resistencia 220 Ω c5–c9 · buzzer + (patita larga) en e9, − en e12 · a12 → GND (arriba).
// Botón (el "sensor" de la puerta): cruza el canal en las columnas 20 y 22; pin 2 → a20, j22 → GND (abajo).
// El LED "L" de la placa (pin 13) parpadea junto con la sirena: no hace falta otro LED.
// ==========================================================

export default {
  id: 'a5',
  placa: 'arduino',
  editable: true, // se puede programar en editor.html?p=a5
  numero: 'A5',
  titulo: 'Alarma con buzzer',
  objetivo: 'Hacer sonar una sirena de dos tonos con tone() y noTone() cuando se presiona un botón.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Buzzer pasivo', ficha: 'buzzer' },
    { cantidad: 1, nombre: 'Botón (push button)', ficha: 'boton' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 4, nombre: 'Cables macho–macho', ficha: 'cable' },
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
    M.colocarEn(resistencia, 'a', hoyo('c', 5), 2.5 * MM);
    const buzzer = M.buzzer();
    buzzer.rotation.y = Math.PI; // patita + a la izquierda, junto a la resistencia
    M.colocarEn(buzzer, 'positivo', hoyo('e', 9), 3 * MM);
    const boton = M.boton();
    M.colocarEn(boton, 'a1', hoyo('e', 20), 2 * MM);

    return {
      uno, pb, resistencia, buzzer, boton,
      cable8: M.cable(pinUno('D8'), hoyo('a', 5), 'verde', { altura: 12 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('a', 12), 'negro', { altura: 22 * MM }),
      cable2: M.cable(pinUno('D2'), hoyo('a', 20), 'amarillo', { altura: 18 * MM }),
      cableGndBoton: M.cable(pinUno('GND1'), hoyo('j', 22), 'negro', { altura: 14 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el cable USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Coloca la resistencia de 220 Ω de c5 a c9. Protege el pin del Arduino: algunos buzzers dejan pasar mucha corriente.', piezas: ['resistencia'], nuevo: '220 Ω: c5 a c9' },
    { texto: 'Coloca el buzzer: la patita larga (+, junto al signo + de arriba) en e9 y la corta (−) en e12.', piezas: ['buzzer'], nuevo: 'Buzzer: + en e9' },
    { texto: 'Une el pin 8 con a5 y el GND de arriba con a12 (la columna de la patita corta).', piezas: ['cable8', 'cableGnd'], nuevo: 'Pin 8 y GND' },
    { texto: 'Coloca el botón cruzando el canal central, como en la práctica A3: patitas en e20, f20, e22 y f22.', piezas: ['boton'], nuevo: 'Botón cruzando el canal' },
    { texto: 'Une el pin 2 con a20 y un GND de abajo (junto a 5V) con j22. El botón será el "sensor" de la puerta.', piezas: ['cable2', 'cableGndBoton'], nuevo: 'Pin 2 y GND del botón' },
    { texto: 'Conecta el USB y sube el programa. Presiona el botón: suena la sirena y el LED "L" de la placa parpadea. Si tu buzzer es activo (por abajo está cerrado con resina negra), también suena, pero los dos tonos se oyen casi iguales.', piezas: [] },
  ],

  codigo: {
    archivo: 'a5_alarma_buzzer.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Tres pines: el botón (entrada), el buzzer y el LED "L" que ya trae la placa (salidas).',
        lineas: [
          ['// Práctica A5: alarma con buzzer', ''],
          ['// Botón entre el pin 2 y GND (es el "sensor" de la puerta).', ''],
          ['// Buzzer pasivo: + al pin 8 con resistencia de 220 ohms, − a GND.', ''],
          ['', ''],
          ['const int BOTON = 2;', 'El botón está en el pin 2, como en la práctica A3.'],
          ['const int BUZZER = 8;', 'El buzzer está en el pin 8.'],
          ['const int LED = 13;  // el LED "L" de la placa', 'El pin 13 tiene un LED en la misma placa: lo usamos como luz de la alarma sin agregar otro LED.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'El pin del buzzer no necesita pinMode: la función tone() lo prepara sola.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(BOTON, INPUT_PULLUP);', 'Entrada con resistencia interna: suelto lee HIGH y presionado lee LOW.'],
          ['  pinMode(LED, OUTPUT);', 'El LED "L" es una salida.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'La alarma: loop()',
        explicacion: 'Si el botón está presionado, la sirena toca una nota aguda y una grave, una y otra vez. Si no, silencio.',
        lineas: [
          ['void loop() {', ''],
          ['  if (digitalRead(BOTON) == LOW) {  // ¿presionaron el botón?', 'Leemos el botón directamente dentro del if. LOW = presionado.'],
          ['    tone(BUZZER, 1000);  // nota aguda', 'tone hace vibrar el buzzer 1000 veces por segundo (1000 Hz, hertz). Más vibraciones = sonido más agudo.'],
          ['    digitalWrite(LED, HIGH);', 'Enciende el LED "L".'],
          ['    delay(250);', 'Deja sonar esa nota un cuarto de segundo. El sonido sigue mientras el programa espera.'],
          ['    tone(BUZZER, 500);   // nota grave', 'Cambia a 500 Hz: la mitad de vibraciones, un sonido más grave.'],
          ['    digitalWrite(LED, LOW);', 'Apaga el LED: así parpadea al ritmo de la sirena.'],
          ['    delay(250);', 'Otro cuarto de segundo. Luego el loop vuelve a empezar.'],
          ['  } else {', 'Si el botón está suelto…'],
          ['    noTone(BUZZER);  // silencio', 'noTone apaga el sonido. Sin esta línea, el buzzer seguiría con la última nota para siempre.'],
          ['    digitalWrite(LED, LOW);', 'Y el LED queda apagado.'],
          ['  }', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(2, A.INPUT_PULLUP);
      A.pinMode(13, A.OUTPUT);
    },
    *loop(A) {
      if (A.digitalRead(2) === A.LOW) {
        A.tone(8, 1000);
        A.digitalWrite(13, A.HIGH);
        yield A.delay(250);
        A.tone(8, 500);
        A.digitalWrite(13, A.LOW);
        yield A.delay(250);
      } else {
        A.noTone(8);
        A.digitalWrite(13, A.LOW);
      }
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mantén presionado el botón de abajo: el buzzer toca la sirena (sube el volumen de tu dispositivo) y el LED "L" parpadea. Al soltarlo, la alarma se calla.',
    pines: [[2, 'botón'], [8, 'buzzer'], [13, 'LED "L"']],
    enfoque: ['buzzer', 'boton', 'resistencia'],
    controles: [
      { tipo: 'boton', id: 'boton', etiqueta: 'Mantén presionado el botón (abrir la puerta)', alCambiar: (si, p) => p.boton.userData.setPresionado(si) },
    ],
    leerDigital: (pin, estado) => (pin === 2 ? (estado.boton ? 0 : 1) : undefined),
    alPin(pin, valor, tipo, p) {
      if (pin === 8 && tipo === 'tono') {
        if (p.buzzer.userData.sonando !== valor > 0) p.buzzer.userData.setSonando(valor > 0);
      } else if (pin === 13) {
        p.uno.userData.setLedL(!!valor);
      }
    },
    reiniciar(p) {
      p.buzzer.userData.setSonando(false);
      p.uno.userData.setLedL(false);
      p.boton.userData.setPresionado(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué hace tone(BUZZER, 1000)?',
      opciones: ['Espera 1000 milisegundos', 'Hace vibrar el buzzer 1000 veces por segundo', 'Sube el volumen al 1000 %'],
      correcta: 1,
      explicacion: 'El número es la frecuencia en hertz (Hz): cuántas veces por segundo vibra. 1000 Hz es una nota aguda.',
    },
    {
      pregunta: '¿Cuál suena más grave?',
      opciones: ['tone(BUZZER, 500)', 'tone(BUZZER, 1000)', 'Suenan igual'],
      correcta: 0,
      explicacion: 'Menos vibraciones por segundo = sonido más grave. 500 Hz es más grave que 1000 Hz.',
    },
    {
      pregunta: '¿Qué pasaría si borras la línea noTone(BUZZER);?',
      opciones: ['Nada, la alarma se callaría igual', 'Al soltar el botón, el buzzer seguiría sonando con la última nota', 'El programa no compilaría'],
      correcta: 1,
      explicacion: 'tone() deja sonando la nota aunque el programa haga otras cosas. Solo noTone() (o otro tone) la cambia.',
    },
  ],
  reto: {
    texto: 'Haz que la alarma se quede sonando aunque sueltes el botón (como una alarma de verdad). Solo se apaga con el botón RESET del Arduino.',
    pista: 'Crea arriba bool alarma = false; En el loop, si el botón está presionado, haz alarma = true; Después usa if (alarma) { …la sirena… } else { noTone(BUZZER); }',
  },
};
