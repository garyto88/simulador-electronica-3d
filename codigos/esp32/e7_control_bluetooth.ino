// Práctica E7: control por Bluetooth
// Prende y apaga un LED desde un celular Android con la app gratuita
// "Serial Bluetooth Terminal": la letra P prende y la letra A apaga.
// LED rojo en el GPIO 23 con resistencia de 220 ohms.

#include <BluetoothSerial.h>  // Bluetooth como si fuera un monitor serie

BluetoothSerial SerialBT;  // el Bluetooth del ESP32
const int LED = 23;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
  SerialBT.begin("ESP32-Equipo1");  // el nombre que verás en el celular
  Serial.println("Bluetooth listo. Busca ESP32-Equipo1 en tu celular.");
}

void loop() {
  if (SerialBT.available()) {  // ¿llegó algo del celular?
    char letra = SerialBT.read();  // lee una letra

    if (letra == 'P' || letra == 'p') {
      digitalWrite(LED, HIGH);
      SerialBT.println("LED prendido");  // le contesta al celular
      Serial.println("Recibí P: LED prendido");
    } else if (letra == 'A' || letra == 'a') {
      digitalWrite(LED, LOW);
      SerialBT.println("LED apagado");
      Serial.println("Recibí A: LED apagado");
    } else if (letra != '\r' && letra != '\n') {  // ignora el "Enter"
      SerialBT.println("No entiendo. Manda P o A.");
    }
  }
  delay(20);
}
