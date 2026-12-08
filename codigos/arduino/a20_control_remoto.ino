// Práctica A20: control remoto infrarrojo que prende y apaga 3 LEDs
// Receptor KY-022: S al pin 2, + a 5V, - a GND.
// LEDs con 220 ohm: rojo al pin 12, amarillo al 10, verde al 8.
// Biblioteca: "IRremote" (de Armin Joachimsmeyer), versión 4.

#include <IRremote.hpp>

const int RECEPTOR = 2;
const int LED_ROJO = 12;
const int LED_AMARILLO = 10;
const int LED_VERDE = 8;

// Códigos de las teclas de TU control (míralos en el monitor serie)
const int TECLA_1 = 0x45;
const int TECLA_2 = 0x46;
const int TECLA_3 = 0x47;
const int TECLA_0 = 0x19;

int rojo = LOW;  // cómo está cada LED: LOW (apagado) o HIGH (prendido)
int amarillo = LOW;
int verde = LOW;

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(RECEPTOR, ENABLE_LED_FEEDBACK);  // el LED "L" parpadea al recibir
  pinMode(LED_ROJO, OUTPUT);
  pinMode(LED_AMARILLO, OUTPUT);
  pinMode(LED_VERDE, OUTPUT);
  Serial.println("Listo: apunta el control al receptor");
}

void loop() {
  if (IrReceiver.decode()) {  // ¿llegó una señal completa?
    int codigo = IrReceiver.decodedIRData.command;
    int repetida = IrReceiver.decodedIRData.flags & IRDATA_FLAGS_IS_REPEAT;

    if (repetida == 0) {  // solo teclas nuevas
      Serial.print("Codigo: 0x");
      Serial.println(codigo, HEX);

      if (codigo == TECLA_1) {
        rojo = !rojo;  // si estaba apagado se prende, y al revés
        digitalWrite(LED_ROJO, rojo);
      } else if (codigo == TECLA_2) {
        amarillo = !amarillo;
        digitalWrite(LED_AMARILLO, amarillo);
      } else if (codigo == TECLA_3) {
        verde = !verde;
        digitalWrite(LED_VERDE, verde);
      } else if (codigo == TECLA_0) {  // 0: apaga todos
        rojo = LOW;
        amarillo = LOW;
        verde = LOW;
        digitalWrite(LED_ROJO, LOW);
        digitalWrite(LED_AMARILLO, LOW);
        digitalWrite(LED_VERDE, LOW);
      }
    }
    IrReceiver.resume();  // listo para la siguiente señal
  }
}
