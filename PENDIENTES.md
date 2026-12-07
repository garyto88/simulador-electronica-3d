# Pendientes — Simulador de Electrónica 3D

Se hacen en orden. Marcar con `- [x]` al terminar.

## Base

- [x] **S0. Estructura y menú principal:** `index.html` con tarjetas grandes para cada módulo, estilos para celular y proyector, utilidades 3D compartidas (escena, cámara, luces, controles para girar y acercar con dedo y ratón), README con instrucciones para activar GitHub Pages.
- [x] **S1. Modelos 3D de componentes** (`js/comun/modelos.js`): LED, resistencia (con bandas de color configurables), botón, potenciómetro, buzzer, LDR, servomotor, sensor ultrasónico HC-SR04, protoboard, cables, Arduino UNO y placa ESP32 DevKit.

## Módulos

- [x] **S2. Banco de componentes:** cada componente con modelo 3D que se gira y acerca, foto real (Wikimedia Commons), y ficha: para qué sirve, cómo se conecta, sus patitas y un error común.
- [x] **S3. Protoboard por dentro:** vista 3D transparente de las conexiones internas y ejercicio "¿están conectados estos dos puntos?".
- [x] **S4. Código de colores de resistencias:** resistencia 3D donde se cambian las bandas y se ve el valor, y el ejercicio al revés.
- [x] **S5. Ley de Ohm y multímetro virtual:** pila, resistencia y LED; deslizadores de voltaje y resistencia; multímetro que mide voltaje y corriente; el LED brilla más o menos y se "quema" si quitas la resistencia.
- [x] **S6. Plantilla de práctica** reutilizable: pasos de armado en 3D con "Siguiente", panel de código con explicación por línea, simulación, preguntas y reto.

## Prácticas con Arduino (cada una con su `.ino` en `codigos/arduino/`)

- [x] **S7. A1. Encender y apagar un LED**
- [x] **S8. A2. Semáforo**
- [x] **S9. A3. Botón que enciende un LED**
- [x] **S10. A4. Potenciómetro que controla el brillo de un LED**
- [x] **S11. A5. Alarma con buzzer**
- [x] **S12. A6. Luz automática con LDR**
- [x] **S13. A7. Mover un servomotor**
- [x] **S14. A8. Medir distancia con sensor ultrasónico**

## Apartado exclusivo de ESP32 (cada una con su `.ino` en `codigos/esp32/`)

- [ ] **S15. Conoce el ESP32:** modelo 3D de la placa y sus pines, diferencias con el Arduino UNO (3.3 V, WiFi, Bluetooth) y cómo instalarlo en el IDE de Arduino, paso a paso.
- [ ] **S16. E1. Parpadeo de LED con ESP32**
- [ ] **S17. E2. Sensor táctil:** encender un LED tocando un pin
- [ ] **S18. E3. Temperatura y humedad con DHT11** en el monitor serie
- [ ] **S19. E4. Pantalla OLED:** texto y lectura del sensor
- [ ] **S20. E5. Control por WiFi:** página web en el celular que enciende y apaga un LED
- [ ] **S21. E6. Estación del clima por WiFi:** temperatura y humedad en una página web
- [ ] **S22. E7. Control por Bluetooth** desde una app del celular (indicar qué app gratuita usar)
- [ ] **S23. E8. Servomotor con PWM**
- [ ] **S24. E9. Lector de tarjetas RFID RC522:** leer una tarjeta y encender LED verde o rojo

## Cierre

- [ ] **S25. Retos (modo examen):** circuitos con un error para encontrarlo y preguntas de opción múltiple con calificación al final.
- [ ] **S26. Guía para el maestro:** objetivo, tiempo sugerido, material físico y relación con el programa de cada práctica (página web y `GUIA_MAESTRO.md`).
- [ ] **S27. Funciona sin internet y revisión final:** service worker que guarde las páginas, three.js y las fotos ya vistas; recorrido completo sin errores; anotar el link de GitHub Pages en la bitácora.
