// Práctica E1: parpadeo de LED con ESP32
// LED azul de la placa en el GPIO 2. LED rojo en el GPIO 4 con resistencia de 220 ohms.

const int LED_AZUL = 2;  // el LED que ya trae la placa
const int LED_ROJO = 4;  // el LED de la protoboard (pin D4)

void setup() {
  pinMode(LED_AZUL, OUTPUT);
  pinMode(LED_ROJO, OUTPUT);
  Serial.begin(115200);  // el ESP32 usa 115200 baudios
}

void loop() {
  digitalWrite(LED_AZUL, HIGH);  // HIGH en el ESP32 = 3.3 V
  digitalWrite(LED_ROJO, LOW);
  Serial.println("Azul");
  delay(500);

  digitalWrite(LED_AZUL, LOW);
  digitalWrite(LED_ROJO, HIGH);
  Serial.println("Rojo");
  delay(500);
}
