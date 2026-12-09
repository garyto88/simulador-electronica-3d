// Práctica E11: enviar la temperatura y la humedad a internet (ThingSpeak)
// DHT11: S al GPIO 4, + a 3V3 y - a GND. Biblioteca "DHT sensor library" de Adafruit.

#include <WiFi.h>
#include <HTTPClient.h>
#include <DHT.h>

const char* NOMBRE_RED = "MiCasa";       // tu red WiFi (2.4 GHz)
const char* CLAVE = "clave1234";         // su contraseña
const char* CLAVE_API = "ABCD1234EFGH5678";  // la Write API Key de tu canal

DHT dht(4, DHT11);

void setup() {
  Serial.begin(115200);
  dht.begin();
  WiFi.begin(NOMBRE_RED, CLAVE);
  Serial.print("Conectando");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(" listo");
}

void loop() {
  float temperatura = dht.readTemperature();
  float humedad = dht.readHumidity();

  if (isnan(temperatura) || isnan(humedad)) {
    Serial.println("No se pudo leer el sensor");
  } else if (WiFi.status() == WL_CONNECTED) {
    String url = "http://api.thingspeak.com/update?api_key=";
    url += CLAVE_API;
    url += "&field1=";
    url += String(temperatura);
    url += "&field2=";
    url += String(humedad);

    HTTPClient http;
    http.begin(url);
    int codigo = http.GET();
    if (codigo == 200) {
      String respuesta = http.getString();
      if (respuesta == "0") {
        Serial.println("No se guardo: revisa la clave y espera 15 s entre datos");
      } else {
        Serial.print("Registro guardado: ");
        Serial.println(respuesta);
      }
    } else {
      Serial.print("Error al enviar, codigo ");
      Serial.println(codigo);
    }
    http.end();
  }
  delay(20000);  // 20 segundos: el plan gratuito acepta un dato cada 15 s
}
