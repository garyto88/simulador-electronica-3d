// ==========================================================
// Datos extra de cada componente del banco, para sus pestañas:
//   pines      → para cada renglón de `patitas` (mismo orden), qué pines del modelo 3D se resaltan
//                al tocarlo: ['anodo'], ['a1', 'a2'], [{ hoyo: ['a', 20] }] o null (no se marca)
//   ejemplo    → { texto: [pasos del circuito], codigo: 'programa mínimo' o null, practica: 'a1' }
//   specs      → [[dato, valor], ...] especificaciones de la pieza más común en los kits
// Los valores son los típicos de las hojas de datos; pueden cambiar un poco según el fabricante.
// ==========================================================

export const EXTRA = {
  led: {
    pines: [['anodo'], ['catodo']],
    ejemplo: {
      texto: [
        'Pin 13 del Arduino → resistencia de 220 Ω → patita larga del LED.',
        'Patita corta del LED → GND.',
      ],
      codigo: `void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);  // prende
  delay(500);
  digitalWrite(13, LOW);   // apaga
  delay(500);
}`,
      practica: 'a1',
    },
    specs: [
      ['Tamaño', '5 mm de diámetro (también hay de 3 mm)'],
      ['Voltaje de trabajo', 'Rojo, amarillo: unos 2 V · Verde, azul, blanco: unos 3 V'],
      ['Corriente', '10 a 20 mA (máximo 20 mA para que dure mucho)'],
      ['Resistencia con 5 V', '220 Ω (unos 13 mA en un LED rojo)'],
      ['Resistencia con 3.3 V', '100 a 220 Ω'],
    ],
  },
  resistencia: {
    pines: [['a'], ['b']],
    ejemplo: {
      texto: [
        'Para calcular la resistencia de un LED rojo con 5 V usa la ley de Ohm:',
        'R = (voltaje de la fuente − voltaje del LED) ÷ corriente = (5 V − 2 V) ÷ 0.015 A = 200 Ω.',
        'Como 200 Ω no se vende, se usa el valor comercial siguiente: 220 Ω (rojo, rojo, café, dorado).',
      ],
      codigo: null,
      practica: 'a1',
    },
    specs: [
      ['Potencia', '¼ W (0.25 W): la más común en los kits'],
      ['Tolerancia', 'Dorado = ±5 % · Café = ±1 %'],
      ['Medidas', 'Cuerpo de unos 6 mm de largo y 2.3 mm de grueso'],
      ['Valores en los kits', '220 Ω, 330 Ω, 1 kΩ, 10 kΩ, 100 kΩ'],
      ['Polaridad', 'No tiene: puede ir en cualquier sentido'],
    ],
  },
  boton: {
    pines: [['a1', 'a2'], ['b1', 'b2'], ['a1', 'b1']],
    ejemplo: {
      texto: [
        'Pon el botón cruzando el canal de la protoboard.',
        'Un lado (A) → pin 2 del Arduino. El otro lado (B) → GND.',
        'No hace falta resistencia: INPUT_PULLUP usa la que el Arduino trae por dentro.',
      ],
      codigo: `void setup() {
  pinMode(2, INPUT_PULLUP);   // LOW = presionado
  pinMode(13, OUTPUT);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);   // LED de la placa prendido
  } else {
    digitalWrite(13, LOW);
  }
}`,
      practica: 'a3',
    },
    specs: [
      ['Tamaño', '6 × 6 mm (el más común en los kits)'],
      ['Voltaje y corriente máximos', '12 V y 50 mA: solo para señales, no para motores'],
      ['Patitas', '4: dos pares unidos por dentro (A–A y B–B)'],
      ['Duración', 'Unos 100 000 clics'],
    ],
  },
  potenciometro: {
    pines: [['izquierda'], ['centro'], ['derecha']],
    ejemplo: {
      texto: [
        'Extremo izquierdo → GND. Extremo derecho → 5 V.',
        'Patita del centro → A0.',
        'Abre el monitor serie a 9600 baudios y gira la perilla.',
      ],
      codigo: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int valor = analogRead(A0);  // de 0 a 1023
  Serial.println(valor);
  delay(200);
}`,
      practica: 'a4',
    },
    specs: [
      ['Valor común', '10 kΩ (dice B10K: la B significa que cambia parejo, "lineal")'],
      ['Giro', 'Unos 300° de tope a tope'],
      ['Potencia', 'Alrededor de 0.1 W: solo para señales'],
      ['Lectura en el Arduino', '0 a 1023 (en el ESP32, 0 a 4095)'],
    ],
  },
  buzzer: {
    pines: [['positivo'], ['negativo']],
    ejemplo: {
      texto: [
        'Patita larga (+) → pin 8. Patita corta (−) → GND.',
        'Con un buzzer pasivo, tone() toca la nota que quieras.',
      ],
      codigo: `void setup() {
}

void loop() {
  tone(8, 440);   // nota La (440 Hz)
  delay(500);
  noTone(8);      // silencio
  delay(500);
}`,
      practica: 'a5',
    },
    specs: [
      ['Tamaño', '12 mm de diámetro, unos 9.5 mm de alto'],
      ['Voltaje', '3.3 a 5 V'],
      ['Corriente', 'Unos 30 mA o menos'],
      ['Activo', 'Suena solo, con un tono fijo de unos 2 300 Hz'],
      ['Pasivo', 'Necesita tone(); suena mejor entre 2 000 y 4 000 Hz'],
    ],
  },
  ldr: {
    pines: [['a'], ['b']],
    ejemplo: {
      texto: [
        'Una patita de la LDR → 5 V. La otra → A0.',
        'De A0, una resistencia de 10 kΩ → GND (divisor de voltaje).',
        'Tapa la LDR con la mano y mira cómo baja el número.',
      ],
      codigo: `void setup() {
  Serial.begin(9600);
}

void loop() {
  int luz = analogRead(A0);  // más luz = número más alto
  Serial.println(luz);
  delay(300);
}`,
      practica: 'a6',
    },
    specs: [
      ['Modelo común', 'GL5528, de 5 mm de diámetro'],
      ['Con luz de un cuarto', 'De 10 a 20 kΩ'],
      ['En la oscuridad', 'Alrededor de 1 MΩ (1 000 000 Ω)'],
      ['Compañera en el divisor', 'Resistencia de 10 kΩ'],
      ['Polaridad', 'No tiene'],
    ],
  },
  servo: {
    pines: [['gnd'], ['vcc'], ['senal']],
    ejemplo: {
      texto: [
        'Café → GND. Rojo → 5V. Naranja → pin 9.',
        'La biblioteca Servo ya viene con el IDE de Arduino.',
      ],
      codigo: `#include <Servo.h>

Servo brazo;

void setup() {
  brazo.attach(9);
}

void loop() {
  brazo.write(0);    // un extremo
  delay(1000);
  brazo.write(180);  // el otro extremo
  delay(1000);
}`,
      practica: 'a7',
    },
    specs: [
      ['Voltaje', '4.8 a 6 V (5 V del Arduino)'],
      ['Corriente', 'Unos 10 mA quieto, de 100 a 250 mA moviéndose y hasta 650 mA si se atora'],
      ['Fuerza (torque)', '1.8 kg·cm: levanta 1.8 kg a 1 cm del eje'],
      ['Velocidad', 'Unos 0.1 s por cada 60°'],
      ['Giro', '0° a 180°'],
      ['Señal', 'Un pulso cada 20 ms (50 Hz) de 0.5 a 2.4 ms'],
      ['Medidas y peso', '22.2 × 11.8 × 31 mm, 9 g'],
    ],
  },
  ultrasonico: {
    pines: [['VCC'], ['TRIG'], ['ECHO'], ['GND']],
    ejemplo: {
      texto: [
        'VCC → 5V y GND → GND.',
        'TRIG → pin 9 y ECHO → pin 10.',
        'Abre el monitor serie a 9600 baudios y acerca la mano.',
      ],
      codigo: `void setup() {
  pinMode(9, OUTPUT);   // TRIG
  pinMode(10, INPUT);   // ECHO
  Serial.begin(9600);
}

void loop() {
  digitalWrite(9, LOW);
  delayMicroseconds(2);
  digitalWrite(9, HIGH);   // pulso de 10 µs
  delayMicroseconds(10);
  digitalWrite(9, LOW);
  long tiempo = pulseIn(10, HIGH);
  float cm = tiempo * 0.0343 / 2;
  Serial.println(cm);
  delay(200);
}`,
      practica: 'a8',
    },
    specs: [
      ['Voltaje', '5 V'],
      ['Corriente', 'Unos 15 mA'],
      ['Distancia', 'De 2 cm a unos 4 m'],
      ['Ángulo', 'Unos 15°: mide lo que está enfrente'],
      ['Sonido', 'Ultrasonido de 40 000 Hz (no lo oímos)'],
      ['Medidas', '45 × 20 × 15 mm'],
    ],
  },
  protoboard: {
    pines: [[{ hoyo: ['a', 20] }, { hoyo: ['e', 20] }], [{ hoyo: ['e', 15] }, { hoyo: ['f', 15] }], [{ hoyo: ['sup+', 3] }, { hoyo: ['sup-', 10] }]],
    ejemplo: {
      texto: [
        'Sin programar: 5V del Arduino → riel rojo (+) y GND → riel azul (−).',
        'Resistencia de 220 Ω del riel + a la columna 10. LED con la patita larga en la columna 10 y la corta en la 11.',
        'Cable de la columna 11 al riel −. Conecta el USB: el LED prende.',
      ],
      codigo: null,
      practica: 'a1',
    },
    specs: [
      ['Puntos', '400: 300 en el centro y 100 en los rieles'],
      ['Separación entre agujeros', '2.54 mm (la misma de los pines)'],
      ['Columnas', '30, cada una con 2 grupos de 5 agujeros (a–e y f–j)'],
      ['Rieles', '2 de cada lado: rojo (+) y azul (−)'],
      ['Medidas', 'Unos 8.3 × 5.5 cm'],
      ['Uso', 'Solo circuitos de bajo voltaje (nunca los 127 V de la casa)'],
    ],
  },
  cable: {
    pines: [null, null],
    ejemplo: {
      texto: [
        'Rojo: 5 V o 3.3 V. Negro o café: GND.',
        'Amarillo, naranja, verde o azul: señales (pines).',
        'Si usas siempre los mismos colores, encuentras errores más rápido.',
      ],
      codigo: null,
      practica: null,
    },
    specs: [
      ['Tipos', 'Macho–macho, macho–hembra y hembra–hembra'],
      ['Largos comunes', '10, 20 y 30 cm'],
      ['Alambre', 'Delgado: para señales y corrientes pequeñas (menos de 1 A)'],
      ['Separación de los conectores', '2.54 mm'],
    ],
  },
  arduino: {
    pines: [['D2', 'D7', 'D13'], ['A0', 'A5'], ['5V', '3.3V'], ['GND', 'GND1', 'GND2'], ['VIN']],
    ejemplo: {
      texto: [
        'No necesitas armar nada: el LED "L" de la placa está conectado al pin 13.',
        'Conecta el USB, sube el programa y mira el LED "L".',
      ],
      codigo: `void setup() {
  pinMode(LED_BUILTIN, OUTPUT);  // el 13
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}`,
      practica: 'a1',
    },
    specs: [
      ['Microcontrolador', 'ATmega328P a 16 MHz'],
      ['Voltaje de los pines', '5 V'],
      ['Alimentación', 'USB (5 V) o VIN / conector de 7 a 12 V'],
      ['Corriente por pin', 'Máximo 20 mA recomendado (40 mA es el límite)'],
      ['Pines', '14 digitales (6 con PWM ~) y 6 analógicos'],
      ['Lectura analógica', '0 a 1023 (10 bits)'],
      ['Memoria', '32 KB para el programa y 2 KB para variables'],
      ['Medidas', '68.6 × 53.4 mm, unos 25 g'],
    ],
  },
  esp32: {
    pines: [['D2', 'D4', 'D5', 'D23'], ['3V3'], ['VIN'], ['GND', 'GND2'], ['EN']],
    ejemplo: {
      texto: [
        'No necesitas armar nada: el LED azul de la placa está en el GPIO 2.',
        'Elige la placa "DOIT ESP32 DEVKIT V1", sube el programa y abre el monitor serie a 115200 baudios.',
      ],
      codigo: `void setup() {
  pinMode(2, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  digitalWrite(2, HIGH);
  Serial.println("Prendido");
  delay(500);
  digitalWrite(2, LOW);
  Serial.println("Apagado");
  delay(500);
}`,
      practica: 'e1',
    },
    specs: [
      ['Chip', 'ESP32 (módulo ESP32-WROOM-32): 2 núcleos hasta 240 MHz'],
      ['Voltaje de los pines', '3.3 V (no aguantan 5 V)'],
      ['Alimentación', 'USB (5 V) o 5 V en VIN'],
      ['Corriente por pin', 'Menos de 20 mA para cuidarlo'],
      ['WiFi', '2.4 GHz (no se conecta a redes de 5 GHz)'],
      ['Bluetooth', 'Clásico y de bajo consumo (BLE)'],
      ['Lectura analógica', '0 a 4095 (12 bits)'],
      ['Memoria', '4 MB para el programa y 520 KB para variables'],
      ['Medidas', 'Unos 51 × 28 mm (versión de 30 pines)'],
    ],
  },
};
