// Práctica E5: control por WiFi
// El ESP32 crea su propia red WiFi y una página web con dos botones
// para prender y apagar un LED desde el celular.
// LED rojo en el GPIO 23 con resistencia de 220 ohms.

#include <WiFi.h>       // para crear la red WiFi
#include <WebServer.h>  // para hacer la página web

const char* NOMBRE_RED = "ESP32-Equipo1";  // cambia el número de tu equipo
const char* CLAVE = "12345678";            // mínimo 8 caracteres
const int LED = 23;

WebServer servidor(80);    // servidor web en el puerto 80
bool ledPrendido = false;  // false = apagado

void mandarPagina() {
  String html = "<!DOCTYPE html><html><head><meta charset='utf-8'>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += "<style>body{font-family:sans-serif; text-align:center}";
  html += "a{display:block; margin:20px; padding:20px; font-size:30px; color:white; background:#0b6e4f}</style>";
  html += "</head><body>";
  html += "<h1>LED por WiFi</h1>";
  if (ledPrendido) {
    html += "<p>El LED está PRENDIDO</p>";
  } else {
    html += "<p>El LED está APAGADO</p>";
  }
  html += "<a href='/prender'>Prender</a>";
  html += "<a href='/apagar'>Apagar</a>";
  html += "</body></html>";
  servidor.send(200, "text/html", html);
}

void prender() {
  ledPrendido = true;
  digitalWrite(LED, HIGH);
  Serial.println("Desde el celular: PRENDER");
  mandarPagina();
}

void apagar() {
  ledPrendido = false;
  digitalWrite(LED, LOW);
  Serial.println("Desde el celular: APAGAR");
  mandarPagina();
}

void setup() {
  pinMode(LED, OUTPUT);
  digitalWrite(LED, LOW);
  Serial.begin(115200);

  WiFi.softAP(NOMBRE_RED, CLAVE);  // crea la red WiFi
  Serial.print("Red WiFi: ");
  Serial.println(NOMBRE_RED);
  Serial.print("Abre en tu celular: http://");
  Serial.println(WiFi.softAPIP());  // 192.168.4.1

  servidor.on("/", mandarPagina);  // la página principal
  servidor.on("/prender", prender);
  servidor.on("/apagar", apagar);
  servidor.begin();
  Serial.println("Servidor listo");
}

void loop() {
  servidor.handleClient();  // ¿alguien pidió una página?
  delay(2);
}
