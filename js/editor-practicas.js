// ==========================================================
// Prácticas que se pueden programar en el editor (editor.html?p=a1).
// Cada una reutiliza el circuito 3D y la simulación de su práctica.
//   cargar()     importa la definición de la práctica
//   ideas        retos cortos para cambiar el código (lo que va entre `comillas invertidas` se ve como código)
//   pinDebil()   cómo se ve un pin con digitalWrite pero SIN pinMode(OUTPUT)
//                (en el Arduino real solo se activa una resistencia interna:
//                el LED apenas brilla)
// ==========================================================

export const PRACTICAS_EDITOR = {
  a1: {
    cargar: () => import('./practicas/a1.js'),
    archivo: 'mi_parpadeo.ino',
    circuito: 'El LED rojo está conectado al pin 13 (con su resistencia de 220 Ω). El LED "L" de la placa también está en el pin 13.',
    ideas: [
      'Haz que el LED parpadee rápido: cambia los dos `delay(1000)` por `delay(200)`.',
      'Haz un "latido": dos parpadeos rápidos de 150 ms y luego una pausa de 1 segundo.',
      'Agrega `Serial.begin(9600);` en setup y `Serial.println("Encendido");` después de prender el LED. Mira el monitor serie.',
      'Crea una variable `int espera = 500;` abajo de la línea de LED y úsala en los `delay`. Cambia su valor y vuelve a ejecutar.',
      'Usa un `for` para parpadear 5 veces rápido y después esperar 2 segundos.',
      'Cambia `const int LED = 13;` por `const int LED = 12;` ¿Por qué ya no prende el LED rojo? (Pista: mira dónde está conectado el cable.)',
      'Borra la línea de `pinMode` y ejecuta. ¿Qué aviso aparece y por qué?',
      'Quita un punto y coma (`;`) a propósito y presiona Ejecutar: lee el mensaje y usa "Ir a la línea".',
    ],
    pinDebil(pin, valor, piezas) {
      if (pin !== 13) return;
      piezas.led.userData.setEncendido(valor ? 0.07 : 0);
    },
  },
};
