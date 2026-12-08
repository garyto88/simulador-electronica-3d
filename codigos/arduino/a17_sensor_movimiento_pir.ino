// Práctica A17: alarma con sensor de movimiento PIR
// PIR HC-SR501: VCC a 5V, OUT al pin 2, GND a GND.
// LED rojo con 220 ohms en el pin 12. Buzzer con 220 ohms en el pin 8.

const int PIR = 2;
const int LED = 12;
const int BUZZER = 8;

int anterior = LOW;  // cómo estaba el sensor la vuelta pasada

void setup() {
  pinMode(PIR, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);

  Serial.println("Calentando el sensor. No te muevas frente a él...");
  for (int i = 30; i > 0; i--) {
    Serial.println(i);
    delay(1000);
  }
  Serial.println("Alarma lista");
}

void loop() {
  int movimiento = digitalRead(PIR);

  if (movimiento != anterior) {  // ¿cambió desde la vuelta pasada?
    if (movimiento == HIGH) {
      Serial.println("¡Movimiento detectado!");
    } else {
      Serial.println("Todo tranquilo");
    }
    anterior = movimiento;  // lo guardamos para la próxima vuelta
  }

  if (movimiento == HIGH) {  // la alarma: LED y pitido
    digitalWrite(LED, HIGH);
    tone(BUZZER, 2000);
    delay(150);
    digitalWrite(LED, LOW);
    noTone(BUZZER);
    delay(150);
  } else {
    digitalWrite(LED, LOW);
    noTone(BUZZER);
    delay(50);  // vuelve a revisar 20 veces por segundo
  }
}
