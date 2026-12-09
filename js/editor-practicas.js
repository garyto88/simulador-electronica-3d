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
//   textoPin(pin, estado, arduino)  (opcional) texto propio de un pin en la lista (en lugar del de la práctica)
//   alPin(pin, valor, tipo, piezas, estado, arduino)  (opcional) mueve el 3D en lugar del alPin de la práctica
//   dht          (opcional) { pin, tipo }: hay un sensor DHT (tipo 11 = DHT11) en ese pin; sus números salen de
//                simulacion.leerSensor de la práctica
//   ultrasonico  (opcional) { trig, echo }: hay un sensor HC-SR04 que contesta a pulseIn solo si
//                TRIG le da la orden (ver js/comun/ultrasonico.js); el tiempo del eco sale de
//                simulacion.pulseIn de la práctica
// ==========================================================

/** Ángulo de un SG90 según el pulso (µs): de 500 (0°) a 2400 (180°), como en la práctica E8. */
const anguloDePulsoSG90 = (us) => Math.max(0, Math.min(180, ((us - 500) * 180) / (2400 - 500)));

/** Un LED apenas encendido (pin sin pinMode OUTPUT). */
const DEBIL = 0.07;

/**
 * Botón entre el pin 2 y GND (A3 y A5). Con INPUT_PULLUP, suelto lee HIGH.
 * Con INPUT (sin PULLUP), suelto el pin queda "al aire": en el Arduino real lee HIGH o LOW
 * al azar (capta ruido, hasta de la mano), así que aquí también cambia solo.
 */
function botonEnPin2(pin, estado, modo) {
  return botones({ 2: 'boton' })(pin, estado, modo);
}

/**
 * Varios botones entre un pin y GND. `mapa` es { pin: id del control }.
 * Sin pinMode el pin también es INPUT (así arranca el Arduino real): queda "al aire".
 */
function botones(mapa) {
  return (pin, estado, modo) => {
    const id = mapa[pin];
    if (!id) return undefined;
    if (estado[id]) return 0;
    if (modo !== 'INPUT_PULLUP') return Math.random() < 0.5 ? 1 : 0;
    return 1;
  };
}

/** LED de un pin que solo brilla poquito si falta pinMode(OUTPUT). */
const ledDebil = (mapa) => (pin, valor, piezas) => {
  const nombre = mapa[pin];
  if (nombre) piezas[nombre].userData.setEncendido(valor ? DEBIL : 0);
};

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

  a6: {
    cargar: () => import('./practicas/a6.js'),
    corto: 'A6 · Luz',
    archivo: 'mi_luz_automatica.ino',
    circuito: 'La LDR y la resistencia de 10 kΩ forman un divisor de voltaje en A0 (más luz = número más alto). El LED rojo y el LED "L" están en el pin 13. Mueve "Luz del cuarto" o tapa la LDR.',
    ideas: [
      'Cambia el `UMBRAL` a 600 y baja poco a poco la luz del cuarto. ¿Ahora con cuánta luz se prende el LED?',
      'Al revés: que el LED se prenda cuando hay luz y se apague a oscuras (cambia `<` por `>`).',
      'Escribe `Serial.println("Oscuro");` dentro del `if` y `Serial.println("Hay luz");` dentro del `else`. Mira el monitor serie.',
      'Aviso que parpadea: cuando esté oscuro, que el LED prenda 200 ms y se apague 200 ms en lugar de quedarse prendido.',
      'Porcentaje de luz: `int porcentaje = map(luz, 0, 1023, 0, 100);` y muéstralo con `Serial.print(porcentaje);` y `Serial.println(" %");`.',
      'Sin parpadeos: con `bool prendido = false;` arriba, que se prenda con menos de 350 y se apague hasta que pase de 450. Así no "tiembla" cuando la luz está justo en el límite.',
      'Cambia `analogRead(LDR)` por `analogRead(13)`. ¿Qué dice el mensaje? ¿Por qué el pin 13 no puede medir voltajes?',
      'Borra la línea `pinMode(LED, OUTPUT);` y tapa la LDR. ¿Cómo brilla el LED? ¿Qué aviso aparece?',
    ],
    pinDebil: ledDebil({ 13: 'led' }),
  },

  a7: {
    cargar: () => import('./practicas/a7.js'),
    corto: 'A7 · Servo',
    archivo: 'mi_servo.ino',
    circuito: 'Microservo SG90: cable café a GND, rojo a 5V y naranja (la señal) al pin 9. Usa la biblioteca Servo.h: write(90) pone el brazo en 90 grados. El transportador amarillo ayuda a leer el ángulo.',
    ideas: [
      'Cambia los ángulos: que vaya a 45, a 90 y a 135 grados en lugar de 0, 90 y 180.',
      'Regreso más lento: cambia el `delay(15)` del `for` por `delay(30)`. ¿Cuánto tarda ahora en regresar?',
      'Que también suba despacio: antes del `for` que baja, agrega otro que vaya de 0 a 180 con `angulo++`.',
      'Pluma de estacionamiento: que el brazo suba a 90, espere 3 segundos (`delay(3000)`) y baje a 0.',
      'Muestra el ángulo en el monitor serie: `Serial.begin(9600);` en setup y `Serial.println(brazo.read());` dentro del `for`.',
      'El servo entiende pulsos: prueba `brazo.writeMicroseconds(1000);` y luego `brazo.writeMicroseconds(2000);`. ¿Qué ángulo da cada uno?',
      'Escribe `brazo.write(200);` ¿Dónde se queda el brazo? Lee el aviso: el servo solo va de 0 a 180 grados.',
      'Borra la línea `brazo.attach(9);` ¿Se mueve el brazo? ¿Qué dice el aviso?',
    ],
  },

  a8: {
    cargar: () => import('./practicas/a8.js'),
    corto: 'A8 · Distancia',
    archivo: 'mi_medidor_distancia.ino',
    circuito: 'Sensor ultrasónico HC-SR04: TRIG en el pin 9 (por ahí el Arduino da la orden de medir) y ECHO en el pin 10 (por ahí regresa el eco). El LED "L" de la placa está en el pin 13. Mueve la caja con "Distancia de la caja".',
    ideas: [
      'Más precavido: que el LED se prenda a menos de 20 cm (cambia el `10` del `if`).',
      'Muestra también el tiempo del eco: `Serial.print("Tiempo: ");` y `Serial.println(tiempo);`. Pon la caja en 20 cm: ¿cuántos microsegundos tarda el sonido en ir y regresar?',
      'Distancia en pulgadas: `float pulgadas = distancia / 2.54;` y muéstrala en el monitor serie.',
      'Cambia `float distancia` por `int distancia`. ¿Qué les pasa a los decimales?',
      'Alarma que parpadea: si la caja está a menos de 5 cm, que el LED prenda y apague cada 100 ms.',
      'Medida más estable: dentro de un `for` repite 3 veces la orden en TRIG y el `pulseIn`, suma los tiempos en un `long` y divide entre 3.',
      'Borra la línea `digitalWrite(TRIG, HIGH);`. ¿Qué distancia sale? ¿Por qué cada medida tarda 1 segundo y por qué se prende el LED aunque la caja esté lejos?',
      'Cambia `delayMicroseconds(10);` por `delayMicroseconds(3);`. ¿Sigue midiendo? Lee el aviso: el sensor pide una orden de al menos 10 microsegundos.',
    ],
    ultrasonico: { trig: 9, echo: 10 },
    // Sin pinMode en el pin 13: el LED "L" del UNO R3 tiene su propio amplificador y prende igual.
  },

  a9: {
    cargar: () => import('./practicas/a9.js'),
    corto: 'A9 · RGB',
    archivo: 'mi_led_rgb.ino',
    circuito: 'LED RGB de cátodo común: rojo en el pin ~11, verde en el ~10 y azul en el ~9, cada uno con 220 Ω. Los tres pines pueden hacer PWM.',
    ideas: [
      'Inventa un color: agrega al final de loop `color(128, 0, 255);` (morado) y su `delay(1000);`.',
      'Haz que cambie más rápido: cambia todos los `delay(1000)` por `delay(300)`.',
      'Apagón entre colores: después de cada color escribe `color(0, 0, 0);` y `delay(200);`. Mejor: ponlo dentro de la función `color` (antes de prender el nuevo).',
      'Prender poco a poco: borra lo de loop y escribe `for (int i = 0; i <= 255; i++) { color(i, 0, 0); delay(5); }`.',
      'Arcoíris suave: en el mismo `for`, usa `color(255 - i, i, 0);`. El rojo baja mientras el verde sube.',
      'Semáforo de un solo LED: verde 3 segundos, amarillo (`color(255, 255, 0)`) 1 segundo y rojo 3 segundos.',
      'Color al azar: `color(random(256), random(256), random(256));` y `delay(500);`. ¿Por qué se escribe 256 y no 255?',
      'Escribe `color(300, 0, 0);` ¿Qué aviso aparece? analogWrite solo entiende de 0 a 255.',
    ],
    pinDebil(pin, valor, piezas) {
      const canal = { 11: 'r', 10: 'g', 9: 'b' }[pin];
      if (!canal) return;
      const u = piezas.rgb.userData;
      u.valores = u.valores || { r: 0, g: 0, b: 0 };
      u.valores[canal] = valor ? DEBIL : 0;
      u.setColor(u.valores.r, u.valores.g, u.valores.b);
    },
  },

  a10: {
    cargar: () => import('./practicas/a10.js'),
    corto: 'A10 · Piano',
    archivo: 'mi_piano.ino',
    circuito: 'Cuatro botones entre los pines 2, 3, 4 y 5 y GND (presionado = LOW) y el buzzer pasivo en el pin 8. El LED "L" de la placa está en el pin 13. Sube el volumen.',
    ideas: [
      'Piano agudo: sube una octava multiplicando cada nota por 2 (`const int DO = 524;` y así las demás).',
      'Cambia la tecla Fa por Sol: `const int FA = 392;` (y si quieres, cambia también el nombre a `SOL`).',
      'Notas cortas: cambia `tone(BUZZER, nota);` por `tone(BUZZER, nota, 100);`. Deja la tecla presionada: ¿cuánto dura el sonido? ¿Por qué no se repite?',
      'Agrega `Serial.begin(9600);` en setup y `Serial.println(nota);` justo después de `notaAnterior = nota;`. Toca y mira el monitor serie.',
      'Luz de nota: agrega `pinMode(13, OUTPUT);` y prende el LED "L" mientras suena una nota (`digitalWrite(13, HIGH);`) y apágalo con `noTone`.',
      'Melodía automática: si presionas Fa, que toque sola Do, Re, Mi, Fa con `tone(BUZZER, DO, 200); delay(250);` y así cada una.',
      'Arreglos: `int botones[] = {2, 3, 4, 5};` y `int notas[] = {DO, RE, MI, FA};`. Cambia los cuatro `if` por un `for` que revise `digitalRead(botones[i])`.',
      'Cambia `INPUT_PULLUP` por `INPUT` en la tecla Do y no toques nada. ¿Qué pasa? Sin la resistencia interna, el pin queda "al aire".',
    ],
    leerDigital: botones({ 2: 'tecla0', 3: 'tecla1', 4: 'tecla2', 5: 'tecla3' }),
  },

  a11: {
    cargar: () => import('./practicas/a11.js'),
    corto: 'A11 · Motor',
    archivo: 'mi_motor.ino',
    circuito: 'El pin ~9 va a la base del transistor TIP120 (con 1 kΩ); el transistor prende y apaga el motor. Con menos de 50 de analogWrite el motor no alcanza a arrancar.',
    ideas: [
      'Cambia la velocidad lenta de 120 a 180. ¿Se nota la diferencia en el motor y en la gráfica?',
      'Busca el arranque: prueba `analogWrite(MOTOR, 40);` y `analogWrite(MOTOR, 60);`. ¿Desde qué número empieza a girar?',
      'Acelerar poco a poco: `for (int v = 0; v <= 255; v += 5) { analogWrite(MOTOR, v); delay(50); }`.',
      'Frenar poco a poco: otro `for` que vaya de 255 a 0 con `v -= 5`.',
      'Escribe la velocidad en el monitor serie dentro del `for`: `Serial.println(v);`.',
      'Velocidad en porcentaje: `int porcentaje = 75;` y `analogWrite(MOTOR, map(porcentaje, 0, 100, 0, 255));`.',
      'Cambia `analogWrite(MOTOR, 255);` por `digitalWrite(MOTOR, HIGH);`. ¿Cambia algo? (255 es "siempre prendido".)',
      'Cambia `const int MOTOR = 9;` por `const int MOTOR = 8;` ¿Qué aviso aparece? El pin 8 no tiene ~.',
    ],
    // Sin pinMode, el pin solo da la corriente de su resistencia interna (unos 0.1 mA en la base):
    // muy poco para mover el motor.
    pinDebil(pin, valor, piezas) {
      if (pin === 9) piezas.motor.userData.setVelocidad(0);
    },
  },

  a12: {
    cargar: () => import('./practicas/a12.js'),
    corto: 'A12 · Temperatura',
    archivo: 'mi_termometro.ino',
    circuito: 'La salida del LM35 va a A0 (10 mV por cada grado). El LED rojo y el LED "L" están en el pin 13. Cambia la temperatura del cuarto o aprieta el sensor con los dedos.',
    ideas: [
      'Cambia el `LIMITE` a 26.0. ¿Ahora con qué temperatura del cuarto se prende el LED?',
      'Grados Fahrenheit: `float fahrenheit = temperatura * 9.0 / 5.0 + 32.0;` y muéstralo en el monitor serie.',
      'Quita el `, 1` de `Serial.print(temperatura, 1);` ¿Cuántos decimales salen ahora?',
      'Error clásico: cambia `lectura * 5.0 / 1024.0` por `lectura * 5 / 1024`. ¿Por qué da 0 grados? (Con puros enteros se pierden los decimales.)',
      'Alarma: arriba de 32 grados, que el LED parpadee rápido (100 ms) en vez de quedarse prendido.',
      'Récord: crea arriba `float maxima = 0;` y en loop `if (temperatura > maxima) { maxima = temperatura; }`. Muestra la máxima en el monitor serie.',
      'Tres zonas con `else if`: menos de 20 "Frio", de 20 a 30 "Agradable" y más de 30 "Calor".',
      'Reto de la práctica: promedio de 10 lecturas con un `for` (suma en un `long` y divide entre 10) para que el número no brinque.',
    ],
    pinDebil: ledDebil({ 13: 'led' }),
  },

  a13: {
    cargar: () => import('./practicas/a13.js'),
    corto: 'A13 · Paso a paso',
    archivo: 'mi_motor_paso_a_paso.ino',
    circuito: 'Motor 28BYJ-48 con su driver ULN2003: IN1 al pin 8, IN2 al 9, IN3 al 10 e IN4 al 11. Los LEDs A, B, C y D del driver muestran qué bobinas están prendidas. Usa la biblioteca Stepper.h (en el programa los pines van en el orden 8, 10, 9, 11).',
    ideas: [
      'Media vuelta: cambia `motor.step(PASOS_POR_VUELTA);` por `motor.step(1024);`.',
      'Más rápido: `motor.setSpeed(15);`. ¿Cuántos segundos tarda ahora la vuelta completa? (60 ÷ 15).',
      'Al revés: que la primera vuelta sea hacia el otro lado con `motor.step(-PASOS_POR_VUELTA);`.',
      'Segundero de reloj: borra lo de loop y escribe `motor.step(PASOS_POR_VUELTA / 60);` y `delay(1000);`. Después de un minuto, ¿regresa exacto al inicio? (2048 ÷ 60 da 34 con enteros).',
      'Cuenta las vueltas: crea arriba `int vueltas = 0;`, súmale 1 después de cada vuelta y muéstralo con `Serial.println(vueltas);`.',
      'Función para girar grados: `void girar(int grados) { motor.step(grados * PASOS_POR_VUELTA / 360); }` y en loop `girar(90);`. ¿Por qué gira poquito y al revés? Arréglalo con `(long)grados`.',
      'Cambia el orden de los pines a `8, 9, 10, 11` en la línea de `Stepper`. ¿Qué hace el motor? Mira los LEDs del driver.',
      'Borra `motor.setSpeed(10);` y lee el aviso: sin velocidad, la biblioteca manda los pasos tan rápido que el motor real no alcanza a seguirlos.',
    ],
  },

  a14: {
    cargar: () => import('./practicas/a14.js'),
    corto: 'A14 · Planta',
    archivo: 'mi_planta_inteligente.ino',
    circuito: 'Sensor de humedad capacitivo en A0 (más agua = número más bajo). Pantalla OLED de 128 × 64 por I2C: SDA en A4 y SCL en A5, dirección 0x3C. Se dibuja en la memoria y se ve hasta display(). Mueve "Humedad de la tierra".',
    ideas: [
      'Ponle nombre a tu planta: cambia `F("Mi planta")` por el nombre que quieras (máximo 21 letras en tamaño 1).',
      'Número más grande: `pantalla.setTextSize(4);` ¿Todavía cabe "100%"? Cada letra mide 6 × 8 pixeles por el tamaño.',
      'Letras negras sobre blanco: antes del mensaje escribe `pantalla.fillRect(0, 42, 128, 11, SSD1306_WHITE);` y `pantalla.setTextColor(SSD1306_BLACK);` (y después del mensaje, regrésalo a `SSD1306_WHITE`).',
      'Carita: `pantalla.drawCircle(110, 28, 10, SSD1306_WHITE);` y dos ojos con `pantalla.drawPixel(106, 25, SSD1306_WHITE);` y `pantalla.drawPixel(114, 25, SSD1306_WHITE);`.',
      'Alerta que parpadea: si la humedad es menor que `MINIMO`, después de `display()` escribe `pantalla.invertDisplay(true);`, `delay(300);` y `pantalla.invertDisplay(false);`.',
      'Borra `pantalla.clearDisplay();` y mueve la humedad. ¿Qué les pasa a los números? (Se dibujan encima de los de antes.)',
      'Borra `pantalla.display();` ¿Por qué no se ve nada? El dibujo se queda en la memoria del Arduino.',
      'Cambia `0x3C` por `0x3D` en `begin`. ¿Qué pasa? Cada pantalla tiene su dirección I2C; si no es la correcta, no le llegan los mensajes.',
    ],
  },

  a15: {
    cargar: () => import('./practicas/a15.js'),
    corto: 'A15 · Fuerza',
    archivo: 'mi_sensor_fuerza.ino',
    circuito: 'El FSR y la resistencia de 10 kΩ forman un divisor de voltaje en A0 (más fuerza = número más alto). LEDs con 220 Ω: verde en el pin ~5, amarillo en el ~6 y rojo en el 7.',
    ideas: [
      'Más sensible: cambia `TOQUE` a 50. ¿Ahora con qué fuerza se prende el verde?',
      'Uno a la vez: con `if`, `else if` y `else`, que solo se prenda el LED del nivel más alto (los otros apagados).',
      'Muestra la fuerza en porcentaje: `map(fuerza, 0, 1023, 0, 100)` y `Serial.println(" %");`.',
      'Brillo que crece: el pin del verde tiene ~. Cambia lo del verde por `analogWrite(VERDE, map(fuerza, 0, 1023, 0, 255));`.',
      'Haz lo mismo con el rojo (`analogWrite(ROJO, …)`). ¿Qué aviso aparece? El pin 7 no tiene ~.',
      'Arreglos: `int leds[] = {5, 6, 7};` y `int limites[] = {100, 400, 700};`. Cambia los tres `if` por un `for`.',
      'Golpe fuerte: si la fuerza pasa de 900, que los tres LEDs parpadeen 3 veces.',
      'Borra el `pinMode` del rojo y aprieta muy fuerte. ¿Cómo brilla el rojo comparado con los otros?',
    ],
    pinDebil: ledDebil({ 5: 'led_verde', 6: 'led_amarillo', 7: 'led_rojo' }),
  },

  a16: {
    cargar: () => import('./practicas/a16.js'),
    corto: 'A16 · Estacionamiento',
    archivo: 'mi_alarma_estacionamiento.ino',
    circuito: 'Sensor HC-SR04 con TRIG en el pin 9 y ECHO en el 10. LEDs con 220 Ω: verde en el pin 5, amarillo en el 6 y rojo en el 7. Buzzer pasivo en el pin 8 (sube el volumen). Mueve la pared con "Distancia de la pared".',
    ideas: [
      'Zona verde más grande: cambia `distancia > 30` por `distancia > 40`. ¿Desde dónde se pone amarillo ahora?',
      'Pitido más agudo: cambia los `1000` de `tone` por `2000`.',
      'Escribe la zona en el monitor serie: `Serial.println("Lejos");` en la parte verde, y así "Cuidado", "Muy cerca" y "Alto" en las demás.',
      'Tu propia función: `void pitido(int pausa) { tone(BUZZER, 1000, 100); delay(pausa); }` y úsala en las zonas amarilla y roja.',
      'Reto de la práctica: junta las zonas amarilla y roja y usa `delay(map(distancia, 5, 30, 80, 600));` para que los pitidos se aceleren poco a poco.',
      'Cambia el `30000` de `pulseIn` por `1000` y acerca la pared poco a poco. ¿Desde qué distancia dice 400 cm? (pulseIn deja de esperar antes de que regrese el eco).',
      'Error peligroso: cambia `pulseIn(ECHO, HIGH, 30000)` por `pulseIn(TRIG, HIGH, 30000)` y acerca la pared. ¿Qué color sale? ¿Por qué un error así sería grave en un coche de verdad?',
      'Pon `delay(50);` entre `digitalWrite(TRIG, LOW);` y `pulseIn`. ¿Qué pasa con la distancia? Lee el aviso.',
    ],
    ultrasonico: { trig: 9, echo: 10 },
    pinDebil: ledDebil({ 5: 'led_verde', 6: 'led_amarillo', 7: 'led_rojo' }),
  },

  a17: {
    cargar: () => import('./practicas/a17.js'),
    corto: 'A17 · PIR',
    archivo: 'mi_alarma_pir.ino',
    circuito: 'Sensor de movimiento PIR HC-SR501 con su salida OUT en el pin 2 (manda 3.3 V cuando detecta). LED rojo con 220 Ω en el pin 12 y buzzer con 220 Ω en el pin 8. El sensor tarda unos 25 s en "calentarse"; con la perilla T eliges cuánto dura su salida en HIGH.',
    ideas: [
      'Para no esperar tanto, cambia la cuenta regresiva: `for (int i = 3; i > 0; i--)`. Ejecuta sin tocar nada. ¿Qué pasa cerca de los 9 s? ¿Por qué el programa original espera 30?',
      'Pitido más agudo: cambia el `2000` de `tone` por `3000`.',
      'Sirena de dos tonos, como en A5: un `tone(BUZZER, 1000)` y luego un `tone(BUZZER, 500)` en lugar del silencio.',
      'Reto de la práctica: `int contador = 0;` arriba y, cuando detecte movimiento, `contador++;` y escribe "Personas que pasaron: " con el total.',
      'Escribe a qué segundo se detectó: después de "¡Movimiento detectado!" agrega `Serial.println(millis() / 1000);`.',
      'Borra la línea `anterior = movimiento;` y pasa la mano. ¿Qué le pasa al monitor serie?',
      'Pon el interruptor "Puente en L" y deja la mano moviéndose mucho rato. ¿La alarma suena seguido o se corta? Compara con el puente en H.',
      'Cambia `pinMode(PIR, INPUT)` por `pinMode(PIR, INPUT_PULLUP)`. ¿Cambia algo? (El sensor manda su propio voltaje, por eso la resistencia interna no estorba.)',
    ],
    pinDebil: ledDebil({ 12: 'led' }),
  },

  a18: {
    cargar: () => import('./practicas/a18.js'),
    corto: 'A18 · LCD',
    archivo: 'mi_termometro_lcd.ino',
    circuito: 'Pantalla LCD 16x2 con módulo I2C (dirección 0x27): SDA en A4 y SCL en A5. Sensor LM35 con su salida en A0. Con los controles cambias la temperatura, la perilla de contraste y la dirección del módulo.',
    ideas: [
      'Tu nombre: cambia el título por tu nombre (sin acentos ni ñ: la pantalla no los tiene). ¿Qué pasa si tiene más de 16 letras?',
      'Escribe "Termómetro" con acento en el título. ¿Qué sale en lugar de la ó? Lee el aviso.',
      'Borra `lcd.backlight();` y ejecuta. ¿Se ven las letras?',
      'Borra los espacios de `"C   "` (deja `"C"`), ejecuta con 12 °C y baja el cuarto a 5 °C. ¿Qué letra se queda pegada?',
      'Cambia `lcd.print((char)223);` por `lcd.print("°");`. ¿Qué sale y por qué?',
      'Grados Fahrenheit: `float f = grados * 9.0 / 5.0 + 32.0;` y muéstralo en lugar de los Celsius (con "F" al final).',
      'Reto de la práctica: `float maxima = 0;` arriba y muestra "Max: " con la temperatura más alta en la fila de arriba.',
      'Cambia `0x27` por `0x3F` y ejecuta. Después activa el control "Mi módulo tiene la dirección 0x3F". ¿Qué cambia?',
    ],
  },

  a19: {
    cargar: () => import('./practicas/a19.js'),
    corto: 'A19 · Joystick',
    archivo: 'mi_joystick.ino',
    circuito: 'Joystick KY-023: VRx (izquierda–derecha) en A0, VRy (arriba–abajo) en A1 y su botón SW en el pin 2 (apretado = LOW). Pantalla LCD 16x2 con módulo I2C (0x27): SDA en A4 y SCL en A5. En reposo el joystick da X = 503 y Y = 518 (no exactamente 512, como los reales).',
    ideas: [
      'Más rápido: cambia `delay(150)` por `delay(50)`. ¿Se puede todavía dejar el cuadro en una columna exacta?',
      'Zona muerta: cambia `x < 300` por `x < 510` y no toques la palanca. ¿Por qué el cuadro se va solo a la izquierda? (Mira el número de X en el monitor serie.)',
      'Borra las líneas que borran el cuadro (`lcd.print(" ");`) y mueve la palanca. ¿Qué deja el cuadro?',
      'Cambia `(char)255` por `"O"` o por `(char)223`. ¿Qué otra figura te gusta?',
      'Saca a la orilla: borra `&& columna > 0` y lleva el cuadro hasta la izquierda. ¿A qué columna llega y por qué ya no se ve?',
      'Muestra la columna en el monitor serie: agrega `Serial.print("  Columna: "); Serial.print(columna);` antes del `println`.',
      'Reto de la práctica: una meta `*` en la columna 15 de la fila 1 y "GANASTE" en la fila de arriba cuando el cuadro llegue.',
      'Cambia `INPUT_PULLUP` por `INPUT` y no toques nada. ¿Qué le pasa al cuadro? Sin la resistencia interna, el pin del botón queda "al aire" (si tu módulo no trae su propia resistencia).',
    ],
    leerDigital: botones({ 2: 'sw' }),
  },

  a20: {
    cargar: () => import('./practicas/a20.js'),
    corto: 'A20 · Control IR',
    archivo: 'mi_control_remoto.ino',
    circuito: 'Receptor infrarrojo KY-022 con su señal S en el pin 2. LED rojo en el pin 12, amarillo en el 10 y verde en el 8 (con 220 Ω). El control del kit usa el protocolo NEC: 1 = 0x45, 2 = 0x46, 3 = 0x47, 0 = 0x19, OK = 0x1C. Con el interruptor "Usar otro control" las teclas mandan otros códigos.',
    ideas: [
      'Prende "Usar otro control" y presiona 1, 2, 3 y 0. Anota los códigos del monitor serie y cámbialos en `TECLA_1`, `TECLA_2`… hasta que funcione con ese control.',
      'Reto de la práctica: `const int TECLA_OK = 0x1C;` y otro `else if` que prenda los tres LEDs y escriba "Todos prendidos".',
      'Cambia `if (repetida == 0)` por `if (true)` y mantén presionada la tecla 1. ¿Qué le pasa al LED rojo? ¿Por qué?',
      'Borra `IrReceiver.resume();` y presiona una tecla una sola vez. ¿Qué pasa con el monitor serie y con el LED?',
      'Escribe el código en decimal en lugar de hexadecimal: cambia `HEX` por `DEC`. ¿Qué número es 0x45?',
      'Ve la señal completa: agrega `Serial.println(IrReceiver.decodedIRData.decodedRawData, HEX);`. ¿Dónde aparece el 45 de la tecla 1?',
      'Semáforo con el control: con ▲ (0x18) que se prenda solo el verde, con OK solo el amarillo y con ▼ (0x52) solo el rojo.',
      'Cambia `IrReceiver.begin(RECEPTOR, …)` por `IrReceiver.begin(3, …)`. ¿Qué aviso sale? (Mira a qué pin llega el cable del receptor.)',
    ],
    ir: { pin: 2 },
  },

  a21: {
    cargar: () => import('./practicas/a21.js'),
    corto: 'A21 · Teclado',
    archivo: 'mi_cerradura.ino',
    circuito: 'Teclado 4x4: filas F1 a F4 en los pines 9, 8, 7 y 6 y columnas C1 a C4 en los pines 5, 4, 3 y 2. LED verde en el pin 11, LED rojo en el 12 y buzzer pasivo en el 10 (cada uno con 220 Ω). Sube el volumen.',
    ideas: [
      'Pon tu propia clave: cambia `"2580"` por otra de 4 teclas (puedes usar A, B, C y D). ¿Qué pasa si escribes una de 3 teclas en lugar de 4?',
      'Clave de 6 teclas: cambia la clave y los dos `4` del loop (`posicion == 4` y `posicion >= 4`) por `6`. Mejor aún: usa `sizeof(clave) - 1`. ¿Por qué el − 1?',
      'Muestra la tecla de verdad: cambia `Serial.print(\'*\');` por `Serial.print(tecla);`. ¿Por qué un cajero no lo hace?',
      'Cambia `delay(3000)` por `delay(10000)` y, mientras está abierta, escribe otra clave. ¿Qué pasa con esas teclas?',
      'Intercambia `{9, 8, 7, 6}` por `{6, 7, 8, 9}` en `pinesFilas` y aprieta el 2. ¿Qué tecla escribe el Arduino? Así se porta un teclado con los cables al revés.',
      'Cambia la tabla de teclas: pon `{\'1\', \'2\', \'3\', \'+\'}` en la primera fila. Ahora la tecla A escribe +.',
      'Reto de la práctica: `int errores = 0;` arriba; súmale 1 en `negar()` y, con 3 errores, bloquea 10 s haciendo parpadear el rojo.',
      'Borra `posicion >= 4 ||` y escribe 2580123#. ¿Qué mensaje sale y por qué? (Pista: ¿cuántas casillas tiene `clave`?)',
    ],
    keypad: { filas: [9, 8, 7, 6], columnas: [5, 4, 3, 2], mapa: [['1', '2', '3', 'A'], ['4', '5', '6', 'B'], ['7', '8', '9', 'C'], ['*', '0', '#', 'D']] },
  },

  a22: {
    cargar: () => import('./practicas/a22.js'),
    corto: 'A22 · Relevador',
    archivo: 'mi_relevador.ino',
    circuito: 'Botón entre el pin 2 y GND (presionado = LOW). Módulo de relevador con su señal S en el pin 7: con HIGH se pega y el motor gira con los 6 V de sus 4 pilas AA. Solo bajo voltaje: nunca 127 V.',
    ideas: [
      'Reto de la práctica: que al presionar el botón el motor gire 5 segundos y se apague solo.',
      'Borra `delay(50);` y presiona el botón varias veces. En el simulador funciona; en el Arduino real, ¿por qué a veces cambiaría dos veces?',
      'Borra la línea `anterior = boton;` y mantén presionado el botón. ¿Qué pasa con el relevador? (En el real, se oirían muchos clics.)',
      'Parpadeo automático: en lugar del botón, prende el relevador 2 s y apágalo 2 s, como en A1. Cuenta los clics.',
      'Prende el interruptor "Mi módulo se activa con LOW" y ejecuta sin tocar nada. ¿Por qué el motor arranca solo? Arréglalo cambiando el `LOW` del setup por `HIGH`.',
      'Agrega `Serial.println(millis() / 1000);` cuando se prenda el motor, para saber a qué segundo arrancó.',
      'Usa el LED "L" (pin 13) como aviso: que se prenda junto con el relevador.',
      'Cambia `INPUT_PULLUP` por `INPUT` y no toques nada. ¿Qué hace el motor? (El pin del botón queda "al aire".)',
    ],
    leerDigital: botones({ 2: 'boton' }),
  },

  // ---------- Robótica ----------
  r1: {
    cargar: () => import('./practicas/r1.js'),
    corto: 'R1 · Puente H',
    archivo: 'mi_puente_h.ino',
    circuito: 'Módulo puente H L298N: ENA en el pin ~5 (velocidad con analogWrite), IN1 en el pin 7 e IN2 en el pin 8 (dirección). El motor está en OUT1 y OUT2 y se mueve con 4 pilas AA. Con menos de 90 de analogWrite el motor no alcanza a arrancar.',
    ideas: [
      'Reto de la práctica: arranque suave con `for (int v = 0; v <= 255; v = v + 5) { adelante(v); delay(30); }` y otro for que frene de 255 a 0.',
      'Busca el arranque: cambia `adelante(150);` por `adelante(80);` y luego por `adelante(100);`. ¿Qué dice la lista del motor?',
      'Intercambia HIGH y LOW dentro de `adelante()`. ¿Hacia dónde gira ahora? (Es lo mismo que voltear los cables del motor.)',
      'Nueva función `freno()`: IN1 e IN2 en HIGH y `analogWrite(ENA, 255);`. Úsala en lugar del primer `alto();` y compara lo que dice la lista.',
      'Vaivén: con un `for` de 3 vueltas, `adelante(200); delay(500); alto(); delay(300); atras(200); delay(500); alto(); delay(300);`.',
      'Velocidad en porcentaje: `adelante(map(75, 0, 100, 0, 255));`. ¿Qué número le llega a ENA?',
      'Borra `alto(); delay(1000);` antes de `atras(200);`. En el simulador funciona; en el real, ¿por qué es mala idea cambiar de dirección de golpe?',
      'Cambia `const int ENA = 5;` por `const int ENA = 4;`. ¿Qué aviso aparece? El pin 4 no tiene ~ (PWM).',
    ],
  },

  r2: {
    cargar: () => import('./practicas/r2.js'),
    corto: 'R2 · Carrito',
    archivo: 'mi_carrito.ino',
    circuito: 'Carrito con puente H L298N. Motor izquierdo: ENA en el pin ~5, IN1 en el 7, IN2 en el 8. Motor derecho: ENB en el ~6, IN3 en el 9, IN4 en el 10. Con 200 de velocidad avanza unos 20 cm por segundo; la pista mide 1 m.',
    ideas: [
      'Reto de la práctica: un cuadrado con `for (int i = 0; i < 4; i++) { adelante(VELOCIDAD); delay(1000); alto(); delay(300); derecha(VELOCIDAD); delay(600); alto(); delay(300); }`.',
      'Cambia `const int VELOCIDAD = 200;` por `120`. ¿Avanza lo mismo en 1.5 segundos?',
      'Ajusta el giro: cambia el primer `delay(600);` por `300` y luego por `1200`. ¿Cuánto gira cada vez?',
      'Vuelta abierta (sin parar): `motorIzquierdo(220); motorDerecho(110); delay(3000);`. ¿Hacia dónde da la vuelta?',
      'Gira sobre una llanta: `motorIzquierdo(200); motorDerecho(0);`. Compara con `derecha()`.',
      'En `motorDerecho()` intercambia HIGH y LOW de los dos `if`. ¿Qué hace ahora "Adelante"? (Es como tener sus cables al revés.)',
      'Zigzag: con un for de 4 vueltas, `izquierda(VELOCIDAD); delay(200); adelante(VELOCIDAD); delay(500); derecha(VELOCIDAD); delay(200);`.',
      'Escribe `Serial.println(abs(-200));` en el setup. ¿Qué número aparece en el monitor?',
    ],
  },

  r3: {
    cargar: () => import('./practicas/r3.js'),
    corto: 'R3 · Evita obstáculos',
    archivo: 'mi_carrito_obstaculos.ino',
    circuito: 'El carrito de R2 (ENA ~5, IN1 7, IN2 8, ENB ~6, IN3 9, IN4 10) con un sensor HC-SR04 al frente: TRIG en el pin 12 y ECHO en el 11. Anda en un corral de 1.2 m con 3 cajas; el sensor mide según hacia dónde mira el carrito.',
    ideas: [
      'Cambia `const int CERCA = 20;` por `10` y luego por `35`. ¿Cuándo choca y cuándo se aleja demasiado pronto?',
      'Sube `VELOCIDAD` a 255. ¿Le da tiempo de reaccionar antes de pegarle a las cajas?',
      'Borra `atras(VELOCIDAD);` y su `delay(400);`. ¿Puede girar sin rozar la caja?',
      'Giro al azar: cambia el `delay(500);` del giro por `delay(random(300, 900));`. ¿Recorre más partes del corral?',
      'Usa el LED "L": `pinMode(13, OUTPUT);` en el setup, `digitalWrite(13, HIGH);` al esquivar y `digitalWrite(13, LOW);` al avanzar.',
      'Escribe la distancia con texto: `Serial.print("cm: "); Serial.println(distancia);`.',
      'Reto de la práctica: después de regresar, mide hacia la izquierda y hacia la derecha y escoge el lado con más espacio (agrega la función `izquierda()` de R2).',
      'Cambia `const int TRIG = 12;` por `11` y `const int ECHO = 11;` por `12` (como si los cables estuvieran cruzados). Lee el aviso: ¿qué distancia da siempre?',
    ],
    ultrasonico: { trig: 12, echo: 11 },
  },

  r4: {
    cargar: () => import('./practicas/r4.js'),
    corto: 'R4 · Seguidor de línea',
    archivo: 'mi_seguidor_linea.ino',
    circuito: 'El carrito de R2 (ENA ~5, IN1 7, IN2 8, ENB ~6, IN3 9, IN4 10) con 2 sensores de línea al frente: el izquierdo en el pin 2 y el derecho en el 3 (HIGH = ve la cinta negra). La pista es un óvalo de cinta de 19 mm.',
    ideas: [
      'Sube `VELOCIDAD` a 255. ¿Zigzaguea más? (Aquí el carrito no tiene inercia; el real, con su peso, se sale más fácil en las curvas.)',
      'Baja `GIRO` a 100. ¿Le alcanza para dar la vuelta en las curvas?',
      'Corrección más suave: cambia `izquierda(GIRO);` por `motorIzquierdo(0); motorDerecho(GIRO);` (y lo mismo al revés en `derecha`). ¿Zigzaguea menos?',
      'Intercambia `izquierda(GIRO);` y `derecha(GIRO);`. ¿Qué pasa en cuanto un sensor toca la línea?',
      'Usa el LED "L": `pinMode(13, OUTPUT);` en el setup y `digitalWrite(13, izq || der);` en el loop: se prende cuando algún sensor ve la línea.',
      'Cuenta las correcciones: `int correcciones = 0;` arriba, súmale 1 cada vez que gire y muéstralo con `Serial.println(correcciones);` (agrega `Serial.begin(9600);`).',
      'Reto de la práctica: en el `else` (los dos en negro) haz `alto(); delay(3000); adelante(VELOCIDAD); delay(300);`.',
      'Borra `delay(3000);` del setup. ¿Qué pasaría con el carrito real en tus manos?',
    ],
  },

  // ---------- ESP32 ----------
  e1: {
    cargar: () => import('./practicas/e1.js'),
    corto: 'E1 · ESP32',
    archivo: 'mi_parpadeo_esp32.ino',
    circuito: 'ESP32: el LED azul de la placa está en el GPIO 2 y el LED rojo de la protoboard en el GPIO 4 (con 220 Ω). Los pines del ESP32 dan 3.3 V. El monitor serie va a 115200.',
    ideas: [
      'Más rápido: cambia los dos `delay(500)` por `delay(150)`.',
      'Los dos juntos: que los dos LEDs se prendan al mismo tiempo y luego se apaguen al mismo tiempo.',
      'Usa el nombre que ya trae la placa: cambia `const int LED_AZUL = 2;` por `const int LED_AZUL = LED_BUILTIN;`. ¿Sigue igual?',
      'Cuenta los parpadeos: crea arriba `int veces = 0;`, súmale 1 en cada vuelta y muéstralo con `Serial.println(veces);`.',
      'Números grandes: en setup escribe `int grande = 30000 + 10000;` y `Serial.println(grande);`. En el ESP32 da 40000; en el Arduino UNO daría −25536 porque su int es más chico.',
      'Latido: dos parpadeos cortos del LED rojo (100 ms) y luego una pausa larga (800 ms).',
      'Cambia `const int LED_ROJO = 4;` por `const int LED_ROJO = 34;`. Lee el aviso: los GPIO 34 a 39 solo sirven de entrada.',
      'Borra `pinMode(LED_ROJO, OUTPUT);` ¿Prende el LED rojo? En el ESP32, sin pinMode el pin ni siquiera cambia.',
    ],
    pinDebil(pin, valor, piezas) {
      if (pin === 4) piezas.led.userData.setEncendido(0);
    },
  },

  e2: {
    cargar: () => import('./practicas/e2.js'),
    corto: 'E2 · Táctil',
    archivo: 'mi_sensor_tactil.ino',
    circuito: 'ESP32: el cuadrito de aluminio está en el GPIO 4 (táctil T0) y el LED rojo en el GPIO 23. touchRead da unos 60 sin tocar y baja a unos 12 al tocarlo. Mantén presionado el botón para "tocar".',
    ideas: [
      'Más difícil de activar: cambia el `UMBRAL` a 15. ¿Todavía se prende al tocar?',
      'Escribe "Tocado" o "Libre" en el monitor serie en lugar del número.',
      'Usa el nombre del pin táctil: cambia `touchRead(TACTIL)` por `touchRead(T0)`. (T0 es el GPIO 4.)',
      'Contador de toques: crea `int toques = 0;` y `bool antes = false;`. Cuenta solo cuando pasa de "libre" a "tocado" y muestra el número.',
      'Interruptor: con cada toque, que el LED cambie (si estaba apagado se prende y al revés) y se quede así.',
      'Brillo según qué tan fuerte tocas: `analogWrite(LED, map(constrain(valor, 10, 60), 60, 10, 0, 255));` (en el ESP32 analogWrite funciona en cualquier pin de salida).',
      'Promedio de 5 lecturas con un `for` para que el número no tiemble.',
      'Cambia `const int TACTIL = 4;` por `const int TACTIL = 5;`. ¿Qué dice el aviso? No todos los pines son táctiles.',
    ],
    textoPin: (pin, estado, arduino) => (pin === 4 && arduino ? `touchRead = ${arduino.A.touchRead(4)}` : null),
    pinDebil(pin, valor, piezas) {
      if (pin === 23) piezas.led.userData.setEncendido(0);
    },
  },

  e3: {
    cargar: () => import('./practicas/e3.js'),
    corto: 'E3 · DHT11',
    archivo: 'mi_dht11.ino',
    circuito: 'Módulo DHT11 con la S (datos) en el GPIO 4, + a 3V3 y − a GND. Usa la biblioteca DHT.h. El DHT11 da números enteros y solo mide una vez cada 2 segundos. Cambia el clima con los deslizadores.',
    ideas: [
      'Mide más seguido: cambia `delay(2000)` por `delay(500)` y mueve la temperatura. ¿Cambia el número cada medio segundo? (La biblioteca repite la última medida si no han pasado 2 segundos.)',
      'Grados Fahrenheit: `float fahrenheit = dht.readTemperature(true);` y muéstralos.',
      'Sensación térmica: `float sensacion = dht.computeHeatIndex(temperatura, humedad, false);`. Sube la humedad con 35 °C: ¿se siente más calor?',
      'Alerta de calor: si la temperatura pasa de 30, que también diga "Hace calor, toma agua".',
      'Máxima del día: crea arriba `float maxima = -100;` y guárdala cuando la temperatura sea mayor. Muéstrala.',
      'Cambia `DHT11` por `DHT22` en la línea `DHT dht(PIN_DHT, DHT11);`. ¿Qué números salen? ¿Por qué hay que decirle a la biblioteca qué sensor es?',
      'Cambia `const int PIN_DHT = 4;` por `5`. ¿Qué sale en el monitor serie? Lee el aviso.',
      'Mantén presionado "desconectar el cable de datos". ¿Qué hace `return;` en ese caso?',
    ],
    dht: { pin: 4, tipo: 11 },
  },

  e4: {
    cargar: () => import('./practicas/e4.js'),
    corto: 'E4 · Clima OLED',
    archivo: 'mi_estacion_oled.ino',
    circuito: 'Pantalla OLED de 128 × 64 (SDA en el GPIO 21, SCL en el 22, dirección 0x3C) y DHT11 con la S en el GPIO 4. Se dibuja en la memoria y se ve hasta display().',
    ideas: [
      'Cambia el saludo de inicio: en lugar de "Hola!" pon tu nombre (con `setTextSize(2)` si no cabe).',
      'Un decimal: cambia `pantalla.print(temperatura, 0);` por `pantalla.print(temperatura, 1);`. ¿Por qué siempre sale .0? (El DHT11 mide en grados enteros.)',
      'Marco: dibuja `pantalla.drawRect(0, 0, 128, 64, SSD1306_WHITE);` antes de `display()`.',
      'Barra de humedad: `pantalla.fillRect(0, 60, map(humedad, 0, 100, 0, 128), 4, SSD1306_WHITE);`.',
      'Alerta: si la humedad pasa de 70, que la pantalla se vea al revés con `pantalla.invertDisplay(true);` (y `false` si no).',
      'Fahrenheit en pequeño: con `setTextSize(1)` y `setCursor(80, 46)`, escribe `dht.readTemperature(true)` y "F".',
      'Cambia `DHT11` por `DHT22`. ¿Qué números salen en la pantalla?',
      'Borra el `pantalla.display();` de loop. ¿Qué se queda en la pantalla y por qué?',
    ],
    dht: { pin: 4, tipo: 11 },
  },

  e8: {
    cargar: () => import('./practicas/e8.js'),
    corto: 'E8 · Servo PWM',
    archivo: 'mi_servo_pwm.ino',
    circuito: 'Microservo SG90 con la señal (cable naranja) en el GPIO 13. El ESP32 hace el PWM con ledcAttach(pin, frecuencia, bits) y ledcWrite(pin, duty). Con 50 Hz llega un pulso cada 20 ms; de 0.5 ms (0°) a 2.4 ms (180°).',
    ideas: [
      'Otros ángulos: agrega `moverServo(45);` y `moverServo(135);` con su `delay(1000);`.',
      'Barrido suave: en loop, un `for` de 0 a 180 que llame `moverServo(angulo);` y espere `delay(15);`.',
      'Calibra tu servo: si en tu mesa no llega bien a 0° o a 180°, cambia el 500 y el 2400 del `map` (por ejemplo, 600 y 2300). Mira la gráfica.',
      'Menos bits: cambia `BITS` a 10 y el `65535` por `1023`. ¿Sigue funcionando? Mira el duty en el monitor serie: ahora cambia en pasos más grandes.',
      'Con `BITS = 10`, mueve el servo de 1 en 1 grado y mira el duty: ¿cambia en cada grado? (Con menos bits, menos precisión.)',
      'Error a propósito: cambia `FRECUENCIA` a 100 pero deja el 20000. ¿A dónde va el brazo? Ahora el periodo es de 10 ms, no de 20.',
      'Muestra lo que guardó el ESP32: después de `ledcWrite`, escribe `Serial.println(ledcRead(SERVO));`.',
      'Borra `ledcAttach(SERVO, FRECUENCIA, BITS);` y lee el aviso: sin ledcAttach el pin no saca pulsos.',
    ],
    // El ángulo sale del pulso de verdad, con la frecuencia y los bits que el alumno puso en ledcAttach.
    alPin(pin, valor, tipo, piezas, estado, arduino) {
      if (pin !== 13 || tipo !== 'ledc') return;
      const c = arduino?.pines[13]?.ledc;
      if (!c) return;
      const us = (valor / 2 ** c.bits) * (1e6 / c.frecuencia);
      piezas.servo.userData.objetivo = anguloDePulsoSG90(us);
    },
  },
};
