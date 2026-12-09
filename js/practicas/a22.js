// ==========================================================
// Práctica A22. Módulo de relevador: el Arduino prende y apaga un motor que tiene su PROPIA pila (4 AA = 6 V).
// Botón: patas a1 en e4 (cruza el canal) · pin 2 → a4 · GND (1) → j6.
// Relevador KY-019 en la orilla de enfrente: S en j24, + en j25, − en j26 (la placa sale de la protoboard).
//   pin 7 → f24 · 5V → f25 · GND (2) → f26.
// Circuito del motor (separado del Arduino): + del portapilas → COM · NO → + del motor · − del motor → − del portapilas.
// Seguridad: solo bajo voltaje (pilas o eliminador de 5 a 12 V). NUNCA la corriente de la casa (127 V).
// ==========================================================

const PIN_BOTON = 2;
const PIN_RELEVADOR = 7;

/** ¿El relevador está pegado (bobina con corriente)? Los módulos "de nivel bajo" se activan con LOW. */
export const relevadorActivo = (nivel, estado) => (estado.nivelBajo ? !nivel : !!nivel);
// Último estado de la simulación (para mover el 3D cuando se cambia el interruptor "se activa con LOW").
let estadoSim = null;
const mover3d = (p, estado) => {
  const activo = estado && estado._nivel !== undefined && relevadorActivo(estado._nivel, estado);
  p.relevador.userData.setActivo(activo);
  p.motor.userData.setVelocidad(activo ? 1 : 0);
};

export default {
  id: 'a22',
  editable: true, // se puede programar en editor.html?p=a22
  placa: 'arduino',
  numero: 'A22',
  titulo: 'Módulo de relevador',
  objetivo: 'Usar un relevador para que el Arduino prenda y apague un motor que funciona con su propia pila, sin que esa corriente pase por el Arduino.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Módulo de relevador de 1 canal de 5 V (por ejemplo KY-019, con relevador SRD-05VDC-SL-C)', ficha: null },
    { cantidad: 1, nombre: 'Botón (push button)', ficha: 'boton' },
    { cantidad: 1, nombre: 'Motor de CD pequeño (el de la práctica A11)', ficha: null },
    { cantidad: 1, nombre: 'Portapilas de 4 pilas AA (6 V) con sus pilas', ficha: null },
    { cantidad: 5, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Cables con punta pelada (o caimanes) para el motor y el portapilas, y un desarmador chico para los tornillos', ficha: null },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const boton = M.boton();
    M.colocarEn(boton, 'a1', hoyo('e', 4), 2 * MM);
    const relevador = M.moduloRelevador();
    M.colocarEn(relevador, 'S', hoyo('j', 24), 3 * MM);
    relevador.updateMatrix();
    const borne = (n) => relevador.userData.pines[n].clone().applyMatrix4(relevador.matrix);

    const pilas = M.portapilas4AA();
    pilas.position.set(108 * MM, 0, 96 * MM);
    pilas.rotation.y = Math.PI; // los cables salen hacia el relevador
    pilas.updateMatrix();
    const polo = (n) => pilas.userData.pines[n].clone().applyMatrix4(pilas.matrix);
    const motor = M.motorDC();
    motor.position.set(122 * MM, 0, 18 * MM);
    motor.rotation.y = Math.PI / 2;
    motor.updateMatrix();
    const terminal = (n) => motor.userData.pines[n].clone().applyMatrix4(motor.matrix);
    const alTornillo = new THREE.Vector3(0, 0, -1); // los cables entran a la bornera hacia atrás

    return {
      uno, pb, boton, relevador, pilas, motor,
      cable2: M.cable(pinUno('D2'), hoyo('a', 4), 'amarillo', { altura: 16 * MM }),
      cableGndBoton: M.cable(pinUno('GND1'), hoyo('j', 6), 'negro', { altura: 14 * MM }),
      cable7: M.cable(pinUno('D7'), hoyo('f', 24), 'naranja', { altura: 26 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('f', 25), 'rojo', { altura: 20 * MM }),
      cableGnd: M.cable(pinUno('GND2'), hoyo('f', 26), 'negro', { altura: 16 * MM }),
      pilaCom: M.cable(polo('positivo'), borne('COM'), 'rojo', { altura: 14 * MM, entradaHasta: alTornillo }),
      noMotor: M.cable(terminal('positivo'), borne('NO'), 'rojo', { altura: 18 * MM, entradaHasta: alTornillo }),
      motorPila: M.cable(terminal('negativo'), polo('negativo'), 'negro', { altura: 16 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Botón cruzando el canal de en medio, con sus patitas en las columnas 4 y 6. Une el pin 2 con a4 y un GND con j6 (como en A3).', piezas: ['uno', 'pb', 'boton', 'cable2', 'cableGndBoton'], nuevo: 'Botón en el pin 2' },
    { texto: 'Pon el módulo de relevador en la orilla de enfrente, con sus pines en j24 (S), j25 (+) y j26 (−). Lee las letras: tu módulo puede traerlas en otro orden o decir IN, VCC y GND.', piezas: ['relevador'], nuevo: 'Relevador: j24, j25, j26' },
    { texto: 'Lado del Arduino: pin 7 a f24 (S, la señal), 5V a f25 (+) y GND a f26 (−). Con esto el Arduino solo mueve el "imán" del relevador: unos 70 mA de los 5 V.', piezas: ['cable7', 'cable5v', 'cableGnd'], nuevo: 'S → 7, + → 5V, − → GND' },
    { texto: '⚠️ Antes de seguir: el otro lado del relevador (los 3 tornillos) es un interruptor. En el salón SOLO se conecta a pilas o a un eliminador de 5 a 12 V. NUNCA a un contacto de la pared (127 V): puede matar a una persona o causar un incendio, aunque el relevador diga "250VAC".', piezas: [] },
    { texto: 'Con el portapilas SIN pilas: cable rojo (+) del portapilas al tornillo COM (común). Afloja el tornillo con el desarmador, mete la punta pelada y apriétalo.', piezas: ['pilas', 'pilaCom'], nuevo: '+ de las pilas → COM' },
    { texto: 'Motor: su terminal + al tornillo NO (normalmente abierto) y su terminal − al cable negro (−) del portapilas. Así el motor solo recibe corriente cuando el relevador "cierra" entre COM y NO.', piezas: ['motor', 'noMotor', 'motorPila'], nuevo: 'NO → motor → − de las pilas' },
    { texto: 'Pon las pilas, sube el programa y presiona el botón: se oye un "clic", se prende el LED del módulo y gira el motor. Otra vez: se apaga. ¿Gira al revés de lo que esperabas, prendido cuando debería estar apagado? Tu módulo puede activarse con LOW ("low level trigger"): en la pestaña Simular prende el interruptor "Mi módulo se activa con LOW" y mira qué pasa.', piezas: [] },
  ],

  codigo: {
    archivo: 'a22_relevador_motor.ino',
    bloques: [
      {
        titulo: 'Nombres y variables',
        explicacion: 'Un relevador es un interruptor que se mueve con un electroimán. El Arduino solo prende el imán; el interruptor de adentro deja pasar la corriente de las pilas hacia el motor.',
        lineas: [
          ['// Práctica A22: relevador que prende y apaga un motor con su propia pila', ''],
          ['// Botón: pin 2 y GND. Relevador: S al pin 7, + a 5V, - a GND.', ''],
          ['// Motor y 4 pilas AA (6 V) en los tornillos COM y NO. SOLO bajo voltaje: nunca 127 V.', ''],
          ['', ''],
          ['const int BOTON = 2;', ''],
          ['const int RELEVADOR = 7;', 'El pin que manda la orden al relevador (no es la corriente del motor).'],
          ['', ''],
          ['int encendido = LOW;  // cómo está el motor: LOW (apagado) o HIGH (prendido)', ''],
          ['int anterior = HIGH;  // cómo estaba el botón la vuelta pasada', 'Como en A17: para notar el momento exacto en que se presiona.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'El relevador empieza apagado: el motor no debe arrancar solo al conectar el Arduino.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(BOTON, INPUT_PULLUP);', 'Botón con la resistencia interna: suelto = HIGH, presionado = LOW.'],
          ['  pinMode(RELEVADOR, OUTPUT);', ''],
          ['  digitalWrite(RELEVADOR, LOW);  // empieza apagado', ''],
          ['  Serial.begin(9600);', ''],
          ['  Serial.println("Presiona el boton para prender o apagar el motor");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Prender y apagar con el mismo botón: loop()',
        explicacion: 'Cada vez que presionas, el motor cambia: si estaba apagado se prende, y al revés.',
        lineas: [
          ['void loop() {', ''],
          ['  int boton = digitalRead(BOTON);', ''],
          ['  if (boton == LOW && anterior == HIGH) {  // se acaba de presionar', 'Solo en el instante en que pasa de suelto (HIGH) a presionado (LOW). Si lo dejas apretado, no vuelve a cambiar.'],
          ['    encendido = !encendido;  // si estaba apagado se prende, y al revés', '! (se lee "no") cambia LOW por HIGH y HIGH por LOW, como en A20.'],
          ['    digitalWrite(RELEVADOR, encendido);', 'HIGH: el imán jala la palanquita y se une COM con NO (clic). LOW: el resorte la regresa y se separan.'],
          ['    if (encendido == HIGH) {', ''],
          ['      Serial.println("Relevador cerrado: motor prendido");', ''],
          ['    } else {', ''],
          ['      Serial.println("Relevador abierto: motor apagado");', ''],
          ['    }', ''],
          ['  }', ''],
          ['  anterior = boton;', 'Guardamos cómo está el botón para compararlo en la siguiente vuelta.'],
          ['  delay(50);  // revisa el botón 20 veces por segundo: así no cuentan sus "rebotes"', 'Al presionar y al soltar, los contactitos del botón rebotan unos milisegundos (abren y cierran varias veces). Como el programa vuelve a leer hasta 50 ms después, el rebote ya terminó y cada presión cuenta una sola vez.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      g.encendido = A.LOW; g.anterior = A.HIGH;
      A.pinMode(PIN_BOTON, A.INPUT_PULLUP);
      A.pinMode(PIN_RELEVADOR, A.OUTPUT);
      A.digitalWrite(PIN_RELEVADOR, A.LOW);
      A.Serial.begin(9600);
      A.Serial.println('Presiona el boton para prender o apagar el motor');
    },
    *loop(A) {
      const g = A.globales;
      const boton = A.digitalRead(PIN_BOTON);
      if (boton === A.LOW && g.anterior === A.HIGH) {
        g.encendido = g.encendido ? A.LOW : A.HIGH;
        A.digitalWrite(PIN_RELEVADOR, g.encendido);
        A.Serial.println(g.encendido === A.HIGH ? 'Relevador cerrado: motor prendido' : 'Relevador abierto: motor apagado');
      }
      g.anterior = boton;
      yield A.delay(50);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y luego el botón: el relevador hace "clic", se prende su LED y gira el motor con la energía de las pilas. Presiona otra vez para apagarlo. Prueba el interruptor del módulo que se activa con LOW: ¿qué pasa al empezar?',
    pines: [[PIN_BOTON, 'botón'], [PIN_RELEVADOR, 'S del relevador']],
    enfoque: ['relevador', 'motor', 'boton'],
    controles: [
      { tipo: 'boton', id: 'boton', etiqueta: 'Mantén presionado el botón', alCambiar: (si, p) => p.boton.userData.setPresionado(si) },
      { tipo: 'interruptor', id: 'nivelBajo', etiqueta: 'Mi módulo se activa con LOW ("low level trigger")', alCambiar: (si, p) => mover3d(p, estadoSim) },
    ],
    leerDigital: (pin, estado) => (pin === PIN_BOTON ? (estado.boton ? 0 : 1) : undefined),
    seguirPin(pin, valor, tipo, estado) {
      estadoSim = estado;
      if (pin === PIN_RELEVADOR) estado._nivel = valor ? 1 : 0;
    },
    reiniciarEstado(estado) { delete estado._nivel; },
    textoPin(pin, estado, arduino) {
      if (pin !== PIN_RELEVADOR || !arduino || estado._nivel === undefined) return null;
      const activo = relevadorActivo(estado._nivel, estado);
      return `${estado._nivel ? 'HIGH' : 'LOW'}: relevador ${activo ? 'pegado (COM unido con NO): el motor gira' : 'suelto (COM unido con NC): el motor está parado'}`;
    },
    lineasExtra: (estado) => [['Motor', estado._nivel !== undefined && relevadorActivo(estado._nivel, estado) ? 'girando con los 6 V de las pilas' : 'parado']],
    alPin(pin, valor, tipo, p, estado) {
      if (pin !== PIN_RELEVADOR) return;
      mover3d(p, { ...(estado || {}), _nivel: valor ? 1 : 0 });
    },
    reiniciar(p) {
      p.relevador.userData.setActivo(false);
      p.motor.userData.setVelocidad(0);
      p.boton.userData.setPresionado(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Por qué el motor usa su propia pila y no los 5 V del Arduino?',
      opciones: ['Porque así se ve mejor', 'Porque el relevador separa los dos circuitos: el Arduino solo mueve el imán y la corriente fuerte del motor sale de las pilas, sin pasar por el Arduino', 'Porque el Arduino no tiene pin de 5 V'],
      correcta: 1,
      explicacion: 'El relevador es un interruptor movido por un imán. Así un circuito chiquito (el Arduino) controla otro más fuerte (el motor), y si el motor hace ruido eléctrico o pide mucha corriente, no afecta al Arduino.',
    },
    {
      pregunta: 'Si conectas el motor al tornillo NC en lugar del NO, ¿qué pasa?',
      opciones: ['No pasa nada diferente', 'Se hace al revés: el motor gira cuando el relevador está suelto y se para cuando está pegado', 'Se quema el relevador'],
      correcta: 1,
      explicacion: 'NO (normalmente abierto) solo se une con COM cuando el relevador está pegado. NC (normalmente cerrado) está unido con COM cuando el relevador está suelto.',
    },
    {
      pregunta: 'El relevador dice "10A 250VAC". ¿Por qué aun así NUNCA se conecta a la corriente de la casa en el salón?',
      opciones: ['Porque 127 V pueden causar una descarga mortal o un incendio: el módulo tiene soldaduras al aire por debajo, la protoboard y los cables de prácticas no son para eso, y esas instalaciones las hace un electricista', 'Porque el relevador se apagaría', 'Porque el Arduino no lo permite'],
      correcta: 0,
      explicacion: 'Lo que aguanta el relevador no hace segura la placa ni las conexiones. Con pilas o un eliminador de 5 a 12 V se aprende exactamente lo mismo, sin riesgo.',
    },
  ],
  reto: {
    texto: 'Convierte el botón en un temporizador: al presionarlo, el motor gira 5 segundos y se apaga solo (como un ventilador con temporizador).',
    pista: 'Dentro del if del botón: digitalWrite(RELEVADOR, HIGH); Serial.println("Motor prendido 5 s"); delay(5000); digitalWrite(RELEVADOR, LOW); Serial.println("Motor apagado"); (Ya no necesitas la variable encendido.)',
  },
};
