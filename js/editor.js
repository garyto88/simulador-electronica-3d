// ==========================================================
// Editor de código: el alumno cambia el programa de una práctica
// y lo ejecuta en el navegador (mini intérprete, ver mini-cpp.js)
// con el circuito 3D, la lista de pines y el monitor serie.
// ==========================================================
import { iniciarModoProyector } from './comun/ui.js';
import { prepararPrograma, ErrorPrograma } from './comun/mini-cpp.js';
import { crearArduino } from './comun/arduino-sim.js';
import { crearUltrasonico } from './comun/ultrasonico.js';
import { crearOled } from './comun/oled-sim.js';
import { crearLcd } from './comun/lcd-sim.js';
import { PRACTICAS_EDITOR } from './editor-practicas.js';
import { crearControles, crearSonido, crearGraficaPwm, tonoActual } from './comun/sim-ui.js';

function el(etiqueta, atributos = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(atributos).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((h) => { if (h !== null && h !== undefined && h !== false) e.append(h); });
  return e;
}
const leer = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
const borrar = (k) => { try { localStorage.removeItem(k); } catch (e) { /* nada */ } };

export async function iniciarEditor(main) {
  iniciarModoProyector(document.getElementById('boton-proyector'));
  const pedida = new URLSearchParams(location.search).get('p');
  const id = PRACTICAS_EDITOR[pedida] ? pedida : 'a1';
  const conf = PRACTICAS_EDITOR[id];
  const def = (await conf.cargar()).default;
  const original = `${def.codigo.bloques.flatMap((b) => b.lineas.map((l) => l[0])).join('\n')}\n`;
  const CLAVE = `sim3d-editor-${def.id}`;
  const sim = def.simulacion || {};
  const esp = def.placa === 'esp32';
  document.title = `Editor de código: ${def.numero} · Simulador de Electrónica 3D`;

  // ---------- Encabezado ----------
  main.append(el('nav', { 'aria-label': 'Elige la práctica que quieres programar' },
    el('ul', { class: 'chips' }, Object.entries(PRACTICAS_EDITOR).map(([clave, p]) => el('li', {},
      el('a', { class: 'chip', href: `editor.html?p=${clave}`, 'aria-current': clave === id ? 'true' : null }, p.corto))))));
  // En el celular la fila de prácticas se desliza de lado: que se vea la práctica elegida
  // (solo se mueve la fila, no la página).
  requestAnimationFrame(() => {
    const fila = main.querySelector('.chips');
    const actual = fila?.querySelector('[aria-current="true"]');
    if (fila && actual && fila.scrollWidth > fila.clientWidth) {
      fila.scrollLeft += actual.getBoundingClientRect().left - fila.getBoundingClientRect().left - 16;
    }
  });
  main.append(el('header', { class: 'practica-encabezado' },
    el('p', { class: 'practica-numero' },
      el('a', { href: `practicas/${def.id}.html#codigo` }, `← Práctica ${def.numero}. ${def.titulo}`)),
    el('h1', {}, 'Programa tú mismo'),
    el('p', { class: 'objetivo' }, 'Cambia el programa, presiona ', el('strong', {}, '▶ Ejecutar'),
      ` y mira qué hace ${esp ? 'el ESP32' : 'el Arduino'}. Si algo está mal escrito, aquí te dice en qué línea. `, conf.circuito)));

  // ---------- Editor ----------
  const numeros = el('pre', { class: 'editor-numeros', 'aria-hidden': 'true' });
  const area = el('textarea', {
    class: 'editor-texto', id: 'codigo', spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off',
    autocorrect: 'off', wrap: 'off', 'aria-label': 'Código del programa (C++ de Arduino)', 'aria-describedby': 'estado-programa',
  });
  area.value = leer(CLAVE) ?? original;
  const caja = el('div', { class: 'editor-caja' }, numeros, area);
  const estado = el('div', { class: 'estado-programa', id: 'estado-programa', role: 'status', 'aria-live': 'polite' });
  const btnEjecutar = el('button', { type: 'button', class: 'boton', title: 'También con Ctrl + Enter' }, '▶ Ejecutar');
  const btnReiniciar = el('button', { type: 'button', class: 'boton secundario' }, '↺ Reiniciar');
  const btnOriginal = el('button', { type: 'button', class: 'boton secundario' }, 'Volver al original');
  const btnDescargar = el('button', { type: 'button', class: 'boton secundario' }, 'Descargar .ino');
  const avisoGuardado = el('p', { class: 'nota' }, 'Tus cambios se guardan solos en este dispositivo.');

  // ---------- Simulación ----------
  const escena = el('div', { class: 'escena-3d', id: 'escena-editor', 'data-descripcion': `Circuito de la práctica ${def.numero} en 3D` });
  const reloj = el('span', { class: 'reloj-sim' }, 'Tiempo: 0.0 s');
  const listaPines = el('ul', { class: 'lista-pines' });
  const monitor = el('pre', { class: 'monitor-serie', tabindex: '0', 'aria-label': 'Monitor serie' });
  // Controles de la práctica (botón, perilla…): se usan mientras corre el programa.
  const estadoControles = {};
  let vista3d = null;
  const controles = sim.controles && sim.controles.length
    ? crearControles(sim.controles, estadoControles, (c, v) => { if (vista3d && c.alCambiar) c.alCambiar(v, vista3d.piezas, vista3d); if (lcd) lcd.refrescar(); })
    : null;
  const sonido = crearSonido(false); // se activa cuando el programa usa tone()
  sonido.boton.hidden = true;
  const graficaPwm = crearGraficaPwm(sim.graficaPwm, esp);
  // Pantalla OLED (si la práctica tiene una): se ve aquí en grande y en el modelo 3D, como en la práctica.
  const lienzoOled = sim.oled ? el('canvas', { class: 'pantalla-oled', width: 128, height: 64, role: 'img', 'aria-label': 'Pantalla OLED simulada' }) : null;
  const oled = sim.oled ? crearOled((lienzo) => {
    const c = lienzoOled.getContext('2d');
    c.fillStyle = '#000'; c.fillRect(0, 0, 128, 64);
    if (lienzo) c.drawImage(lienzo, 0, 0);
    if (vista3d && vista3d.piezas[sim.oled.pieza]) vista3d.piezas[sim.oled.pieza].userData.setPantalla(lienzo);
  }) : null;
  // Pantalla LCD 16x2 con módulo I2C (si la práctica tiene una), con su perilla de contraste y su dirección.
  const lienzoLcd = sim.lcd ? el('canvas', { class: 'pantalla-lcd', role: 'img', 'aria-label': 'Pantalla LCD apagada' }) : null;
  const lcd = sim.lcd ? crearLcd({
    contraste: () => (sim.lcd.contraste ? estadoControles[sim.lcd.contraste] ?? 50 : 50),
    direccionModulo: () => (sim.lcd.direccion ? sim.lcd.direccion(estadoControles) : 0x27),
    alDibujar(lienzo) {
      lienzoLcd.width = lienzo.width; lienzoLcd.height = lienzo.height;
      lienzoLcd.getContext('2d').drawImage(lienzo, 0, 0);
      lienzoLcd.setAttribute('aria-label', lienzo.getAttribute('aria-label') || 'Pantalla LCD');
      if (vista3d && vista3d.piezas[sim.lcd.pieza]) vista3d.piezas[sim.lcd.pieza].userData.setPantalla(lienzo);
    },
  }) : null;

  main.append(el('div', { class: 'editor-rejilla' },
    el('section', { class: 'editor-columna', 'aria-labelledby': 'titulo-codigo' },
      el('h2', { id: 'titulo-codigo' }, 'Tu programa'),
      caja,
      el('div', { class: 'banco-acciones' }, btnEjecutar, btnReiniciar, btnOriginal, btnDescargar),
      estado,
      avisoGuardado),
    el('section', { class: 'editor-columna', 'aria-labelledby': 'titulo-sim' },
      el('h2', { id: 'titulo-sim' }, 'Así se ve'),
      escena,
      el('div', { class: 'banco-acciones' }, reloj, sonido.boton),
      lienzoOled ? el('h3', {}, 'Pantalla OLED') : null,
      lienzoOled,
      lienzoLcd ? el('h3', {}, 'Pantalla LCD') : null,
      lienzoLcd,
      controles ? el('h3', {}, 'Controles') : null,
      controles ? el('p', { class: 'nota' }, 'Úsalos mientras el programa corre.') : null,
      controles,
      graficaPwm.elemento ? el('h3', {}, 'Onda PWM') : null,
      graficaPwm.elemento,
      el('h3', {}, 'Pines'),
      listaPines,
      el('h3', {}, 'Monitor serie'),
      monitor)));

  main.append(
    el('section', { class: 'seccion-ideas', 'aria-labelledby': 'titulo-ideas' },
      el('h2', { id: 'titulo-ideas' }, 'Ideas para probar'),
      el('ol', {}, conf.ideas.map((t) => el('li', {}, t.split('`').map((parte, i) => (i % 2 ? el('code', {}, parte) : parte)))))),
    el('details', { class: 'detalle-guia' },
      el('summary', {}, '¿Qué instrucciones entiende este editor?'),
      el('ul', {},
        el('li', {}, el('code', {}, `pinMode, digitalWrite, digitalRead, analogWrite, analogRead, delay, delayMicroseconds, millis, micros, map, constrain, min, max, abs, random, tone, noTone, pulseIn${esp ? ', touchRead, ledcAttach, ledcWrite, ledcRead, ledcDetach' : ''}`)),
        el('li', {}, el('code', {}, 'Serial.begin, Serial.print, Serial.println')),
        el('li', {}, 'Variables ', el('code', {}, 'int, long, unsigned long, byte, bool, float'), ' (también ', el('code', {}, 'const'), ' y ', el('code', {}, '#define'), ').'),
        el('li', {}, 'Arreglos de una dimensión: ', el('code', {}, 'int luces[] = {12, 11, 10};'), ', ', el('code', {}, 'luces[i]'), ' y ',
          el('code', {}, 'sizeof(luces) / sizeof(luces[0])'), '. Si pides una casilla que no existe, te avisa (el Arduino real no avisaría).'),
        el('li', {}, el('code', {}, 'if / else, for, while, do-while, break, continue'), ' y tus propias funciones con ', el('code', {}, 'return'), '.'),
        esp
          ? el('li', {}, 'Los números se portan como en el ESP32: ', el('code', {}, 'int'), ' llega hasta 2147483647 (en el Arduino UNO solo hasta 32767) y ',
            el('code', {}, '7 / 2'), ' da 3 porque quita los decimales. ', el('code', {}, 'analogRead'), ' da de 0 a 4095.')
          : el('li', {}, 'Los números se portan como en el Arduino UNO: ', el('code', {}, 'int'), ' llega hasta 32767 (si te pasas, da la vuelta a negativos) y ',
            el('code', {}, '7 / 2'), ' da 3 porque quita los decimales.'),
        el('li', {}, 'La biblioteca ', el('code', {}, '#include <Servo.h>'), ': ', el('code', {}, 'Servo brazo;'), ', ', el('code', {}, 'brazo.attach(9); brazo.write(90); brazo.read();'),
          ' y también ', el('code', {}, 'writeMicroseconds, attached, detach'), '.'),
        el('li', {}, 'La biblioteca ', el('code', {}, '#include <Stepper.h>'), ' (motor de 4 cables): ', el('code', {}, 'Stepper motor(2048, 8, 10, 9, 11);'), ', ',
          el('code', {}, 'motor.setSpeed(10); motor.step(512);'), '.'),
        el('li', {}, 'El sensor ', el('code', {}, '#include <DHT.h>'), ': ', el('code', {}, 'DHT dht(4, DHT11); dht.begin(); dht.readTemperature(); dht.readHumidity();'), ', ',
          el('code', {}, 'computeHeatIndex'), ' e ', el('code', {}, 'isnan'), '.'),
        el('li', {}, 'La pantalla OLED (', el('code', {}, 'Adafruit_SSD1306.h'), '): ', el('code', {}, 'begin, clearDisplay, setTextSize, setTextColor, setCursor, print, println, display'),
          ', figuras (', el('code', {}, 'drawPixel, drawLine, drawRect, fillRect, drawCircle, fillCircle, drawTriangle…'), '), ', el('code', {}, 'invertDisplay'), ' y ', el('code', {}, 'F("texto")'), '.'),
        el('li', {}, 'La pantalla LCD (', el('code', {}, 'LiquidCrystal_I2C.h'), '): ', el('code', {}, 'LiquidCrystal_I2C lcd(0x27, 16, 2); init, backlight, noBacklight, clear, home, setCursor, print, write, cursor, blink, noDisplay, scrollDisplayLeft'),
          ' y ', el('code', {}, '(char)223'), ' para escribir una letra de la tabla de la pantalla.'),
        el('li', {}, 'Letras: ', el('code', {}, "char letra = 'A';"), ' (comillas sencillas), arreglos con texto como ', el('code', {}, 'char clave[] = "2580";'),
          ' (se leen letra por letra: ', el('code', {}, 'clave[0]'), ') y ', el('code', {}, 'Serial.print(clave)'), '.'),
        el('li', {}, 'Tablas de dos dimensiones: ', el('code', {}, "char teclas[4][4] = { {'1', '2', '3', 'A'}, … };"), ' y ', el('code', {}, 'teclas[fila][columna]'),
          '. El teclado ', el('code', {}, '#include <Keypad.h>'), ': ', el('code', {}, 'Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS, COLUMNAS);'),
          ', ', el('code', {}, 'getKey()'), ' y ', el('code', {}, 'waitForKey()'), '.'),
        el('li', {}, 'El control remoto (', el('code', {}, '#include <IRremote.hpp>'), ', versión 4): ', el('code', {}, 'IrReceiver.begin(2, ENABLE_LED_FEEDBACK); IrReceiver.decode(); IrReceiver.resume();'),
          ' y ', el('code', {}, 'IrReceiver.decodedIRData.command'), ' (también address, flags y protocol), ', el('code', {}, 'Serial.println(n, HEX)'), ' y los operadores de bits ', el('code', {}, '& | ^'), '.')),
      el('p', { class: 'nota' }, 'Todavía no entiende otras bibliotecas (#include), String, switch, arreglos de tres dimensiones ni girar la pantalla (setRotation). '
        + 'Este editor interpreta el programa en el navegador para que funcione en cualquier celular y sin internet; '
        + 'el Arduino de verdad lo compila con el IDE de Arduino, que es más estricto y entiende todo el lenguaje C++.')));

  // ---------- Números de línea ----------
  let lineaError = 0;
  function pintarNumeros() {
    const n = area.value.split('\n').length;
    numeros.textContent = '';
    for (let i = 1; i <= n; i++) {
      numeros.append(el('span', { class: i === lineaError ? 'con-error' : '' }, String(i)), '\n');
    }
    numeros.scrollTop = area.scrollTop;
  }
  area.addEventListener('scroll', () => { numeros.scrollTop = area.scrollTop; });

  function irALinea(n) {
    const lineas = area.value.split('\n');
    const inicio = lineas.slice(0, n - 1).reduce((s, l) => s + l.length + 1, 0);
    area.focus();
    area.setSelectionRange(inicio, inicio + (lineas[n - 1] || '').length);
    const alto = parseFloat(getComputedStyle(area).lineHeight) || 24;
    area.scrollTop = Math.max(0, (n - 3) * alto);
  }

  function mostrarEstado(tipo, titulo, linea, avisos = []) {
    estado.className = `estado-programa ${tipo}`;
    estado.textContent = '';
    estado.append(el('p', { class: 'estado-titulo' }, titulo));
    if (linea) estado.append(el('button', { type: 'button', class: 'boton secundario boton-chico', onclick: () => irALinea(linea) }, `Ir a la línea ${linea}`));
    if (avisos.length) {
      estado.append(el('ul', { class: 'lista-avisos' }, avisos.map((a) => el('li', {},
        el('strong', {}, a.linea ? `Aviso (línea ${a.linea}): ` : 'Aviso: '), a.mensaje))));
    }
    lineaError = tipo === 'error' ? linea : 0;
    pintarNumeros();
  }

  // ---------- 3D ----------
  /** El 3D toma la posición actual de los controles (perilla, botón…). */
  const aplicarControles = () => {
    if (vista3d) (sim.controles || []).forEach((c) => c.alCambiar && c.alCambiar(estadoControles[c.id], vista3d.piezas, vista3d));
  };
  import('./comun/practica3d.js')
    .then(({ crearVisorPractica }) => {
      vista3d = crearVisorPractica(escena, def);
      if (!vista3d) return;
      vista3d.mostrarSimulacion();
      if (sim.reiniciar) sim.reiniciar(vista3d.piezas);
      aplicarControles();
    })
    .catch((e) => {
      console.warn(e);
      escena.append(el('div', { class: 'escena-aviso' }, 'No se pudo cargar el circuito 3D. La lista de pines y el monitor serie funcionan igual.'));
    });

  // ---------- Ejecutar ----------
  let arduino = null;
  let corriendo = false;
  let idCuadro = 0;
  let ultimo = 0;
  let pinesSim = {};
  let lineasMonitor = [];
  let avisosEjecucion = [];
  let avisosFijos = [];
  let ultrasonico = null; // sensor HC-SR04 simulado (si la práctica lo tiene)
  const nombres = Object.fromEntries(Array.isArray(sim.pines) ? sim.pines : Object.entries(sim.pines || {}));
  const pinesPractica = (Array.isArray(sim.pines) ? sim.pines : Object.entries(sim.pines || {})).map(([p]) => Number(p));
  // LED de la placa: "L" en el pin 13 del UNO; azul en el GPIO 2 del ESP32.
  const PIN_LED_PLACA = esp ? 2 : 13;
  const practicaUsaLedPlaca = pinesPractica.includes(PIN_LED_PLACA);
  const ledPlaca = (encendido) => {
    if (!vista3d || practicaUsaLedPlaca) return;
    if (esp) vista3d.piezas.esp?.userData?.setLedAzul?.(encendido);
    else vista3d.piezas.uno?.userData?.setLedL?.(encendido);
  };

  const leerDigitalSim = (pin) => {
    const propia = conf.leerDigital ? conf.leerDigital(pin, estadoControles, arduino?.pines[pin]?.modo) : undefined;
    if (propia !== undefined) return propia;
    return sim.leerDigital ? sim.leerDigital(pin, estadoControles, arduino ? arduino.reloj : 0) : undefined;
  };
  const leerAnalogicoSim = (pin) => (sim.leerAnalogico ? sim.leerAnalogico(pin, estadoControles) : 0);

  function pintarPines() {
    graficaPwm.pintar(pinesSim, arduino);
    listaPines.textContent = '';
    // Primero lo que está conectado en el circuito; luego cualquier otro pin que use el programa.
    const usados = new Set([...Object.keys(nombres), ...Object.keys(arduino ? arduino.pines : {}), ...Object.keys(pinesSim)].map(Number));
    [...usados].sort((a, b) => a - b).forEach((pin) => {
      const p = pinesSim[pin];
      const modo = arduino?.pines[pin]?.modo;
      let texto;
      // La práctica puede describir un pin a su manera (motor, sensor de temperatura…).
      const textoPropio = conf.textoPin || sim.textoPin;
      const propio = arduino && !(p && p.debil) && textoPropio ? textoPropio(pin, estadoControles, arduino, p) : null;
      if (propio) texto = propio;
      else if (!p && !arduino) texto = 'esperando ▶ Ejecutar';
      else if (!p && !esp && pin >= 14 && nombres[pin]) texto = `analogRead = ${arduino.A.analogRead(pin)}`;
      else if (!p && modo && modo.startsWith('INPUT')) texto = `modo ${modo}, lee ${arduino.A.digitalRead(pin) ? 'HIGH' : 'LOW'}`;
      else if (!p) texto = modo ? `modo ${modo}` : 'el programa no lo usa';
      else if (p.tipo === 'pwm') texto = `PWM ${p.valor} de 255 (${Math.round((p.valor / 255) * 100)} %)`;
      else if (p.tipo === 'tono') texto = p.valor ? `tono de ${p.valor} Hz` : 'sin tono';
      else if (p.tipo === 'servo') texto = `el brazo va a ${p.valor}°`;
      else if (p.tipo === 'ledc') {
        const c = arduino?.pines[pin]?.ledc;
        texto = c ? `PWM (ledc): duty ${p.valor} de ${2 ** c.bits - 1}, ${c.frecuencia} Hz → pulso de ${((p.valor / 2 ** c.bits) * (1000 / c.frecuencia)).toFixed(2)} ms` : `PWM (ledc): duty ${p.valor}`;
      }
      else if (esp) texto = p.valor ? (p.debil ? 'HIGH, pero sin pinMode OUTPUT el pin no sale (0 V)' : 'HIGH (3.3 V)') : 'LOW (0 V)';
      else texto = p.valor ? (p.debil ? 'HIGH débil (falta pinMode OUTPUT)' : 'HIGH (5 V)') : 'LOW (0 V)';
      const nombrePin = esp ? `GPIO ${pin}` : pin >= 14 ? `Pin A${pin - 14}` : `Pin ${pin}`;
      const etiquetaPlaca = esp ? (pin === 2 ? ' · LED azul de la placa' : null) : (pin === 13 ? ' · LED "L" de la placa' : null);
      listaPines.append(el('li', { class: p && p.valor && !p.debil ? 'activo' : '' },
        el('strong', {}, nombrePin), nombres[pin] ? ` · ${nombres[pin]}` : (etiquetaPlaca || ' · (no hay nada conectado)'), `: ${texto}`));
    });
    // Sensor ultrasónico: lo que midió el último pulseIn.
    if (conf.ultrasonico && arduino) {
      const u = ultrasonico && ultrasonico.ultimo;
      const t = !u ? 'todavía no se usa pulseIn'
        : u.us ? `el último pulseIn dio ${u.us} µs (lo que tardó el sonido en ir y regresar)`
          : u.limite ? `el último pulseIn dio 0: el eco tardó más que su tiempo máximo (${u.limite} µs)`
            : 'el último pulseIn dio 0: no hubo eco (mira el aviso de arriba)';
      listaPines.append(el('li', { class: u && u.us ? 'activo' : '' }, el('strong', {}, 'Sensor ultrasónico'), ` · ${t}`));
    }
    // Renglones extra que la práctica quiera mostrar.
    (sim.lineasExtra ? sim.lineasExtra(estadoControles) : []).forEach(([titulo, t]) => {
      listaPines.append(el('li', {}, el('strong', {}, titulo), ` · ${t}`));
    });
  }

  function detener() {
    corriendo = false;
    cancelAnimationFrame(idCuadro);
    sonido.callar();
    btnEjecutar.textContent = '▶ Ejecutar';
  }
  function limpiar() {
    detener();
    arduino = null;
    ultrasonico = null;
    if (oled) oled.apagar();
    if (lcd) lcd.apagar();
    pinesSim = {};
    lineasMonitor = [];
    monitor.textContent = '(Aquí aparece lo que el programa manda con Serial.print y Serial.println)';
    reloj.textContent = 'Tiempo: 0.0 s';
    if (sim.reiniciarEstado) sim.reiniciarEstado(estadoControles);
    if (vista3d && sim.reiniciar) sim.reiniciar(vista3d.piezas);
    ledPlaca(false);
    aplicarControles();
    pintarPines();
  }

  function cuadro(ahora) {
    if (!corriendo) return;
    const dt = Math.min(100, ahora - ultimo);
    ultimo = ahora;
    try {
      if (vista3d && sim.alAvanzar) {
        // Arduino y movimiento (carrito) en pasos de 10 ms, como en la página de la práctica.
        for (let hecho = 0; hecho < dt; hecho += 10) {
          const d = Math.min(10, dt - hecho);
          arduino.avanzar(d);
          sim.alAvanzar(d, vista3d.piezas, estadoControles);
        }
      } else {
        arduino.avanzar(dt);
      }
    } catch (e) {
      detener();
      if (e instanceof ErrorPrograma) mostrarEstado('error', `Se detuvo: ${e.message}`, e.linea);
      else { console.error(e); mostrarEstado('error', 'Algo falló al ejecutar el programa. Revisa la última línea que cambiaste.'); }
      return;
    }
    reloj.textContent = `Tiempo: ${(arduino.reloj / 1000).toFixed(1)} s`;
    if (lcd) lcd.refrescar();
    pintarPines();
    sonido.sonar(tonoActual(pinesSim));
    idCuadro = requestAnimationFrame(cuadro);
  }

  function ejecutar() {
    if (corriendo) { detener(); return; }
    if (!arduino) {
      let preparado;
      try {
        preparado = prepararPrograma(area.value, { placa: def.placa });
      } catch (e) {
        if (!(e instanceof ErrorPrograma)) { console.error(e); mostrarEstado('error', 'No pude leer el programa.'); return; }
        mostrarEstado('error', `Hay un error. ${e.message}`, e.linea);
        return;
      }
      limpiar();
      avisosFijos = preparado.avisos;
      avisosEjecucion = [];
      ultrasonico = conf.ultrasonico ? crearUltrasonico({
        ...conf.ultrasonico,
        duracion: () => sim.pulseIn(conf.ultrasonico.echo, 1, estadoControles),
      }) : null;
      arduino = crearArduino({
        placa: def.placa,
        leerTactil: (pin) => (sim.leerTactil ? sim.leerTactil(pin, estadoControles) : 60),
        leerSensor: (nombre) => (sim.leerSensor ? sim.leerSensor(nombre, estadoControles) : NaN),
        programa: preparado.crear({
          alAviso: (a) => {
            avisosEjecucion.push(a);
            mostrarEstado('bien', '✔ El programa está corriendo.', 0, [...avisosFijos, ...avisosEjecucion]);
          },
          alPinDebil: (pin, valor) => {
            if (pinesSim[pin]) pinesSim[pin].debil = true;
            if (vista3d && conf.pinDebil) conf.pinDebil(pin, valor, vista3d.piezas);
            // En el ESP32, sin pinMode OUTPUT el pin no sale: el LED azul de la placa no prende.
            if (vista3d && esp && pin === 2) vista3d.piezas.esp?.userData?.setLedAzul?.(false);
          },
          pulseIn: ultrasonico ? ultrasonico.medir : undefined,
          dht: conf.dht,
          ir: conf.ir,
          keypad: conf.keypad,
        }),
        alCambiarPin(pin, valor, tipo) {
          pinesSim[pin] = { valor, tipo };
          if (sim.seguirPin) sim.seguirPin(pin, valor, tipo, estadoControles);
          // La práctica mueve el 3D; el editor puede cambiarlo (conf.alPin recibe también el Arduino simulado).
          const alPin = conf.alPin || sim.alPin;
          if (vista3d && alPin) alPin(pin, valor, tipo, vista3d.piezas, estadoControles, arduino);
          // LED de la placa (pin 13 del UNO o GPIO 2 del ESP32) cuando la práctica no lo maneja.
          if (pin === PIN_LED_PLACA) ledPlaca(tipo === 'pwm' ? valor >= 128 : !!valor);
        },
        leerDigital: leerDigitalSim,
        leerAnalogico: leerAnalogicoSim,
        oled: oled ? oled.api : null,
        lcd: lcd ? lcd.api : null,
        alImprimir(t) {
          lineasMonitor.push(t);
          if (lineasMonitor.length > 80) lineasMonitor.shift();
          monitor.textContent = lineasMonitor.join('\n');
          monitor.scrollTop = monitor.scrollHeight;
        },
      });
      if (lcd) lcd.encender(); // la pantalla recibe corriente al arrancar el Arduino
      mostrarEstado('bien', '✔ El programa está corriendo.', 0, avisosFijos);
      if (vista3d) vista3d.mostrarSimulacion();
      // El botón de sonido aparece si el programa usa tone().
      sonido.activo = /\btone\s*\(/.test(area.value);
      sonido.boton.hidden = !sonido.activo;
    }
    sonido.preparar(); // iPhone solo deja sonar después de un toque
    corriendo = true;
    btnEjecutar.textContent = '⏸ Pausa';
    ultimo = performance.now();
    idCuadro = requestAnimationFrame(cuadro);
  }

  btnEjecutar.addEventListener('click', ejecutar);
  btnReiniciar.addEventListener('click', () => {
    limpiar();
    mostrarEstado('info', 'Listo. Presiona ▶ Ejecutar para empezar desde el principio.');
  });
  btnOriginal.addEventListener('click', () => {
    if (area.value !== original && !window.confirm('¿Borrar tus cambios y volver al programa original?')) return;
    area.value = original;
    borrar(CLAVE);
    limpiar();
    mostrarEstado('info', 'Volviste al programa original de la práctica.');
  });
  btnDescargar.addEventListener('click', () => {
    const url = URL.createObjectURL(new Blob([area.value], { type: 'text/plain' }));
    const a = el('a', { href: url, download: conf.archivo });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  let reloj2 = 0;
  area.addEventListener('input', () => {
    if (arduino) {
      limpiar();
      mostrarEstado('info', 'Cambiaste el programa. Presiona ▶ Ejecutar para probarlo.');
    } else if (lineaError) {
      lineaError = 0;
    }
    pintarNumeros();
    clearTimeout(reloj2);
    reloj2 = setTimeout(() => (area.value === original ? borrar(CLAVE) : guardar(CLAVE, area.value)), 400);
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && corriendo) detener(); });
  area.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); ejecutar(); }
  });

  limpiar();
  mostrarEstado('info', area.value === original
    ? 'Este es el programa de la práctica. Presiona ▶ Ejecutar o cámbialo primero.'
    : 'Recuperé los cambios que habías hecho. Presiona ▶ Ejecutar para probarlos.');
}
