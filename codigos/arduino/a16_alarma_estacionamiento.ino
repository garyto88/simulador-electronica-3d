// Práctica A16: alarma de estacionamiento
// HC-SR04: TRIG al pin 9 y ECHO al pin 10.
// LEDs con 220 ohms: verde 5, amarillo 6, rojo 7. Buzzer con 220 ohms: pin 8.

const int TRIG = 9;
const int ECHO = 10;
const int VERDE = 5;
const int AMARILLO = 6;
const int ROJO = 7;
const int BUZZER = 8;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(VERDE, OUTPUT);
  pinMode(AMARILLO, OUTPUT);
  pinMode(ROJO, OUTPUT);
  Serial.begin(9600);
}

// Mide la distancia en centímetros (como en la práctica A8)
float medirDistancia() {
  digitalWrite(TRIG, LOW);
  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH);  // un "grito" de 10 microsegundos
  delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long tiempo = pulseIn(ECHO, HIGH, 30000);  // espera máximo 30 ms
  if (tiempo == 0) {
    return 400;  // no hubo eco: no hay nada cerca
  }
  return tiempo * 0.0343 / 2;  // en centímetros
}

// Prende los LEDs que le digas (HIGH) y apaga los demás (LOW)
void semaforo(int verde, int amarillo, int rojo) {
  digitalWrite(VERDE, verde);
  digitalWrite(AMARILLO, amarillo);
  digitalWrite(ROJO, rojo);
}

void loop() {
  float distancia = medirDistancia();
  Serial.print("Distancia: ");
  Serial.print(distancia, 1);
  Serial.println(" cm");

  if (distancia > 30) {          // lejos: puedes avanzar
    semaforo(HIGH, LOW, LOW);
    noTone(BUZZER);
    delay(200);
  } else if (distancia > 15) {   // cerca: con cuidado
    semaforo(LOW, HIGH, LOW);
    tone(BUZZER, 1000, 100);     // pitido de 100 ms
    delay(500);                  // pitidos lentos
  } else if (distancia > 5) {    // muy cerca
    semaforo(LOW, LOW, HIGH);
    tone(BUZZER, 1000, 100);
    delay(200);                  // pitidos rápidos
  } else {                       // ¡alto!
    semaforo(LOW, LOW, HIGH);
    tone(BUZZER, 1500);          // sonido continuo
    delay(100);
  }
}
