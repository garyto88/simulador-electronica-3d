// Práctica A6: luz automática con LDR
// LDR entre 5V y A0; resistencia de 10 kohms entre A0 y GND (divisor de voltaje).
// LED en el pin 13 con resistencia de 220 ohms.

const int LDR = A0;
const int LED = 13;
const int UMBRAL = 400;  // abajo de este número = "está oscuro"

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);  // para ver cuánta luz hay
}

void loop() {
  int luz = analogRead(LDR);  // más luz = número más alto
  Serial.print("Luz: ");
  Serial.println(luz);

  if (luz < UMBRAL) {  // ¿está oscuro?
    digitalWrite(LED, HIGH);  // prende la luz
  } else {
    digitalWrite(LED, LOW);   // hay luz: apágala
  }
  delay(200);  // 5 lecturas por segundo
}
