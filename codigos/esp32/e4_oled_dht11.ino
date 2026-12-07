// Práctica E4: pantalla OLED con la temperatura y la humedad
// OLED I2C: SDA al GPIO 21 y SCL al GPIO 22. DHT11: S al GPIO 4.
// Bibliotecas: "Adafruit SSD1306" (con "Adafruit GFX") y "DHT sensor library".

#include <Wire.h>              // comunicación I2C
#include <Adafruit_GFX.h>      // letras y figuras
#include <Adafruit_SSD1306.h>  // la pantalla OLED
#include <DHT.h>

Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);  // 128 × 64 pixeles
DHT dht(4, DHT11);

void setup() {
  Serial.begin(115200);
  dht.begin();
  if (!pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {  // 0x3C = su dirección I2C
    Serial.println("No encuentro la pantalla. Revisa SDA (21) y SCL (22).");
    while (true) { }  // se queda aquí para siempre
  }
  pantalla.clearDisplay();  // borra todo
  pantalla.setTextColor(SSD1306_WHITE);
  pantalla.setTextSize(3);  // letra grande
  pantalla.setCursor(20, 20);  // x = 20, y = 20
  pantalla.println("Hola!");
  pantalla.display();  // ahora sí se ve
  delay(2000);
}

void loop() {
  float temperatura = dht.readTemperature();
  float humedad = dht.readHumidity();

  pantalla.clearDisplay();
  pantalla.setTextSize(1);
  pantalla.setCursor(0, 0);
  pantalla.println("Estacion del clima");
  pantalla.drawLine(0, 12, 127, 12, SSD1306_WHITE);  // una raya

  pantalla.setTextSize(2);
  pantalla.setCursor(0, 20);
  if (isnan(temperatura) || isnan(humedad)) {
    pantalla.println("Error DHT");
  } else {
    pantalla.print(temperatura, 0);  // sin decimales
    pantalla.println(" C");
    pantalla.setCursor(0, 42);
    pantalla.print(humedad, 0);
    pantalla.println(" %");
  }
  pantalla.display();
  delay(2000);
}
