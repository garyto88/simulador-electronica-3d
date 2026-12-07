// Práctica A7: mover un servomotor
// Servo SG90: café a GND, rojo a 5V y naranja (señal) al pin 9.

#include <Servo.h>  // biblioteca para controlar servos

Servo brazo;  // un servo llamado "brazo"

void setup() {
  brazo.attach(9);  // la señal está en el pin 9
}

void loop() {
  brazo.write(0);    // gira a 0 grados
  delay(1000);
  brazo.write(90);   // al centro
  delay(1000);
  brazo.write(180);  // al otro extremo
  delay(1000);

  // De regreso, despacio: de 180 a 0, de 1 en 1 grado
  for (int angulo = 180; angulo >= 0; angulo--) {
    brazo.write(angulo);
    delay(15);
  }
  delay(1000);
}
