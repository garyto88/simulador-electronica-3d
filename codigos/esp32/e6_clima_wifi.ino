// Práctica E6: estación del clima por WiFi
// El ESP32 se conecta a la red WiFi de tu casa y muestra la temperatura
// y la humedad del DHT11 en una página web que se actualiza sola.
// Módulo DHT11: S al GPIO 4, + a 3V3 y − a GND.
// Biblioteca: "DHT sensor library" de Adafruit.

#include <WiFi.h>
#include <WebServer.h>
#include <DHT.h>

const char* NOMBRE_RED = "MiCasa";  // el nombre de la red de tu casa
const char* CLAVE = "clave1234";    // la contraseña de esa red

WebServer servidor(80);
DHT dht(4, DHT11);  // el DHT11 en el GPIO 4

void mandarPagina() {
  float temperatura = dht.readTemperature();
  float humedad = dht.readHumidity();

  String html = "<!DOCTYPE html><html><head><meta charset='utf-8'>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += "<meta http-equiv='refresh' content='5'>";  // se vuelve a pedir cada 5 s
  html += "<style>body{font-family:sans-serif; text-align:center}";
  html += ".dato{font-size:48px; font-weight:bold; margin:0}</style>";
  html += "</head><body>";
  html += "<h1>Estación del clima</h1>";
  if (isnan(temperatura) || isnan(humedad)) {
    html += "<p>No se pudo leer el sensor</p>";
  } else {
    html += "<p>Temperatura</p>";
    html += "<p class='dato'>" + String(temperatura, 0) + " °C</p>";
    html += "<p>Humedad</p>";
    html += "<p class='dato'>" + String(humedad, 0) + " %</p>";
  }
  html += "<p>Se actualiza cada 5 segundos</p>";
  html += "</body></html>";
  servidor.send(200, "text/html", html);
}

void setup() {
  Serial.begin(115200);
  dht.begin();

  WiFi.begin(NOMBRE_RED, CLAVE);  // conectarse a la red de la casa
  Serial.print("Conectando a ");
  Serial.println(NOMBRE_RED);
  while (WiFi.status() != WL_CONNECTED) {  // mientras NO esté conectado…
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  Serial.print("Conectado. Abre en tu celular: http://");
  Serial.println(WiFi.localIP());

  servidor.on("/", mandarPagina);
  servidor.begin();
}

void loop() {
  servidor.handleClient();
  delay(2);
}
