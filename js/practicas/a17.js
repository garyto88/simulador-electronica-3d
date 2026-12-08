// ==========================================================
// Práctica A17. Sensor de movimiento PIR (HC-SR501): alarma con LED y buzzer.
// LED rojo: pin 12 → a2 · 220 Ω c2–c6 · LED ánodo e6, cátodo e7 · a7 → línea − de arriba.
// Buzzer:   pin 8 → a10 · 220 Ω c10–c14 · buzzer + e14, − e17 · a17 → línea − de arriba.
// PIR: pines en j24 (VCC), j25 (OUT) y j26 (GND), cúpula hacia arriba; la placa sale por la orilla de enfrente.
//      5V → f24 · pin 2 → f25 · GND (abajo) → f26. GND (arriba) → línea − de arriba.
// ==========================================================

const PIN_PIR = 2;
const PIN_LED = 12;
const PIN_BUZZER = 8;
const CUENTA = 30; // segundos que el programa espera a que el sensor se "caliente"

// ---------- Cómo se porta el HC-SR501 (simulado, con el reloj del Arduino en ms) ----------
/** Tiempo que el sensor tarda en estabilizarse al recibir corriente (el real: de 30 s a 1 minuto). */
export const CALENTAR_MS = 25000;
/** Mientras se calienta, su salida se prende sola un rato (le pasa a muchos sensores reales). */
export const FALSO = [9000, 12000];
/** Después de apagar su salida, el sensor "descansa" y no detecta nada (unos 2 a 3 s). */
export const DESCANSO_MS = 2500;

/**
 * Salida OUT del PIR en el instante `t` (ms). Guarda su memoria en `estado._pir`.
 *   estado.movimiento → alguien se mueve frente al sensor (botón)
 *   estado.tiempo     → perilla T en segundos (cuánto dura la salida en HIGH)
 *   estado.jumperL    → puente en L: un solo disparo (no se alarga aunque sigan moviéndose)
 * Con el puente en H (el normal), cada movimiento vuelve a empezar la cuenta de T.
 */
export function salidaPir(estado, t) {
  let p = estado._pir;
  if (!p || t < p.ultimo) p = estado._pir = { alto: false, hasta: 0, descansoHasta: 0, ultimo: 0, detecciones: 0 };
  p.ultimo = t;
  if (t < CALENTAR_MS) {
    p.alto = t >= FALSO[0] && t < FALSO[1];
    return p.alto ? 1 : 0;
  }
  const T = (estado.tiempo ?? 5) * 1000;
  const mov = !!estado.movimiento;
  if (p.alto) {
    if (mov && !estado.jumperL) p.hasta = Math.max(p.hasta, t + T);
    if (t >= p.hasta) { p.alto = false; p.descansoHasta = p.hasta + DESCANSO_MS; }
  }
  if (!p.alto && mov && t >= p.descansoHasta) {
    p.alto = true;
    p.hasta = t + T;
    p.detecciones += 1;
  }
  return p.alto ? 1 : 0;
}

/** Frase corta del estado del sensor para la lista de pines. */
export function describirPir(estado) {
  const p = estado._pir;
  if (!p) return 'esperando ▶ Ejecutar';
  const t = p.ultimo;
  if (t < CALENTAR_MS) {
    const falta = Math.ceil((CALENTAR_MS - t) / 1000);
    return `calentándose (faltan unos ${falta} s)${p.alto ? ': ¡su salida se prendió sola!' : ''}`;
  }
  if (p.alto) return `¡detectó movimiento! OUT en HIGH ${Math.max(0, (p.hasta - t) / 1000).toFixed(1)} s más${estado.jumperL ? '' : ' (o más, si sigues moviéndote)'}`;
  if (t < p.descansoHasta) return `descansando ${((p.descansoHasta - t) / 1000).toFixed(1)} s: ahorita no detecta nada`;
  return 'vigilando';
}

export default {
  id: 'a17',
  editable: true, // se puede programar en editor.html?p=a17
  placa: 'arduino',
  numero: 'A17',
  titulo: 'Sensor de movimiento PIR',
  objetivo: 'Hacer una alarma que prende un LED y hace sonar un buzzer cuando un sensor PIR detecta que alguien se mueve.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor de movimiento PIR HC-SR501 (placa verde con cúpula blanca)', ficha: null },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Buzzer (de preferencia pasivo, como en A5)', ficha: 'buzzer' },
    { cantidad: 2, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 8, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Desarmador pequeño de cruz (para las perillas del sensor)', ficha: null },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    const rielCerca = (col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo('sup-', n).x - x) < Math.abs(hoyo('sup-', mejor).x - x)) mejor = n;
      return hoyo('sup-', mejor);
    };

    // LED rojo con su resistencia.
    const rLed = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(rLed, 'a', hoyo('c', 2), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI; // ánodo a la izquierda, junto a la resistencia
    M.colocarEn(led, 'anodo', hoyo('e', 6), 3 * MM);
    // Buzzer con su resistencia.
    const rBuzzer = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(rBuzzer, 'a', hoyo('c', 10), 2.5 * MM);
    const buzzer = M.buzzer();
    buzzer.rotation.y = Math.PI; // patita + a la izquierda
    M.colocarEn(buzzer, 'positivo', hoyo('e', 14), 3 * MM);
    // Sensor PIR en la mitad de abajo.
    const pir = M.sensorPir();
    M.colocarEn(pir, 'OUT', hoyo('j', 25), 3 * MM);

    return {
      uno, pb, rLed, led, rBuzzer, buzzer, pir,
      cableGnd: M.cable(pinUno('GND'), hoyo('sup-', 1), 'negro', { altura: 14 * MM }),
      gndLed: M.cable(hoyo('a', 7), rielCerca(7), 'negro', { altura: 5 * MM }),
      gndBuzzer: M.cable(hoyo('a', 17), rielCerca(17), 'negro', { altura: 5 * MM }),
      cable12: M.cable(pinUno('D12'), hoyo('a', 2), 'naranja', { altura: 12 * MM }),
      cable8: M.cable(pinUno('D8'), hoyo('a', 10), 'verde', { altura: 16 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('f', 24), 'rojo', { altura: 22 * MM }),
      cable2: M.cable(pinUno('D2'), hoyo('f', 25), 'amarillo', { altura: 26 * MM }),
      cableGndPir: M.cable(pinUno('GND2'), hoyo('f', 26), 'negro', { altura: 18 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa y une el GND de arriba del Arduino con la línea − de arriba. Todavía no conectes el USB.', piezas: ['uno', 'pb', 'cableGnd'], nuevo: 'GND → línea −' },
    { texto: 'LED rojo: resistencia de 220 Ω de c2 a c6, LED con la patita larga en e6 y la corta en e7, y un cable negro de a7 a la línea −.', piezas: ['rLed', 'led', 'gndLed'], nuevo: 'LED rojo' },
    { texto: 'Buzzer: otra resistencia de 220 Ω de c10 a c14, el buzzer con la patita + (la larga) en e14 y la − en e17, y un cable negro de a17 a la línea −.', piezas: ['rBuzzer', 'buzzer', 'gndBuzzer'], nuevo: 'Buzzer' },
    { texto: 'Une el pin 12 con a2 (LED) y el pin 8 con a10 (buzzer).', piezas: ['cable12', 'cable8'], nuevo: 'Pines 12 y 8' },
    { texto: 'Antes de ponerlo, voltea el sensor PIR. Con el desarmador, gira la perilla T (tiempo) todo a la izquierda: así la alarma dura lo menos posible (unos 3 s). Deja la perilla S (sensibilidad, la distancia) a la mitad. Si tiene puente de 3 pines, ponlo en H. Busca las letras VCC, OUT y GND junto a los pines (en algunos están debajo de la cúpula: quítala con cuidado y vuelve a ponerla).', piezas: [] },
    { texto: 'Mete los pines del PIR en j24 (VCC), j25 (OUT) y j26 (GND), con la cúpula hacia arriba. La placa sale por la orilla de la protoboard. Si las letras de tu sensor van en otro orden, haz caso a las letras.', piezas: ['pir'], nuevo: 'PIR: j24, j25 y j26' },
    { texto: 'Une 5V con f24 (VCC), el pin 2 con f25 (OUT) y un GND de abajo con f26 (GND). El HC-SR501 necesita por lo menos 4.5 V: conéctalo a 5V, no a 3.3V.', piezas: ['cable5v', 'cable2', 'cableGndPir'], nuevo: '5V, pin 2 y GND' },
    { texto: 'Conecta el USB, sube el programa y abre el monitor serie. Aléjate del sensor durante la cuenta regresiva de 30 s. Cuando diga "Alarma lista", pasa la mano frente a la cúpula: prende el LED y suena el buzzer.', piezas: [] },
  ],

  codigo: {
    archivo: 'a17_sensor_movimiento_pir.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: 'PIR quiere decir "infrarrojo pasivo": el sensor no manda nada, solo recibe. Todo lo que está tibio (tu cuerpo, tu mano) suelta luz infrarroja, que no vemos. La cúpula blanca es una lente que divide el cuarto en zonas; cuando algo tibio pasa de una zona a otra, el sensor lo nota y prende su salida OUT.',
        lineas: [
          ['// Práctica A17: alarma con sensor de movimiento PIR', ''],
          ['// PIR HC-SR501: VCC a 5V, OUT al pin 2, GND a GND.', ''],
          ['// LED rojo con 220 ohms en el pin 12. Buzzer con 220 ohms en el pin 8.', ''],
          ['', ''],
          ['const int PIR = 2;', 'La salida OUT del sensor va al pin 2.'],
          ['const int LED = 12;', ''],
          ['const int BUZZER = 8;', ''],
          ['', ''],
          ['int anterior = LOW;  // cómo estaba el sensor la vuelta pasada', 'Esta variable "recuerda" lo que leímos antes. Sirve para escribir en el monitor serie solo cuando algo cambia, y no cientos de veces por segundo.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Al recibir corriente, el PIR tarda entre 30 segundos y 1 minuto en "acostumbrarse" al calor del cuarto. Mientras tanto su salida se puede prender sola. Por eso el programa espera con una cuenta regresiva antes de vigilar.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(PIR, INPUT);', 'El pin 2 es una entrada: el sensor nos manda 3.3 V (HIGH) cuando detecta movimiento y 0 V (LOW) cuando no. El UNO cuenta como HIGH desde unos 3 V, así que sí entiende los 3.3 V del sensor.'],
          ['  pinMode(LED, OUTPUT);', 'El LED es una salida. El buzzer no necesita pinMode: tone() lo prepara.'],
          ['  Serial.begin(9600);', ''],
          ['', ''],
          ['  Serial.println("Calentando el sensor. No te muevas frente a él...");', ''],
          [`  for (int i = ${CUENTA}; i > 0; i--) {`, `Un for que cuenta hacia atrás: empieza en ${CUENTA} y le resta 1 (i--) en cada vuelta, mientras i sea mayor que 0.`],
          ['    Serial.println(i);', 'Escribe el número que va: 30, 29, 28…'],
          ['    delay(1000);', 'Espera un segundo en cada vuelta: en total, 30 segundos.'],
          ['  }', ''],
          ['  Serial.println("Alarma lista");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Vigilar: loop()',
        explicacion: 'El sensor hace la parte difícil: el Arduino solo pregunta "¿hay movimiento?" con digitalRead. Ojo: la salida se queda en HIGH los segundos que marque la perilla T, aunque la mano ya se haya ido.',
        lineas: [
          ['void loop() {', ''],
          ['  int movimiento = digitalRead(PIR);', 'HIGH = el sensor detectó movimiento hace poco. LOW = todo tranquilo.'],
          ['', ''],
          ['  if (movimiento != anterior) {  // ¿cambió desde la vuelta pasada?', '!= significa "es diferente de". Solo entra cuando el sensor pasa de LOW a HIGH o de HIGH a LOW.'],
          ['    if (movimiento == HIGH) {', ''],
          ['      Serial.println("¡Movimiento detectado!");', ''],
          ['    } else {', ''],
          ['      Serial.println("Todo tranquilo");', ''],
          ['    }', ''],
          ['    anterior = movimiento;  // lo guardamos para la próxima vuelta', 'Sin esta línea, el mensaje se repetiría en cada vuelta.'],
          ['  }', ''],
          ['', ''],
          ['  if (movimiento == HIGH) {  // la alarma: LED y pitido', 'Mientras el sensor diga HIGH, el LED parpadea y el buzzer pita al mismo ritmo.'],
          ['    digitalWrite(LED, HIGH);', ''],
          ['    tone(BUZZER, 2000);', 'Un pitido agudo de 2000 Hz.'],
          ['    delay(150);', ''],
          ['    digitalWrite(LED, LOW);', ''],
          ['    noTone(BUZZER);', 'Silencio entre pitido y pitido.'],
          ['    delay(150);', ''],
          ['  } else {', ''],
          ['    digitalWrite(LED, LOW);', 'Sin movimiento: LED apagado…'],
          ['    noTone(BUZZER);', '…y buzzer callado.'],
          ['    delay(50);  // vuelve a revisar 20 veces por segundo', 'Una pausa cortita: el sensor avisa durante segundos, así que revisar cada 50 ms es más que suficiente.'],
          ['  }', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.globales.anterior = A.LOW;
      A.pinMode(PIN_PIR, A.INPUT);
      A.pinMode(PIN_LED, A.OUTPUT);
      A.Serial.begin(9600);
      A.Serial.println('Calentando el sensor. No te muevas frente a él...');
      for (let i = CUENTA; i > 0; i--) {
        A.Serial.println(i);
        yield A.delay(1000);
      }
      A.Serial.println('Alarma lista');
    },
    *loop(A) {
      const movimiento = A.digitalRead(PIN_PIR);
      if (movimiento !== A.globales.anterior) {
        A.Serial.println(movimiento === A.HIGH ? '¡Movimiento detectado!' : 'Todo tranquilo');
        A.globales.anterior = movimiento;
      }
      if (movimiento === A.HIGH) {
        A.digitalWrite(PIN_LED, A.HIGH);
        A.tone(PIN_BUZZER, 2000);
        yield A.delay(150);
        A.digitalWrite(PIN_LED, A.LOW);
        A.noTone(PIN_BUZZER);
        yield A.delay(150);
      } else {
        A.digitalWrite(PIN_LED, A.LOW);
        A.noTone(PIN_BUZZER);
        yield A.delay(50);
      }
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y espera la cuenta regresiva de 30 s (el sensor se está "calentando"; fíjate qué hace su salida a los 9 s). Cuando diga "Alarma lista", mantén presionado el botón de la mano: suena la alarma (sube el volumen). Suelta y cuenta cuánto tarda en callarse: eso lo decide la perilla T. Prueba también el puente en L.',
    pines: [[PIN_PIR, 'OUT del sensor PIR'], [PIN_LED, 'LED rojo'], [PIN_BUZZER, 'buzzer']],
    enfoque: ['pir', 'led', 'buzzer'],
    controles: [
      {
        tipo: 'boton', id: 'movimiento', etiqueta: 'Mantén presionado: mueve la mano frente al sensor',
        alCambiar: (si, p) => p.pir.userData.setMovimiento(si),
      },
      {
        tipo: 'deslizador', id: 'tiempo', etiqueta: 'Perilla T (cuánto dura la salida en HIGH)', min: 3, max: 30, valor: 5,
        formato: (v) => `${v} s${v === 3 ? ' (el mínimo)' : ''}`,
      },
      { tipo: 'interruptor', id: 'jumperL', etiqueta: 'Puente en L (un solo disparo)' },
    ],
    // El reloj del Arduino (ms) llega como tercer dato: el sensor tiene sus propios tiempos.
    leerDigital: (pin, estado, reloj) => (pin === PIN_PIR ? salidaPir(estado, reloj ?? estado._pir?.ultimo ?? 0) : undefined),
    textoPin(pin, estado, arduino) {
      if (pin !== PIN_PIR || !arduino) return null;
      const v = salidaPir(estado, arduino.reloj);
      if (!v) return 'LOW (0 V)';
      return arduino.reloj < CALENTAR_MS ? 'HIGH (3.3 V), ¡pero nadie se movió! (se está calentando)' : 'HIGH (3.3 V): detectó movimiento';
    },
    lineasExtra: (estado) => {
      const p = estado._pir;
      const n = p ? p.detecciones : 0;
      return [['Sensor PIR', describirPir(estado)], ['Veces que detectó movimiento', String(n)]];
    },
    reiniciarEstado(estado) { delete estado._pir; },
    alPin(pin, valor, tipo, p) {
      if (pin === PIN_BUZZER && tipo === 'tono') {
        if (p.buzzer.userData.sonando !== valor > 0) p.buzzer.userData.setSonando(valor > 0);
      } else if (pin === PIN_LED) {
        p.led.userData.setEncendido(tipo === 'pwm' ? 0.9 * Math.sqrt(valor / 255) : (valor ? 0.9 : 0));
      }
    },
    reiniciar(p) {
      p.led.userData.setEncendido(0);
      p.buzzer.userData.setSonando(false);
      p.pir.userData.setMovimiento(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Qué detecta el sensor PIR?',
      opciones: ['La luz del cuarto', 'El calor (luz infrarroja) de algo tibio que se mueve, como una persona', 'El ruido de los pasos'],
      correcta: 1,
      explicacion: 'Todo lo tibio suelta luz infrarroja. La cúpula divide el espacio en zonas y el sensor nota cuando algo tibio pasa de una zona a otra. Una persona quieta casi no lo activa.',
    },
    {
      pregunta: '¿Para qué sirve la cuenta regresiva de 30 segundos del setup?',
      opciones: ['Para darle tiempo al sensor de "calentarse": mientras tanto su salida se puede prender sola', 'Para que el buzzer se cargue', 'No sirve para nada: se puede borrar sin problema'],
      correcta: 0,
      explicacion: 'Al recibir corriente, el PIR tarda de 30 s a 1 minuto en acostumbrarse al calor del cuarto. Si el programa vigilara desde el principio, la alarma podría sonar sola.',
    },
    {
      pregunta: 'Pasas la mano una sola vez, muy rápido, pero la alarma sigue sonando unos segundos. ¿Por qué?',
      opciones: ['El programa tiene un error', 'El sensor deja su salida en HIGH el tiempo que marque la perilla T, aunque la mano ya se haya ido', 'El buzzer es muy lento'],
      correcta: 1,
      explicacion: 'Ese tiempo lo decide el sensor, no el Arduino: con la perilla T al mínimo son unos 3 segundos; a la derecha, varios minutos.',
    },
  ],
  reto: {
    texto: 'Cuenta cuántas veces se detectó movimiento y escribe el total en el monitor serie cada vez que pase alguien ("Personas que pasaron: 3").',
    pista: 'Antes del setup: int contador = 0; Dentro de if (movimiento == HIGH) { … } del primer bloque (el que revisa si cambió), agrega contador++; Serial.print("Personas que pasaron: "); Serial.println(contador);',
  },
};
