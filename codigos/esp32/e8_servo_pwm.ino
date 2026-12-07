// Práctica E8: servomotor con PWM
// El ESP32 hace la señal del servo SG90 sin biblioteca, con su PWM (LEDC).
// Servo: café a GND, rojo a VIN (5 V del USB) y naranja (señal) al GPIO 13.

const int SERVO = 13;       // el cable naranja (señal)
const int FRECUENCIA = 50;  // 50 pulsos por segundo: uno cada 20 ms
const int BITS = 16;        // el duty va de 0 a 65535

void moverServo(int angulo) {
  int pulso = map(angulo, 0, 180, 500, 2400);  // en microsegundos
  int duty = pulso * 65535 / 20000;            // parte de los 20 ms
  ledcWrite(SERVO, duty);
  Serial.print("Angulo: ");
  Serial.print(angulo);
  Serial.print("  pulso: ");
  Serial.print(pulso);
  Serial.print(" us  duty: ");
  Serial.println(duty);
}

void setup() {
  Serial.begin(115200);
  ledcAttach(SERVO, FRECUENCIA, BITS);  // PWM de 50 Hz en el GPIO 13
}

void loop() {
  moverServo(0);    // pulso de 0.5 ms
  delay(1000);
  moverServo(90);   // pulso de 1.45 ms
  delay(1000);
  moverServo(180);  // pulso de 2.4 ms
  delay(1000);
}
