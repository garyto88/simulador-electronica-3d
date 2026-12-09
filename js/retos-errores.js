// ==========================================================
// "Encuentra el error" (retos.html): circuitos de las prácticas con UN error puesto a propósito.
// Cada reto toma el montaje 3D de su práctica y lo cambia con modificar(piezas, h):
//   h = { THREE, M, MM, hoyo(fila, col), pinUno(nombre) }  (mismas posiciones que en la práctica)
// marcar: piezas donde está el error (se señalan después de contestar).
// enfoque: (opcional) piezas que la cámara muestra al empezar (si no, todo el circuito).
// ajustar(piezas): (opcional) cambios de estado del 3D que se aplican cada vez que se muestra (p. ej. poner un jumper).
// ==========================================================

export const RETOS_ERROR = [
  {
    practica: 'a1',
    sintoma: 'Este circuito debería hacer parpadear el LED con el pin 13, pero el LED nunca prende (el LED "L" de la placa sí parpadea).',
    modificar(p, { M, MM, hoyo }) {
      p.led.rotation.y = 0; // la patita larga queda del lado de GND
      M.colocarEn(p.led, 'anodo', hoyo('e', 15), 3 * MM);
    },
    opciones: ['El LED está al revés: su patita larga quedó en la columna de GND', 'La resistencia es de un valor equivocado', 'El cable del pin 13 está en GND'],
    correcta: 0,
    explicacion: 'La patita larga (ánodo, +) debe ir del lado de la resistencia y del pin. Al revés, el LED no deja pasar la corriente. No se daña: solo hay que voltearlo.',
    marcar: ['led'],
  },
  {
    practica: 'a1',
    sintoma: 'El programa del parpadeo está bien, pero el LED no prende nunca.',
    modificar(p) { delete p.resistencia; },
    opciones: ['Falta la resistencia: nada une la columna 10 (donde llega el pin 13) con la columna 14 (donde está el LED)', 'El LED está al revés', 'Falta el cable de 5V'],
    correcta: 0,
    explicacion: 'En la protoboard, cada columna está separada de las demás. La resistencia es el "puente" entre la columna 10 y la 14 (y además cuida al LED).',
    marcar: ['cable13', 'led'],
  },
  {
    practica: 'a2',
    sintoma: 'En el semáforo, el rojo y el verde funcionan, pero el amarillo nunca prende.',
    modificar(p) { delete p.gnd_amarillo; },
    opciones: ['El pin 11 está descompuesto', 'Falta el cable que une la patita corta del LED amarillo (a17) con la línea −', 'El LED amarillo necesita 12 V'],
    correcta: 1,
    explicacion: 'La corriente sale del pin, pasa por la resistencia y el LED, y debe regresar a GND. Sin ese cable no hay camino de regreso y el LED no prende.',
    marcar: ['led_amarillo'],
  },
  {
    practica: 'a4',
    sintoma: 'El código usa analogWrite(9, brillo), pero al girar el potenciómetro el LED se queda apagado.',
    modificar(p, { M, MM, hoyo, pinUno }) { p.cable9 = M.cable(pinUno('D8'), hoyo('a', 10), 'naranja', { altura: 16 * MM }); },
    opciones: ['El potenciómetro está al revés', 'El LED está conectado al pin 8 y no al ~9 que usa el programa', 'Falta la resistencia'],
    correcta: 1,
    explicacion: 'El cable naranja llega al pin 8. Además de no ser el del programa, el 8 no tiene ~: no puede hacer PWM. Debe ir al pin ~9.',
    marcar: ['cable9'],
  },
  {
    practica: 'a6',
    sintoma: 'En la luz automática, el monitor serie siempre dice "Luz: 1023" aunque tapes la LDR, y el LED nunca prende.',
    modificar(p, { M, MM, hoyo, pinUno }) { p.cableA0 = M.cable(pinUno('A0'), hoyo('i', 20), 'amarillo', { altura: 16 * MM }); },
    opciones: ['La LDR está quemada', 'El cable de A0 está en la columna 20, que está unida directo a 5V, y no en la 21 (la unión de la LDR y la resistencia)', 'El umbral está mal'],
    correcta: 1,
    explicacion: 'La columna 20 es la de 5V: siempre da 5 V (1023). El punto que cambia con la luz es la columna 21, entre la LDR y la resistencia de 10 kΩ.',
    marcar: ['cableA0'],
  },
  {
    practica: 'a8',
    sintoma: 'El sensor ultrasónico siempre marca "Distancia: 0.00 cm", aunque muevas la caja.',
    modificar(p, { M, MM, hoyo, pinUno }) {
      p.cableTrig = M.cable(pinUno('D9'), hoyo('h', 22), 'verde', { altura: 16 * MM });
      p.cableEcho = M.cable(pinUno('D10'), hoyo('g', 21), 'azul', { altura: 20 * MM });
    },
    opciones: ['La caja está muy lejos', 'Los cables de TRIG y ECHO están intercambiados: el pin 9 llega a ECHO y el 10 a TRIG', 'Falta la resistencia del sensor'],
    correcta: 1,
    explicacion: 'El programa "grita" por el pin 9, pero ese cable llega a ECHO: el sensor nunca recibe la orden, no hay eco y pulseIn da 0. El pin 9 va a TRIG (g21) y el 10 a ECHO (h22).',
    marcar: ['cableTrig', 'cableEcho'],
  },
  {
    practica: 'a11',
    sintoma: 'Al subir el programa del motor, el Arduino se reinicia o se apaga cada vez que el motor debería arrancar, y el transistor se calienta.',
    modificar(p, { M, MM, hoyo }) {
      p.diodo.rotation.y = Math.PI; // la franja queda del lado del colector
      M.colocarEn(p.diodo, 'anodo', hoyo('c', 25), 2.5 * MM);
    },
    opciones: ['El diodo está al revés: su franja quedó del lado del colector y hace un corto', 'El motor es muy pequeño', 'La resistencia de 1 kΩ sobra'],
    correcta: 0,
    explicacion: 'La franja (cátodo) del diodo va hacia 5V. Al revés, cuando el transistor se prende, la corriente se va directo por el diodo: es un corto. Desconecta el USB y voltéalo.',
    marcar: ['diodo'],
  },
  {
    practica: 'a12',
    sintoma: 'El monitor serie marca temperaturas sin sentido y el sensor LM35 está muy caliente al tocarlo.',
    modificar(p, { M, MM, hoyo }) {
      p.sensor.rotation.y = Math.PI; // cara plana hacia atrás: las patitas quedan al revés
      M.colocarEn(p.sensor, 'VS', hoyo('e', 22), 3 * MM);
    },
    opciones: ['El LM35 está al revés: la cara plana mira hacia atrás y sus patitas + y − quedaron intercambiadas', 'El cuarto está muy caliente', 'Falta un delay más largo'],
    correcta: 0,
    explicacion: 'Con la cara plana hacia ti, las patitas son +, salida y −. Al revés, el − recibe 5 V y el sensor se calienta. ¡Desconecta el USB de inmediato!',
    marcar: ['sensor'],
  },
  {
    practica: 'a15',
    sintoma: 'Sin tocar el FSR, los números del monitor serie brincan sin control y a veces se prenden LEDs solos.',
    modificar(p) { delete p.r10k; },
    opciones: ['El FSR está al revés', 'Falta la resistencia de 10 kΩ que une A0 con GND: sin ella, A0 queda "al aire"', 'Los LEDs son de otro color'],
    correcta: 1,
    explicacion: 'Sin tocarlo, el FSR casi no conduce. Sin la resistencia a GND, A0 no está unido a nada firme y lee "ruido". El FSR y la resistencia forman el divisor de voltaje, como en A6.',
    marcar: ['sensor', 'cableGndFsr'],
  },
  {
    practica: 'a17',
    sintoma: 'La cuenta regresiva y "Alarma lista" salen bien, pero la alarma casi nunca suena aunque pases la mano, y a veces suena sola.',
    modificar(p, { M, MM, hoyo, pinUno }) { p.cable5v = M.cable(pinUno('3.3V'), hoyo('f', 24), 'rojo', { altura: 22 * MM }); },
    opciones: ['El LED está al revés', 'El VCC del sensor está conectado a 3.3V: el HC-SR501 necesita por lo menos 4.5 V, así que no trabaja bien', 'Falta la resistencia del buzzer'],
    correcta: 1,
    explicacion: 'El cable rojo sale del pin 3.3V y no del 5V. Con menos de 4.5 V, el HC-SR501 no tiene el voltaje que necesita y se porta de forma rara. Pásalo al pin 5V.',
    marcar: ['cable5v', 'pir'],
  },
  {
    practica: 'a18',
    sintoma: 'La luz de la pantalla se prende, el contraste está bien ajustado y la dirección es la correcta, pero solo se ven cuadritos en la fila de arriba.',
    modificar(p, { M, MM, pinUno }) {
      const sda = p.lcd.userData.pines.SDA.clone().applyMatrix4(p.lcd.matrix);
      const scl = p.lcd.userData.pines.SCL.clone().applyMatrix4(p.lcd.matrix);
      p.lcdSda = M.cable(sda, pinUno('A5'), 'azul', { altura: 16 * MM });
      p.lcdScl = M.cable(scl, pinUno('A4'), 'verde', { altura: 20 * MM });
    },
    opciones: ['El LM35 está al revés', 'SDA y SCL están cambiados: SDA debe ir a A4 y SCL a A5', 'Falta un delay en el setup'],
    correcta: 1,
    explicacion: 'Por SDA viajan los datos y por SCL el "reloj" que marca el paso. Si se cambian, el Arduino no puede hablar con el módulo y la pantalla se queda sin iniciar (cuadritos arriba). No se daña: solo cambia los dos cables.',
    marcar: ['lcdSda', 'lcdScl'],
  },
  {
    practica: 'a19',
    sintoma: 'Al empujar la palanca a la derecha, el cuadro baja a la otra fila; y al empujarla hacia arriba, el cuadro camina de lado.',
    modificar(p, { M, MM, pinUno }) {
      const vrx = p.joy.userData.pines.VRx.clone().applyMatrix4(p.joy.matrix);
      const vry = p.joy.userData.pines.VRy.clone().applyMatrix4(p.joy.matrix);
      p.joyX = M.cable(vrx, pinUno('A1'), 'amarillo', { altura: 30 * MM });
      p.joyY = M.cable(vry, pinUno('A0'), 'naranja', { altura: 26 * MM });
    },
    opciones: ['El joystick está descompuesto', 'Los cables de VRx y VRy están cambiados: VRx debe ir a A0 y VRy a A1', 'Falta la resistencia del botón'],
    correcta: 1,
    explicacion: 'El cable amarillo (VRx, izquierda–derecha) llega a A1 y el naranja (VRy, arriba–abajo) a A0. El programa lee el eje X en A0, así que los ejes quedan cruzados. Intercambia los dos cables (o los pines en el programa).',
    marcar: ['joyX', 'joyY'],
  },
  {
    practica: 'a20',
    sintoma: 'El monitor serie dice "Listo: apunta el control al receptor", pero al presionar las teclas no sale ningún código y los LEDs no cambian. El LED de la plaquita del receptor sí parpadea.',
    modificar(p, { M, MM, hoyo, pinUno }) { p.cableS = M.cable(pinUno('D3'), hoyo('f', 27), 'blanco', { altura: 30 * MM }); },
    opciones: ['El receptor está descompuesto', 'La señal S del receptor está conectada al pin 3, pero el programa escucha el pin 2', 'Los LEDs están al revés'],
    correcta: 1,
    explicacion: 'El receptor sí recibe (por eso parpadea su LED), pero su señal llega al pin 3 y IrReceiver.begin escucha el pin 2 (RECEPTOR = 2). Pasa el cable blanco al pin 2.',
    marcar: ['cableS', 'receptor'],
  },
  {
    practica: 'a21',
    sintoma: 'Con la clave correcta, el monitor dice "Clave correcta: abierto", suenan los dos tonos y el LED rojo se apaga, pero el LED verde nunca prende.',
    modificar(p, { M, MM, hoyo }) {
      p.ledVerde.rotation.y = 0; // la patita larga queda del lado de GND
      M.colocarEn(p.ledVerde, 'anodo', hoyo('e', 7), 3 * MM);
    },
    opciones: ['La clave del programa está mal', 'El LED verde está al revés: su patita larga quedó en la columna que va a GND', 'Falta la resistencia del buzzer'],
    correcta: 1,
    explicacion: 'El programa sí manda HIGH al pin 11, pero el LED verde quedó volteado y no deja pasar la corriente. Su patita larga (+) debe ir del lado de la resistencia. No se daña: solo hay que voltearlo.',
    marcar: ['ledVerde'],
  },
  {
    practica: 'a22',
    sintoma: 'Al conectar las pilas el motor gira solo, sin presionar el botón. Al presionarlo se oye el clic… y el motor se para.',
    modificar(p, { THREE, M, MM }) {
      const borne = p.relevador.userData.pines.NC.clone().applyMatrix4(p.relevador.matrix);
      const terminal = p.motor.userData.pines.positivo.clone().applyMatrix4(p.motor.matrix);
      p.noMotor = M.cable(terminal, borne, 'rojo', { altura: 18 * MM, entradaHasta: new THREE.Vector3(0, 0, -1) });
    },
    opciones: ['El botón está descompuesto', 'El motor está en el tornillo NC (normalmente cerrado) y no en el NO: funciona al revés', 'Faltan pilas'],
    correcta: 1,
    explicacion: 'NC está unido con COM mientras el relevador está suelto: por eso el motor gira desde el principio y se para cuando el relevador se pega. Pasa el cable rojo del motor al tornillo NO.',
    marcar: ['noMotor', 'relevador'],
  },
  {
    practica: 'r1',
    sintoma: 'El monitor serie dice "Adelante, lento" y luego "Adelante, rapido", pero el motor gira igual de rápido las dos veces (y hacia atrás también va a toda velocidad).',
    modificar() { /* el circuito es el mismo; el cambio está en ajustar() */ },
    ajustar(p) { p.puente.userData.setPuente('ENA', true); },
    opciones: ['Las pilas están nuevas y por eso va rápido', 'El puente (jumper) de ENA sigue puesto: ENA queda siempre en 5 V y el PWM del pin 5 no sirve', 'IN1 e IN2 están al revés'],
    correcta: 1,
    explicacion: 'Con el puente puesto, ENA está unido a 5 V todo el tiempo: el motor siempre recibe toda la fuerza. Además el pin 5 queda unido a 5 V y, cada vez que intenta ponerse en LOW, se fuerza y puede dañarse. Quita el puente de ENA antes de conectar el cable del pin 5.',
    marcar: ['puente', 'cableEna'],
  },
  {
    practica: 'r2',
    sintoma: 'El monitor serie dice "Adelante", pero el carrito gira en su lugar hacia la derecha. Con "Atras" gira hacia la izquierda.',
    enfoque: ['chasis', 'motorIzq', 'motorDer', 'puente'], // sin la pista de 1 m, para ver el carrito de cerca
    modificar(p, { M, MM }) {
      // Los cables del motor derecho, cruzados: + a OUT4 y − a OUT3.
      const en = (o, n) => o.userData.pines[n].clone().applyMatrix4(o.matrix);
      const entra = (n) => p.puente.userData.entrada[n].clone().applyQuaternion(p.puente.quaternion);
      p.derA = M.cable(en(p.motorDer, 'positivo'), en(p.puente, 'OUT4'), 'rojo', { altura: 22 * MM, entradaHasta: entra('OUT4') });
      p.derB = M.cable(en(p.motorDer, 'negativo'), en(p.puente, 'OUT3'), 'negro', { altura: 18 * MM, entradaHasta: entra('OUT3') });
    },
    opciones: ['La pila de 9 V está baja', 'Los 2 cables del motor derecho están al revés en OUT3 y OUT4: esa llanta gira hacia atrás', 'Falta el GND entre el Arduino y el módulo'],
    correcta: 1,
    explicacion: 'Con adelante() la llanta izquierda va hacia adelante, pero la derecha gira al revés: el carrito da vueltas en su lugar. Intercambia los 2 cables del motor derecho (rojo a OUT3 y negro a OUT4). También se podría arreglar cambiando HIGH y LOW en motorDerecho(), pero lo limpio es que el cableado coincida con el programa.',
    marcar: ['derA', 'derB', 'motorDer'],
  },
  {
    practica: 'r3',
    sintoma: 'El carrito avanza y choca contra las cajas sin detenerse. El monitor serie dice 400 todo el tiempo.',
    enfoque: ['chasis', 'puente', 'sensor', 'uno'],
    modificar(p, { THREE, M, MM, pinUno }) {
      // TRIG y ECHO cruzados: TRIG al pin 11 y ECHO al pin 12.
      const en = (n) => p.sensor.userData.pines[n].clone().applyMatrix4(p.sensor.matrix);
      const arriba = new THREE.Vector3(0, 1, 0);
      p.cableTrig = M.cable(pinUno('D11'), en('TRIG'), 'verde', { altura: 26 * MM, entradaHasta: arriba });
      p.cableEcho = M.cable(pinUno('D12'), en('ECHO'), 'azul', { altura: 22 * MM, entradaHasta: arriba });
    },
    opciones: ['El sensor necesita pilas nuevas', 'Los cables de TRIG y ECHO están cruzados: la orden de medir sale por el pin 12 pero llega al ECHO, y el Arduino escucha el eco en el pin 11, donde no llega nada', 'CERCA debería ser 400'],
    correcta: 1,
    explicacion: 'Con los cables cruzados el sensor nunca recibe la orden de medir, pulseIn se rinde a los 30 ms y da 0, y medirDistancia() regresa 400: el carrito cree que el camino está libre. Pon TRIG en el pin 12 y ECHO en el 11 (o cambia los números en el programa).',
    marcar: ['cableTrig', 'cableEcho', 'sensor'],
  },
  {
    practica: 'r4',
    sintoma: 'En cuanto un sensor toca la cinta, el carrito gira hacia el lado contrario y se sale de la pista.',
    enfoque: ['chasis', 'puente', 'uno', 'sensorIzq', 'sensorDer'],
    modificar(p, { M, MM, pinUno }) {
      // OUT cruzados: el sensor izquierdo al pin 3 y el derecho al pin 2.
      const en = (o, n) => o.userData.pines[n].clone().applyMatrix4(o.matrix);
      p.outIzq = M.cable(pinUno('D3'), en(p.sensorIzq, 'OUT'), 'amarillo', { altura: 34 * MM });
      p.outDer = M.cable(pinUno('D2'), en(p.sensorDer, 'OUT'), 'verde', { altura: 30 * MM });
    },
    opciones: ['El sensor izquierdo quedó conectado al pin 3 y el derecho al pin 2: el programa cree que la línea está del otro lado', 'Falta calibrar el tornillito azul de los sensores', 'La cinta es muy ancha'],
    correcta: 0,
    explicacion: 'Con los cables de OUT cruzados, cuando el sensor izquierdo ve la línea el programa lee el pin 3 ("derecho") y gira a la derecha: se aleja de la línea en vez de regresar. Pon el OUT izquierdo en el pin 2 y el derecho en el 3 (o cambia los números en el programa).',
    marcar: ['outIzq', 'outDer'],
  },
];
