// Práctica E3: temperatura y humedad con DHT11
// Módulo DHT11: S al GPIO 4, + a 3V3 y − a GND.
// Biblioteca: "DHT sensor library" de Adafruit.

#include <DHT.h>

const int PIN_DHT = 4;  // la S del módulo va al GPIO 4
DHT dht(PIN_DHT, DHT11);  // un sensor DHT11 en ese pin

void setup() {
  Serial.begin(115200);
  dht.begin();  // arranca el sensor
}

void loop() {
  delay(2000);  // el DHT11 es lento: una medida cada 2 segundos

  float humedad = dht.readHumidity();         // en %
  float temperatura = dht.readTemperature();  // en °C

  if (isnan(humedad) || isnan(temperatura)) {  // ¿falló la lectura?
    Serial.println("No se pudo leer el DHT11. Revisa los cables.");
    return;  // vuelve a empezar el loop
  }

  Serial.print("Temperatura: ");
  Serial.print(temperatura);
  Serial.print(" °C   Humedad: ");
  Serial.print(humedad);
  Serial.println(" %");
}
