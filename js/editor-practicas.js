// ==========================================================
// Prácticas que se pueden programar en el editor (editor.html?p=a1).
// Cada una reutiliza el circuito 3D y la simulación de su práctica
// (también sus controles: botón, perilla…).
//   cargar()     importa la definición de la práctica
//   corto        nombre corto para la lista de prácticas de arriba
//   archivo      nombre del .ino que se descarga
//   circuito     qué hay conectado y en qué pin (el alumno no lo puede cambiar)
//   ideas        retos cortos para cambiar el código (lo que va entre `comillas invertidas` se ve como código)
//   pinDebil()   cómo se ve un pin con digitalWrite pero SIN pinMode(OUTPUT)
//                (en el Arduino real solo se activa una resistencia interna:
//                el LED apenas brilla)
//   leerDigital(pin, estado, modo)  (opcional) lectura de un pin que depende de su pinMode;
//                regresa undefined para usar la de la práctica
// ==========================================================

/** Un LED apenas encendido (pin sin pinMode OUTPUT). */
const DEBIL = 0.07;

/**
 * Botón entre el pin 2 y GND (A3 y A5). Con INPUT_PULLUP, suelto lee HIGH.
 * Con INPUT (sin PULLUP), suelto el pin queda "al aire": en el Arduino real lee HIGH o LOW
 * al azar (capta ruido, hasta de la mano), así que aquí también cambia solo.
 */
function botonEnPin2(pin, estado, modo) {
  if (pin !== 2) return undefined;
  if (estado.boton) return 0;
  if (modo === 'INPUT') return Math.random() < 0.5 ? 1 : 0;
  return 1;
}

export const PRACTICAS_EDITOR = {
  a1: {
    cargar: () => import('./practicas/a1.js'),
    corto: 'A1 · LED',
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
      piezas.led.userData.setEncendido(valor ? DEBIL : 0);
    },
  },

  a2: {
    cargar: () => import('./practicas/a2.js'),
    corto: 'A2 · Semáforo',
    archivo: 'mi_semaforo.ino',
    circuito: 'Luz roja en el pin 12, amarilla en el 11 y verde en el 10, cada una con su resistencia de 220 Ω.',
    ideas: [
      'Haz el semáforo más rápido: cambia el `delay(5000)` del verde y el del rojo por `delay(2000)`.',
      'Cambia el `for` para que el verde parpadee 5 veces en lugar de 3. ¿Cuánto dura ahora el ciclo completo?',
      'Agrega `Serial.begin(9600);` en setup y escribe `Serial.println("Verde");` (y luego "Amarillo" y "Rojo") justo antes de prender cada luz.',
      '"Prueba de focos": al final de setup prende las tres luces, espera `delay(1000);` y apágalas. Así se revisa que ningún LED esté fundido.',
      'Arreglo: escribe arriba `int luces[] = {12, 11, 10};` y cambia los tres `pinMode` de setup por `for (int i = 0; i < 3; i++) { pinMode(luces[i], OUTPUT); }`.',
      'Con ese arreglo, haz un "carrusel" en loop: un `for` que prenda `luces[i]` 300 ms y la apague, una luz tras otra.',
      'En el `for` del arreglo pon `i <= 3` en lugar de `i < 3`. ¿Qué dice el mensaje? En el Arduino real no saldría ningún aviso: el programa usaría memoria que no es del arreglo.',
      'Modo nocturno: borra lo de loop y haz que solo el amarillo parpadee cada medio segundo.',
    ],
    pinDebil(pin, valor, piezas) {
      const nombre = { 12: 'rojo', 11: 'amarillo', 10: 'verde' }[pin];
      if (nombre) piezas[`led_${nombre}`].userData.setEncendido(valor ? DEBIL : 0);
    },
  },

  a3: {
    cargar: () => import('./practicas/a3.js'),
    corto: 'A3 · Botón',
    archivo: 'mi_boton.ino',
    circuito: 'El botón está entre el pin 2 y GND (presionado = LOW). El LED rojo y el LED "L" están en el pin 13.',
    ideas: [
      'Al revés: que el LED esté prendido y se apague mientras presionas el botón.',
      'Mientras el botón esté presionado, que el LED parpadee rápido (100 ms prendido y 100 ms apagado) en lugar de quedarse prendido.',
      'Cambia el texto de `Serial.println("Presionado");` por tu propio mensaje.',
      'Cuenta: crea arriba `int veces = 0;` y dentro del `if` escribe `veces++;` y `Serial.println(veces);`. Presiona una sola vez: ¿por qué cuenta varias? (Pista: loop se repite cada 100 ms.)',
      'Cambia `INPUT_PULLUP` por `INPUT` y no toques el botón. ¿Qué hace el LED? Sin la resistencia interna, el pin queda "al aire" y lee cualquier cosa.',
      'Borra `Serial.begin(9600);` y ejecuta. ¿Qué aviso aparece?',
      'Usa `if (digitalRead(BOTON) == LOW)` directo, sin la variable `estado`. ¿Funciona igual?',
      'Reto: interruptor. Con `bool encendido = false;` y la lectura anterior, haz que cada presión cambie el LED y se quede así al soltar (`encendido = !encendido;`).',
    ],
    leerDigital: botonEnPin2,
    pinDebil(pin, valor, piezas) {
      if (pin !== 13) return;
      piezas.led.userData.setEncendido(valor ? DEBIL : 0);
    },
  },

  a4: {
    cargar: () => import('./practicas/a4.js'),
    corto: 'A4 · Perilla',
    archivo: 'mi_potenciometro.ino',
    circuito: 'La patita del centro del potenciómetro va al pin A0 (de 0 a 5 V). El LED rojo está en el pin ~9, que puede hacer PWM.',
    ideas: [
      'Al revés: cambia el `map` por `map(lectura, 0, 1023, 255, 0)`. Ahora, ¿hacia dónde se gira para que brille más?',
      'Que nunca pase de la mitad del brillo: usa `map(lectura, 0, 1023, 0, 127)`.',
      'Quita la línea del `map` y escribe `int brillo = lectura / 4;` ¿Da casi lo mismo? ¿Por qué? (1023 / 4 = 255)',
      'Muestra el voltaje: `float volts = lectura * 5.0 / 1023.0;` y `Serial.println(volts);`.',
      'Umbral: que el LED prenda completo (`digitalWrite(LED, HIGH)`) solo si `lectura > 700` y si no, que se apague.',
      'Velocidad de parpadeo: `int tiempo = map(lectura, 0, 1023, 50, 1000);` y usa `tiempo` en dos `delay` para prender y apagar el LED.',
      'Cambia `const int LED = 9;` por `const int LED = 8;` ¿Qué aviso aparece? (El 8 no tiene ~.)',
      'Arreglo: guarda 5 lecturas en `int ultimas[5];` con un `for` (y `delay(20)` entre cada una) y saca el promedio antes de usar `map`.',
    ],
    pinDebil(pin, valor, piezas) {
      if (pin !== 9) return;
      piezas.led.userData.setEncendido(valor ? DEBIL : 0);
    },
  },

  a5: {
    cargar: () => import('./practicas/a5.js'),
    corto: 'A5 · Alarma',
    archivo: 'mi_alarma.ino',
    circuito: 'El buzzer está en el pin 8 (con 220 Ω) y el botón entre el pin 2 y GND. El LED "L" de la placa está en el pin 13. Sube el volumen para oír los tonos.',
    ideas: [
      'Cambia las dos notas de la sirena: prueba `tone(BUZZER, 1500);` y `tone(BUZZER, 800);`.',
      'Haz la sirena más rápida: cambia los dos `delay(250)` por `delay(100)`.',
      'Borra la línea `noTone(BUZZER);` y suelta el botón. ¿Qué pasa? ¿Por qué?',
      'Sirena de ambulancia: dentro del `if`, un `for (int f = 500; f < 1500; f += 50)` con `tone(BUZZER, f);` y `delay(20);`.',
      'Arreglo: escribe arriba `int notas[] = {262, 294, 330, 349, 392};` (do, re, mi, fa, sol) y al presionar toca las 5 con un `for`: `tone(BUZZER, notas[i], 200);` y `delay(250);`.',
      'Agrega `int duraciones[] = {200, 200, 400, 200, 600};` y usa `duraciones[i]` para que cada nota dure distinto.',
      'Usa `sizeof(notas) / sizeof(notas[0])` en el `for` en lugar del 5: así el `for` sabe solo cuántas notas hay aunque agregues más.',
      'Reto: que la alarma siga sonando aunque sueltes el botón (`bool alarma = false;` y `if (alarma) { … }`). Solo se apaga con ↺ Reiniciar.',
    ],
    leerDigital: botonEnPin2,
    // Sin pinDebil: en el UNO R3 el LED "L" tiene su propio amplificador (LM358), así que
    // prende igual aunque falte pinMode. El aviso de la línea sí aparece.
  },
};
