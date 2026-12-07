// ==========================================================
// Lista de prácticas para arduino.html y esp32.html.
// Cuando una práctica esté terminada, cambia `listo` a true.
// ==========================================================

export const PRACTICAS = {
  arduino: [
    { id: 'a1', numero: 'A1', titulo: 'Encender y apagar un LED', resumen: 'Tu primer programa: el LED parpadea cada segundo.', listo: true },
    { id: 'a2', numero: 'A2', titulo: 'Semáforo', resumen: 'Tres LEDs que cambian como un semáforo de verdad.', listo: true },
    { id: 'a3', numero: 'A3', titulo: 'Botón que enciende un LED', resumen: 'Lee un botón con digitalRead y decide con if.', listo: true },
    { id: 'a4', numero: 'A4', titulo: 'Potenciómetro y brillo de un LED', resumen: 'Gira la perilla y el LED brilla más o menos (PWM).', listo: true },
    { id: 'a5', numero: 'A5', titulo: 'Alarma con buzzer', resumen: 'Una sirena de dos tonos que suena al presionar un botón.', listo: true },
    { id: 'a6', numero: 'A6', titulo: 'Luz automática con LDR', resumen: 'Un LED que se prende solo cuando oscurece.', listo: false },
    { id: 'a7', numero: 'A7', titulo: 'Mover un servomotor', resumen: 'Mueve el brazo del servo a los ángulos que quieras.', listo: false },
    { id: 'a8', numero: 'A8', titulo: 'Medir distancia con sensor ultrasónico', resumen: 'Mide en centímetros con el HC-SR04.', listo: false },
  ],
  esp32: [],
};
