// Práctica A19: joystick que mueve un cuadro en la pantalla LCD 16x2
// Joystick: GND a GND, +5V a 5V, VRx a A0, VRy a A1, SW al pin 2.
// Pantalla con módulo I2C: GND a GND, VCC a 5V, SDA a A4, SCL a A5.
// Biblioteca: "LiquidCrystal I2C" (de Frank de Brabander).

#include <Wire.h>
#include <LiquidCrystal_I2C.h>

LiquidCrystal_I2C lcd(0x27, 16, 2);  // dirección, columnas, filas

const int EJE_X = A0;  // VRx: izquierda - derecha
const int EJE_Y = A1;  // VRy: arriba - abajo
const int BOTON = 2;   // SW: se aprieta al empujar la palanca

int columna = 7;  // dónde está el cuadro: columna 0 a 15
int fila = 0;     // fila 0 (arriba) o 1 (abajo)

void setup() {
  pinMode(BOTON, INPUT_PULLUP);  // suelto = HIGH, apretado = LOW
  Serial.begin(9600);
  lcd.init();
  lcd.backlight();
  lcd.setCursor(columna, fila);
  lcd.print((char)255);  // un cuadro lleno
}

void loop() {
  int x = analogRead(EJE_X);       // 0 a 1023 (en medio: cerca de 512)
  int y = analogRead(EJE_Y);
  int boton = digitalRead(BOTON);  // 1 = suelto, 0 = apretado

  Serial.print("X: ");
  Serial.print(x);
  Serial.print("  Y: ");
  Serial.print(y);
  Serial.print("  Boton: ");
  Serial.println(boton);

  // 1. Borrar el cuadro de su lugar actual
  lcd.setCursor(columna, fila);
  lcd.print(" ");

  // 2. Calcular el lugar nuevo
  if (x < 300 && columna > 0) {
    columna = columna - 1;  // a la izquierda
  }
  if (x > 700 && columna < 15) {
    columna = columna + 1;  // a la derecha
  }
  if (y < 300) {
    fila = 0;  // arriba
  }
  if (y > 700) {
    fila = 1;  // abajo
  }
  if (boton == LOW) {  // palanca apretada: regresa al centro
    columna = 7;
    fila = 0;
  }

  // 3. Dibujar el cuadro en su lugar nuevo
  lcd.setCursor(columna, fila);
  lcd.print((char)255);
  delay(150);  // velocidad: un paso cada 150 ms
}
