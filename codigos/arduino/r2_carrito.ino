// Práctica R2: carrito con dos motores y puente H L298N
// Motor izquierdo en OUT1-OUT2: ENA al pin ~5, IN1 al 7, IN2 al 8.
// Motor derecho en OUT3-OUT4: ENB al pin ~6, IN3 al 9, IN4 al 10.
// Motores con 4 pilas AA. Arduino con pila de 9 V en el jack (o con el USB).

const int ENA = 5;   // velocidad del motor izquierdo
const int IN1 = 7;
const int IN2 = 8;
const int ENB = 6;   // velocidad del motor derecho
const int IN3 = 9;
const int IN4 = 10;

const int VELOCIDAD = 200;  // de 0 a 255

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  Serial.begin(9600);
  delay(3000);  // 3 segundos para ponerlo en el piso
}

void loop() {
  Serial.println("Adelante");
  adelante(VELOCIDAD);
  delay(1500);
  alto();
  delay(500);

  Serial.println("Atras");
  atras(VELOCIDAD);
  delay(1500);
  alto();
  delay(500);

  Serial.println("Gira a la izquierda");
  izquierda(VELOCIDAD);
  delay(600);  // más o menos un cuarto de vuelta
  alto();
  delay(500);

  Serial.println("Gira a la derecha");
  derecha(VELOCIDAD);
  delay(600);
  alto();
  delay(2000);
}

// velocidad: de -255 (atrás) a 255 (adelante); 0 = parado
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

void atras(int v) {
  motorIzquierdo(-v);
  motorDerecho(-v);
}

void izquierda(int v) {
  motorIzquierdo(-v);  // la llanta izquierda hacia atrás
  motorDerecho(v);     // la derecha hacia adelante
}

void derecha(int v) {
  motorIzquierdo(v);
  motorDerecho(-v);
}

void alto() {
  motorIzquierdo(0);
  motorDerecho(0);
}
