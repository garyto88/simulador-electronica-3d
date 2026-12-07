// Práctica A4: potenciómetro que controla el brillo de un LED
// Potenciómetro: orillas a GND y 5V, patita del centro al pin A0.
// LED en el pin 9 (tiene ~, sirve para PWM) con resistencia de 220 ohms.

const int POT = A0;
const int LED = 9;

void setup() {
  pinMode(LED, OUTPUT);
  Serial.begin(9600);  // para ver los números en la computadora
}

void loop() {
  int lectura = analogRead(POT);  // de 0 a 1023
  int brillo = map(lectura, 0, 1023, 0, 255);  // de 0 a 255
  analogWrite(LED, brillo);  // PWM: prende y apaga muy rápido

  Serial.print("Lectura: ");
  Serial.print(lectura);
  Serial.print("   Brillo: ");
  Serial.println(brillo);
  delay(100);  // 10 lecturas por segundo
}
