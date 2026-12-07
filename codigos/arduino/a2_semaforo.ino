// Práctica A2: semáforo
// Rojo en el pin 12, amarillo en el 11 y verde en el 10 (cada uno con 220 ohms).

const int ROJO = 12;
const int AMARILLO = 11;
const int VERDE = 10;

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(VERDE, OUTPUT);
}

void loop() {
  // 1) Verde: los coches avanzan
  digitalWrite(VERDE, HIGH);
  delay(5000);

  // 2) Verde parpadeando 3 veces: aviso de que va a cambiar
  for (int i = 0; i < 3; i++) {
    digitalWrite(VERDE, LOW);
    delay(500);
    digitalWrite(VERDE, HIGH);
    delay(500);
  }
  digitalWrite(VERDE, LOW);

  // 3) Amarillo: precaución
  digitalWrite(AMARILLO, HIGH);
  delay(2000);
  digitalWrite(AMARILLO, LOW);

  // 4) Rojo: alto total
  digitalWrite(ROJO, HIGH);
  delay(5000);
  digitalWrite(ROJO, LOW);
}
