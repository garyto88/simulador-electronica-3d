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
 *
 * WiFi (ESP32): el programa crea su red con A.WiFi.softAP(nombre, clave), o se conecta a la red de
 * la casa con A.WiFi.begin(nombre, clave) (op.redes = [{ nombre, clave }] son las redes que "existen"),
 * y hace un servidor web con
 * A.crearServidor(80) (como WebServer.h: on, begin, handleClient y send). La página de la práctica
 * manda peticiones con arduino.pedir(ruta, responder) y lee la red con arduino.red.
 * Peticiones a internet (HTTPClient): A.http(url), contestadas por op.http(url, reloj).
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
  let red = null;          // red del ESP32: { modo: 'ap', nombre, clave, ip } (softAP) o { modo: 'estacion', nombre, ip } (begin)
  let intento = null;      // WiFi.begin en curso: { nombre, clave, desde }
  const RETARDO_WIFI = 1500; // ms virtuales que tarda en conectarse a la red de la casa
  /** Revisa si WiFi.begin ya terminó de conectarse (el ESP32 real lo hace "por su cuenta"). */
  function revisarWifi() {
    if (!intento || reloj - intento.desde < RETARDO_WIFI) return;
    const r = (op.redes || []).find((x) => x.nombre === intento.nombre);
    if (r && (r.clave || '') === intento.clave) red = { modo: 'estacion', nombre: r.nombre, ip: r.ipEsp || '192.168.1.75' };
    else intento.falla = r ? 'clave' : 'nombre';
    if (red) intento = null;
  }
  const peticiones = [];   // peticiones web que esperan a handleClient: { ruta, responder }
  let bt = null;           // Bluetooth clásico (BluetoothSerial): { nombre }
  const entradaBt = [];    // letras que mandó el celular y el programa todavía no lee

  const avisar = (pin, valor, tipo) => op.alCambiarPin && op.alCambiarPin(pin, valor, tipo);
  const finTono = {};      // pin → reloj en que se calla un tone() con duración
  function revisarTonos() {
    Object.keys(finTono).forEach((pin) => {
      if (reloj >= finTono[pin]) { delete finTono[pin]; avisar(Number(pin), 0, 'tono'); }
    });
  }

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
    /** (ESP32) PWM con el periférico LEDC (núcleo 3.x): frecuencia en Hz y resolución en bits. */
    ledcAttach(pin, frecuencia, bits) {
      pines[pin] = { ...(pines[pin] || { valor: LOW }), modo: 'OUTPUT', ledc: { frecuencia, bits } };
      return true;
    },
    /** (ESP32) duty de 0 a 2^bits − 1: qué parte de cada periodo el pin está en HIGH. */
    ledcWrite(pin, duty) {
      const c = pines[pin] && pines[pin].ledc;
      if (!c) return false; // sin ledcAttach no hace nada, igual que el real
      const v = Math.max(0, Math.min(2 ** c.bits - 1, Math.round(duty)));
      pines[pin] = { ...pines[pin], valor: v };
      avisar(pin, v, 'ledc');
      return true;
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
    /** Pantalla LCD 16x2 con módulo I2C simulada (ver lcd-sim.js), si la práctica tiene una. */
    lcd: op.lcd || null,
    /** (ESP32) Lectura táctil: un número que baja cuando un dedo toca el pin. */
    touchRead(pin) { return Math.max(0, Math.round(op.leerTactil ? op.leerTactil(pin) : 60)); },
    /** tone(pin, Hz) suena hasta noTone; tone(pin, Hz, ms) suena esos milisegundos y se calla solo (como el real). */
    tone(pin, frecuencia, duracion) {
      if (duracion > 0) finTono[pin] = reloj + duracion; else delete finTono[pin];
      avisar(pin, frecuencia, 'tono');
    },
    noTone(pin) { delete finTono[pin]; avisar(pin, 0, 'tono'); },
    pulseIn(pin, nivel) { return op.pulseIn ? op.pulseIn(pin, nivel) : 0; },
    delayMicroseconds() { /* en la simulación no se nota */ },
    /** Úsalo con yield: `yield A.delay(500)` */
    delay(ms) { return Math.max(0, ms); },
    millis() { return Math.floor(reloj); },
    /** Microsegundos desde que arrancó (el reloj virtual puede avanzar en fracciones de ms). */
    micros() { return Math.floor(reloj * 1000 + 1e-6); },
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

    /** Variables globales del programa (se borran al reiniciar). */
    globales: {},

    /** (ESP32) WiFi como WiFi.h, solo en modo "punto de acceso": el ESP32 crea su propia red. */
    WL_CONNECTED: 3, WL_NO_SSID_AVAIL: 1, WL_CONNECT_FAILED: 4, WL_DISCONNECTED: 6,
    WiFi: {
      softAP(nombre, clave = '') {
        // Igual que el ESP32 real: una clave de 1 a 7 caracteres no sirve y la red no se crea.
        if (clave && String(clave).length < 8) return false;
        red = { modo: 'ap', nombre: String(nombre), clave: clave ? String(clave) : '', ip: '192.168.4.1' };
        return true;
      },
      softAPIP() { return red && red.modo === 'ap' ? red.ip : '0.0.0.0'; },
      /** Conectarse a una red que ya existe (la del módem de la casa). Tarda un poco: se revisa con status(). */
      begin(nombre, clave = '') {
        red = null;
        intento = { nombre: String(nombre), clave: String(clave || ''), desde: reloj };
      },
      status() {
        revisarWifi();
        if (red && red.modo === 'estacion') return 3;          // WL_CONNECTED
        if (intento && intento.falla === 'nombre') return 1;   // WL_NO_SSID_AVAIL
        if (intento && intento.falla === 'clave') return 4;    // WL_CONNECT_FAILED
        return 6;                                              // WL_DISCONNECTED (todavía no)
      },
      localIP() { revisarWifi(); return red && red.modo === 'estacion' ? red.ip : '0.0.0.0'; },
    },

    /**
     * (ESP32) Petición a internet como HTTPClient.h (http.begin(url); http.GET(); http.getString()):
     * A.http(url) → { codigo, cuerpo }. Solo funciona conectado a la red de la casa (WiFi.begin);
     * si no, regresa codigo −1 (en el ESP32 real, HTTPC_ERROR_CONNECTION_REFUSED). Quien contesta es op.http(url, reloj).
     */
    http(url) {
      revisarWifi();
      if (!red || red.modo !== 'estacion' || !op.http) return { codigo: -1, cuerpo: '' };
      return op.http(String(url), reloj) || { codigo: -1, cuerpo: '' };
    },

    /** (ESP32) Servidor web como WebServer.h: const s = A.crearServidor(80); s.on('/', fn); s.begin(); s.handleClient(); */
    crearServidor() {
      const rutas = {};
      let activo = false;
      let actual = null; // petición que se está contestando
      const servidor = {
        on(ruta, fn) { rutas[ruta] = fn; },
        begin() { activo = true; },
        handleClient() {
          if (!activo || !peticiones.length) return;
          actual = peticiones.shift();
          const fn = rutas[actual.ruta];
          // Sin función para esa dirección, WebServer contesta 404 "Not found".
          if (fn) fn(); else servidor.send(404, 'text/html', `Not found: ${actual.ruta}`);
          if (actual) { actual.responder(null); actual = null; } // la función no mandó nada
        },
        send(codigo, tipo = 'text/html', cuerpo = '') {
          if (!actual) return;
          actual.responder({ codigo, tipo, cuerpo: String(cuerpo) });
          actual = null;
        },
      };
      return servidor;
    },

    /**
     * (ESP32) Bluetooth clásico como BluetoothSerial.h: const bt = A.crearBluetooth(); bt.begin('nombre');
     * bt.available(), bt.read() (regresa una letra) y bt.print/println (le manda texto al celular: op.alBluetooth).
     */
    crearBluetooth() {
      const mandar = (t) => { if (bt && op.alBluetooth) op.alBluetooth(t); };
      return {
        begin(nombre = 'ESP32') { bt = { nombre: String(nombre) }; return true; },
        available() { return bt ? entradaBt.length : 0; },
        read() { return bt && entradaBt.length ? entradaBt.shift() : -1; },
        print(x) { mandar(String(x)); },
        println(x = '') { mandar(`${String(x)}\r\n`); },
      };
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

    /**
     * Motor paso a paso como la biblioteca Stepper.h (4 cables):
     *   const motor = A.crearStepper(2048, 8, 10, 9, 11); motor.setSpeed(10);
     *   yield* motor.step(2048);   // ← step lleva "yield*" porque tarda (espera entre pasos)
     * Igual que la biblioteca real: cada paso escribe los 4 pines en el orden 1010, 0110, 0101, 1001
     * (pin1, pin2, pin3, pin4) y espera 60 000 000 / (pasos por vuelta × rpm) microsegundos.
     */
    crearStepper(pasosPorVuelta, p1, p2, p3, p4) {
      const pinesM = [p1, p2, p3, p4];
      pinesM.forEach((p) => A.pinMode(p, 'OUTPUT'));
      const SECUENCIA = [[1, 0, 1, 0], [0, 1, 1, 0], [0, 1, 0, 1], [1, 0, 0, 1]];
      let retardo = 0;      // ms entre pasos
      let numero = 0;       // paso actual (0 … pasosPorVuelta − 1)
      let ultimo = null;    // reloj del último paso
      return {
        setSpeed(rpm) { retardo = rpm > 0 ? Math.floor(60000000 / pasosPorVuelta / rpm) / 1000 : 0; },
        *step(n) {
          let quedan = Math.abs(Math.trunc(n));
          const adelante = n > 0;
          while (quedan > 0) {
            const falta = ultimo === null ? 0 : ultimo + retardo - reloj;
            if (falta > 0) yield falta;
            ultimo = reloj;
            if (adelante) { numero += 1; if (numero === pasosPorVuelta) numero = 0; }
            else { if (numero === 0) numero = pasosPorVuelta; numero -= 1; }
            quedan -= 1;
            SECUENCIA[numero % 4].forEach((v, i) => A.digitalWrite(pinesM[i], v));
          }
        },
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
    /** (ESP32) Red WiFi creada por el programa, o null. */
    get red() { revisarWifi(); return red; },
    /** (ESP32) Un celular pide una página: `responder({ codigo, tipo, cuerpo })` se llama cuando el programa contesta. */
    pedir(ruta, responder) { peticiones.push({ ruta, responder }); },
    /** (ESP32) Nombre Bluetooth del programa (después de begin), o null. */
    get bluetooth() { return bt ? bt.nombre : null; },
    /** (ESP32) El celular manda texto por Bluetooth: llega letra por letra. */
    enviarBluetooth(texto) { if (bt) entradaBt.push(...String(texto)); },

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
          revisarTonos();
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
