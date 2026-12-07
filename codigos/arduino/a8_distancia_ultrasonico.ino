// Práctica A8: medir distancia con el sensor ultrasónico HC-SR04
// VCC a 5V, GND a GND, TRIG al pin 9 y ECHO al pin 10.

const int TRIG = 9;   // disparo: lanza el sonido
const int ECHO = 10;  // eco: avisa cuando regresa
const int LED = 13;   // LED "L": se prende si algo está muy cerca

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  // 1. Lanzar el sonido: un pulso de 10 microsegundos en TRIG
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);

  // 2. Medir cuánto tarda el eco en regresar
  long tiempo = pulseIn(ECHO, HIGH);  // en microsegundos

  // 3. Convertir el tiempo a centímetros
  float distancia = tiempo * 0.0343 / 2;

  Serial.print("Distancia: ");
  Serial.print(distancia);
  Serial.println(" cm");

  if (distancia < 10) {  // ¿algo a menos de 10 cm?
    digitalWrite(LED, HIGH);  // ¡muy cerca!
  } else {
    digitalWrite(LED, LOW);
  }
  delay(200);  // 5 medidas por segundo
}
