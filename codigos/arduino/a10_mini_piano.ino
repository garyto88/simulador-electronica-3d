// Práctica A10: mini piano
// Botones entre los pines 2, 3, 4 y 5 y GND. Buzzer pasivo: + al pin 8 con 220 ohms, − a GND.

const int BUZZER = 8;
const int BOTON_DO = 2;
const int BOTON_RE = 3;
const int BOTON_MI = 4;
const int BOTON_FA = 5;

const int DO = 262;  // hertz
const int RE = 294;
const int MI = 330;
const int FA = 349;

int notaAnterior = 0;  // 0 = silencio

void setup() {
  pinMode(BOTON_DO, INPUT_PULLUP);
  pinMode(BOTON_RE, INPUT_PULLUP);
  pinMode(BOTON_MI, INPUT_PULLUP);
  pinMode(BOTON_FA, INPUT_PULLUP);
}

void loop() {
  int nota = 0;  // si no hay tecla, silencio
  if (digitalRead(BOTON_DO) == LOW) {
    nota = DO;
  } else if (digitalRead(BOTON_RE) == LOW) {
    nota = RE;
  } else if (digitalRead(BOTON_MI) == LOW) {
    nota = MI;
  } else if (digitalRead(BOTON_FA) == LOW) {
    nota = FA;
  }

  if (nota != notaAnterior) {  // ¿cambió la tecla?
    if (nota > 0) {
      tone(BUZZER, nota);
    } else {
      noTone(BUZZER);  // se soltó la tecla
    }
    notaAnterior = nota;
  }
  delay(10);
}
