// Práctica R4: robot seguidor de línea con 2 sensores infrarrojos (TCRT5000)
// Mismo carrito de R2: ENA ~5, IN1 7, IN2 8 (izquierdo) y ENB ~6, IN3 9, IN4 10 (derecho).
// Sensores al frente, mirando al piso: OUT izquierdo al pin 2 y OUT derecho al pin 3.

const int ENA = 5;
const int IN1 = 7;
const int IN2 = 8;
const int ENB = 6;
const int IN3 = 9;
const int IN4 = 10;
const int SENSOR_IZQ = 2;  // HIGH = ve la línea negra
const int SENSOR_DER = 3;

const int VELOCIDAD = 150;  // de frente
const int GIRO = 150;       // para corregir

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(SENSOR_IZQ, INPUT);
  pinMode(SENSOR_DER, INPUT);
  delay(3000);  // 3 segundos para ponerlo sobre la línea
}

void loop() {
  int izq = digitalRead(SENSOR_IZQ);
  int der = digitalRead(SENSOR_DER);

  if (izq == LOW && der == LOW) {
    adelante(VELOCIDAD);
  } else if (izq == HIGH && der == LOW) {
    izquierda(GIRO);  // la línea quedó a la izquierda
  } else if (izq == LOW && der == HIGH) {
    derecha(GIRO);    // la línea quedó a la derecha
  } else {
    alto();
  }
}

void motorIzquierdo(int velocidad) {
  if (velocidad >= 0) {
    digitalWrite(IN1, HIGH);
    digitalWrite(IN2, LOW);
  } else {
    digitalWrite(IN1, LOW);
    digitalWrite(IN2, HIGH);
  }
  analogWrite(ENA, abs(velocidad));
}

void motorDerecho(int velocidad) {
  if (velocidad >= 0) {
    digitalWrite(IN3, HIGH);
    digitalWrite(IN4, LOW);
  } else {
    digitalWrite(IN3, LOW);
    digitalWrite(IN4, HIGH);
  }
  analogWrite(ENB, abs(velocidad));
}

void adelante(int v) {
  motorIzquierdo(v);
  motorDerecho(v);
}

void izquierda(int v) {
  motorIzquierdo(-v);
  motorDerecho(v);
}

void derecha(int v) {
  motorIzquierdo(v);
  motorDerecho(-v);
}

void alto() {
  motorIzquierdo(0);
  motorDerecho(0);
}
