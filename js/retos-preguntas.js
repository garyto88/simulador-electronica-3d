// ==========================================================
// Preguntas de los módulos básicos para el examen (retos.html).
// Las preguntas de las prácticas se toman solas de cada js/practicas/<id>.js.
// Formato igual al de las prácticas: { pregunta, opciones, correcta, explicacion }.
// ==========================================================

export const PREGUNTAS_BASICAS = [
  {
    tema: 'La protoboard por dentro', pagina: 'protoboard.html', placa: 'basico',
    preguntas: [
      {
        pregunta: 'En la mitad de arriba de la protoboard, ¿qué agujeros están unidos por dentro?',
        opciones: ['Los 5 de una misma columna numerada (de la a a la e)', 'Todos los de una misma fila (por ejemplo, toda la fila a)', 'Ninguno: cada agujero está solo'],
        correcta: 0,
        explicacion: 'Cada columna numerada tiene una laminita que une sus 5 agujeros: a, b, c, d y e (y aparte f, g, h, i y j).',
      },
      {
        pregunta: '¿Están unidos los agujeros e10 y f10?',
        opciones: ['Sí, son de la misma columna', 'No: el canal del centro separa la mitad de arriba (a–e) de la de abajo (f–j)', 'Solo si hay un LED'],
        correcta: 1,
        explicacion: 'El canal del centro corta las laminitas. Por eso los botones y los chips se ponen cruzándolo.',
      },
    ],
  },
  {
    tema: 'Código de colores', pagina: 'resistencias.html', placa: 'basico',
    preguntas: [
      {
        pregunta: '¿Cuánto vale una resistencia con las bandas rojo, rojo, café?',
        opciones: ['22 Ω', '220 Ω', '2 200 Ω'],
        correcta: 1,
        explicacion: 'Rojo = 2, rojo = 2 y café = multiplicar por 10: 22 × 10 = 220 Ω.',
      },
      {
        pregunta: '¿Qué colores tiene una resistencia de 10 kΩ (10 000 Ω)?',
        opciones: ['Café, negro, naranja', 'Café, negro, rojo', 'Naranja, negro, café'],
        correcta: 0,
        explicacion: 'Café = 1, negro = 0 y naranja = multiplicar por 1 000: 10 × 1 000 = 10 000 Ω.',
      },
      {
        pregunta: '¿Para qué sirve la banda dorada que está separada de las otras?',
        opciones: ['Dice la tolerancia: el valor real puede variar ± 5 %', 'Dice que la resistencia es de oro', 'Es el multiplicador'],
        correcta: 0,
        explicacion: 'Dorado en la última banda = ± 5 %. Una de 220 Ω puede medir entre 209 y 231 Ω y está bien.',
      },
    ],
  },
  {
    tema: 'Ley de Ohm y multímetro', pagina: 'ohm.html', placa: 'basico',
    preguntas: [
      {
        pregunta: 'Con la ley de Ohm (I = V ÷ R): ¿cuánta corriente pasa por una resistencia de 250 Ω conectada a 5 V?',
        opciones: ['0.02 A (20 mA)', '0.2 A (200 mA)', '1 250 A'],
        correcta: 0,
        explicacion: '5 V ÷ 250 Ω = 0.02 A, que son 20 miliamperes.',
      },
      {
        pregunta: '¿Qué le pasa a un LED si lo conectas a 5 V sin resistencia?',
        opciones: ['Brilla igual', 'Pasa demasiada corriente y se puede quemar', 'No prende nunca'],
        correcta: 1,
        explicacion: 'La resistencia limita la corriente. Sin ella, la corriente sube mucho y el LED (y hasta el pin) se dañan.',
      },
      {
        pregunta: 'Para medir el VOLTAJE de una pila con el multímetro, las puntas se ponen…',
        opciones: ['En paralelo: una en cada polo de la pila', 'En serie: abriendo el circuito', 'Las dos en el mismo polo'],
        correcta: 0,
        explicacion: 'El voltaje se mide en paralelo (sin abrir el circuito). La corriente sí se mide en serie.',
      },
    ],
  },
  {
    tema: 'Banco de componentes', pagina: 'banco.html', placa: 'basico',
    preguntas: [
      {
        pregunta: '¿Cuál patita de un LED es el ánodo (+)?',
        opciones: ['La más larga', 'La más corta', 'Da lo mismo'],
        correcta: 0,
        explicacion: 'La patita larga es el ánodo (+) y va hacia el pin o el positivo. La corta (cátodo, −) va a GND; además, de ese lado la cápsula tiene una parte plana.',
      },
      {
        pregunta: '¿Qué es GND en un circuito?',
        opciones: ['El negativo o "tierra": el punto de 0 V al que regresa la corriente', 'Un tipo de LED', 'El pin que da 5 V'],
        correcta: 0,
        explicacion: 'GND es la referencia de 0 V. Todas las partes de un circuito deben compartir el mismo GND para entenderse.',
      },
    ],
  },
  {
    tema: 'Conoce el ESP32', pagina: 'esp32.html', placa: 'esp32',
    preguntas: [
      {
        pregunta: '¿Con qué voltaje trabajan los pines del ESP32?',
        opciones: ['5 V, como el Arduino UNO', '3.3 V: no hay que meterles 5 V', '12 V'],
        correcta: 1,
        explicacion: 'Los pines del ESP32 son de 3.3 V. Si les llega una señal de 5 V se pueden dañar.',
      },
      {
        pregunta: '¿Qué tiene el ESP32 que el Arduino UNO no tiene?',
        opciones: ['WiFi y Bluetooth', 'Pines digitales', 'Conector USB'],
        correcta: 0,
        explicacion: 'Por eso con el ESP32 se pueden hacer páginas web y controlar cosas desde el celular.',
      },
    ],
  },
];
