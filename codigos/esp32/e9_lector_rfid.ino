// Práctica E9: lector de tarjetas RFID RC522
// Lector: SDA al GPIO 5, SCK al 18, MOSI al 23, MISO al 19, RST al 22, 3.3V y GND.
// LED verde en el GPIO 26 y LED rojo en el GPIO 27, cada uno con 220 ohms.
// Biblioteca: "MFRC522" (de GithubCommunity).

#include <SPI.h>      // comunicación SPI (la usa el lector)
#include <MFRC522.h>  // el lector RC522

const int PIN_SDA = 5;    // también se llama SS
const int PIN_RST = 22;   // para reiniciar el lector
const int LED_VERDE = 26;
const int LED_ROJO = 27;

MFRC522 lector(PIN_SDA, PIN_RST);

String TARJETA_PERMITIDA = "A3 5F 12 9C";  // cámbiala por el número de tu tarjeta

void setup() {
  Serial.begin(115200);
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_ROJO, OUTPUT);
  SPI.begin();         // SCK = 18, MISO = 19, MOSI = 23
  lector.PCD_Init();   // prepara el lector
  Serial.println("Acerca una tarjeta al lector...");
}

void loop() {
  if (!lector.PICC_IsNewCardPresent()) return;  // ¿hay una tarjeta nueva?
  if (!lector.PICC_ReadCardSerial()) return;    // ¿se pudo leer su número?

  String uid = "";
  for (byte i = 0; i < lector.uid.size; i++) {
    if (lector.uid.uidByte[i] < 0x10) uid += "0";  // siempre 2 cifras
    uid += String(lector.uid.uidByte[i], HEX);
    if (i < lector.uid.size - 1) uid += " ";       // espacio entre pedazos
  }
  uid.toUpperCase();  // a5 → A5
  Serial.print("Tarjeta: ");
  Serial.println(uid);

  if (uid == TARJETA_PERMITIDA) {
    Serial.println("Acceso permitido");
    digitalWrite(LED_VERDE, HIGH);
  } else {
    Serial.println("Acceso negado");
    digitalWrite(LED_ROJO, HIGH);
  }
  delay(2000);
  digitalWrite(LED_VERDE, LOW);
  digitalWrite(LED_ROJO, LOW);
  lector.PICC_HaltA();  // "duerme" la tarjeta: no la vuelve a leer hasta que la alejes
}
