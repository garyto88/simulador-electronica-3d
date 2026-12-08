// ==========================================================
// Práctica A4. Potenciómetro que controla el brillo de un LED (analogRead, map y PWM).
// LED: pin 9 (~) → a10 · resistencia 220 Ω c10–c14 · LED ánodo e14, cátodo e15 · a15 → GND (arriba).
// Potenciómetro: patitas en f20 (izquierda), f22 (centro) y f24 (derecha); el cuerpo queda sobre el canal.
//   j20 → GND (abajo) · h22 → A0 · j24 → 5V. Girar a la derecha = más voltaje en A0 = más brillo.
// ==========================================================

export default {
  id: 'a4',
  placa: 'arduino',
  editable: true, // se puede programar en editor.html?p=a4
  numero: 'A4',
  titulo: 'Potenciómetro y brillo de un LED',
  objetivo: 'Leer un potenciómetro con analogRead y usar ese valor para cambiar el brillo de un LED con analogWrite (PWM).',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Potenció\u00ADmetro de 10 kΩ', ficha: 'potenciometro' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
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
    const pot = M.potenciometro();
    M.colocarEn(pot, 'izquierda', hoyo('f', 20), 2.5 * MM);

    return {
      uno, pb, resistencia, led, pot,
      cable9: M.cable(pinUno('D9'), hoyo('a', 10), 'naranja', { altura: 16 * MM }),
      cableGnd: M.cable(pinUno('GND'), hoyo('a', 15), 'negro', { altura: 22 * MM }),
      cableGndPot: M.cable(pinUno('GND2'), hoyo('j', 20), 'negro', { altura: 12 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('j', 24), 'rojo', { altura: 24 * MM }),
      cableA0: M.cable(pinUno('A0'), hoyo('h', 22), 'amarillo', { altura: 18 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el cable USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Arma el LED como en la práctica A1: resistencia de 220 Ω de c10 a c14 y LED con la patita larga (+) en e14 y la corta (−) en e15.', piezas: ['resistencia', 'led'], nuevo: 'LED y resistencia' },
    { texto: 'Une el pin 9 con a10 y el GND de arriba con a15. Ojo: ahora es el pin 9, no el 13. El 9 tiene una ~ junto al número.', piezas: ['cable9', 'cableGnd'], nuevo: 'Pin ~9 y GND' },
    { texto: 'Coloca el potenciómetro con la perilla hacia arriba y sus tres patitas en f20, f22 y f24. Cada patita debe quedar en una columna diferente.', piezas: ['pot'], nuevo: 'Potenciómetro: f20, f22, f24' },
    { texto: 'Une un GND de la parte de abajo del Arduino con j20 (la columna de la patita izquierda).', piezas: ['cableGndPot'], nuevo: 'GND → j20' },
    { texto: 'Une el pin 5V con j24 (la columna de la patita derecha). Así el potenciómetro tiene 0 V en un lado y 5 V en el otro.', piezas: ['cable5v'], nuevo: '5V → j24' },
    { texto: 'Une el pin A0 con h22, la columna de la patita del centro. Cualquier hoyo de la columna 22 (de f a j) sirve, porque por dentro están unidos.', piezas: ['cableA0'], nuevo: 'A0 → patita del centro' },
    { texto: 'Conecta el USB, sube el programa y abre el monitor serie a 9600 baudios. Si al girar a la derecha el LED se apaga en vez de prender, intercambia los cables de 5V y GND del potenciómetro.', piezas: [] },
  ],

  codigo: {
    archivo: 'a4_potenciometro_brillo.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'Esta vez usamos una entrada analógica (A0) y una salida PWM (el pin 9).',
        lineas: [
          ['// Práctica A4: potenciómetro que controla el brillo de un LED', ''],
          ['// Potenciómetro: orillas a GND y 5V, patita del centro al pin A0.', ''],
          ['// LED en el pin 9 (tiene ~, sirve para PWM) con resistencia de 220 ohms.', ''],
          ['', ''],
          ['const int POT = A0;', 'A0 es una entrada analógica: no solo sabe si hay HIGH o LOW, puede medir cualquier voltaje entre 0 y 5 V.'],
          ['const int LED = 9;', 'El pin 9 tiene una ~ junto al número: puede hacer PWM, es decir, encender el LED "a medias".'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Los pines A0 a A5 ya son entradas cuando el Arduino arranca; por eso el potenciómetro no necesita pinMode.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', 'El LED es una salida, como en las prácticas anteriores.'],
          ['  Serial.begin(9600);  // para ver los números en la computadora', 'Abre el monitor serie a 9600 baudios para ver qué lee el Arduino.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Leer, convertir y escribir: loop()',
        explicacion: 'El loop hace tres cosas una y otra vez: lee la perilla, cambia la escala del número y ajusta el brillo.',
        lineas: [
          ['void loop() {', ''],
          ['  int lectura = analogRead(POT);  // de 0 a 1023', 'analogRead convierte el voltaje de A0 en un número: 0 V da 0, 2.5 V da unos 512 y 5 V da 1023.'],
          ['  int brillo = map(lectura, 0, 1023, 0, 255);  // de 0 a 255', 'analogWrite solo acepta de 0 a 255. map cambia la escala (como una regla de tres): 0 queda en 0, 1023 en 255 y 512 en 127.'],
          ['  analogWrite(LED, brillo);  // PWM: prende y apaga muy rápido', 'analogWrite prende y apaga el pin unas 490 veces por segundo. Con 0 queda apagado, con 255 siempre prendido y con 127 prendido la mitad del tiempo. El ojo ve el promedio: un brillo a medias.'],
          ['', ''],
          ['  Serial.print("Lectura: ");', 'print escribe en el monitor serie sin cambiar de renglón.'],
          ['  Serial.print(lectura);', 'Escribe el número que leyó (sin comillas: escribe el valor de la variable, no la palabra).'],
          ['  Serial.print("   Brillo: ");', ''],
          ['  Serial.println(brillo);', 'println escribe y después sí cambia de renglón. Resultado: "Lectura: 512   Brillo: 127".'],
          ['  delay(100);  // 10 lecturas por segundo', 'Una pausa corta para que los números se alcancen a leer.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(9, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      const lectura = A.analogRead(A.A0);
      const brillo = A.map(lectura, 0, 1023, 0, 255);
      A.analogWrite(9, brillo);
      A.Serial.print('Lectura: ');
      A.Serial.print(lectura);
      A.Serial.print('   Brillo: ');
      A.Serial.println(brillo);
      yield A.delay(100);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mueve la perilla: el número de A0 cambia de 0 a 1023, el LED brilla más o menos y la onda PWM se hace más ancha o más angosta.',
    pines: [[14, 'potenciómetro'], [9, 'LED rojo']],
    enfoque: ['led', 'pot', 'resistencia'],
    graficaPwm: { pin: 9, nombre: 'LED' },
    controles: [
      {
        tipo: 'deslizador', id: 'pot', etiqueta: 'Gira la perilla', min: 0, max: 1023, valor: 512,
        formato: (v) => `${((v * 5) / 1023).toFixed(2)} V en A0`,
        alCambiar: (v, p) => p.pot.userData.setGiro(v / 1023),
      },
    ],
    leerAnalogico: (pin, estado) => (pin === 14 ? estado.pot : 0),
    alPin(pin, valor, tipo, p) {
      if (pin !== 9) return;
      // El ojo no es lineal: con 20 % del tiempo encendido ya se ve casi a la mitad de brillo.
      const brillo = tipo === 'pwm' ? Math.sqrt(valor / 255) : (valor ? 1 : 0);
      p.led.userData.setEncendido(brillo);
    },
    reiniciar(p) {
      p.led.userData.setEncendido(0);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué números puede regresar analogRead en el Arduino UNO?',
      opciones: ['Solo HIGH o LOW', 'De 0 a 1023', 'De 0 a 255'],
      correcta: 1,
      explicacion: 'analogRead mide el voltaje y lo convierte en un número de 0 (0 V) a 1023 (5 V).',
    },
    {
      pregunta: 'Con la perilla a la mitad, analogRead da unos 512. ¿Qué valor recibe analogWrite después de map?',
      opciones: ['Unos 127, la mitad de 255', '512', '1023'],
      correcta: 0,
      explicacion: 'map(512, 0, 1023, 0, 255) da 127: la misma proporción (la mitad), pero en la escala de 0 a 255 que usa analogWrite.',
    },
    {
      pregunta: '¿Por qué el LED va en el pin 9 y no en el 13?',
      opciones: ['Porque el pin 13 está descompuesto', 'Porque solo los pines con ~ (3, 5, 6, 9, 10 y 11) hacen PWM', 'Porque el pin 9 da más voltaje'],
      correcta: 1,
      explicacion: 'Todos los pines dan 5 V, pero solo los que tienen ~ pueden prender y apagar tan rápido. En el 13, analogWrite solo apaga (valores menores de 128) o prende por completo.',
    },
  ],
  reto: {
    texto: 'Haz que la perilla controle la velocidad de parpadeo: con la perilla de un lado, el LED parpadea muy rápido; del otro lado, muy lento.',
    pista: 'Guarda int tiempo = map(lectura, 0, 1023, 50, 1000); y en lugar de analogWrite usa digitalWrite(LED, HIGH); delay(tiempo); digitalWrite(LED, LOW); delay(tiempo);',
  },
};
