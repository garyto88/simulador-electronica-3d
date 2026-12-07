// ==========================================================
// Práctica E5. Control por WiFi: el ESP32 crea su propia red (modo punto de acceso, softAP)
// y una página web con dos botones para prender y apagar un LED desde el celular (WebServer.h).
// ESP32 como en E1 (filas b e i, D23 en la columna 16).
//   GPIO 23 = columna 16 → cable j16 → j20 · resistencia 220 Ω g20–g24 · LED i24/i25 · j25 → j3 (GND).
// La simulación tiene un celular: se conecta a la red "ESP32-Equipo1" y abre http://192.168.4.1.
// ==========================================================

const NOMBRE_RED = 'ESP32-Equipo1';
const CLAVE = '12345678';
const LED = 23;

/** La misma página que arma mandarPagina() en el código de C++ (renglón por renglón). */
export function paginaLed(ledPrendido) {
  let html = "<!DOCTYPE html><html><head><meta charset='utf-8'>";
  html += "<meta name='viewport' content='width=device-width, initial-scale=1'>";
  html += '<style>body{font-family:sans-serif; text-align:center}';
  html += 'a{display:block; margin:20px; padding:20px; font-size:30px; color:white; background:#0b6e4f}</style>';
  html += '</head><body>';
  html += '<h1>LED por WiFi</h1>';
  if (ledPrendido) {
    html += '<p>El LED está PRENDIDO</p>';
  } else {
    html += '<p>El LED está APAGADO</p>';
  }
  html += "<a href='/prender'>Prender</a>";
  html += "<a href='/apagar'>Apagar</a>";
  html += '</body></html>';
  return html;
}

export default {
  id: 'e5',
  placa: 'esp32',
  numero: 'E5',
  titulo: 'Control por WiFi',
  objetivo: 'Hacer que el ESP32 cree su propia red WiFi y una página web con botones para prender y apagar un LED desde el celular.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Celular o computadora con WiFi (no necesita internet ni saldo)', ficha: null },
  ],

  montaje({ M, MM }) {
    const pb = M.protoboard();
    pb.updateMatrix();
    const hoyo = (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix);

    const esp = M.esp32DevKit();
    M.colocarEn(esp, 'D23', hoyo('i', 16), 3 * MM);
    const resistencia = M.resistencia({ bandas: ['rojo', 'rojo', 'café', 'dorado'], separacion: 4 });
    M.colocarEn(resistencia, 'a', hoyo('g', 20), 2.5 * MM);
    const led = M.led({ color: 'rojo' });
    led.rotation.y = Math.PI; // ánodo (patita larga) a la izquierda
    M.colocarEn(led, 'anodo', hoyo('i', 24), 3 * MM);

    return {
      pb, esp, resistencia, led,
      cable23: M.cable(hoyo('j', 16), hoyo('j', 20), 'naranja', { altura: 6 * MM }),
      cableGnd: M.cable(hoyo('j', 25), hoyo('j', 3), 'negro', { altura: 12 * MM }),
    };
  },
  pasos: [
    { texto: 'Coloca el ESP32 en la protoboard como en la práctica E1: filas b e i, del 3V3 en la columna 2 al D23 en la columna 16.', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Arma el LED como en E2: resistencia de 220 Ω de g20 a g24 y LED con la patita larga en i24 y la corta en i25.', piezas: ['resistencia', 'led'], nuevo: 'LED y resistencia' },
    { texto: 'Une j16 (columna del D23, GPIO 23) con j20, y j25 (patita corta del LED) con j3 (GND). El circuito es el mismo de E2, sin el aluminio: lo nuevo está en el programa.', piezas: ['cable23', 'cableGnd'], nuevo: 'GPIO 23 y GND' },
    { texto: 'En el código, cambia el número de "ESP32-Equipo1" por el de tu equipo para que cada red tenga un nombre distinto en el salón. La clave debe tener al menos 8 caracteres (si es más corta, la red no se crea).', piezas: [] },
    { texto: 'Sube el programa y abre el monitor serie a 115200 baudios. Si no ves nada, presiona el botón EN de la placa: el programa vuelve a empezar y escribe el nombre de la red y la dirección de la página.', piezas: [] },
    { texto: 'En tu celular, abre Wi-Fi y conéctate a la red de tu equipo con su clave. Si dice "sin internet", elige mantener la conexión (y apaga los datos móviles si la página no abre). Luego abre el navegador y escribe 192.168.4.1.', piezas: [] },
  ],

  codigo: {
    archivo: 'e5_control_wifi.ino',
    bloques: [
      {
        titulo: 'Bibliotecas, nombres y el servidor',
        explicacion: 'El ESP32 crea su propia red WiFi, como el módem de una casa, pero sin internet. Tu celular se conecta a ella y le pide una página.',
        lineas: [
          ['// Práctica E5: control por WiFi', ''],
          ['// El ESP32 crea su propia red WiFi y una página web con dos botones', ''],
          ['// para prender y apagar un LED desde el celular.', ''],
          ['// LED rojo en el GPIO 23 con resistencia de 220 ohms.', ''],
          ['', ''],
          ['#include <WiFi.h>       // para crear la red WiFi', 'WiFi.h ya viene con el paquete del ESP32: no hay que instalar nada.'],
          ['#include <WebServer.h>  // para hacer la página web', 'WebServer.h convierte al ESP32 en un servidor web: una computadora que contesta cuando le piden una página.'],
          ['', ''],
          ['const char* NOMBRE_RED = "ESP32-Equipo1";  // cambia el número de tu equipo', 'const char* guarda un texto que no cambia. Es el nombre que verás en la lista de redes del celular.'],
          ['const char* CLAVE = "12345678";            // mínimo 8 caracteres', 'La contraseña de la red. Con menos de 8 caracteres el ESP32 no crea la red.'],
          ['const int LED = 23;', 'El LED rojo va en el GPIO 23 (en la placa dice D23).'],
          ['', ''],
          ['WebServer servidor(80);    // servidor web en el puerto 80', 'Creamos el servidor. El 80 es el "puerto": la puerta por donde llegan las páginas web normales (http).'],
          ['bool ledPrendido = false;  // false = apagado', 'bool guarda solo verdadero (true) o falso (false). Así la página sabe qué decir.'],
          ['', ''],
        ],
      },
      {
        titulo: 'La página web: mandarPagina()',
        explicacion: 'Una página web es texto escrito en HTML. El ESP32 la va armando pedazo por pedazo en una variable y al final la manda al celular.',
        lineas: [
          ['void mandarPagina() {', 'Una función nuestra: un grupo de instrucciones con nombre que podemos usar varias veces.'],
          ['  String html = "<!DOCTYPE html><html><head><meta charset=\'utf-8\'>";', 'String guarda texto que puede crecer. Empieza la página; charset utf-8 sirve para que se vean bien los acentos.'],
          ['  html += "<meta name=\'viewport\' content=\'width=device-width, initial-scale=1\'>";', 'Pide que la página se vea a la medida de la pantalla del celular. += significa "pégale al final".'],
          ['  html += "<style>body{font-family:sans-serif; text-align:center}";', 'El estilo dice cómo se ve: letra sencilla y todo centrado.'],
          ['  html += "a{display:block; margin:20px; padding:20px; font-size:30px; color:white; background:#0b6e4f}</style>";', 'Los enlaces (a) se ven como botones grandes, verdes y con letra blanca, fáciles de tocar.'],
          ['  html += "</head><body>";', 'Aquí empieza lo que se ve en la pantalla (body = cuerpo).'],
          ['  html += "<h1>LED por WiFi</h1>";', 'h1 es un título grande.'],
          ['  if (ledPrendido) {', 'La página cambia según cómo está el LED.'],
          ['    html += "<p>El LED está PRENDIDO</p>";', 'p es un párrafo.'],
          ['  } else {', ''],
          ['    html += "<p>El LED está APAGADO</p>";', ''],
          ['  }', ''],
          ['  html += "<a href=\'/prender\'>Prender</a>";', 'Un enlace: al tocarlo, el celular le pide al ESP32 la dirección /prender.'],
          ['  html += "<a href=\'/apagar\'>Apagar</a>";', 'Otro enlace, que pide /apagar.'],
          ['  html += "</body></html>";', 'Se cierra la página.'],
          ['  servidor.send(200, "text/html", html);', 'Manda la página al celular. 200 quiere decir "todo bien" y "text/html" avisa que es una página web.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Qué hacer con cada dirección',
        explicacion: 'Cuando el celular pide /prender o /apagar, el ESP32 mueve el LED y vuelve a mandar la página.',
        lineas: [
          ['void prender() {', 'Esta función se ejecuta cuando el celular pide /prender.'],
          ['  ledPrendido = true;', 'Anotamos que ahora está prendido…'],
          ['  digitalWrite(LED, HIGH);', '…y lo prendemos de verdad (3.3 V en el GPIO 23).'],
          ['  Serial.println("Desde el celular: PRENDER");', 'Avisa en el monitor serie, para que veas que la orden llegó.'],
          ['  mandarPagina();', 'Contesta con la página, que ahora dice PRENDIDO.'],
          ['}', ''],
          ['', ''],
          ['void apagar() {', 'Igual, pero para /apagar.'],
          ['  ledPrendido = false;', ''],
          ['  digitalWrite(LED, LOW);', ''],
          ['  Serial.println("Desde el celular: APAGAR");', ''],
          ['  mandarPagina();', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preparación: setup()',
        explicacion: 'Creamos la red, decimos qué función atiende cada dirección y encendemos el servidor.',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', ''],
          ['  digitalWrite(LED, LOW);', 'Empieza apagado, igual que dice ledPrendido.'],
          ['  Serial.begin(115200);', ''],
          ['', ''],
          ['  WiFi.softAP(NOMBRE_RED, CLAVE);  // crea la red WiFi', 'softAP = "punto de acceso": el ESP32 crea su propia red con ese nombre y esa clave.'],
          ['  Serial.print("Red WiFi: ");', ''],
          ['  Serial.println(NOMBRE_RED);', ''],
          ['  Serial.print("Abre en tu celular: http://");', ''],
          ['  Serial.println(WiFi.softAPIP());  // 192.168.4.1', 'softAPIP() da la dirección IP del ESP32 en su red. Casi siempre es 192.168.4.1. Es la que escribes en el navegador.'],
          ['', ''],
          ['  servidor.on("/", mandarPagina);  // la página principal', 'on = "cuando pidan…". Si piden "/" (la página principal), se ejecuta mandarPagina.'],
          ['  servidor.on("/prender", prender);', 'Si piden /prender, se ejecuta la función prender.'],
          ['  servidor.on("/apagar", apagar);', 'Si piden /apagar, se ejecuta apagar.'],
          ['  servidor.begin();', 'Enciende el servidor: desde ahora escucha a los celulares.'],
          ['  Serial.println("Servidor listo");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Atender al celular: loop()',
        explicacion: 'El loop revisa una y otra vez si alguien pidió una página.',
        lineas: [
          ['void loop() {', ''],
          ['  servidor.handleClient();  // ¿alguien pidió una página?', 'handleClient revisa si llegó una petición y ejecuta la función que le toca. Si no se llama seguido, el celular se queda esperando.'],
          ['  delay(2);', 'Una pausa muy corta (2 milisegundos) para que el ESP32 también atienda el WiFi.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      const g = A.globales;
      g.ledPrendido = false;
      g.servidor = A.crearServidor(80);
      const mandarPagina = () => g.servidor.send(200, 'text/html', paginaLed(g.ledPrendido));
      const prender = () => {
        g.ledPrendido = true;
        A.digitalWrite(LED, A.HIGH);
        A.Serial.println('Desde el celular: PRENDER');
        mandarPagina();
      };
      const apagar = () => {
        g.ledPrendido = false;
        A.digitalWrite(LED, A.LOW);
        A.Serial.println('Desde el celular: APAGAR');
        mandarPagina();
      };
      A.pinMode(LED, A.OUTPUT);
      A.digitalWrite(LED, A.LOW);
      A.Serial.begin(115200);
      A.WiFi.softAP(NOMBRE_RED, CLAVE);
      A.Serial.print('Red WiFi: ');
      A.Serial.println(NOMBRE_RED);
      A.Serial.print('Abre en tu celular: http://');
      A.Serial.println(A.WiFi.softAPIP());
      g.servidor.on('/', mandarPagina);
      g.servidor.on('/prender', prender);
      g.servidor.on('/apagar', apagar);
      g.servidor.begin();
      A.Serial.println('Servidor listo');
    },
    *loop(A) {
      A.globales.servidor.handleClient();
      yield A.delay(2);
    },
  },

  simulacion: {
    explicacion: `Presiona "Ejecutar". En el celular de abajo toca la red "${NOMBRE_RED}", escribe la clave ${CLAVE} y luego escribe en el navegador la dirección que aparece en el monitor serie. Toca Prender y Apagar y mira el LED.`,
    pines: [[LED, 'LED rojo']],
    enfoque: ['esp', 'led', 'resistencia'],
    celular: true,
    alPin(pin, valor, tipo, p) {
      // Con 3.3 V y 220 Ω pasan unos 6 mA: el LED brilla un poco menos que con el Arduino.
      if (pin === LED) p.led.userData.setEncendido(valor ? 0.6 : 0);
    },
    reiniciar(p) { p.led.userData.setEncendido(0); },
  },

  preguntas: [
    {
      pregunta: '¿Qué escribes en el navegador del celular para abrir la página del ESP32?',
      opciones: ['www.esp32.com', '192.168.4.1', 'ESP32-Equipo1'],
      correcta: 1,
      explicacion: 'Es la dirección IP que da WiFi.softAPIP() y que aparece en el monitor serie. ESP32-Equipo1 es el nombre de la red, no de la página.',
    },
    {
      pregunta: '¿Necesitas internet o datos móviles para que funcione?',
      opciones: ['Sí, la página está en internet', 'No: el celular se conecta directo a la red que crea el ESP32', 'Solo para descargar la app'],
      correcta: 1,
      explicacion: 'El ESP32 crea su propia red y él mismo guarda la página. Por eso el celular dice "sin internet", y aun así funciona.',
    },
    {
      pregunta: 'Si borras servidor.handleClient(); del loop, ¿qué pasa al tocar Prender?',
      opciones: ['El LED se prende igual', 'El celular se queda cargando: nadie atiende la petición', 'El LED se prende y se apaga solo'],
      correcta: 1,
      explicacion: 'handleClient es el que revisa si llegó una petición y ejecuta prender(). Sin él, las peticiones se quedan esperando.',
    },
  ],
  reto: {
    texto: 'Agrega a la página dos botones más para el LED azul de la placa (GPIO 2): "Azul prender" y "Azul apagar".',
    pista: 'En setup pon pinMode(2, OUTPUT); y servidor.on("/azul-prender", azulPrender);. Escribe la función azulPrender() con digitalWrite(2, HIGH); y mandarPagina(); y agrega en mandarPagina el enlace html += "<a href=\'/azul-prender\'>Azul prender</a>"; (y lo mismo para apagar).',
  },
};
