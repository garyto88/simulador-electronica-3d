// Práctica A21: cerradura con contraseña y teclado 4x4
// Teclado: filas F1-F4 a los pines 9, 8, 7, 6; columnas C1-C4 a los pines 5, 4, 3, 2.
// LED verde al pin 11, LED rojo al 12 y buzzer al 10 (cada uno con 220 ohm).
// Biblioteca: "Keypad" (de Mark Stanley y Alexander Brevig).

#include <Keypad.h>

const byte FILAS = 4;
const byte COLUMNAS = 4;
char teclas[FILAS][COLUMNAS] = {
  {'1', '2', '3', 'A'},
  {'4', '5', '6', 'B'},
  {'7', '8', '9', 'C'},
  {'*', '0', '#', 'D'}
};
byte pinesFilas[FILAS] = {9, 8, 7, 6};
byte pinesColumnas[COLUMNAS] = {5, 4, 3, 2};
Keypad teclado = Keypad(makeKeymap(teclas), pinesFilas, pinesColumnas, FILAS, COLUMNAS);

const int LED_VERDE = 11;
const int LED_ROJO = 12;
const int BUZZER = 10;

char clave[] = "2580";  // la contraseña (4 teclas)
int posicion = 0;        // cuántas teclas lleva escritas
bool correcta = true;    // ¿todas las teclas han coincidido?

void setup() {
  pinMode(LED_VERDE, OUTPUT);
  pinMode(LED_ROJO, OUTPUT);
  Serial.begin(9600);
  Serial.println("Escribe la clave y presiona #");
  digitalWrite(LED_ROJO, HIGH);  // rojo = cerrado
}

void loop() {
  char tecla = teclado.getKey();  // la tecla que se acaba de apretar (o nada)
  if (tecla) {  // ¿se apretó alguna?
    tone(BUZZER, 2000, 40);  // "clic" de la tecla
    if (tecla == '#') {  // revisar la clave
      if (posicion == 4 && correcta) {
        abrir();
      } else {
        negar();
      }
      posicion = 0;     // empezar de nuevo
      correcta = true;
    } else if (tecla == '*') {  // borrar
      posicion = 0;
      correcta = true;
      Serial.println("  (borrado)");
    } else {
      Serial.print('*');  // no mostramos la tecla: es secreta
      if (posicion >= 4 || tecla != clave[posicion]) {
        correcta = false;
      }
      posicion = posicion + 1;
    }
  }
}

void abrir() {
  Serial.println("  Clave correcta: abierto");
  digitalWrite(LED_ROJO, LOW);
  digitalWrite(LED_VERDE, HIGH);
  tone(BUZZER, 1500, 150);
  delay(200);
  tone(BUZZER, 2500, 300);
  delay(3000);  // queda abierta 3 segundos
  digitalWrite(LED_VERDE, LOW);
  digitalWrite(LED_ROJO, HIGH);
  Serial.println("Cerrado otra vez");
}

void negar() {
  Serial.println("  Clave incorrecta");
  for (int i = 0; i < 3; i++) {  // el rojo parpadea 3 veces con un tono grave
    digitalWrite(LED_ROJO, LOW);
    tone(BUZZER, 300, 150);
    delay(200);
    digitalWrite(LED_ROJO, HIGH);
    delay(200);
  }
}
