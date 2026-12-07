// ==========================================================
// Arduino simulado (sin three.js).
// Ejecuta una "traducción" en JavaScript del programa de la práctica,
// con un reloj virtual. Cada práctica escribe su programa así:
//
//   export const programa = {
//     *setup(A) { A.pinMode(13, A.OUTPUT); },
//     *loop(A) {
//       A.digitalWrite(13, A.HIGH);
//       yield A.delay(1000);          // ← los delay llevan "yield"
//       A.digitalWrite(13, A.LOW);
//       yield A.delay(1000);
//     },
//   };
//
// El simulador avisa cuando cambia un pin (para encender el LED 3D),
// pregunta por las entradas (botón, potenciómetro, sensores) y manda
// lo que se imprime en el monitor serie.
// ==========================================================

export const HIGH = 1;
export const LOW = 0;

/**
 * @param {object} op
 * @param {object} op.programa            { setup*, loop* }
 * @param {(pin, valor, tipo) => void} [op.alCambiarPin]  tipo: 'digital' | 'pwm' | 'tono' | 'servo'
 * @param {(pin) => number} [op.leerDigital]   regresa HIGH o LOW
 * @param {(pin) => number} [op.leerAnalogico] regresa 0 a 1023
 * @param {(pin, nivel, ms) => number} [op.pulseIn] duración del pulso en µs
 * @param {(texto) => void} [op.alImprimir]
 * @param {'arduino'|'esp32'} [op.placa='arduino']  en ESP32: LED_BUILTIN = 2, analogRead de 0 a 4095 y touchRead
 * @param {(pin) => number} [op.leerTactil]  (ESP32) valor de touchRead: baja cuando se toca
 * @param {(nombre) => any} [op.leerSensor]  valor de un sensor con biblioteca (ver A.sensor)
 */
export function crearArduino(op) {
  const pines = {};        // pin → { modo, valor }
  let reloj = 0;           // ms virtuales desde que arrancó
  let espera = 0;          // ms que faltan del delay actual
  let generador = null;
  let enLoop = false;
  let vueltas = 0;
  let detenido = false;
  const lineaSerie = { texto: '' };

  const avisar = (pin, valor, tipo) => op.alCambiarPin && op.alCambiarPin(pin, valor, tipo);

  const esp32 = op.placa === 'esp32';
  const MAX_ADC = esp32 ? 4095 : 1023;
  const A = {
    HIGH, LOW,
    INPUT: 'INPUT', OUTPUT: 'OUTPUT', INPUT_PULLUP: 'INPUT_PULLUP',
    // En el UNO, A0..A5 son los pines 14..19. En el ESP32 se usa directo el número de GPIO.
    ...(esp32 ? { LED_BUILTIN: 2 } : { A0: 14, A1: 15, A2: 16, A3: 17, A4: 18, A5: 19, LED_BUILTIN: 13 }),

    pinMode(pin, modo) {
      pines[pin] = { ...(pines[pin] || { valor: LOW }), modo };
    },
    digitalWrite(pin, valor) {
      const v = valor ? HIGH : LOW;
      pines[pin] = { ...(pines[pin] || { modo: 'OUTPUT' }), valor: v };
      avisar(pin, v, 'digital');
    },
    digitalRead(pin) {
      const p = pines[pin];
      if (op.leerDigital) {
        const v = op.leerDigital(pin);
        if (v !== undefined && v !== null) return v ? HIGH : LOW;
      }
      // Sin nada conectado: con INPUT_PULLUP lee HIGH; con INPUT queda "al aire" (aquí, LOW).
      return p && p.modo === 'INPUT_PULLUP' ? HIGH : LOW;
    },
    analogWrite(pin, valor) {
      const v = Math.max(0, Math.min(255, Math.round(valor)));
      pines[pin] = { ...(pines[pin] || { modo: 'OUTPUT' }), valor: v };
      avisar(pin, v, 'pwm');
    },
    analogRead(pin) {
      const v = op.leerAnalogico ? op.leerAnalogico(pin) : 0;
      return Math.max(0, Math.min(MAX_ADC, Math.round(v)));
    },
    /**
     * Sensores que en el Arduino se leen con una biblioteca (DHT11, RFID…): la práctica pregunta
     * su valor con A.sensor('temperatura') y la simulación lo contesta (NaN = no se pudo leer).
     */
    sensor(nombre) { return op.leerSensor ? op.leerSensor(nombre) : NaN; },
    /** Pantalla OLED simulada (ver oled-sim.js), si la práctica tiene una. */
    oled: op.oled || null,
    /** (ESP32) Lectura táctil: un número que baja cuando un dedo toca el pin. */
    touchRead(pin) { return Math.max(0, Math.round(op.leerTactil ? op.leerTactil(pin) : 60)); },
    tone(pin, frecuencia) { avisar(pin, frecuencia, 'tono'); },
    noTone(pin) { avisar(pin, 0, 'tono'); },
    pulseIn(pin, nivel) { return op.pulseIn ? op.pulseIn(pin, nivel) : 0; },
    delayMicroseconds() { /* en la simulación no se nota */ },
    /** Úsalo con yield: `yield A.delay(500)` */
    delay(ms) { return Math.max(0, ms); },
    millis() { return Math.floor(reloj); },
    map(x, inMin, inMax, outMin, outMax) {
      return Math.trunc(((x - inMin) * (outMax - outMin)) / (inMax - inMin) + outMin);
    },
    constrain(x, a, b) { return Math.min(b, Math.max(a, x)); },

    Serial: {
      begin() {},
      print(x) { lineaSerie.texto += String(x); },
      println(x = '') {
        lineaSerie.texto += String(x);
        if (op.alImprimir) op.alImprimir(lineaSerie.texto);
        lineaSerie.texto = '';
      },
    },

    /** Servo como la biblioteca Servo.h: const s = A.crearServo(); s.attach(9); s.write(90); */
    crearServo() {
      let pinServo = null;
      let angulo = 90;
      return {
        attach(pin) { pinServo = pin; },
        write(g) {
          angulo = Math.max(0, Math.min(180, Math.round(g)));
          if (pinServo !== null) avisar(pinServo, angulo, 'servo');
        },
        read() { return angulo; },
      };
    },
  };

  function siguienteGenerador() {
    if (!enLoop) {
      enLoop = true;
      generador = op.programa.setup ? op.programa.setup(A) : null;
      if (generador) return;
    }
    vueltas += 1;
    generador = op.programa.loop(A);
  }

  return {
    A,
    pines,
    get reloj() { return reloj; },
    get vueltas() { return vueltas; },

    /**
     * Avanza el tiempo virtual `ms` milisegundos.
     * Si el loop no tiene ningún delay, se detiene después de muchas vueltas
     * para no congelar la página (como un Arduino muy rápido).
     */
    avanzar(ms) {
      if (detenido) return;
      let restante = ms;
      let pasosSinEspera = 0;
      while (restante > 0) {
        if (espera > 0) {
          const t = Math.min(espera, restante);
          espera -= t; restante -= t; reloj += t;
          continue;
        }
        if (!generador) siguienteGenerador();
        const r = generador.next();
        if (r.done) {
          generador = null;
          // Un loop sin delay avanza 1 ms "simbólico" cada 50 vueltas para que el reloj siga.
          if (++pasosSinEspera % 50 === 0) { restante -= 1; reloj += 1; }
          if (pasosSinEspera > 20000) break;
        } else if (typeof r.value === 'number') {
          espera = r.value;
          pasosSinEspera = 0;
        }
      }
    },

    detener() { detenido = true; },
  };
}
