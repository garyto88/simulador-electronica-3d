// Práctica A14: planta inteligente
// Sensor de humedad capacitivo: AOUT a A0, VCC a 5V, GND a GND.
// Pantalla OLED I2C: SDA a A4, SCL a A5, VCC a 5V, GND a GND.
// Bibliotecas: "Adafruit SSD1306" (con "Adafruit GFX").

#include <Wire.h>              // comunicación I2C
#include <Adafruit_GFX.h>      // letras y figuras
#include <Adafruit_SSD1306.h>  // la pantalla OLED

Adafruit_SSD1306 pantalla(128, 64, &Wire, -1);  // 128 x 64 pixeles

const int SENSOR = A0;
const int SECO = 520;    // lectura con la tierra seca (calibra)
const int MOJADO = 280;  // lectura con la tierra recién regada
const int MINIMO = 30;   // abajo de este porcentaje hay que regar

void setup() {
  Serial.begin(9600);  // para calibrar
  if (!pantalla.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {  // 0x3C = su dirección I2C
    Serial.println(F("No encuentro la pantalla. Revisa SDA (A4) y SCL (A5)."));
    while (true) { }  // se queda aquí para siempre
  }
  pantalla.setTextColor(SSD1306_WHITE);
}

void loop() {
  int lectura = analogRead(SENSOR);
  int humedad = map(lectura, SECO, MOJADO, 0, 100);  // a porcentaje
  humedad = constrain(humedad, 0, 100);  // que no se salga de 0 a 100

  Serial.print(F("Lectura: "));
  Serial.print(lectura);
  Serial.print(F("  Humedad: "));
  Serial.print(humedad);
  Serial.println(F(" %"));

  pantalla.clearDisplay();
  pantalla.setTextSize(1);
  pantalla.setCursor(0, 0);
  pantalla.println(F("Mi planta"));
  pantalla.drawLine(0, 10, 127, 10, SSD1306_WHITE);

  pantalla.setTextSize(3);  // número grande
  pantalla.setCursor(0, 16);
  pantalla.print(humedad);
  pantalla.println(F("%"));

  pantalla.setTextSize(1);
  pantalla.setCursor(0, 44);
  if (humedad < MINIMO) {
    pantalla.println(F("Riegame, por favor!"));
  } else {
    pantalla.println(F("Estoy bien :)"));
  }

  // Barra: el marco y el relleno según la humedad
  pantalla.drawRect(0, 54, 128, 10, SSD1306_WHITE);
  pantalla.fillRect(0, 54, map(humedad, 0, 100, 0, 128), 10, SSD1306_WHITE);
  pantalla.display();  // ahora sí se ve
  delay(1000);
}
