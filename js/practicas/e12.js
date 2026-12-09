// ==========================================================
// Práctica E12. Controlar un LED desde el celular por internet (desde cualquier lugar, no solo la red de la casa).
// Mismo servicio de E11 (ThingSpeak), con un segundo canal "Control del LED" que solo guarda 1 (prender) o 0 (apagar):
//   - El celular escribe la orden abriendo un enlace guardado en favoritos:
//       http://api.thingspeak.com/update?api_key=CLAVE_DE_ESCRITURA&field1=1   (o field1=0)
//   - El ESP32 pregunta cada 5 segundos por el último valor:
//       http://api.thingspeak.com/channels/CANAL/fields/1/last.txt?api_key=CLAVE_DE_LECTURA
//     ThingSpeak contesta solo el valor ("1" o "0"), o -1 si la clave no le da permiso.
// Circuito de E1: LED rojo con 220 Ω en el GPIO 4. El LED azul de la placa (GPIO 2) se prende al conectarse al WiFi.
// ==========================================================

import e1 from './e1.js';
import { MINIMO_MS } from './e11.js';

const NOMBRE_RED = 'MiCasa';
const CLAVE = 'clave1234';
export const CANAL = '1234567';
export const CLAVE_LECTURA = 'QRST5678UVWX9012';
export const CLAVE_ESCRITURA = 'WXYZ4321MNOP8765';
const LED = 4;
const ESPERA = 5000;

/** Enlace que el celular guarda en favoritos para dar una orden (1 = prender, 0 = apagar). */
export const enlaceOrden = (v) => `http://api.thingspeak.com/update?api_key=${CLAVE_ESCRITURA}&field1=${v}`;

/**
 * Servidor simulado del canal "Control del LED". datos = { registros: [{ t, v }], ultimo }.
 * Escribir: update?api_key&field1 → número de registro o "0" (otra clave o menos de 15 s).
 * Leer: channels/CANAL/fields/1/last.txt?api_key → el último valor, o "-1" sin permiso.
 */
export function servidorControl(url, datos, reloj) {
  const esc = /^http:\/\/api\.thingspeak\.com\/update\?(.*)$/.exec(url);
  if (esc) {
    const q = new URLSearchParams(esc[1]);
    if (q.get('api_key') !== CLAVE_ESCRITURA) return { codigo: 200, cuerpo: '0', motivo: 'esa no es la clave de escritura del canal' };
    if (datos.ultimo !== undefined && reloj - datos.ultimo < MINIMO_MS) {
      return { codigo: 200, cuerpo: '0', motivo: `pasaron solo ${((reloj - datos.ultimo) / 1000).toFixed(0)} s desde la orden anterior; el plan gratuito pide 15 s` };
    }
    const v = q.get('field1');
    if (v === null) return { codigo: 200, cuerpo: '0', motivo: 'falta field1' };
    datos.registros.push({ t: reloj, v });
    datos.ultimo = reloj;
    return { codigo: 200, cuerpo: String(datos.registros.length) };
  }
  const lee = /^http:\/\/api\.thingspeak\.com\/channels\/(\d+)\/fields\/1\/last\.txt\?(.*)$/.exec(url);
  if (lee) {
    const q = new URLSearchParams(lee[2]);
    if (lee[1] !== CANAL || q.get('api_key') !== CLAVE_LECTURA) return { codigo: 200, cuerpo: '-1' };
    const u = datos.registros[datos.registros.length - 1];
    return { codigo: 200, cuerpo: u ? u.v : '' };
  }
  return { codigo: 404, cuerpo: '' };
}

const canal = (estado) => estado._ctrl || (estado._ctrl = { registros: [] });

/** Panel con el celular (2 enlaces en favoritos) y lo que guarda el canal. */
function panelCelular(estado) {
  const elemento = document.createElement('section');
  elemento.className = 'canal-sim';
  let arduino = null;
  const respuesta = document.createElement('p');
  respuesta.className = 'canal-ultimo';
  respuesta.setAttribute('aria-live', 'polite');
  const estadoCanal = document.createElement('p');
  estadoCanal.className = 'canal-titulo';
  const orden = (v) => {
    if (!arduino) { respuesta.textContent = 'Primero presiona "Ejecutar": así corre el reloj de la simulación.'; return; }
    const r = servidorControl(enlaceOrden(v), canal(estado), arduino.reloj);
    respuesta.textContent = r.cuerpo === '0'
      ? `El navegador muestra: 0 → no se guardó (${r.motivo}). Espera y vuelve a tocar.`
      : `El navegador muestra: ${r.cuerpo} → la orden "${v === 1 ? 'prender' : 'apagar'}" quedó guardada como registro ${r.cuerpo}. El ESP32 la verá la próxima vez que pregunte.`;
    pintarCanal();
  };
  const boton = (texto, v) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'boton'; b.textContent = texto;
    b.addEventListener('click', () => orden(v));
    return b;
  };
  const fila = document.createElement('div');
  fila.className = 'banco-acciones';
  fila.append(boton('⭐ Prender LED', 1), boton('⭐ Apagar LED', 0));
  const nota = document.createElement('p');
  nota.className = 'nota';
  nota.textContent = 'Son dos enlaces guardados en favoritos (…/update?api_key=…&field1=1 y &field1=0). El celular puede estar en la escuela, con datos: no necesita estar en la red de la casa.';
  const t = document.createElement('h3');
  t.textContent = 'Tu celular, lejos de casa';
  elemento.append(t, nota, fila, respuesta, estadoCanal);
  function pintarCanal() {
    const d = canal(estado);
    const u = d.registros[d.registros.length - 1];
    estadoCanal.innerHTML = `Canal "Control del LED": ${u ? `último valor <strong>${u.v}</strong> (${u.v === '1' ? 'prender' : 'apagar'}), ${d.registros.length} orden${d.registros.length === 1 ? '' : 'es'} guardada${d.registros.length === 1 ? '' : 's'}` : 'todavía sin órdenes'}.`;
  }
  return {
    elemento,
    pintar(est, a) {
      arduino = a;
      if (!a && !est._ctrl) respuesta.textContent = '';
      pintarCanal();
    },
  };
}

export default {
  id: 'e12',
  placa: 'esp32',
  numero: 'E12',
  titulo: 'Controlar un LED por internet',
  objetivo: 'Prender y apagar un LED del ESP32 desde el celular estando en cualquier lugar, usando un canal de internet como punto de encuentro.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'LED rojo de 5 mm', ficha: 'led' },
    { cantidad: 1, nombre: 'Resistencia de 220 Ω (rojo, rojo, café, dorado)', ficha: 'resistencia' },
    { cantidad: 2, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Red WiFi de 2.4 GHz con internet y la cuenta de ThingSpeak de E11', ficha: null },
    { cantidad: 1, nombre: 'Un celular con internet (datos o cualquier WiFi)', ficha: null },
  ],

  montaje: e1.montaje,
  pasos: [
    { texto: 'Arma el circuito de E1: ESP32 en las filas b e i (del 3V3 en la columna 2 al D23 en la 16).', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'Resistencia de 220 Ω de g20 a g24 y LED rojo con la patita larga en i24 y la corta en i25.', piezas: ['resistencia', 'led'], nuevo: '220 Ω y LED' },
    { texto: 'Une j6 (GPIO 4) con j20 y j25 (patita corta del LED) con j3 (GND).', piezas: ['cable4', 'cableGnd'], nuevo: 'GPIO 4 → LED → GND' },
    { texto: 'Con el maestro, en ThingSpeak crea otro canal: "Control del LED", con un solo campo (Field 1 = Orden). En "API Keys" copia la Write API Key y la Read API Key, y anota el número del canal (Channel ID).', piezas: [] },
    { texto: 'En el celular guarda en favoritos 2 enlaces: http://api.thingspeak.com/update?api_key=TU_CLAVE_DE_ESCRITURA&field1=1 (prender) y el mismo con field1=0 (apagar). Ábrelos una vez: si el navegador muestra un número, la orden se guardó.', piezas: [] },
    { texto: 'En el código pon tu red WiFi, el número de canal y la Read API Key. Sube el programa: el LED azul de la placa prende al conectarse. Desde el celular (con datos, fuera de la red de la casa) abre "prender": en unos segundos el LED rojo se prende.', piezas: [] },
  ],

  codigo: {
    archivo: 'e12_led_por_internet.ino',
    bloques: [
      {
        titulo: 'Red, canal y LED',
        explicacion: 'El celular deja la orden en el canal y el ESP32 la lee. Ninguno entra a la red del otro: el canal es el punto de encuentro (lección E10).',
        lineas: [
          ['// Práctica E12: controlar un LED desde el celular por internet (ThingSpeak)', ''],
          ['// LED rojo con 220 ohms en el GPIO 4. El LED azul de la placa (GPIO 2) prende al conectarse.', ''],
          ['', ''],
          ['#include <WiFi.h>', ''],
          ['#include <HTTPClient.h>', ''],
          ['', ''],
          ['const char* NOMBRE_RED = "MiCasa";', ''],
          ['const char* CLAVE = "clave1234";', ''],
          ['const char* CANAL = "1234567";                 // el número de tu canal "Control del LED"', 'El Channel ID: lo ves arriba en la página de tu canal.'],
          ['const char* CLAVE_LECTURA = "QRST5678UVWX9012";  // su Read API Key', 'Para LEER basta la clave de lectura. La de escritura solo la tiene tu celular.'],
          ['', ''],
          ['const int LED = 4;', ''],
          ['String ordenAnterior = "";  // para avisar solo cuando la orden cambia', 'Un String que se acuerda de la última orden entre una vuelta del loop y otra.'],
          ['', ''],
        ],
      },
      {
        titulo: 'Conectarse: setup()',
        explicacion: '',
        lineas: [
          ['void setup() {', ''],
          ['  pinMode(LED, OUTPUT);', ''],
          ['  pinMode(2, OUTPUT);  // LED azul de la placa', ''],
          ['  Serial.begin(115200);', ''],
          ['  WiFi.begin(NOMBRE_RED, CLAVE);', ''],
          ['  Serial.print("Conectando");', ''],
          ['  while (WiFi.status() != WL_CONNECTED) {', ''],
          ['    delay(500);', ''],
          ['    Serial.print(".");', ''],
          ['  }', ''],
          ['  Serial.println(" listo");', ''],
          ['  digitalWrite(2, HIGH);  // azul prendido = conectado', 'Una señal para saber, sin computadora, que ya tiene WiFi.'],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Preguntar por la orden: loop()',
        explicacion: 'Cada 5 segundos el ESP32 pregunta "¿cuál es la última orden?". Por eso el LED no cambia al instante: tarda hasta 5 segundos.',
        lineas: [
          ['void loop() {', ''],
          ['  if (WiFi.status() == WL_CONNECTED) {', ''],
          ['    String url = "http://api.thingspeak.com/channels/";', ''],
          ['    url += CANAL;', ''],
          ['    url += "/fields/1/last.txt?api_key=";', 'last.txt = "el último valor del campo 1, como texto".'],
          ['    url += CLAVE_LECTURA;', ''],
          ['', ''],
          ['    HTTPClient http;', ''],
          ['    http.begin(url);', ''],
          ['    int codigo = http.GET();', ''],
          ['    if (codigo == 200) {', ''],
          ['      String orden = http.getString();', 'Llega solo el valor: "1" o "0" (o -1 si la clave no le da permiso).'],
          ['      orden.trim();', 'trim() quita espacios y saltos de línea que pudieran venir pegados.'],
          ['      if (orden == "1") {', ''],
          ['        digitalWrite(LED, HIGH);', ''],
          ['      } else {', 'Cualquier otra cosa (0, -1, vacío) → apagado. Así, si algo falla, el LED queda en un estado seguro.'],
          ['        digitalWrite(LED, LOW);', ''],
          ['      }', ''],
          ['      if (orden != ordenAnterior) {', '!= es "diferente de": solo escribe en el monitor cuando la orden cambia.'],
          ['        Serial.print("Nueva orden: ");', ''],
          ['        Serial.println(orden);', ''],
          ['        ordenAnterior = orden;', ''],
          ['      }', ''],
          ['    } else {', ''],
          ['      Serial.print("Error al leer, codigo ");', ''],
          ['      Serial.println(codigo);', ''],
          ['    }', ''],
          ['    http.end();', ''],
          ['  }', ''],
          ['  delay(5000);  // pregunta cada 5 segundos', ''],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.globales.ordenAnterior = '';
      A.pinMode(LED, A.OUTPUT);
      A.pinMode(2, A.OUTPUT);
      A.Serial.begin(115200);
      A.WiFi.begin(NOMBRE_RED, CLAVE);
      A.Serial.print('Conectando');
      while (A.WiFi.status() !== A.WL_CONNECTED) {
        yield A.delay(500);
        A.Serial.print('.');
      }
      A.Serial.println(' listo');
      A.digitalWrite(2, A.HIGH);
    },
    *loop(A) {
      const g = A.globales;
      if (A.WiFi.status() === A.WL_CONNECTED) {
        const r = A.http(`http://api.thingspeak.com/channels/${CANAL}/fields/1/last.txt?api_key=${CLAVE_LECTURA}`);
        if (r.codigo === 200) {
          const orden = r.cuerpo.trim();
          A.digitalWrite(LED, orden === '1' ? A.HIGH : A.LOW);
          if (orden !== g.ordenAnterior) {
            A.Serial.print('Nueva orden: ');
            A.Serial.println(orden);
            g.ordenAnterior = orden;
          }
        } else {
          A.Serial.print('Error al leer, codigo ');
          A.Serial.println(String(r.codigo));
        }
      }
      yield A.delay(ESPERA);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar": el ESP32 se conecta (se prende el LED azul) y pregunta por la orden cada 5 segundos. Abajo, toca "Prender LED" en el celular: la orden se guarda en el canal y, en unos segundos, el LED rojo se prende. Toca dos veces muy rápido y mira qué contesta el canal.',
    pines: [[2, 'LED azul (conectado)'], [LED, 'LED rojo']],
    enfoque: ['esp', 'led', 'resistencia'],
    redes: [{ nombre: NOMBRE_RED, clave: CLAVE }],
    controles: [
      { tipo: 'interruptor', id: 'sinInternet', etiqueta: 'Se va el internet de la casa (el WiFi sigue prendido)' },
    ],
    http(url, estado, reloj) {
      if (estado.sinInternet) return { codigo: -1, cuerpo: '' };
      return servidorControl(url, canal(estado), reloj);
    },
    panel: panelCelular,
    reiniciarEstado(estado) { delete estado._ctrl; },
    alPin: e1.simulacion.alPin,
    reiniciar: e1.simulacion.reiniciar,
  },

  preguntas: [
    {
      pregunta: '¿Por qué el LED tarda unos segundos en prenderse después de tocar el enlace?',
      opciones: ['Porque el ESP32 solo pregunta por la orden cada 5 segundos', 'Porque el LED se tiene que calentar', 'Porque el celular está lejos'],
      correcta: 0,
      explicacion: 'La orden se queda en el canal hasta que el ESP32 pregunta. Si preguntara más seguido, respondería más rápido, pero gastaría más internet.',
    },
    {
      pregunta: '¿Por qué el código del ESP32 lleva la Read API Key y no la Write API Key?',
      opciones: ['Porque es más corta', 'Porque el ESP32 solo necesita leer la orden; la clave de escritura la tiene solo tu celular, así nadie con el código del ESP32 puede dar órdenes', 'Porque ThingSpeak no tiene clave de escritura'],
      correcta: 1,
      explicacion: 'Dar a cada aparato solo el permiso que necesita es una regla básica de seguridad.',
    },
    {
      pregunta: 'Tocas "Prender" y enseguida "Apagar", y el navegador muestra 0. ¿Qué pasó?',
      opciones: ['El LED se quemó', 'El plan gratuito no guardó la segunda orden porque pasaron menos de 15 segundos', 'Se borró el canal'],
      correcta: 1,
      explicacion: 'ThingSpeak contesta con el número de registro cuando guarda, y con 0 cuando no. Espera 15 segundos y vuelve a intentarlo.',
    },
  ],
  reto: {
    texto: 'Haz que el LED azul parpadee rápido cuando no se pueda leer la orden (sin internet o con error), para darte cuenta sin abrir el monitor serie.',
    pista: 'En el else del código 200 (y si WiFi.status() no es WL_CONNECTED), usa un for que prenda y apague el pin 2 cinco veces con delay(100). Cuando sí lea la orden, deja el pin 2 en HIGH.',
  },
};
