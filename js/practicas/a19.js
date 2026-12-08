// ==========================================================
// Práctica A19. Joystick: leer los 2 ejes y el botón, y mover un cuadro en la pantalla LCD 16x2.
// Protoboard (solo para repartir la energía): 5V → línea + de abajo · GND → línea − de abajo.
// Pantalla LCD con módulo I2C (como en A18), enfrente de la protoboard, con cables hembra–macho:
//   GND → línea − · VCC → línea + · SDA → A4 · SCL → A5.
// Joystick KY-023 a la derecha de la protoboard, con sus pines hacia la izquierda (cables hembra–macho):
//   GND → línea − · +5V → línea + · VRx → A0 · VRy → A1 · SW → pin 2.
// ==========================================================

const PIN_X = 14;     // A0
const PIN_Y = 15;     // A1
const PIN_BOTON = 2;
const BLOQUE = 255;   // (char)255: el cuadro lleno de la tabla de letras de la pantalla
const MENOR = 300;    // zona muerta: entre 300 y 700 la palanca está "en medio"
const MAYOR = 700;

/**
 * Lectura del joystick en reposo. Cada eje es un potenciómetro de 10 kΩ y en el centro debería dar 512,
 * pero en los módulos reales nunca da exactamente la mitad (los resortes no la dejan justo en medio).
 */
export const REPOSO = { x: 503, y: 518 };

/** analogRead de un eje: f de −1 a 1 (−1 = un tope, 0 = en medio, 1 = el otro tope). */
export function lecturaEje(f, reposo) {
  const v = Number(f) || 0;
  return Math.round(v >= 0 ? reposo + v * (1023 - reposo) : reposo + v * reposo);
}
/** VRx: a la derecha sube hasta 1023. VRy: hacia arriba (lejos de ti) baja hasta 0. */
export const lecturaX = (palanca) => lecturaEje(palanca?.x ?? 0, REPOSO.x);
export const lecturaY = (palanca) => lecturaEje(-(palanca?.y ?? 0), REPOSO.y);

/** Hacia dónde apunta la palanca, en palabras (para la lista de pines). */
export function direccionPalanca(x, y) {
  const partes = [];
  if (y < MENOR) partes.push('arriba');
  if (y > MAYOR) partes.push('abajo');
  if (x < MENOR) partes.push('izquierda');
  if (x > MAYOR) partes.push('derecha');
  return partes.length ? partes.join(' y ') : 'en medio (zona muerta)';
}

export default {
  id: 'a19',
  editable: true, // se puede programar en editor.html?p=a19
  placa: 'arduino',
  numero: 'A19',
  titulo: 'Joystick',
  objetivo: 'Leer los dos ejes y el botón de un joystick y usarlos para mover un cuadro por la pantalla LCD.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard (solo para repartir 5V y GND)', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Módulo joystick KY-023 (5 pines: GND, +5V, VRx, VRy, SW)', ficha: null },
    { cantidad: 1, nombre: 'Pantalla LCD 16x2 con módulo I2C (la de la práctica A18)', ficha: null },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 9, nombre: 'Cables hembra–macho (para los pines del joystick y de la pantalla)', ficha: 'cable' },
  ],

  montaje({ M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);
    /** Agujero de una línea de alimentación ('inf+' o 'inf-') más cercano a una columna. */
    const riel = (fila, col) => {
      const x = hoyo('a', col).x;
      let mejor = 1;
      for (let n = 1; n <= 25; n++) if (Math.abs(hoyo(fila, n).x - x) < Math.abs(hoyo(fila, mejor).x - x)) mejor = n;
      return hoyo(fila, mejor);
    };

    const lcd = M.lcd1602I2c();
    lcd.position.set(30 * MM, 0, 64 * MM);
    lcd.updateMatrix();
    const pinLcd = (n) => lcd.userData.pines[n].clone().applyMatrix4(lcd.matrix);

    const joy = M.joystickKy023();
    joy.position.set(104 * MM, 0, 4 * MM);
    joy.updateMatrix();
    const pinJoy = (n) => joy.userData.pines[n].clone().applyMatrix4(joy.matrix);

    return {
      uno, pb, lcd, joy,
      cable5v: M.cable(pinUno('5V'), hoyo('inf+', 1), 'rojo', { altura: 12 * MM }),
      cableGnd: M.cable(pinUno('GND2'), hoyo('inf-', 1), 'negro', { altura: 10 * MM }),
      lcdGnd: M.cable(pinLcd('GND'), hoyo('inf-', 4), 'negro', { altura: 10 * MM }),
      lcdVcc: M.cable(pinLcd('VCC'), hoyo('inf+', 5), 'rojo', { altura: 12 * MM }),
      lcdSda: M.cable(pinLcd('SDA'), pinUno('A4'), 'azul', { altura: 16 * MM }),
      lcdScl: M.cable(pinLcd('SCL'), pinUno('A5'), 'verde', { altura: 20 * MM }),
      joyGnd: M.cable(pinJoy('GND'), riel('inf-', 29), 'negro', { altura: 10 * MM }),
      joyVcc: M.cable(pinJoy('+5V'), riel('inf+', 28), 'rojo', { altura: 12 * MM }),
      joyX: M.cable(pinJoy('VRx'), pinUno('A0'), 'amarillo', { altura: 30 * MM }),
      joyY: M.cable(pinJoy('VRy'), pinUno('A1'), 'naranja', { altura: 26 * MM }),
      joySw: M.cable(pinJoy('SW'), pinUno('D2'), 'blanco', { altura: 38 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Lleva la energía a las líneas de abajo: 5V a la línea + (roja) y GND a la línea − (azul). Aquí la protoboard solo sirve para repartir 5V y GND a la pantalla y al joystick.', piezas: ['uno', 'pb', 'cable5v', 'cableGnd'], nuevo: '5V y GND a las líneas' },
    { texto: 'Pon la pantalla LCD enfrente, igual que en A18 (si todavía la tienes armada, déjala así y quita el LM35). Con cables hembra–macho: GND a la línea −, VCC a la línea +, SDA a A4 y SCL a A5.', piezas: ['lcd', 'lcdGnd', 'lcdVcc', 'lcdSda', 'lcdScl'], nuevo: 'Pantalla: −, +, A4, A5' },
    { texto: 'Pon el joystick a la derecha, con sus pines hacia la protoboard. Lee las letras junto a los pines: GND, +5V, VRx, VRy y SW. Por dentro tiene dos potenciómetros (uno para izquierda–derecha y otro para arriba–abajo) y un botón que se aprieta al empujar la palanca hacia abajo.', piezas: ['joy'], nuevo: 'Joystick KY-023' },
    { texto: 'Con cables hembra–macho: GND del joystick a la línea − y +5V a la línea +. Los dos potenciómetros reciben así los 5 V.', piezas: ['joyGnd', 'joyVcc'], nuevo: 'GND y +5V del joystick' },
    { texto: 'Ahora las señales: VRx (eje X, izquierda–derecha) a A0 y VRy (eje Y, arriba–abajo) a A1. Son voltajes de 0 a 5 V, por eso van a pines analógicos, como el potenciómetro de A4.', piezas: ['joyX', 'joyY'], nuevo: 'VRx → A0, VRy → A1' },
    { texto: 'Por último SW (el botón) al pin 2. El botón une SW con GND al apretar; el programa activa la resistencia interna del pin (INPUT_PULLUP), como en A3, así que no hace falta otra resistencia.', piezas: ['joySw'], nuevo: 'SW → pin 2' },
    { texto: 'Sube el programa y abre el monitor serie (9600). Sin tocar la palanca, anota los números de X y de Y: casi nunca son exactamente 512. Mueve la palanca y mira cuál sube y cuál baja. Si el cuadro se mueve al revés (por ejemplo, a la izquierda cuando empujas a la derecha), tu joystick quedó girado: gíralo hasta que coincida. Si solo un eje sale al revés, en el programa intercambia lo que hacen los dos if de ese eje (el de < 300 y el de > 700).', piezas: [] },
  ],

  codigo: {
    archivo: 'a19_joystick.ino',
    bloques: [
      {
        titulo: 'Bibliotecas, pines y variables',
        explicacion: 'El joystick son 2 potenciómetros y un botón en una sola pieza. La pantalla es la de A18. Dos variables recuerdan dónde está el cuadro.',
        lineas: [
          ['// Práctica A19: joystick que mueve un cuadro en la pantalla LCD 16x2', ''],
          ['// Joystick: GND a GND, +5V a 5V, VRx a A0, VRy a A1, SW al pin 2.', ''],
          ['// Pantalla con módulo I2C: GND a GND, VCC a 5V, SDA a A4, SCL a A5.', ''],
          ['// Biblioteca: "LiquidCrystal I2C" (de Frank de Brabander).', ''],
          ['', ''],
          ['#include <Wire.h>', 'La comunicación I2C con la pantalla, como en A18.'],
          ['#include <LiquidCrystal_I2C.h>', ''],
          ['', ''],
          ['LiquidCrystal_I2C lcd(0x27, 16, 2);  // dirección, columnas, filas', 'Si tu módulo es 0x3F, cámbialo aquí (lo viste en A18).'],
          ['', ''],
          ['const int EJE_X = A0;  // VRx: izquierda - derecha', 'El potenciómetro de izquierda a derecha. Da de 0 a 1023, como el de A4.'],
          ['const int EJE_Y = A1;  // VRy: arriba - abajo', 'El potenciómetro de arriba a abajo.'],
          ['const int BOTON = 2;   // SW: se aprieta al empujar la palanca', 'El botón que está debajo de la palanca.'],
          ['', ''],
          ['int columna = 7;  // dónde está el cuadro: columna 0 a 15', 'Empieza a la mitad de la pantalla. Esta variable va a cambiar cuando muevas la palanca.'],
          ['int fila = 0;     // fila 0 (arriba) o 1 (abajo)', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Se prepara el botón, el monitor serie y la pantalla, y se dibuja el cuadro en su lugar de inicio.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(BOTON, INPUT_PULLUP);  // suelto = HIGH, apretado = LOW', 'Activa la resistencia interna del pin, como en A3: suelto lee HIGH (1) y apretado lee LOW (0), porque el botón lo une con GND.'],
          ['  Serial.begin(9600);', 'Vamos a ver los números del joystick en el monitor serie.'],
          ['  lcd.init();', ''],
          ['  lcd.backlight();', ''],
          ['  lcd.setCursor(columna, fila);', 'El cursor va a la columna 7 de la fila 0.'],
          ['  lcd.print((char)255);  // un cuadro lleno', 'En la tabla de letras de la pantalla, el 255 es un cuadro con todos sus puntos prendidos. Igual que (char)223 era el °.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Leer el joystick: loop()',
        explicacion: 'Con la palanca en medio, cada eje da cerca de 512 (la mitad de 1023). Hasta un lado da casi 0 y hasta el otro casi 1023.',
        lineas: [
          ['void loop() {', ''],
          ['  int x = analogRead(EJE_X);       // 0 a 1023 (en medio: cerca de 512)', 'Lee el eje izquierda–derecha.'],
          ['  int y = analogRead(EJE_Y);', 'Lee el eje arriba–abajo.'],
          ['  int boton = digitalRead(BOTON);  // 1 = suelto, 0 = apretado', ''],
          ['', ''],
          ['  Serial.print("X: ");', 'Los tres datos se escriben en un solo renglón: print no cambia de renglón y println sí.'],
          ['  Serial.print(x);', ''],
          ['  Serial.print("  Y: ");', ''],
          ['  Serial.print(y);', ''],
          ['  Serial.print("  Boton: ");', ''],
          ['  Serial.println(boton);', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Mover el cuadro',
        explicacion: 'Primero se borra el cuadro, luego se calcula su lugar nuevo y al final se vuelve a dibujar (la pantalla no se borra sola, como viste en A18). Entre 300 y 700 no se mueve nada: es la "zona muerta". Así el cuadro no camina solo aunque la palanca en reposo no dé exactamente 512.',
        lineas: [
          ['  // 1. Borrar el cuadro de su lugar actual', ''],
          ['  lcd.setCursor(columna, fila);', ''],
          ['  lcd.print(" ");', 'Un espacio tapa el cuadro. Si no lo borras, el cuadro deja un "rastro".'],
          ['', ''],
          ['  // 2. Calcular el lugar nuevo', ''],
          ['  if (x < 300 && columna > 0) {', `Palanca a la izquierda (menos de ${MENOR}) Y todavía no llega a la orilla: && quiere decir "y", las dos cosas deben cumplirse.`],
          ['    columna = columna - 1;  // a la izquierda', ''],
          ['  }', ''],
          ['  if (x > 700 && columna < 15) {', `Palanca a la derecha (más de ${MAYOR}) y no está en la última columna (la 15).`],
          ['    columna = columna + 1;  // a la derecha', ''],
          ['  }', ''],
          ['  if (y < 300) {', 'Palanca hacia arriba: el número de Y baja.'],
          ['    fila = 0;  // arriba', ''],
          ['  }', ''],
          ['  if (y > 700) {', 'Palanca hacia abajo: el número de Y sube.'],
          ['    fila = 1;  // abajo', ''],
          ['  }', ''],
          ['  if (boton == LOW) {  // palanca apretada: regresa al centro', 'Si aprietas la palanca (LOW), el cuadro vuelve a su lugar de inicio: columna 7 de la fila de arriba.'],
          ['    columna = 7;', ''],
          ['    fila = 0;', ''],
          ['  }', ''],
          ['', ''],
          ['  // 3. Dibujar el cuadro en su lugar nuevo', ''],
          ['  lcd.setCursor(columna, fila);', ''],
          ['  lcd.print((char)255);', ''],
          ['  delay(150);  // velocidad: un paso cada 150 ms', 'Mientras la palanca siga de lado, el cuadro avanza una columna en cada vuelta del loop. Con un delay más chico se mueve más rápido.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      const lcd = A.lcd;
      lcd.conectar(0x27, 16, 2); // LiquidCrystal_I2C lcd(0x27, 16, 2);
      g.columna = 7;
      g.fila = 0;
      A.pinMode(PIN_BOTON, A.INPUT_PULLUP);
      A.Serial.begin(9600);
      lcd.init();
      lcd.backlight();
      lcd.setCursor(g.columna, g.fila);
      lcd.write(BLOQUE);
    },
    *loop(A) {
      const g = A.globales;
      const lcd = A.lcd;
      const x = A.analogRead(A.A0);
      const y = A.analogRead(A.A1);
      const boton = A.digitalRead(PIN_BOTON);
      A.Serial.print('X: ');
      A.Serial.print(x);
      A.Serial.print('  Y: ');
      A.Serial.print(y);
      A.Serial.print('  Boton: ');
      A.Serial.println(boton);

      lcd.setCursor(g.columna, g.fila);
      lcd.print(' ');
      if (x < MENOR && g.columna > 0) g.columna -= 1;
      if (x > MAYOR && g.columna < 15) g.columna += 1;
      if (y < MENOR) g.fila = 0;
      if (y > MAYOR) g.fila = 1;
      if (boton === A.LOW) { g.columna = 7; g.fila = 0; }
      lcd.setCursor(g.columna, g.fila);
      lcd.write(BLOQUE);
      yield A.delay(150);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y arrastra la palanca (con el dedo, el ratón o las flechas del teclado): el cuadro camina por la pantalla. Al soltarla regresa sola al centro, como la real. Mira los números en el monitor serie y en la lista de pines. Mantén presionado el botón de la palanca para que el cuadro regrese al centro.',
    pines: [[PIN_X, 'VRx del joystick (eje X)'], [PIN_Y, 'VRy del joystick (eje Y)'], [PIN_BOTON, 'SW del joystick (botón)'], [18, 'SDA de la pantalla'], [19, 'SCL de la pantalla']],
    enfoque: ['joy', 'lcd'],
    lcd: { pieza: 'lcd' },
    pantallaArriba: true,
    controles: [
      {
        tipo: 'palanca', id: 'palanca', etiqueta: 'Palanca del joystick',
        formato: (v) => `X (A0) = ${lecturaX(v)} · Y (A1) = ${lecturaY(v)}`,
        alCambiar: (v, p) => p.joy.userData.setPalanca(v.x, v.y),
      },
      {
        tipo: 'boton', id: 'sw', etiqueta: 'Mantén presionado para apretar la palanca (botón SW)',
        alCambiar: (si, p) => p.joy.userData.setPresionado(si),
      },
    ],
    leerAnalogico: (pin, estado) => {
      if (pin === PIN_X) return lecturaX(estado.palanca);
      if (pin === PIN_Y) return lecturaY(estado.palanca);
      return 0;
    },
    leerDigital: (pin, estado) => (pin === PIN_BOTON ? (estado.sw ? 0 : 1) : undefined),
    textoPin: (pin, estado, arduino) => {
      if (pin === PIN_X) return `analogRead = ${lecturaX(estado.palanca)}`;
      if (pin === PIN_Y) return `analogRead = ${lecturaY(estado.palanca)}`;
      if (pin === PIN_BOTON) {
        if (!arduino) return null;
        return estado.sw ? 'LOW (0): palanca apretada' : 'HIGH (1): suelta';
      }
      if (pin === 18 || pin === 19) return 'datos I2C con la pantalla (la biblioteca Wire los maneja)';
      return null;
    },
    lineasExtra: (estado) => [['Hacia dónde apunta', direccionPalanca(lecturaX(estado.palanca), lecturaY(estado.palanca))]],
    reiniciar(p) {
      p.lcd.userData.setPantalla(null);
    },
  },

  preguntas: [
    {
      pregunta: 'Sin tocar la palanca, ¿qué número da más o menos analogRead(EJE_X)?',
      opciones: ['0', 'Cerca de 512, la mitad', '1023'],
      correcta: 1,
      explicacion: 'Cada eje es un potenciómetro. Con la palanca en medio, la patita del centro queda a la mitad del camino entre 0 y 5 V: unos 2.5 V, que son cerca de 512. Casi nunca da exactamente 512.',
    },
    {
      pregunta: '¿Por qué el programa usa x < 300 y x > 700, y no x < 512 y x > 512?',
      opciones: ['Por la zona muerta: en reposo no da exactamente 512 (puede dar 503 o 518) y el cuadro caminaría solo', 'Porque analogRead solo llega a 700', 'Para que el cuadro se mueva más rápido'],
      correcta: 0,
      explicacion: 'Entre 300 y 700 el programa hace como que la palanca está en medio. Así un movimiento chiquito o un joystick que no queda centrado no mueve el cuadro.',
    },
    {
      pregunta: 'Al apretar la palanca, digitalRead(BOTON) da 0 (LOW). ¿Por qué?',
      opciones: ['Porque el joystick está descompuesto', 'Porque el botón une el pin con GND; suelto, la resistencia interna (INPUT_PULLUP) lo deja en HIGH', 'Porque el pin 2 es analógico'],
      correcta: 1,
      explicacion: 'Es como el botón de A3: con INPUT_PULLUP, suelto lee HIGH (1) y apretado lee LOW (0). Por eso el if pregunta boton == LOW.',
    },
  ],
  reto: {
    texto: 'Haz un juego: pon una meta (*) en la última columna de la fila de abajo. Cuando el cuadro llegue a la meta, escribe "GANASTE" en la fila de arriba y en el monitor serie.',
    pista: 'En setup, antes de dibujar el cuadro: lcd.setCursor(15, 1); lcd.print("*"); En el loop, después de dibujar el cuadro: if (columna == 15 && fila == 1) { lcd.setCursor(0, 0); lcd.print("GANASTE"); Serial.println("GANASTE"); } Recuerda: == compara y = guarda.',
  },
};
