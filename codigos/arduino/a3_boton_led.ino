// Práctica A3: botón que enciende un LED
// Botón entre el pin 2 y GND. LED en el pin 13 con resistencia de 220 ohms.

const int BOTON = 2;
const int LED = 13;

void setup() {
  pinMode(BOTON, INPUT_PULLUP);  // entrada con resistencia interna
  pinMode(LED, OUTPUT);
  Serial.begin(9600);  // para mandar mensajes a la computadora
}

void loop() {
  int estado = digitalRead(BOTON);  // HIGH = suelto, LOW = presionado

  if (estado == LOW) {  // ¿está presionado?
    digitalWrite(LED, HIGH);
    Serial.println("Presionado");
  } else {
    digitalWrite(LED, LOW);
    Serial.println("Suelto");
  }
  delay(100);  // 10 lecturas por segundo
}
