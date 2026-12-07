// ==========================================================
// Práctica E6. Estación del clima por WiFi: el ESP32 se conecta a la red WiFi de la casa (WiFi.begin)
// y muestra la temperatura y la humedad del DHT11 en una página web que se actualiza sola cada 5 segundos.
// Circuito de E3: ESP32 en las filas b e i (D23 en la columna 16; 3V3 en la 2, GND en la 3, GPIO 4 en la 6).
// Módulo DHT11: S en j20, + en j21 y − en j22.
//   j6 (GPIO 4) → f20 (S, datos) · j2 (3V3) → g21 (+) · j3 (GND) → h22 (−)
// En la simulación, la red de la casa se llama "MiCasa" (clave "clave1234") y el módem le da al ESP32 la IP 192.168.1.75.
// ==========================================================

const NOMBRE_RED = 'MiCasa';
const CLAVE = 'clave1234';
const SEGUNDOS = 5;

/** La misma página que arma mandarPagina() en el código de C++ (renglón por renglón). */
export function paginaClima(temperatura, humedad) {
  let html = "<!DOCTYPE html><html><head><meta charset='utf-8'>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += `<meta http-equiv='refresh' content='${SEGUNDOS}'>`;
  html += '<style>body{font-family:sans-serif; text-align:center}';
  html += '.dato{font-size:48px; font-weight:bold; margin:0}</style>';
  html += '</head><body>';
  html += '<h1>Estación del clima</h1>';
  if (Number.isNaN(temperatura) || Number.isNaN(humedad)) {
    html += '<p>No se pudo leer el sensor</p>';
  } else {
    html += '<p>Temperatura</p>';
    html += `<p class='dato'>${temperatura.toFixed(0)} °C</p>`;
    html += '<p>Humedad</p>';
    html += `<p class='dato'>${humedad.toFixed(0)} %</p>`;
  }
  html += '<p>Se actualiza cada 5 segundos</p>';
  html += '</body></html>';
  return html;
}

export default {
  id: 'e6',
  placa: 'esp32',
  numero: 'E6',
  titulo: 'Estación del clima por WiFi',
  objetivo: 'Conectar el ESP32 a la red WiFi de la casa y ver la temperatura y la humedad del DHT11 en una página web desde el celular.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor DHT11 en módulo de 3 pines (S, +, −)', ficha: null },
    { cantidad: 3, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Red WiFi de 2.4 GHz (la de tu casa) y un celular conectado a ella', ficha: null },
  ],

  montaje({ M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);
    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);
    const dht = M.dht11Modulo();
    M.colocarEn(dht, 'S', hoyo('j', 20), 3 * MM);
    return {
      pb, esp, dht,
      cableDatos: M.cable(hoyo('j', 6), hoyo('f', 20), 'verde', { altura: 10 * MM }),
      cable3v3: M.cable(hoyo('j', 2), hoyo('g', 21), 'rojo', { altura: 14 * MM }),
      cableGnd: M.cable(hoyo('j', 3), hoyo('h', 22), 'negro', { altura: 6 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Coloca el DHT11 como en E3: S en j20, + en j21 y − en j22, con la rejilla hacia afuera.', piezas: ['dht'], nuevo: 'DHT11: S, +, −' },
    { texto: 'Une j2 (3V3) con g21 (+), j3 (GND) con h22 (−) y j6 (D4, GPIO 4) con f20 (S, datos). Es el mismo circuito de E3.', piezas: ['cable3v3', 'cableGnd', 'cableDatos'], nuevo: 'Energía y datos' },
    { texto: 'En el código, escribe en NOMBRE_RED y CLAVE el nombre y la contraseña de la red WiFi de tu casa, tal cual (mayúsculas y minúsculas cuentan). El ESP32 solo se conecta a redes de 2.4 GHz: si tu módem tiene dos redes, usa la que no dice "5G".', piezas: [] },
    { texto: 'Sube el programa y abre el monitor serie a 115200 baudios (presiona EN si no ves nada). Aparecen puntos mientras se conecta y luego la dirección de la página, por ejemplo http://192.168.1.75. Anótala.', piezas: [] },
    { texto: 'Conecta tu celular a la misma red de la casa, abre el navegador y escribe la dirección que anotaste. La página se actualiza sola cada 5 segundos. Sopla suavemente al sensor: la humedad sube.', piezas: [] },
  ],

  codigo: {
    archivo: 'e6_clima_wifi.ino',
    bloques: [
      {
        titulo: 'Bibliotecas, red y sensor',
        explicacion: 'Ahora el ESP32 no crea su red: se conecta a la de tu casa, como un celular más. Por eso necesita el nombre y la clave de esa red.',
        lineas: [
          ['// Práctica E6: estación del clima por WiFi', ''],
          ['// El ESP32 se conecta a la red WiFi de tu casa y muestra la temperatura', ''],
          ['// y la humedad del DHT11 en una página web que se actualiza sola.', ''],
          ['// Módulo DHT11: S al GPIO 4, + a 3V3 y − a GND.', ''],
          ['// Biblioteca: "DHT sensor library" de Adafruit.', ''],
          ['', ''],
          ['#include <WiFi.h>', 'Para conectarse a la red WiFi.'],
          ['#include <WebServer.h>', 'Para hacer la página web, como en E5.'],
          ['#include <DHT.h>', 'Para leer el sensor, como en E3.'],
          ['', ''],
          ['const char* NOMBRE_RED = "MiCasa";  // el nombre de la red de tu casa', 'Cámbialo por el nombre de tu red, tal como aparece en el celular.'],
          ['const char* CLAVE = "clave1234";    // la contraseña de esa red', 'Y aquí su contraseña. Cuida de no compartir el código con tu clave real.'],
          ['', ''],
          ['WebServer servidor(80);', 'El servidor web en el puerto 80, igual que en E5.'],
          ['DHT dht(4, DHT11);  // el DHT11 en el GPIO 4', 'El sensor en el GPIO 4, igual que en E3.'],
          ['', ''],
        ],
      },
      {
        titulo: 'La página con los datos: mandarPagina()',
        explicacion: 'Cada vez que el celular pide la página, el ESP32 lee el sensor y escribe los números dentro del HTML.',
        lineas: [
          ['void mandarPagina() {', ''],
          ['  float temperatura = dht.readTemperature();', 'Leemos el sensor justo cuando piden la página: así el dato siempre es nuevo.'],
          ['  float humedad = dht.readHumidity();', ''],
          ['', ''],
          ['  String html = "<!DOCTYPE html><html><head><meta charset=\'utf-8\'>";', 'Empieza la página, igual que en E5.'],
          ['  html += "<meta name=\'viewport\' content=\'width=device-width, initial-scale=1\'>";', 'A la medida de la pantalla del celular.'],
          ['  html += "<meta http-equiv=\'refresh\' content=\'5\'>";  // se vuelve a pedir cada 5 s', 'refresh le dice al navegador: "vuelve a pedir esta página cada 5 segundos". Así los datos se actualizan solos.'],
          ['  html += "<style>body{font-family:sans-serif; text-align:center}";', 'Letra sencilla y todo centrado.'],
          ['  html += ".dato{font-size:48px; font-weight:bold; margin:0}</style>";', 'Lo que tenga class=\'dato\' se ve con números grandes y gruesos.'],
          ['  html += "</head><body>";', ''],
          ['  html += "<h1>Estación del clima</h1>";', 'El título de la página.'],
          ['  if (isnan(temperatura) || isnan(humedad)) {', 'Si el sensor no contestó (como en E3)…'],
          ['    html += "<p>No se pudo leer el sensor</p>";', '…la página lo dice en lugar de mostrar números falsos.'],
          ['  } else {', ''],
          ['    html += "<p>Temperatura</p>";', ''],
          ['    html += "<p class=\'dato\'>" + String(temperatura, 0) + " °C</p>";', 'String(temperatura, 0) convierte el número en texto sin decimales (24.00 → "24"). Con + se pegan los textos.'],
          ['    html += "<p>Humedad</p>";', ''],
          ['    html += "<p class=\'dato\'>" + String(humedad, 0) + " %</p>";', 'Lo mismo con la humedad.'],
          ['  }', ''],
          ['  html += "<p>Se actualiza cada 5 segundos</p>";', ''],
          ['  html += "</body></html>";', ''],
          ['  servidor.send(200, "text/html", html);', 'Manda la página al celular.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Conectarse a la red: setup()',
        explicacion: 'El ESP32 tarda unos segundos en conectarse. Mientras tanto, escribe puntos en el monitor serie.',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(115200);', ''],
          ['  dht.begin();', ''],
          ['', ''],
          ['  WiFi.begin(NOMBRE_RED, CLAVE);  // conectarse a la red de la casa', 'begin empieza a conectarse a tu red con su nombre y su clave.'],
          ['  Serial.print("Conectando a ");', ''],
          ['  Serial.println(NOMBRE_RED);', ''],
          ['  while (WiFi.status() != WL_CONNECTED) {  // mientras NO esté conectado…', 'while repite lo de adentro mientras se cumpla la condición. != significa "es diferente de". WL_CONNECTED quiere decir "conectado".'],
          ['    delay(500);', 'Espera medio segundo…'],
          ['    Serial.print(".");', '…y escribe un punto. Si los puntos nunca terminan, revisa el nombre y la clave de la red.'],
          ['  }', ''],
          ['  Serial.println();', 'Cambia de renglón después de los puntos.'],
          ['  Serial.print("Conectado. Abre en tu celular: http://");', ''],
          ['  Serial.println(WiFi.localIP());', 'localIP() es la dirección que el módem le dio al ESP32 (por ejemplo 192.168.1.75). Puede cambiar de una casa a otra.'],
          ['', ''],
          ['  servidor.on("/", mandarPagina);', 'Cuando pidan la página principal, se ejecuta mandarPagina.'],
          ['  servidor.begin();', 'Enciende el servidor.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Atender al celular: loop()',
        explicacion: 'Igual que en E5: revisar todo el tiempo si alguien pidió la página.',
        lineas: [
          ['void loop() {', ''],
          ['  servidor.handleClient();', 'Si llegó una petición, ejecuta mandarPagina.'],
          ['  delay(2);', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      g.servidor = A.crearServidor(80);
      const mandarPagina = () => {
        const temperatura = A.sensor('temperatura');
        const humedad = A.sensor('humedad');
        g.servidor.send(200, 'text/html', paginaClima(temperatura, humedad));
      };
      A.Serial.begin(115200);
      A.WiFi.begin(NOMBRE_RED, CLAVE);
      A.Serial.print('Conectando a ');
      A.Serial.println(NOMBRE_RED);
      while (A.WiFi.status() !== A.WL_CONNECTED) {
        yield A.delay(500);
        A.Serial.print('.');
      }
      A.Serial.println();
      A.Serial.print('Conectado. Abre en tu celular: http://');
      A.Serial.println(A.WiFi.localIP());
      g.servidor.on('/', mandarPagina);
      g.servidor.begin();
    },
    *loop(A) {
      A.globales.servidor.handleClient();
      yield A.delay(2);
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar" y espera a que el monitor serie diga la dirección. En el celular de abajo conéctate a la red "${NOMBRE_RED}" (clave ${CLAVE}, la misma del código) y escribe esa dirección. Mueve los deslizadores: la página cambia sola cada 5 segundos.`,
    pines: [[4, 'DHT11 (datos)']],
    enfoque: ['esp', 'dht'],
    celular: { redes: [{ nombre: NOMBRE_RED, clave: CLAVE }] },
    controles: [
      { tipo: 'deslizador', id: 'temp', etiqueta: 'Temperatura del aire', min: 0, max: 50, valor: 24, formato: (v) => `${v} °C` },
      { tipo: 'deslizador', id: 'hum', etiqueta: 'Humedad del aire', min: 20, max: 90, valor: 55, formato: (v) => `${v} %` },
      { tipo: 'interruptor', id: 'suelto', etiqueta: 'Desconectar el cable de datos del DHT11 (toca otra vez para conectarlo)', alCambiar: (si, p) => { p.cableDatos.visible = !si; } },
    ],
    // El DHT11 entrega números enteros (sin decimales).
    leerSensor: (nombre, estado) => {
      if (estado.suelto) return NaN;
      return nombre === 'temperatura' ? Math.round(estado.temp) : Math.round(estado.hum);
    },
    textoPin: (pin, estado) => (pin === 4
      ? (estado.suelto ? 'desconectado: no responde' : `el DHT11 manda ${Math.round(estado.temp)} °C y ${Math.round(estado.hum)} %`)
      : null),
    reiniciar(p) { p.cableDatos.visible = true; },
  },

  preguntas: [
    {
      pregunta: 'En E5 la dirección era 192.168.4.1. ¿Por qué aquí es otra?',
      opciones: ['Porque ahora el módem de la casa le da la dirección al ESP32', 'Porque el DHT11 cambia la dirección', 'Porque la página tiene otro nombre'],
      correcta: 0,
      explicacion: 'En E5 el ESP32 creaba su red y él ponía las direcciones. Aquí entra a la red de la casa y el módem le asigna una. Por eso hay que leerla en el monitor serie.',
    },
    {
      pregunta: '¿Qué hace la línea con http-equiv=\'refresh\' content=\'5\'?',
      opciones: ['Apaga la página después de 5 segundos', 'Hace que el navegador vuelva a pedir la página cada 5 segundos', 'Lee el sensor 5 veces'],
      correcta: 1,
      explicacion: 'Cada 5 segundos el celular pide otra vez la página; el ESP32 lee el sensor y contesta con los datos nuevos.',
    },
    {
      pregunta: 'En el monitor serie solo salen puntos: ". . . . . ." y nunca dice "Conectado". ¿Qué revisas?',
      opciones: ['Los cables del DHT11', 'El nombre y la clave de la red en el código, y que la red sea de 2.4 GHz', 'Que el celular tenga saldo'],
      correcta: 1,
      explicacion: 'El while espera hasta que se conecte. Si el nombre o la clave tienen un error (mayúsculas, espacios) o la red es de 5 GHz, nunca se conecta.',
    },
  ],
  reto: {
    texto: 'Haz que la página muestre en rojo el aviso "¡Hace calor!" cuando la temperatura pase de 30 °C.',
    pista: 'Dentro del else, después de la temperatura, agrega: if (temperatura > 30) { html += "<p style=\'color:red; font-size:28px\'>¡Hace calor!</p>"; }. Pruébalo con el deslizador o calentando el sensor con tu mano.',
  },
};
