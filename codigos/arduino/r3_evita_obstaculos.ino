// Práctica R3: carrito que evita obstáculos con el sensor ultrasónico HC-SR04
// Mismo carrito de R2: ENA ~5, IN1 7, IN2 8 (izquierdo) y ENB ~6, IN3 9, IN4 10 (derecho).
// Sensor al frente: TRIG al pin 12 y ECHO al pin 11.

const int ENA = 5;
const int IN1 = 7;
const int IN2 = 8;
const int ENB = 6;
const int IN3 = 9;
const int IN4 = 10;
const int TRIG = 12;  // el Arduino da la orden de medir
const int ECHO = 11;  // por aquí regresa el eco

const int VELOCIDAD = 170;  // más lento que en R2: le da tiempo de "ver"
const int CERCA = 20;       // centímetros: si algo está más cerca, lo esquiva

void setup() {
  pinMode(ENA, OUTPUT);
  pinMode(IN1, OUTPUT);
  pinMode(IN2, OUTPUT);
  pinMode(ENB, OUTPUT);
  pinMode(IN3, OUTPUT);
  pinMode(IN4, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
  delay(3000);  // 3 segundos para ponerlo en el piso
}

void loop() {
  int distancia = medirDistancia();
  Serial.println(distancia);

  if (distancia < CERCA) {
    Serial.println("Obstaculo: esquivar");
    alto();
    delay(300);
    atras(VELOCIDAD);
    delay(400);
    derecha(VELOCIDAD);
    delay(500);
    alto();
    delay(200);
  } else {
    adelante(VELOCIDAD);
  }
  delay(60);  // el sensor necesita unos 60 ms entre una medida y otra
}

int medirDistancia() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);  // la orden: un pulso de 10 microsegundos
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long tiempo = pulseIn(ECHO, HIGH, 30000);  // espera el eco máximo 30 ms
  if (tiempo == 0) {
    return 400;  // nada cerca: decimos "400 cm"
  }
  return tiempo / 58;  // 58 microsegundos por cada centímetro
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

void atras(int v) {
  motorIzquierdo(-v);
  motorDerecho(-v);
}

void derecha(int v) {
  motorIzquierdo(v);
  motorDerecho(-v);
}

void alto() {
  motorIzquierdo(0);
  motorDerecho(0);
}
