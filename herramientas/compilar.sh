#!/usr/bin/env bash
# ==========================================================
# Compila todos los .ino con arduino-cli para revisar que no tengan errores.
#   Arduino → placa arduino:avr:uno
#   ESP32   → placa esp32:esp32:esp32doit-devkit-v1
#
# Instalar arduino-cli (una vez, en Linux):
#   curl -sSL -o acli.tgz https://github.com/arduino/arduino-cli/releases/download/v1.1.1/arduino-cli_1.1.1_Linux_64bit.tar.gz
#   tar xzf acli.tgz && ./arduino-cli core update-index && ./arduino-cli core install arduino:avr
#   ./arduino-cli lib install Servo Stepper   (las usan las prácticas A7 y A13; el IDE ya las trae)
#   ESP32: ./arduino-cli core install esp32:esp32 --additional-urls https://espressif.github.io/arduino-esp32/package_esp32_index.json
#          (descarga más de 1 GB; se probó con las versiones 3.3.4 y 4.0.0)
#
# Uso: ARDUINO_CLI=/ruta/arduino-cli herramientas/compilar.sh
# ==========================================================
set -u
CLI="${ARDUINO_CLI:-arduino-cli}"
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
fallas=0
compilar() { # $1 = archivo .ino, $2 = placa (fqbn)
  local nombre; nombre="$(basename "$1" .ino)"
  mkdir -p "$TMP/$nombre" && cp "$1" "$TMP/$nombre/"
  if "$CLI" compile -b "$2" "$TMP/$nombre" >"$TMP/$nombre.log" 2>&1; then
    echo "OK     $1"
  else
    echo "ERROR  $1"; tail -15 "$TMP/$nombre.log"; fallas=$((fallas + 1))
  fi
}
for f in "$RAIZ"/codigos/arduino/*.ino; do [ -e "$f" ] && compilar "$f" arduino:avr:uno; done
for f in "$RAIZ"/codigos/esp32/*.ino; do [ -e "$f" ] && compilar "$f" esp32:esp32:esp32doit-devkit-v1; done
rm -rf "$TMP"
exit $fallas
