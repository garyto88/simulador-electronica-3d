// Práctica A18: termómetro con pantalla LCD 16x2 (I2C)
// Pantalla con módulo I2C: GND a GND, VCC a 5V, SDA a A4, SCL a A5.
// LM35: + a 5V, salida a A0, - a GND.
// Biblioteca: "LiquidCrystal I2C" (de Frank de Brabander).

#include <Wire.h>               // comunicación I2C
#include <LiquidCrystal_I2C.h>  // la pantalla LCD

LiquidCrystal_I2C lcd(0x27, 16, 2);  // dirección, columnas, filas

const int SENSOR = A0;

void setup() {
  lcd.init();       // prepara la pantalla y la deja limpia
  lcd.backlight();  // prende la luz de fondo
  lcd.setCursor(0, 0);  // columna 0, fila 0
  lcd.print("Termometro LM35");
}

void loop() {
  int lectura = analogRead(SENSOR);
  float grados = lectura * 500.0 / 1024.0;  // LM35: 10 mV por grado

  lcd.setCursor(0, 1);  // columna 0, fila 1 (la de abajo)
  lcd.print("Temp: ");
  lcd.print(grados, 1);  // con 1 decimal
  lcd.print((char)223);  // el símbolo de grados
  lcd.print("C   ");    // los espacios borran lo que sobre
  delay(1000);  // una medida por segundo
}
