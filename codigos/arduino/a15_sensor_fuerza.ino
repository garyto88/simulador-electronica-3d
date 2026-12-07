// Práctica A15: sensor de fuerza (FSR) y 3 LEDs
// FSR entre 5V y A0; resistencia de 10 kohms entre A0 y GND.
// LEDs con resistencia de 220 ohms: verde en 5, amarillo en 6, rojo en 7.

const int FSR = A0;
const int VERDE = 5;
const int AMARILLO = 6;
const int ROJO = 7;

const int TOQUE = 100;   // más que esto: prende el verde
const int MEDIO = 400;   // más que esto: también el amarillo
const int FUERTE = 700;  // más que esto: también el rojo

void setup() {
  pinMode(VERDE, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(ROJO, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int fuerza = analogRead(FSR);  // 0 = nadie lo toca
  Serial.print("Fuerza: ");
  Serial.println(fuerza);

  if (fuerza > TOQUE) {
    digitalWrite(VERDE, HIGH);
  } else {
    digitalWrite(VERDE, LOW);
  }

  if (fuerza > MEDIO) {
    digitalWrite(AMARILLO, HIGH);
  } else {
    digitalWrite(AMARILLO, LOW);
  }

  if (fuerza > FUERTE) {
    digitalWrite(ROJO, HIGH);
  } else {
    digitalWrite(ROJO, LOW);
  }
  delay(100);  // 10 lecturas por segundo
}
