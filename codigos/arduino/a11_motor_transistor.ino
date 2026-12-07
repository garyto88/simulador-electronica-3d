// Práctica A11: motor de CD con transistor
// Pin 9 → resistencia de 1 kΩ → base del TIP120. Emisor a GND.
// Motor entre 5V y el colector. Diodo 1N4007 en paralelo con el motor (franja hacia 5V).

const int MOTOR = 9;  // pin con ~ (PWM) que va a la base

void setup() {
  pinMode(MOTOR, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Lento");
  analogWrite(MOTOR, 120);  // casi la mitad
  delay(2000);

  Serial.println("Rapido");
  analogWrite(MOTOR, 255);  // a toda velocidad
  delay(2000);

  Serial.println("Apagado");
  analogWrite(MOTOR, 0);    // se detiene
  delay(2000);
}
