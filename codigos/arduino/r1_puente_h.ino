// Práctica R1: puente H L298N, dirección y velocidad de un motor de CD
// ENA (sin su puente) al pin ~5, IN1 al pin 7, IN2 al pin 8.
// Motor en OUT1 y OUT2. 4 pilas AA: + a +12V y - a GND.
// 5V y GND del Arduino a +5V y GND del módulo (puente 5V-EN quitado).

const int ENA = 5;  // velocidad (pin con ~ para PWM)
const int IN1 = 7;  // dirección
const int IN2 = 8;  // dirección

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  Serial.println("Adelante, lento");
  adelante(150);
  delay(2000);

  Serial.println("Adelante, rapido");
  adelante(255);
  delay(2000);

  Serial.println("Alto");
  alto();
  delay(1000);

  Serial.println("Atras");
  atras(200);
  delay(2000);

  Serial.println("Alto");
  alto();
  delay(1000);
}

void adelante(int velocidad) {
  digitalWrite(IN1, HIGH);
  digitalWrite(IN2, LOW);
  analogWrite(ENA, velocidad);
}

void atras(int velocidad) {
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, HIGH);
  analogWrite(ENA, velocidad);
}

void alto() {
  digitalWrite(IN1, LOW);
  digitalWrite(IN2, LOW);
  analogWrite(ENA, 0);
}
