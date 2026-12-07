// Práctica A12: sensor de temperatura LM35
// LM35 con la cara plana hacia ti: + a 5V, salida a A0, - a GND.
// LED en el pin 13 con resistencia de 220 ohms.

const int SENSOR = A0;
const int LED = 13;
const float LIMITE = 30.0;  // grados: arriba de esto, "hace calor"

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);  // para ver la temperatura
}

void loop() {
  int lectura = analogRead(SENSOR);  // de 0 a 1023
  float voltaje = lectura * 5.0 / 1024.0;  // en volts
  float temperatura = voltaje * 100.0;  // 10 mV por grado

  Serial.print("Lectura: ");
  Serial.print(lectura);
  Serial.print("  Temperatura: ");
  Serial.print(temperatura, 1);  // con 1 decimal
  Serial.println(" C");

  if (temperatura > LIMITE) {  // ¿hace calor?
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
  delay(500);  // 2 lecturas por segundo
}

// Si usas un TMP36 en vez del LM35, cambia la fórmula por:
// float temperatura = (voltaje - 0.5) * 100.0;
