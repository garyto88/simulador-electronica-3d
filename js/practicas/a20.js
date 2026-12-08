// ==========================================================
// Práctica A20. Control remoto infrarrojo: prender y apagar 3 LEDs con las teclas 1, 2 y 3 (0 apaga todos).
// Cada luz, como en A2: pin → cable → a[b] · resistencia 220 Ω c[b]–c[b+4] · LED ánodo e[b+4], cátodo e[b+5]
//   · a[b+5] → cable → línea − de arriba. Rojo en el pin 12 (b = 4), amarillo en el 10 (b = 12) y verde en el 8 (b = 20).
//   GND (arriba) del Arduino → línea − de arriba.
// Receptor KY-022 de pie con la ventana hacia enfrente: S en j27, + en j28, − en j29.
//   pin 2 → f27 · 5V → f28 · GND (abajo) → f29.
// Biblioteca: "IRremote" versión 4 (Administrador de bibliotecas del IDE).
// Nota: no se usan los pines 3 ni 11, porque IRremote ocupa el Timer2 del UNO (el que hace el PWM de esos pines).
// ==========================================================

const LUCES = [
  { nombre: 'rojo', pin: 12, base: 4, cable: 'rojo', tecla: '1' },
  { nombre: 'amarillo', pin: 10, base: 12, cable: 'amarillo', tecla: '2' },
  { nombre: 'verde', pin: 8, base: 20, cable: 'verde', tecla: '3' },
];
const PIN_RECEPTOR = 2;

/** Teclas del control del kit, de arriba hacia abajo (igual que TECLAS_CONTROL de modelos.js). */
export const TECLAS = [
  ['▲', 0, 1], ['◀', 1, 0], ['OK', 1, 1], ['▶', 1, 2], ['▼', 2, 1],
  ['1', 3, 0], ['2', 3, 1], ['3', 3, 2], ['4', 4, 0], ['5', 4, 1], ['6', 4, 2],
  ['7', 5, 0], ['8', 5, 1], ['9', 5, 2], ['*', 6, 0], ['0', 6, 1], ['#', 6, 2],
];
/**
 * Códigos (command) del control negro de 17 teclas que viene en muchos kits (protocolo NEC, dirección 0x00),
 * tal como los da IRremote 4 en IrReceiver.decodedIRData.command.
 */
export const CODIGOS_KIT = {
  1: 0x45, 2: 0x46, 3: 0x47, 4: 0x44, 5: 0x40, 6: 0x43, 7: 0x07, 8: 0x15, 9: 0x09, 0: 0x19,
  '*': 0x16, '#': 0x0D, '▲': 0x18, '▶': 0x5A, '▼': 0x52, '◀': 0x08, OK: 0x1C,
};
/** Otro control (por ejemplo, el de una TV): las mismas teclas tienen otros códigos. */
export const CODIGOS_OTRO = {
  1: 0x04, 2: 0x05, 3: 0x06, 4: 0x08, 5: 0x09, 6: 0x0A, 7: 0x0C, 8: 0x0D, 9: 0x0E, 0: 0x11,
  '*': 0x2C, '#': 0x35, '▲': 0x60, '▶': 0x62, '▼': 0x61, '◀': 0x65, OK: 0x68,
};
/** Una señal NEC completa tarda unos 68 ms; si la tecla sigue presionada, el control manda una "repetición" cada 108 ms. */
export const SENAL_MS = 68;
export const REPETIR_MS = 108;

export const hex = (n) => `0x${n.toString(16).toUpperCase()}`;

/**
 * Señal que le llega al receptor en el instante `ahora` (ms de performance.now()), o null si no llegó nada nuevo.
 * estado.control = lo que guarda el teclado de la simulación ({ tecla, nombre, desde, hasta }).
 * Como IrReceiver.decode(), entrega una señal a la vez; si el programa tarda, las que se juntaron cuentan como una.
 * Regresa { tecla, command, repetida, protocolo, address } (el otro control usa el protocolo SAMSUNG, dirección 0x0707).
 */
export function senalIr(estado, ahora) {
  const t = estado.control;
  if (!t || !t.nombre) return null;
  let s = estado._ir;
  if (!s || s.desde !== t.desde) s = estado._ir = { desde: t.desde, enviados: 0, total: s ? s.total : 0, ultima: s ? s.ultima : null };
  const fin = t.hasta ?? ahora;
  const dura = Math.min(ahora, fin) - t.desde;
  // Aunque la tecla se suelte muy rápido, el control alcanza a mandar una señal completa.
  const debidas = dura < SENAL_MS ? (t.hasta !== null ? 1 : 0) : 1 + Math.floor((dura - SENAL_MS) / REPETIR_MS);
  if (debidas <= s.enviados) return null;
  const repetida = s.enviados > 0;
  s.enviados = debidas;
  const otro = !!estado.otroControl;
  const senal = {
    tecla: t.nombre, command: (otro ? CODIGOS_OTRO : CODIGOS_KIT)[t.nombre], repetida,
    protocolo: otro ? 'SAMSUNG' : 'NEC', address: otro ? 0x0707 : 0x00,
  };
  s.ultima = senal;
  if (!repetida) s.total += 1;
  return senal;
}

export default {
  id: 'a20',
  editable: true, // se puede programar en editor.html?p=a20
  placa: 'arduino',
  numero: 'A20',
  titulo: 'Control remoto infrarrojo',
  objetivo: 'Prender y apagar tres LEDs con las teclas de un control remoto, leyendo su luz infrarroja con un receptor.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Receptor infrarrojo KY-022 (o el sensor VS1838B solo) y un control remoto: el del kit o el de una TV', ficha: null },
    { cantidad: 3, nombre: 'LEDs: rojo, amarillo y verde', ficha: 'led' },
    { cantidad: 3, nombre: 'Resistencias de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 10, nombre: 'Cables macho–macho', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    // Agujero de la línea − de arriba que queda más cerca de una columna.
    const rielCerca = (col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo('sup-', n).x - x) < Math.abs(hoyo('sup-', mejor).x - x)) mejor = n;
      return hoyo('sup-', mejor);
    };

    const piezas = { uno, pb, cableGnd: M.cable(pinUno('GND'), hoyo('sup-', 1), 'negro', { altura: 14 * MM }) };
    LUCES.forEach(({ nombre, pin, base, cable }) => {
      const r = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
      M.colocarEn(r, 'a', hoyo('c', base), 2.5 * MM);
      const led = M.led({ color: nombre });
      led.rotation.y = Math.PI; // ánodo a la izquierda
      M.colocarEn(led, 'anodo', hoyo('e', base + 4), 3 * MM);
      piezas[`r_${nombre}`] = r;
      piezas[`led_${nombre}`] = led;
      piezas[`cable_${nombre}`] = M.cable(pinUno(`D${pin}`), hoyo('a', base), cable, { altura: (14 + base * 0.6) * MM });
      piezas[`gnd_${nombre}`] = M.cable(hoyo('a', base + 5), rielCerca(base + 5), 'negro', { altura: 5 * MM });
    });

    const receptor = M.receptorIr();
    M.colocarEn(receptor, 'S', hoyo('j', 27), 3 * MM);
    const control = M.controlRemoto();
    const xr = hoyo('j', 28).x;
    control.position.set(xr - 6 * MM, 0, 82 * MM);
    control.rotation.y = 0.12;

    return {
      ...piezas,
      receptor, control,
      cableS: M.cable(pinUno('D2'), hoyo('f', 27), 'blanco', { altura: 30 * MM }),
      cable5v: M.cable(pinUno('5V'), hoyo('f', 28), 'rojo', { altura: 16 * MM }),
      cableGndR: M.cable(pinUno('GND2'), hoyo('f', 29), 'negro', { altura: 12 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Une un GND de arriba del Arduino con la línea − (azul) de arriba: ahí van las patitas cortas de los LEDs.', piezas: ['uno', 'pb', 'cableGnd'], nuevo: 'GND → línea − de arriba' },
    { texto: 'Arma las tres luces como en el semáforo de A2: resistencia de 220 Ω de c4 a c8, LED rojo con la patita larga en e8 y la corta en e9, y cable de a9 a la línea −. Igual el amarillo (c12–c16, e16/e17, a17) y el verde (c20–c24, e24/e25, a25).', piezas: ['r_rojo', 'led_rojo', 'gnd_rojo', 'r_amarillo', 'led_amarillo', 'gnd_amarillo', 'r_verde', 'led_verde', 'gnd_verde'], nuevo: '3 LEDs con su resistencia' },
    { texto: 'Cables de los LEDs: pin 12 a a4 (rojo), pin 10 a a12 (amarillo) y pin 8 a a20 (verde). Ojo: esta vez no usamos el pin 11, porque la biblioteca del control ocupa el "reloj" (Timer2) que usa ese pin.', piezas: ['cable_rojo', 'cable_amarillo', 'cable_verde'], nuevo: 'Pines 12, 10 y 8' },
    { texto: 'Pon el receptor KY-022 de pie en la orilla de enfrente, con la ventanita negra hacia ti: S en j27, el de en medio (+) en j28 y − en j29. Si tienes el sensor VS1838B solo (sin plaquita), mirando la ventanita sus patitas son: salida, GND y VCC, en otro orden: revisa la hoja de datos de tu sensor.', piezas: ['receptor'], nuevo: 'Receptor: j27, j28, j29' },
    { texto: 'Conecta el receptor: pin 2 a f27 (S, la señal), 5V a f28 (+) y GND de abajo a f29 (−).', piezas: ['cableS', 'cable5v', 'cableGndR'], nuevo: 'S → pin 2, + → 5V, − → GND' },
    { texto: 'Instala la biblioteca "IRremote" (de Armin Joachimsmeyer, versión 4) desde el Administrador de bibliotecas, sube el programa y abre el monitor serie (9600). Apunta el control al receptor y presiona 1: cada tecla escribe su código. El LED "L" del Arduino y el de la plaquita parpadean cuando llega una señal.', piezas: ['control'], nuevo: 'Control remoto' },
    { texto: '¿Tu control es otro (por ejemplo, el de la TV)? Presiona 1, 2, 3 y 0, anota los códigos que salen en el monitor serie y cámbialos en el programa (TECLA_1, TECLA_2…). Funciona con casi cualquier control de TV. Si todas las teclas dan 0x0, tu control habla un "idioma" que la biblioteca no reconoce: prueba con otro.', piezas: [] },
  ],

  codigo: {
    archivo: 'a20_control_remoto.ino',
    bloques: [
      {
        titulo: 'Biblioteca, pines y códigos de las teclas',
        explicacion: 'Cada tecla del control manda un código distinto con luz infrarroja (no la vemos, pero el receptor sí). El programa compara el código que llega con los de la lista.',
        lineas: [
          ['// Práctica A20: control remoto infrarrojo que prende y apaga 3 LEDs', ''],
          ['// Receptor KY-022: S al pin 2, + a 5V, - a GND.', ''],
          ['// LEDs con 220 ohm: rojo al pin 12, amarillo al 10, verde al 8.', ''],
          ['// Biblioteca: "IRremote" (de Armin Joachimsmeyer), versión 4.', ''],
          ['', ''],
          ['#include <IRremote.hpp>', 'La biblioteca que entiende las señales de los controles remotos (sabe muchos "idiomas": NEC, Sony, Samsung…).'],
          ['', ''],
          ['const int RECEPTOR = 2;', 'El pin S del receptor.'],
          ['const int LED_ROJO = 12;', ''],
          ['const int LED_AMARILLO = 10;', ''],
          ['const int LED_VERDE = 8;', ''],
          ['', ''],
          ['// Códigos de las teclas de TU control (míralos en el monitor serie)', ''],
          ['const int TECLA_1 = 0x45;', '0x45 es un número escrito en hexadecimal (base 16), como lo muestra el monitor serie. Es el código de la tecla 1 del control de los kits.'],
          ['const int TECLA_2 = 0x46;', ''],
          ['const int TECLA_3 = 0x47;', ''],
          ['const int TECLA_0 = 0x19;', 'Si tu control es otro, cambia estos 4 números por los que veas en el monitor serie.'],
          ['', ''],
          ['int rojo = LOW;  // cómo está cada LED: LOW (apagado) o HIGH (prendido)', 'Tres variables recuerdan si cada LED está prendido o apagado.'],
          ['int amarillo = LOW;', ''],
          ['int verde = LOW;', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Se arranca el receptor y los pines de los LEDs.',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(9600);', ''],
          ['  IrReceiver.begin(RECEPTOR, ENABLE_LED_FEEDBACK);  // el LED "L" parpadea al recibir', 'Empieza a escuchar el pin 2. ENABLE_LED_FEEDBACK hace que el LED "L" de la placa parpadee con cada señal: así sabes que sí llega.'],
          ['  pinMode(LED_ROJO, OUTPUT);', ''],
          ['  pinMode(LED_AMARILLO, OUTPUT);', ''],
          ['  pinMode(LED_VERDE, OUTPUT);', ''],
          ['  Serial.println("Listo: apunta el control al receptor");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Recibir una tecla: loop()',
        explicacion: 'Si mantienes una tecla presionada, el control manda "repeticiones" cada 108 ms. Las ignoramos para que un LED cambie una sola vez por cada vez que aprietas.',
        lineas: [
          ['void loop() {', ''],
          ['  if (IrReceiver.decode()) {  // ¿llegó una señal completa?', 'decode() contesta true cuando el receptor ya recibió y entendió una señal completa.'],
          ['    int codigo = IrReceiver.decodedIRData.command;', 'command es el código de la tecla. decodedIRData guarda todos los datos de la señal (el código, el "idioma" del control…).'],
          ['    int repetida = IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT;', 'flags son "banderitas" con avisos de la señal. & revisa una sola banderita: da 0 si es una tecla nueva y otro número si es una repetición.'],
          ['', ''],
          ['    if (repetida == 0) {  // solo teclas nuevas', ''],
          ['      Serial.print("Codigo: 0x");', ''],
          ['      Serial.println(codigo, HEX);', 'HEX escribe el número en hexadecimal, igual que en las líneas de TECLA_1, TECLA_2…'],
          ['', ''],
        ],
      },
      {
        titulo: 'Qué hace cada tecla',
        explicacion: 'Con else if se revisan las teclas una por una. ! (se lee "no") cambia LOW por HIGH y HIGH por LOW.',
        lineas: [
          ['      if (codigo == TECLA_1) {', ''],
          ['        rojo = !rojo;  // si estaba apagado se prende, y al revés', 'Así una misma tecla sirve para prender y para apagar.'],
          ['        digitalWrite(LED_ROJO, rojo);', ''],
          ['      } else if (codigo == TECLA_2) {', ''],
          ['        amarillo = !amarillo;', ''],
          ['        digitalWrite(LED_AMARILLO, amarillo);', ''],
          ['      } else if (codigo == TECLA_3) {', ''],
          ['        verde = !verde;', ''],
          ['        digitalWrite(LED_VERDE, verde);', ''],
          ['      } else if (codigo == TECLA_0) {  // 0: apaga todos', 'También se ponen las variables en LOW, para que el programa "sepa" que ya están apagados.'],
          ['        rojo = LOW;', ''],
          ['        amarillo = LOW;', ''],
          ['        verde = LOW;', ''],
          ['        digitalWrite(LED_ROJO, LOW);', ''],
          ['        digitalWrite(LED_AMARILLO, LOW);', ''],
          ['        digitalWrite(LED_VERDE, LOW);', ''],
          ['      }', ''],
          ['    }', ''],
          ['    IrReceiver.resume();  // listo para la siguiente señal', 'Muy importante: sin resume() el receptor ya no escucha más señales.'],
          ['  }', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      g.rojo = A.LOW; g.amarillo = A.LOW; g.verde = A.LOW;
      A.Serial.begin(9600);
      LUCES.forEach((l) => A.pinMode(l.pin, A.OUTPUT));
      A.Serial.println('Listo: apunta el control al receptor');
    },
    *loop(A) {
      const g = A.globales;
      const s = A.sensor('ir');
      if (s && typeof s === 'object') {
        if (!s.repetida) {
          A.Serial.print('Codigo: 0x');
          A.Serial.println(s.command.toString(16).toUpperCase());
          const luz = LUCES.find((l) => CODIGOS_KIT[l.tecla] === s.command);
          if (luz) {
            g[luz.nombre] = g[luz.nombre] ? A.LOW : A.HIGH;
            A.digitalWrite(luz.pin, g[luz.nombre]);
          } else if (s.command === CODIGOS_KIT[0]) {
            LUCES.forEach((l) => { g[l.nombre] = A.LOW; A.digitalWrite(l.pin, A.LOW); });
          }
        }
      }
      yield A.delay(1);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y toca las teclas del control: 1, 2 y 3 prenden y apagan cada LED, y 0 los apaga todos. Mira el código de cada tecla en el monitor serie. Mantén una tecla presionada: el control manda repeticiones, pero el LED cambia una sola vez. Después prende "Usar otro control" y prueba otra vez.',
    pines: [[PIN_RECEPTOR, 'S del receptor infrarrojo'], ...LUCES.map((l) => [l.pin, `LED ${l.nombre}`])],
    enfoque: ['receptor', 'control', 'led_amarillo'],
    pantallaArriba: true,
    controles: [
      {
        tipo: 'teclado', id: 'control', etiqueta: 'Control remoto (toca o mantén presionada una tecla)', teclas: TECLAS,
        especiales: { OK: 'tecla-ok' },
        nombreTecla: (n) => `Tecla ${({ '▲': 'arriba', '▼': 'abajo', '◀': 'izquierda', '▶': 'derecha', '*': 'asterisco', '#': 'gato' })[n] || n}`,
        alCambiar: (tecla, p) => { p.control.userData.setTecla(tecla); p.receptor.userData.setRecibiendo(!!tecla); },
      },
      { tipo: 'interruptor', id: 'otroControl', etiqueta: 'Usar otro control (por ejemplo, el de la TV): sus códigos son distintos' },
    ],
    leerSensor: (nombre, estado) => (nombre === 'ir' ? senalIr(estado, performance.now()) : NaN),
    textoPin(pin, estado, arduino) {
      if (pin !== PIN_RECEPTOR) return null;
      return estado.control?.tecla ? 'recibiendo luz infrarroja (pulsos de 38 000 por segundo)' : 'en espera (HIGH: sin señal)';
    },
    lineasExtra: (estado) => {
      const s = estado._ir;
      const u = s && s.ultima;
      return [
        ['Control', estado.otroControl ? 'otro control (códigos distintos a los del programa)' : 'el del kit (protocolo NEC)'],
        ['Última señal', u ? `tecla ${u.tecla} → código ${hex(u.command)}${u.repetida ? ' (repetición)' : ''}` : 'ninguna todavía'],
        ['Teclas recibidas', String(s ? s.total : 0)],
      ];
    },
    reiniciarEstado(estado) { delete estado._ir; },
    alPin(pin, valor, tipo, p) {
      const luz = LUCES.find((l) => l.pin === pin);
      if (luz) p[`led_${luz.nombre}`].userData.setEncendido(valor ? 0.9 : 0);
    },
    reiniciar(p) {
      LUCES.forEach((l) => p[`led_${l.nombre}`].userData.setEncendido(0));
      p.control.userData.setTecla(null);
      p.receptor.userData.setRecibiendo(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Por qué no vemos la luz que manda el control?',
      opciones: ['Porque es luz infrarroja: nuestros ojos no la ven (muchas cámaras de celular sí, y la muestran morada)', 'Porque el control no manda luz, manda sonido', 'Porque la luz es muy rápida'],
      correcta: 0,
      explicacion: 'El LED del control manda luz infrarroja en pulsos muy rápidos (38 000 por segundo). El receptor solo hace caso a esa luz y la convierte en la señal que lee el Arduino.',
    },
    {
      pregunta: 'Con el control de tu TV, al presionar 1 no pasa nada, pero el monitor serie dice "Codigo: 0x4". ¿Qué haces?',
      opciones: ['Cambiar el receptor', 'Cambiar en el programa TECLA_1 = 0x45 por TECLA_1 = 0x4', 'Poner una resistencia más grande'],
      correcta: 1,
      explicacion: 'Cada control tiene sus propios códigos. El programa solo reconoce los que tiene escritos; por eso primero se miran en el monitor serie.',
    },
    {
      pregunta: '¿Para qué el programa revisa si la señal es una repetición?',
      opciones: ['Para gastar menos pila', 'Porque al mantener la tecla el control repite la señal cada 108 ms, y sin ese if el LED se prendería y apagaría muchas veces', 'Para que el receptor no se caliente'],
      correcta: 1,
      explicacion: 'Una tecla presionada medio segundo manda una señal y unas 4 repeticiones. Solo la primera cambia el LED.',
    },
  ],
  reto: {
    texto: 'Agrega la tecla OK para prender los tres LEDs al mismo tiempo, y que el monitor serie diga "Todos prendidos".',
    pista: 'Arriba: const int TECLA_OK = 0x1C; (o el código que veas con tu control). En el loop, antes de la última llave del if de las teclas: } else if (codigo == TECLA_OK) { rojo = HIGH; amarillo = HIGH; verde = HIGH; ... los tres digitalWrite en HIGH ... Serial.println("Todos prendidos"); }',
  },
};
