// ==========================================================
// Práctica A10. Mini piano: 4 botones (Do, Re, Mi, Fa) y un buzzer pasivo que toca la nota del botón presionado.
// Buzzer como en A5: pin 8 → a5 · 220 Ω c5–c9 · buzzer + en e9, − en e12 · a12 → GND de arriba.
// Botones cruzando el canal (patitas en e y f de su columna y de 2 columnas más allá):
//   Do: e14/f14/e16/f16 · Re: e18… · Mi: e22… · Fa: e26…
//   Pin 2 → a14 · pin 3 → a18 · pin 4 → a22 · pin 5 → a26
//   j16, j20, j24 y j28 → línea − de abajo · GND de abajo (GND1) → esa línea.
// ==========================================================

const BUZZER = 8;
const TECLAS = [
  { nota: 'Do', pin: 2, col: 14, hz: 262, color: 'amarillo' },
  { nota: 'Re', pin: 3, col: 18, hz: 294, color: 'naranja' },
  { nota: 'Mi', pin: 4, col: 22, hz: 330, color: 'verde' },
  { nota: 'Fa', pin: 5, col: 26, hz: 349, color: 'azul' },
];

export default {
  id: 'a10',
  editable: true, // se puede programar en editor.html?p=a10
  placa: 'arduino',
  numero: 'A10',
  titulo: 'Mini piano',
  objetivo: 'Tocar las notas Do, Re, Mi y Fa con cuatro botones y un buzzer, usando if, else if y la función tone().',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Buzzer pasivo (por abajo se ve la plaquita verde)', ficha: 'buzzer' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 4, nombre: 'Botones de 4 patitas', ficha: 'boton' },
    { cantidad: 11, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    // Agujero de la línea − de abajo más cercano a una columna.
    const rielCerca = (col) => {
      const x = hoyo('j', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo('inf-', n).x - x) < Math.abs(hoyo('inf-', mejor).x - x)) mejor = n;
      return hoyo('inf-', mejor);
    };

    const resistencia = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('c', 5), 2.5 * MM);
    const buzzer = M.buzzer();
    buzzer.rotation.y = Math.PI; // patita + a la izquierda, junto a la resistencia
    M.colocarEn(buzzer, 'positivo', hoyo('e', 9), 3 * MM);

    const piezas = {
      uno, pb, resistencia, buzzer,
      cable8: M.cable(pinUno('D8'), hoyo('a', 5), 'blanco', { altura: 12 * MM }),
      cableGndBuzzer: M.cable(pinUno('GND'), hoyo('a', 12), 'negro', { altura: 22 * MM }),
      cableGnd: M.cable(pinUno('GND1'), hoyo('inf-', 1), 'negro', { altura: 12 * MM }),
    };
    TECLAS.forEach((t, i) => {
      const b = M.boton();
      M.colocarEn(b, 'a1', hoyo('e', t.col), 2 * MM);
      piezas[`boton${i}`] = b;
      piezas[`pin${i}`] = M.cable(pinUno(`D${t.pin}`), hoyo('a', t.col), t.color, { altura: (16 + i * 3) * MM });
      piezas[`gnd${i}`] = M.cable(hoyo('j', t.col + 2), rielCerca(t.col + 2), 'negro', { altura: 5 * MM });
    });
    return piezas;
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard' },
    { texto: 'Arma el buzzer como en la práctica A5: resistencia de 220 Ω de c5 a c9, buzzer con la patita larga (+) en e9 y la corta (−) en e12.', piezas: ['resistencia', 'buzzer'], nuevo: 'Buzzer y 220 Ω' },
    { texto: 'Une el pin 8 con a5 y el GND de arriba con a12.', piezas: ['cable8', 'cableGndBuzzer'], nuevo: 'Pin 8 y GND' },
    { texto: 'Coloca los 4 botones cruzando el canal, dejando una columna libre entre ellos: Do en las columnas 14 y 16, Re en 18 y 20, Mi en 22 y 24, Fa en 26 y 28.', piezas: ['boton0', 'boton1', 'boton2', 'boton3'], nuevo: 'Do, Re, Mi, Fa' },
    { texto: 'Une cada botón con su pin: el 2 con a14 (Do), el 3 con a18 (Re), el 4 con a22 (Mi) y el 5 con a26 (Fa).', piezas: ['pin0', 'pin1', 'pin2', 'pin3'], nuevo: 'Pines 2, 3, 4 y 5' },
    { texto: 'El otro lado de cada botón va a tierra: une j16, j20, j24 y j28 con la línea − de abajo, y un GND de abajo del Arduino (junto a 5V) con esa misma línea.', piezas: ['gnd0', 'gnd1', 'gnd2', 'gnd3', 'cableGnd'], nuevo: 'Botones → GND' },
    { texto: 'Sube el programa y toca. Si suena feo o igual en todas las teclas, quizá tu buzzer es activo (por abajo está cerrado con resina negra): para las notas necesitas uno pasivo.', piezas: [] },
  ],

  codigo: {
    archivo: 'a10_mini_piano.ino',
    bloques: [
      {
        titulo: 'Nombres y notas',
        explicacion: 'Cada nota musical es una cantidad de vibraciones por segundo (hertz, Hz). Más Hz, sonido más agudo.',
        lineas: [
          ['// Práctica A10: mini piano', ''],
          ['// Botones entre los pines 2, 3, 4 y 5 y GND. Buzzer pasivo: + al pin 8 con 220 ohms, − a GND.', ''],
          ['', ''],
          ['const int BUZZER = 8;', ''],
          ['const int BOTON_DO = 2;', 'Un nombre para cada tecla del piano.'],
          ['const int BOTON_RE = 3;', ''],
          ['const int BOTON_MI = 4;', ''],
          ['const int BOTON_FA = 5;', ''],
          ['', ''],
          ['const int DO = 262;  // hertz', 'Do de en medio del piano: 262 vibraciones por segundo.'],
          ['const int RE = 294;', 'Re: un poco más agudo.'],
          ['const int MI = 330;', ''],
          ['const int FA = 349;', ''],
          ['', ''],
          ['int notaAnterior = 0;  // 0 = silencio', 'Recordamos qué estaba sonando, para cambiar el sonido solo cuando cambia la tecla.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Los cuatro botones con INPUT_PULLUP, como en A3: sueltos leen HIGH y presionados leen LOW.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(BOTON_DO, INPUT_PULLUP);', ''],
          ['  pinMode(BOTON_RE, INPUT_PULLUP);', ''],
          ['  pinMode(BOTON_MI, INPUT_PULLUP);', ''],
          ['  pinMode(BOTON_FA, INPUT_PULLUP);', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: '¿Qué tecla está presionada? loop()',
        explicacion: 'else if revisa las teclas una por una. Si presionas dos, gana la primera de la lista.',
        lineas: [
          ['void loop() {', ''],
          ['  int nota = 0;  // si no hay tecla, silencio', 'Empezamos suponiendo que no hay ninguna tecla presionada.'],
          ['  if (digitalRead(BOTON_DO) == LOW) {', '¿Presionaron Do?'],
          ['    nota = DO;', 'Entonces la nota es 262 Hz.'],
          ['  } else if (digitalRead(BOTON_RE) == LOW) {', 'Si no, ¿presionaron Re? else if = "si no, revisa esto otro".'],
          ['    nota = RE;', ''],
          ['  } else if (digitalRead(BOTON_MI) == LOW) {', ''],
          ['    nota = MI;', ''],
          ['  } else if (digitalRead(BOTON_FA) == LOW) {', ''],
          ['    nota = FA;', ''],
          ['  }', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Tocar o callar',
        explicacion: 'Solo cambiamos el sonido cuando cambia la tecla: así la nota suena limpia mientras la sostienes.',
        lineas: [
          ['  if (nota != notaAnterior) {  // ¿cambió la tecla?', '!= significa "es diferente de".'],
          ['    if (nota > 0) {', 'Si hay una tecla presionada…'],
          ['      tone(BUZZER, nota);', '…toca su nota y la deja sonando.'],
          ['    } else {', ''],
          ['      noTone(BUZZER);  // se soltó la tecla', 'Si ya no hay tecla, silencio.'],
          ['    }', ''],
          ['    notaAnterior = nota;', 'Recordamos la nota para la siguiente vuelta.'],
          ['  }', ''],
          ['  delay(10);', 'Una pausa muy corta entre revisiones.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.globales.notaAnterior = 0;
      TECLAS.forEach((t) => A.pinMode(t.pin, A.INPUT_PULLUP));
    },
    *loop(A) {
      const g = A.globales;
      let nota = 0;
      for (const t of TECLAS) {
        if (A.digitalRead(t.pin) === A.LOW) { nota = t.hz; break; }
      }
      if (nota !== g.notaAnterior) {
        if (nota > 0) A.tone(BUZZER, nota);
        else A.noTone(BUZZER);
        g.notaAnterior = nota;
      }
      yield A.delay(10);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar", sube el volumen y mantén presionada una tecla: suena su nota (Do, Re, Mi o Fa). Toca "Do, Re, Mi, Fa, Fa, Fa…" o inventa tu melodía.',
    pines: [[2, 'Do'], [3, 'Re'], [4, 'Mi'], [5, 'Fa'], [BUZZER, 'buzzer']],
    enfoque: ['buzzer', 'boton0', 'boton3'],
    controles: TECLAS.map((t, i) => ({
      tipo: 'boton', id: `tecla${i}`, etiqueta: `${t.nota} (${t.hz} Hz)`,
      alCambiar: (si, p) => p[`boton${i}`].userData.setPresionado(si),
    })),
    leerDigital: (pin, estado) => {
      const i = TECLAS.findIndex((t) => t.pin === pin);
      return i >= 0 ? (estado[`tecla${i}`] ? 0 : 1) : undefined;
    },
    alPin(pin, valor, tipo, p) {
      if (pin === BUZZER && tipo === 'tono' && p.buzzer.userData.sonando !== valor > 0) p.buzzer.userData.setSonando(valor > 0);
    },
    reiniciar(p) {
      p.buzzer.userData.setSonando(false);
      TECLAS.forEach((t, i) => p[`boton${i}`].userData.setPresionado(false));
    },
  },

  preguntas: [
    {
      pregunta: '¿Cuál nota es más aguda: Do (262 Hz) o Fa (349 Hz)?',
      opciones: ['Do', 'Fa', 'Suenan igual'],
      correcta: 1,
      explicacion: 'Más vibraciones por segundo (más hertz) = sonido más agudo. Fa vibra 349 veces por segundo.',
    },
    {
      pregunta: 'Presionas Do y Mi al mismo tiempo. ¿Qué suena?',
      opciones: ['Do', 'Mi', 'Las dos notas juntas'],
      correcta: 0,
      explicacion: 'El if revisa Do primero; como sí está presionado, ya no revisa los else if. Además, un buzzer solo puede tocar una nota a la vez.',
    },
    {
      pregunta: '¿Para qué sirve noTone(BUZZER)?',
      opciones: ['Para tocar la nota más grave', 'Para callar el buzzer cuando sueltas la tecla', 'Para revisar los botones'],
      correcta: 1,
      explicacion: 'tone deja la nota sonando sola. Sin noTone, la última nota seguiría sonando para siempre.',
    },
  ],
  reto: {
    texto: 'Agrega una quinta tecla para la nota Sol (392 Hz) en el pin 6.',
    pista: 'Necesitas otro botón entre el pin 6 y GND, const int BOTON_SOL = 6;, const int SOL = 392;, su pinMode con INPUT_PULLUP y otro else if antes del cierre: } else if (digitalRead(BOTON_SOL) == LOW) { nota = SOL; }',
  },
};
