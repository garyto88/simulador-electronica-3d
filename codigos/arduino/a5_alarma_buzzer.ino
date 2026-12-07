// Práctica A5: alarma con buzzer
// Botón entre el pin 2 y GND (es el "sensor" de la puerta).
// Buzzer pasivo: + al pin 8 con resistencia de 220 ohms, − a GND.

const int BOTON = 2;
const int BUZZER = 8;
const int LED = 13;  // el LED "L" de la placa

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(LED, OUTPUT);
}

void loop() {
  if (digitalRead(BOTON) == LOW) {  // ¿presionaron el botón?
    tone(BUZZER, 1000);  // nota aguda
    digitalWrite(LED, HIGH);
    delay(250);
    tone(BUZZER, 500);   // nota grave
    digitalWrite(LED, LOW);
    delay(250);
  } else {
    noTone(BUZZER);  // silencio
    digitalWrite(LED, LOW);
  }
}
