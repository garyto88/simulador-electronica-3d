// Práctica E2: sensor táctil con ESP32
// Cable del GPIO 4 (T0) a un cuadro de papel aluminio.
// LED rojo en el GPIO 23 con resistencia de 220 ohms.

const int TACTIL = 4;  // T0: este pin siente el dedo
const int LED = 23;
const int UMBRAL = 30;  // abajo de este número = lo están tocando

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(115200);
}

void loop() {
  int valor = touchRead(TACTIL);  // baja cuando lo tocas
  Serial.println(valor);

  if (valor < UMBRAL) {  // ¿lo están tocando?
    digitalWrite(LED, HIGH);
  } else {
    digitalWrite(LED, LOW);
  }
  delay(100);
}
