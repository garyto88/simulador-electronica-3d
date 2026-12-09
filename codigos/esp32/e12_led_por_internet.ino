// Práctica E12: controlar un LED desde el celular por internet (ThingSpeak)
// LED rojo con 220 ohms en el GPIO 4. El LED azul de la placa (GPIO 2) prende al conectarse.

#include <WiFi.h>
#include <HTTPClient.h>

const char* NOMBRE_RED = "MiCasa";
const char* CLAVE = "clave1234";
const char* CANAL = "1234567";                 // el número de tu canal "Control del LED"
const char* CLAVE_LECTURA = "QRST5678UVWX9012";  // su Read API Key

const int LED = 4;
String ordenAnterior = "";  // para avisar solo cuando la orden cambia

void setup() {
  pinMode(LED, OUTPUT);
  pinMode(2, OUTPUT);  // LED azul de la placa
  Serial.begin(115200);
  WiFi.begin(NOMBRE_RED, CLAVE);
  Serial.print("Conectando");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println(" listo");
  digitalWrite(2, HIGH);  // azul prendido = conectado
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    String url = "http://api.thingspeak.com/channels/";
    url += CANAL;
    url += "/fields/1/last.txt?api_key=";
    url += CLAVE_LECTURA;

    HTTPClient http;
    http.begin(url);
    int codigo = http.GET();
    if (codigo == 200) {
      String orden = http.getString();
      orden.trim();
      if (orden == "1") {
        digitalWrite(LED, HIGH);
      } else {
        digitalWrite(LED, LOW);
      }
      if (orden != ordenAnterior) {
        Serial.print("Nueva orden: ");
        Serial.println(orden);
        ordenAnterior = orden;
      }
    } else {
      Serial.print("Error al leer, codigo ");
      Serial.println(codigo);
    }
    http.end();
  }
  delay(5000);  // pregunta cada 5 segundos
}
