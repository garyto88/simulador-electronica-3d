// Práctica A1: encender y apagar un LED
// El LED está en el pin 13 con una resistencia de 220 ohms.

const int LED = 13;  // el pin donde está el LED

void setup() {
  pinMode(LED, OUTPUT);  // el pin 13 será salida
}

void loop() {
  digitalWrite(LED, HIGH);  // enciende el LED
  delay(1000);              // espera 1 segundo
  digitalWrite(LED, LOW);   // apaga el LED
  delay(1000);              // espera otro segundo
}
