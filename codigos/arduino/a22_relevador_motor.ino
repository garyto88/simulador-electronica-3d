// Práctica A22: relevador que prende y apaga un motor con su propia pila
// Botón: pin 2 y GND. Relevador: S al pin 7, + a 5V, - a GND.
// Motor y 4 pilas AA (6 V) en los tornillos COM y NO. SOLO bajo voltaje: nunca 127 V.

const int BOTON = 2;
const int RELEVADOR = 7;

int encendido = LOW;  // cómo está el motor: LOW (apagado) o HIGH (prendido)
int anterior = HIGH;  // cómo estaba el botón la vuelta pasada

void setup() {
  pinMode(BOTON, INPUT_PULLUP);
  pinMode(RELEVADOR, OUTPUT);
  digitalWrite(RELEVADOR, LOW);  // empieza apagado
  Serial.begin(9600);
  Serial.println("Presiona el boton para prender o apagar el motor");
}

void loop() {
  int boton = digitalRead(BOTON);
  if (boton == LOW && anterior == HIGH) {  // se acaba de presionar
    encendido = !encendido;  // si estaba apagado se prende, y al revés
    digitalWrite(RELEVADOR, encendido);
    if (encendido == HIGH) {
      Serial.println("Relevador cerrado: motor prendido");
    } else {
      Serial.println("Relevador abierto: motor apagado");
    }
  }
  anterior = boton;
  delay(50);  // revisa el botón 20 veces por segundo: así no cuentan sus "rebotes"
}
