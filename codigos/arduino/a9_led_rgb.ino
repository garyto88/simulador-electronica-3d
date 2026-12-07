// Práctica A9: LED RGB
// Cátodo común a GND. Rojo al pin 11, verde al 10 y azul al 9 (cada uno con 220 ohms).

const int ROJO = 11;
const int VERDE = 10;
const int AZUL = 9;

void color(int r, int g, int b) {
  analogWrite(ROJO, r);
  analogWrite(VERDE, g);
  analogWrite(AZUL, b);
}

void setup() {
  pinMode(ROJO, OUTPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(AZUL, OUTPUT);
}

void loop() {
  color(255, 0, 0);      // rojo
  delay(1000);
  color(0, 255, 0);      // verde
  delay(1000);
  color(0, 0, 255);      // azul
  delay(1000);
  color(255, 255, 0);    // amarillo = rojo + verde
  delay(1000);
  color(0, 255, 255);    // cian = verde + azul
  delay(1000);
  color(255, 0, 255);    // magenta = rojo + azul
  delay(1000);
  color(255, 255, 255);  // blanco = los tres
  delay(1000);
  color(255, 60, 0);     // naranja = mucho rojo y poco verde
  delay(1000);
}
