// ==========================================================
// Práctica A8. Medir distancia con el sensor ultrasónico HC-SR04 (pulseIn, long, float y fórmula del eco).
// Sensor en la fila j, columnas 20 a 23 (VCC, TRIG, ECHO, GND), con los "ojos" hacia el frente.
//   5V → f20 · pin 9 (TRIG) → g21 · pin 10 (ECHO) → h22 · GND → i23.
// Enfrente hay una caja de cartón que se acerca o se aleja y una regla en centímetros.
// El LED "L" (pin 13) se prende si algo está a menos de 10 cm.
// ==========================================================

const VELOCIDAD_SONIDO = 0.0343; // cm por microsegundo (343 m/s, a unos 20 °C)

/** Tiempo del eco (µs) para un objeto a `cm` centímetros, con un poco de "ruido" como el sensor real. */
export function tiempoEco(cm, ruido = 0) {
  return Math.round((2 * cm) / VELOCIDAD_SONIDO + ruido);
}

/** Regla de 0 a 45 cm dibujada en un lienzo (se acuesta en la mesa frente al sensor). */
function regla(THREE, MM, largoCm) {
  const PX_CM = 40, ANCHO = 120;
  const c = document.createElement('canvas');
  c.width = ANCHO; c.height = largoCm * PX_CM + 20;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f7e7a6'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#3d2a00'; ctx.fillStyle = '#3d2a00';
  ctx.font = 'bold 30px system-ui, sans-serif'; ctx.textBaseline = 'middle';
  for (let cm = 0; cm <= largoCm; cm++) {
    const y = 10 + cm * PX_CM;
    const largo = cm % 5 === 0 ? 46 : 24;
    ctx.lineWidth = cm % 5 === 0 ? 4 : 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(largo, y); ctx.stroke();
    if (cm % 5 === 0) {
      // Girado para leerse de lado (la cámara mira desde la derecha al simular).
      ctx.save(); ctx.translate(80, y); ctx.rotate(-Math.PI / 2);
      ctx.textAlign = 'center'; ctx.fillText(String(cm), 0, 0); ctx.restore();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const largo = (largoCm + 0.5) * 10 * MM;
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(30 * MM, largo),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  malla.rotation.x = -Math.PI / 2; // la parte de arriba del lienzo (0 cm) queda junto al sensor
  return malla;
}

/**
 * Regla, caja de cartón y pulso de ultrasonido frente a un sensor HC-SR04 ya colocado.
 * (También la usa la práctica A16.) `largoCm`: largo de la regla, un poco más que el máximo del deslizador.
 * Regresa { regla, obstaculo, pulso }: obstaculo.userData.setDistancia(cm) y pulso.userData.lanzar()/apagar().
 */
export function escenaDistancia({ THREE, MM, sensor, largoCm = 45 }) {
  // Frente de los "ojos" (de ahí se mide la distancia) y altura de su centro.
  const xSensor = sensor.position.x;
  const zFrente = sensor.position.z + 12.8 * MM;
  const yOjos = sensor.position.y + 17 * MM;

  const reglaCm = regla(THREE, MM, largoCm);
  reglaCm.position.set(xSensor, 0.3 * MM, zFrente + ((largoCm + 0.5) * 10 * MM) / 2 - 1 * MM);

  // Caja de cartón: su cara de atrás es la que "ve" el sensor.
  const obstaculo = new THREE.Group();
  const carton = new THREE.MeshStandardMaterial({ color: 0xc8a06a, roughness: 0.9 });
  const caja = new THREE.Mesh(new THREE.BoxGeometry(70 * MM, 50 * MM, 30 * MM), carton);
  caja.position.set(0, 25 * MM, 15 * MM);
  const cinta = new THREE.Mesh(new THREE.BoxGeometry(70.4 * MM, 50.4 * MM, 5 * MM),
    new THREE.MeshStandardMaterial({ color: 0xb08850, roughness: 0.6 }));
  cinta.position.copy(caja.position);
  obstaculo.add(caja, cinta);
  obstaculo.position.set(xSensor, 0, zFrente + 20 * 10 * MM);
  obstaculo.userData = {
    nombre: 'Caja',
    /** Pone la cara de la caja a `cm` centímetros del sensor. */
    setDistancia(cm) { obstaculo.position.z = zFrente + cm * 10 * MM; },
  };

  // Pulso de ultrasonido (ilustrativo, en cámara lenta): un aro azul sale y un aro naranja (el eco) regresa.
  const pulso = new THREE.Mesh(new THREE.TorusGeometry(9 * MM, 1 * MM, 8, 40),
    new THREE.MeshBasicMaterial({ color: 0x2f6bff, transparent: true, opacity: 0.8, depthWrite: false }));
  pulso.visible = false;
  pulso.position.set(xSensor, yOjos, zFrente);
  // Va dentro de un grupo: el visor muestra u oculta las piezas por paso y el aro solo debe verse durante un pulso.
  const ultrasonido = new THREE.Group();
  ultrasonido.add(pulso);
  const azul = new THREE.Color(0x2f6bff), naranja = new THREE.Color(0xf07d12);
  let fase = -1; // -1 = sin pulso; de 0 a 1 = ida y vuelta
  let duracion = 0.3;
  ultrasonido.userData = {
    nombre: 'Ultrasonido',
    /** Lanza un pulso (si el anterior no ha regresado, se espera: así siempre se ve el eco). */
    lanzar() {
      if (fase >= 0) return;
      fase = 0; duracion = 0.12 + (obstaculo.position.z - zFrente) * 0.9;
    },
    apagar() { fase = -1; pulso.visible = false; },
    actualizar(dt) {
      if (fase < 0) return;
      fase += dt / duracion;
      if (fase >= 1) { ultrasonido.userData.apagar(); return; }
      const ida = fase < 0.5;
      const f = ida ? fase * 2 : (1 - fase) * 2; // 0 junto al sensor, 1 en la caja
      pulso.visible = true;
      pulso.position.z = zFrente + f * (obstaculo.position.z - zFrente);
      pulso.scale.setScalar(1 + f * 1.5);
      pulso.material.color.copy(ida ? azul : naranja);
    },
  };

  return { regla: reglaCm, obstaculo, pulso: ultrasonido };
}

export default {
  id: 'a8',
  editable: true, // se puede programar en editor.html?p=a8
  placa: 'arduino',
  numero: 'A8',
  titulo: 'Medir distancia con sensor ultrasónico',
  objetivo: 'Medir en centímetros la distancia a un objeto con el sensor HC-SR04 y mostrarla en el monitor serie.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Arduino UNO con su cable USB', ficha: 'arduino' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor ultrasónico HC-SR04', ficha: 'ultrasonico' },
    { cantidad: 4, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Una caja o un cuaderno (para medir)', ficha: null },
  ],

  montaje({ THREE, M, MM }) {
    const uno = M.arduinoUno();
    uno.position.set(-62 * MM, 0, 0);
    const pb = M.protoboard();
    pb.position.set(18 * MM, 0, 0);
    uno.updateMatrix(); pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const pinUno = (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix);

    const sensor = M.sensorUltrasonico();
    M.colocarEn(sensor, 'VCC', hoyo('j', 20), 3 * MM);
    const { regla: reglaCm, obstaculo, pulso: ultrasonido } = escenaDistancia({ THREE, MM, sensor, largoCm: 45 });

    return {
      uno, pb, sensor, regla: reglaCm, obstaculo, pulso: ultrasonido,
      cable5v: M.cable(pinUno('5V'), hoyo('f', 20), 'rojo', { altura: 20 * MM }),
      cableTrig: M.cable(pinUno('D9'), hoyo('g', 21), 'verde', { altura: 16 * MM }),
      cableEcho: M.cable(pinUno('D10'), hoyo('h', 22), 'azul', { altura: 20 * MM }),
      cableGnd: M.cable(pinUno('GND2'), hoyo('i', 23), 'negro', { altura: 12 * MM }),
    };
  },
  pasos: [
    { texto: 'Pon el Arduino UNO y la protoboard sobre la mesa. Todavía no conectes el cable USB.', piezas: ['uno', 'pb'], nuevo: 'Arduino y protoboard', enfoque: ['uno', 'pb'] },
    { texto: 'Coloca el sensor en la orilla de enfrente, en j20, j21, j22 y j23, con los "ojos" mirando hacia afuera. Lee las letras: VCC, Trig, Echo, Gnd.', piezas: ['sensor'], nuevo: 'Sensor: j20 a j23' },
    { texto: 'Une el pin 5V con f20 (columna de VCC) y un GND de abajo con i23 (columna de GND).', piezas: ['cable5v', 'cableGnd'], nuevo: '5V y GND' },
    { texto: 'Une el pin 9 con g21 (columna de TRIG, el disparo).', piezas: ['cableTrig'], nuevo: 'Pin 9 → TRIG' },
    { texto: 'Une el pin 10 con h22 (columna de ECHO, el eco).', piezas: ['cableEcho'], nuevo: 'Pin 10 → ECHO' },
    { texto: 'Conecta el USB, sube el programa y abre el monitor serie. Pon una caja o un cuaderno enfrente del sensor y acércalo o aléjalo. Compara con una regla.', piezas: ['regla', 'obstaculo'], nuevo: 'Algo para medir', enfoque: ['sensor', 'regla'], direccion: [1, 0.75, 0.15] },
  ],

  codigo: {
    archivo: 'a8_distancia_ultrasonico.ino',
    bloques: [
      {
        titulo: 'Nombres',
        explicacion: '',
        lineas: [
          ['// Práctica A8: medir distancia con el sensor ultrasónico HC-SR04', ''],
          ['// VCC a 5V, GND a GND, TRIG al pin 9 y ECHO al pin 10.', ''],
          ['', ''],
          ['const int TRIG = 9;   // disparo: lanza el sonido', 'Por TRIG el Arduino le pide al sensor que lance un sonido.'],
          ['const int ECHO = 10;  // eco: avisa cuando regresa', 'Por ECHO el sensor avisa cuánto tardó en regresar el eco.'],
          ['const int LED = 13;   // LED "L": se prende si algo está muy cerca', 'Usamos el LED de la placa como aviso, igual que un sensor de reversa de coche.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(TRIG, OUTPUT);', 'TRIG es salida: el Arduino manda la orden.'],
          ['  pinMode(ECHO, INPUT);', 'ECHO es entrada: el Arduino escucha al sensor.'],
          ['  pinMode(LED, OUTPUT);', ''],
          ['  Serial.begin(9600);', 'Para ver la distancia en el monitor serie.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir: loop()',
        explicacion: 'Tres pasos: lanzar el sonido, medir cuánto tarda el eco y convertir ese tiempo a centímetros.',
        lineas: [
          ['void loop() {', ''],
          ['  // 1. Lanzar el sonido: un pulso de 10 microsegundos en TRIG', ''],
          ['  digitalWrite(TRIG, LOW);', 'Primero nos aseguramos de que TRIG esté apagado.'],
          ['  delayMicroseconds(2);', 'delayMicroseconds espera en microsegundos (millonésimas de segundo). 2 µs es muy poquito.'],
          ['  digitalWrite(TRIG, HIGH);', 'Prendemos TRIG…'],
          ['  delayMicroseconds(10);', '…durante 10 µs: esa es la señal para que el sensor lance 8 pulsos de ultrasonido.'],
          ['  digitalWrite(TRIG, LOW);', 'Y lo apagamos otra vez.'],
          ['', ''],
          ['  // 2. Medir cuánto tarda el eco en regresar', ''],
          ['  long tiempo = pulseIn(ECHO, HIGH);  // en microsegundos', 'pulseIn espera a que ECHO se ponga en HIGH y cuenta cuánto dura así: es el tiempo de ida y vuelta del sonido. long es un entero que aguanta números grandes.'],
          ['', ''],
          ['  // 3. Convertir el tiempo a centímetros', ''],
          ['  float distancia = tiempo * 0.0343 / 2;', 'El sonido viaja 0.0343 cm cada microsegundo (343 metros por segundo). Se divide entre 2 porque el sonido va y regresa. float guarda números con decimales.'],
          ['', ''],
          ['  Serial.print("Distancia: ");', ''],
          ['  Serial.print(distancia);', 'Escribe el número con 2 decimales, por ejemplo 25.03.'],
          ['  Serial.println(" cm");', 'Termina el renglón con las unidades.'],
          ['', ''],
          ['  if (distancia < 10) {  // ¿algo a menos de 10 cm?', 'Si el objeto está muy cerca…'],
          ['    digitalWrite(LED, HIGH);  // ¡muy cerca!', '…prende el LED "L" como aviso.'],
          ['  } else {', ''],
          ['    digitalWrite(LED, LOW);', 'Si está lejos, lo apaga.'],
          ['  }', ''],
          ['  delay(200);  // 5 medidas por segundo', 'Esperamos un poco antes de medir otra vez (el eco anterior debe desaparecer).'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.pinMode(9, A.OUTPUT);
      A.pinMode(10, A.INPUT);
      A.pinMode(13, A.OUTPUT);
      A.Serial.begin(9600);
    },
    *loop(A) {
      A.digitalWrite(9, A.LOW);
      A.delayMicroseconds(2);
      A.digitalWrite(9, A.HIGH);
      A.delayMicroseconds(10);
      A.digitalWrite(9, A.LOW);
      const tiempo = A.pulseIn(10, A.HIGH);
      const distancia = (tiempo * 0.0343) / 2;
      A.Serial.print('Distancia: ');
      A.Serial.print(distancia.toFixed(2)); // Serial.print de un float escribe 2 decimales
      A.Serial.println(' cm');
      A.digitalWrite(13, distancia < 10 ? A.HIGH : A.LOW);
      yield A.delay(200);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar" y mueve la caja: el monitor serie muestra la distancia (compárala con la regla) y el LED "L" se prende si la acercas a menos de 10 cm. El pulso azul es el sonido de ida y el naranja, el eco (en cámara lenta: el de verdad tarda milésimas de segundo).',
    pines: [[9, 'TRIG'], [10, 'ECHO'], [13, 'LED "L"']],
    enfoque: ['sensor', 'regla'],
    direccion: [1, 0.75, 0.15], // de lado: la regla queda a lo ancho de la pantalla
    controles: [
      {
        tipo: 'deslizador', id: 'cm', etiqueta: 'Distancia de la caja', min: 3, max: 40, valor: 20,
        formato: (v) => `${v} cm`,
        alCambiar: (v, p) => p.obstaculo.userData.setDistancia(v),
      },
    ],
    // Un poco de variación (± 0.2 cm) como en el sensor real.
    pulseIn: (pin, nivel, estado) => (pin === 10 ? tiempoEco(estado.cm, (Math.random() - 0.5) * 24) : 0),
    alPin(pin, valor, tipo, p) {
      if (pin === 9 && valor) p.pulso.userData.lanzar();
      if (pin === 13) p.uno.userData.setLedL(!!valor);
    },
    reiniciar(p) {
      p.pulso.userData.apagar();
      p.uno.userData.setLedL(false);
    },
  },

  preguntas: [
    {
      pregunta: '¿Por qué en la fórmula se divide entre 2?',
      opciones: ['Porque el sensor tiene dos "ojos"', 'Porque el sonido va hasta el objeto y regresa: recorre el doble', 'Para que el número sea más pequeño'],
      correcta: 1,
      explicacion: 'pulseIn mide el tiempo de ida y vuelta. La distancia al objeto es solo la mitad del camino.',
    },
    {
      pregunta: 'Si pulseIn da 1166 microsegundos, ¿a qué distancia está el objeto?',
      opciones: ['Unos 10 cm', 'Unos 20 cm', 'Unos 40 cm'],
      correcta: 1,
      explicacion: '1166 × 0.0343 ÷ 2 = 20.0 cm.',
    },
    {
      pregunta: '¿Para qué sirve float en float distancia?',
      opciones: ['Para guardar números con decimales', 'Para que el número flote en la pantalla', 'Para guardar texto'],
      correcta: 0,
      explicacion: 'int solo guarda enteros (20). float guarda decimales (20.03). La distancia casi nunca es un número exacto.',
    },
  ],
  reto: {
    texto: 'Haz un sensor de reversa como el de los coches: agrega el buzzer de la práctica A5 y haz que pite más rápido entre más cerca esté la caja.',
    pista: 'Con el buzzer en el pin 8: si distancia < 30, tone(8, 1000); delay(50); noTone(8); y luego espera delay(distancia * 10); así, más cerca = pausas más cortas.',
  },
};
