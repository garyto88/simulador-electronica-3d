// Práctica A13: motor paso a paso 28BYJ-48 con driver ULN2003
// IN1 a pin 8, IN2 a pin 9, IN3 a pin 10, IN4 a pin 11.
// - del driver a GND y + del driver a 5V.

#include <Stepper.h>  // biblioteca para motores paso a paso

const int PASOS_POR_VUELTA = 2048;  // el 28BYJ-48 da 2048 pasos por vuelta

// Ojo: el orden es IN1, IN3, IN2, IN4 (pines 8, 10, 9, 11)
Stepper motor(PASOS_POR_VUELTA, 8, 10, 9, 11);

void setup() {
  motor.setSpeed(10);  // 10 vueltas por minuto (máximo unas 15)
  Serial.begin(9600);
}

void loop() {
  Serial.println("Una vuelta completa");
  motor.step(PASOS_POR_VUELTA);  // 2048 pasos = 360 grados
  delay(1000);

  for (int i = 1; i <= 4; i++) {  // 4 veces
    Serial.print("Cuarto de vuelta de regreso: ");
    Serial.println(i);
    motor.step(-PASOS_POR_VUELTA / 4);  // -512 pasos = 90 grados al revés
    delay(500);
  }
  delay(1000);
}
