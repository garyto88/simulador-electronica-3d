// ==========================================================
// Práctica E11. Enviar datos a internet: el ESP32 manda la temperatura y la humedad del DHT11 a un canal de
// ThingSpeak (servicio gratuito para proyectos no comerciales) cada 20 segundos, y ThingSpeak dibuja las gráficas.
// Mismo circuito de E3 y E6: DHT11 con S al GPIO 4, + a 3V3 y − a GND.
// Se usa la dirección "update" de ThingSpeak con HTTP (sin "s"):
//   http://api.thingspeak.com/update?api_key=CLAVE&field1=TEMPERATURA&field2=HUMEDAD
// ThingSpeak contesta con el número del registro guardado, o "0" si no lo guardó (clave mal escrita o menos de
// 15 segundos desde el dato anterior: es el límite del plan gratuito).
// En la simulación, la red de la casa se llama "MiCasa" (clave "clave1234") y la Write API Key es la del código.
// ==========================================================

import e6 from './e6.js';

const NOMBRE_RED = 'MiCasa';
const CLAVE = 'clave1234';
export const CLAVE_API = 'ABCD1234EFGH5678';
const ESPERA = 20000;
/** Plan gratuito de ThingSpeak: un dato cada 15 segundos por canal. */
export const MINIMO_MS = 15000;

/**
 * Lo que contesta el "ThingSpeak" simulado a una dirección. datos = { registros: [{ t, f1, f2 }], ultimo }.
 * Regresa { codigo, cuerpo } como HTTPClient: 200 y el número de registro (o "0" si no se guardó).
 */
export function contestarThingSpeak(url, datos, reloj) {
  const m = /^http:\/\/api\.thingspeak\.com\/update\?(.*)$/.exec(url);
  if (!m) return { codigo: 404, cuerpo: '' };
  const q = new URLSearchParams(m[1]);
  if (q.get('api_key') !== CLAVE_API) return { codigo: 200, cuerpo: '0', motivo: 'la clave (api_key) no es la de tu canal' };
  if (datos.ultimo !== undefined && reloj - datos.ultimo < MINIMO_MS) {
    return { codigo: 200, cuerpo: '0', motivo: `llegó ${((reloj - datos.ultimo) / 1000).toFixed(0)} s después del anterior; el plan gratuito pide 15 s o más` };
  }
  const f1 = parseFloat(q.get('field1')), f2 = parseFloat(q.get('field2'));
  if (Number.isNaN(f1) && Number.isNaN(f2)) return { codigo: 200, cuerpo: '0', motivo: 'no trae field1 ni field2' };
  datos.registros.push({ t: reloj, f1, f2 });
  datos.ultimo = reloj;
  return { codigo: 200, cuerpo: String(datos.registros.length) };
}

/** Gráfica de línea en SVG (como las de un canal): los últimos 20 puntos. */
function grafica(titulo, unidad, puntos, color, min, max) {
  const W = 300, H = 120, iz = 34, ab = 18, ar = 8;
  const ult = puntos.slice(-20);
  const t0 = ult.length ? ult[0].t : 0, t1 = ult.length ? ult[ult.length - 1].t : 1;
  const X = (t) => iz + (t1 > t0 ? ((t - t0) / (t1 - t0)) * (W - iz - 8) : (W - iz - 8) / 2);
  const Y = (v) => ar + (1 - (v - min) / (max - min)) * (H - ar - ab);
  const marcas = [min, (min + max) / 2, max].map((v) => `<line x1="${iz}" x2="${W - 4}" y1="${Y(v)}" y2="${Y(v)}" stroke="#d5dde7"/><text x="${iz - 4}" y="${Y(v) + 4}" font-size="10" text-anchor="end" fill="#4a5a6c">${v}</text>`).join('');
  const linea = ult.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)} ${Y(p.v).toFixed(1)}`).join(' ');
  const circulos = ult.map((p) => `<circle cx="${X(p.t).toFixed(1)}" cy="${Y(p.v).toFixed(1)}" r="3" fill="${color}"/>`).join('');
  const ultimo = ult.length ? `${ult[ult.length - 1].v.toFixed(1)} ${unidad}` : 'sin datos';
  return `<figure class="canal-grafica"><figcaption><strong>${titulo}</strong> · último: ${ultimo}</figcaption>`
    + `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titulo}: ${ult.length} datos, último ${ultimo}">${marcas}`
    + `<path d="${linea}" fill="none" stroke="${color}" stroke-width="2"/>${circulos}`
    + `<text x="${W - 4}" y="${H - 4}" font-size="10" text-anchor="end" fill="#4a5a6c">tiempo →</text></svg></figure>`;
}

/** Panel "Tu canal" de la simulación. */
function panelCanal() {
  const elemento = document.createElement('section');
  elemento.className = 'canal-sim';
  elemento.setAttribute('aria-live', 'polite');
  let firma = '';
  return {
    elemento,
    pintar(estado) {
      const d = estado._canal || { registros: [], respuestas: [] };
      const ult = d.respuestas[d.respuestas.length - 1];
      const nueva = `${d.registros.length}|${d.respuestas.length}`;
      if (nueva === firma) return;
      firma = nueva;
      const p1 = d.registros.filter((r) => !Number.isNaN(r.f1)).map((r) => ({ t: r.t, v: r.f1 }));
      const p2 = d.registros.filter((r) => !Number.isNaN(r.f2)).map((r) => ({ t: r.t, v: r.f2 }));
      elemento.innerHTML = '<h3>Tu canal en internet (simulado)</h3>'
        + '<p class="canal-titulo">Canal: <strong>Clima de mi casa</strong> · '
        + `${d.registros.length} registro${d.registros.length === 1 ? '' : 's'} guardado${d.registros.length === 1 ? '' : 's'}</p>`
        + `<div class="canal-graficas">${grafica('Field 1: Temperatura', '°C', p1, '#d4462a', 0, 50)}${grafica('Field 2: Humedad', '%', p2, '#1f6fd1', 0, 100)}</div>`
        + `<p class="canal-ultimo">${ult ? (ult.cuerpo === '0'
          ? `⚠️ El último envío no se guardó (respuesta "0"): ${ult.motivo}.`
          : ult.codigo === 200 ? `✔ El último envío se guardó como registro ${ult.cuerpo}.` : `⚠️ El último envío falló (código ${ult.codigo}): ${ult.motivo || 'no hay conexión a internet'}.`)
          : 'Todavía no llega ningún dato. Presiona "Ejecutar".'}</p>`;
    },
  };
}

export default {
  id: 'e11',
  placa: 'esp32',
  numero: 'E11',
  titulo: 'Enviar datos a internet',
  objetivo: 'Mandar la temperatura y la humedad del DHT11 a un servicio gratuito en internet y verlas en gráficas desde cualquier lugar.',
  tiempo: '2 sesiones de 50 min',
  material: [
    { cantidad: 1, nombre: 'ESP32 DevKit V1 con cable USB de datos', ficha: 'esp32' },
    { cantidad: 1, nombre: 'Protoboard', ficha: 'protoboard' },
    { cantidad: 1, nombre: 'Sensor DHT11 en módulo de 3 pines (S, +, −)', ficha: null },
    { cantidad: 3, nombre: 'Cables macho–macho', ficha: 'cable' },
    { cantidad: 1, nombre: 'Red WiFi de 2.4 GHz con internet (la de tu casa)', ficha: null },
    { cantidad: 1, nombre: 'Cuenta gratuita de ThingSpeak (la abre el maestro o un adulto con su correo) y un canal', ficha: null },
  ],

  montaje: e6.montaje,
  pasos: [
    { texto: 'Arma el circuito de E3 y E6: ESP32 en las filas b e i (del 3V3 en la columna 2 al D23 en la 16).', piezas: ['pb', 'esp'], nuevo: 'ESP32 en la protoboard' },
    { texto: 'DHT11: S en j20, + en j21 y − en j22, con la rejilla hacia afuera.', piezas: ['dht'], nuevo: 'DHT11: S, +, −' },
    { texto: 'Une j2 (3V3) con g21 (+), j3 (GND) con h22 (−) y j6 (GPIO 4) con f20 (S, datos).', piezas: ['cable3v3', 'cableGnd', 'cableDatos'], nuevo: 'Energía y datos' },
    { texto: 'Con ayuda del maestro: en thingspeak.com crea un canal nuevo ("New Channel") llamado "Clima de mi casa", con Field 1 = Temperatura y Field 2 = Humedad, y guárdalo. En la pestaña "API Keys" copia la "Write API Key" (16 letras y números). Esa clave es como una contraseña: no la publiques.', piezas: [] },
    { texto: 'En el código escribe el nombre y la clave de tu red WiFi (como en E6) y tu Write API Key en CLAVE_API. Sube el programa y abre el monitor serie a 115200 baudios.', piezas: [] },
    { texto: 'Cada 20 segundos el monitor dice "Registro guardado: 1", "2", "3"… Abre tu canal en el celular (pestaña "Private View", o hazlo público en "Sharing" para que lo vean tus compañeros): las gráficas crecen solas.', piezas: [] },
  ],

  codigo: {
    archivo: 'e11_datos_a_internet.ino',
    bloques: [
      {
        titulo: 'Bibliotecas, red, canal y sensor',
        explicacion: 'Como en E6, el ESP32 se conecta a la red de tu casa. La novedad es HTTPClient: con él, el ESP32 abre una dirección de internet, como lo hace el navegador del celular.',
        lineas: [
          ['// Práctica E11: enviar la temperatura y la humedad a internet (ThingSpeak)', ''],
          ['// DHT11: S al GPIO 4, + a 3V3 y - a GND. Biblioteca "DHT sensor library" de Adafruit.', ''],
          ['', ''],
          ['#include <WiFi.h>', ''],
          ['#include <HTTPClient.h>', 'Para pedir direcciones de internet. Ya viene con el ESP32: no hay que instalar nada.'],
          ['#include <DHT.h>', ''],
          ['', ''],
          ['const char* NOMBRE_RED = "MiCasa";       // tu red WiFi (2.4 GHz)', ''],
          ['const char* CLAVE = "clave1234";         // su contraseña', 'Si compartes tu código, borra antes esta clave y la de abajo.'],
          ['const char* CLAVE_API = "ABCD1234EFGH5678";  // la Write API Key de tu canal', 'La clave de escritura de tu canal: con ella ThingSpeak sabe en qué canal guardar y que tienes permiso.'],
          ['', ''],
          ['DHT dht(4, DHT11);', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Conectarse: setup()',
        explicacion: 'Igual que en E6: espera hasta que la red de la casa lo acepte.',
        lineas: [
          ['void setup() {', ''],
          ['  Serial.begin(115200);', ''],
          ['  dht.begin();', ''],
          ['  WiFi.begin(NOMBRE_RED, CLAVE);', ''],
          ['  Serial.print("Conectando");', ''],
          ['  while (WiFi.status() != WL_CONNECTED) {', ''],
          ['    delay(500);', ''],
          ['    Serial.print(".");', ''],
          ['  }', ''],
          ['  Serial.println(" listo");', ''],
          ['}', ''],
          ['', ''],
        ],
      },
      {
        titulo: 'Medir y enviar: loop()',
        explicacion: 'El dato viaja dentro de la dirección: después del ? van los nombres y los valores, separados con &. Es el viaje de la lección E10: ESP32 → módem → internet → servidor.',
        lineas: [
          ['void loop() {', ''],
          ['  float temperatura = dht.readTemperature();', ''],
          ['  float humedad = dht.readHumidity();', ''],
          ['', ''],
          ['  if (isnan(temperatura) || isnan(humedad)) {', 'Si el sensor no contesta, no mandamos nada (no queremos guardar datos falsos).'],
          ['    Serial.println("No se pudo leer el sensor");', ''],
          ['  } else if (WiFi.status() == WL_CONNECTED) {', 'Solo intenta si sigue conectado a la red.'],
          ['    String url = "http://api.thingspeak.com/update?api_key=";', 'La dirección de ThingSpeak para guardar datos.'],
          ['    url += CLAVE_API;', '+= pega más texto al final: el String va creciendo.'],
          ['    url += "&field1=";', ''],
          ['    url += String(temperatura);', 'String() convierte el número en texto, por ejemplo "24.00".'],
          ['    url += "&field2=";', ''],
          ['    url += String(humedad);', 'Queda algo así: http://api.thingspeak.com/update?api_key=ABCD…&field1=24.00&field2=55.00'],
          ['', ''],
          ['    HTTPClient http;', ''],
          ['    http.begin(url);', 'Prepara la petición a esa dirección.'],
          ['    int codigo = http.GET();', 'La manda y espera la respuesta. 200 = "todo bien". Un número negativo = no pudo conectarse (¿hay internet?).'],
          ['    if (codigo == 200) {', ''],
          ['      String respuesta = http.getString();', 'ThingSpeak contesta con el número de registro (1, 2, 3…) o con "0" si no lo guardó.'],
          ['      if (respuesta == "0") {', ''],
          ['        Serial.println("No se guardo: revisa la clave y espera 15 s entre datos");', ''],
          ['      } else {', ''],
          ['        Serial.print("Registro guardado: ");', ''],
          ['        Serial.println(respuesta);', ''],
          ['      }', ''],
          ['    } else {', ''],
          ['      Serial.print("Error al enviar, codigo ");', ''],
          ['      Serial.println(codigo);', ''],
          ['    }', ''],
          ['    http.end();', 'Cierra la conexión.'],
          ['  }', ''],
          ['  delay(20000);  // 20 segundos: el plan gratuito acepta un dato cada 15 s', 'Si mandas más seguido, ThingSpeak contesta "0" y no guarda ese dato.'],
          ['}', ''],
        ],
      },
    ],
  },

  programa: {
    *setup(A) {
      A.Serial.begin(115200);
      A.WiFi.begin(NOMBRE_RED, CLAVE);
      A.Serial.print('Conectando');
      while (A.WiFi.status() !== A.WL_CONNECTED) {
        yield A.delay(500);
        A.Serial.print('.');
      }
      A.Serial.println(' listo');
    },
    *loop(A) {
      const temperatura = A.sensor('temperatura');
      const humedad = A.sensor('humedad');
      if (Number.isNaN(temperatura) || Number.isNaN(humedad)) {
        A.Serial.println('No se pudo leer el sensor');
      } else if (A.WiFi.status() === A.WL_CONNECTED) {
        const url = `http://api.thingspeak.com/update?api_key=${CLAVE_API}&field1=${temperatura.toFixed(2)}&field2=${humedad.toFixed(2)}`;
        const r = A.http(url);
        if (r.codigo === 200) {
          if (r.cuerpo === '0') {
            A.Serial.println('No se guardo: revisa la clave y espera 15 s entre datos');
          } else {
            A.Serial.print('Registro guardado: ');
            A.Serial.println(r.cuerpo);
          }
        } else {
          A.Serial.print('Error al enviar, codigo ');
          A.Serial.println(String(r.codigo));
        }
      }
      yield A.delay(ESPERA);
    },
  },

  simulacion: {
    explicacion: 'Presiona "Ejecutar". El ESP32 se conecta a la red "MiCasa" y cada 20 segundos manda la temperatura y la humedad. Abajo está tu canal: cada dato aparece en las gráficas. Mueve los deslizadores entre un envío y otro, o prueba qué pasa si se va el internet.',
    pines: [[4, 'DHT11 (datos)']],
    enfoque: ['esp', 'dht'],
    redes: [{ nombre: NOMBRE_RED, clave: CLAVE }],
    controles: [
      ...e6.simulacion.controles,
      { tipo: 'interruptor', id: 'sinInternet', etiqueta: 'Se va el internet de la casa (el WiFi sigue prendido)' },
    ],
    leerSensor: e6.simulacion.leerSensor,
    textoPin: e6.simulacion.textoPin,
    http(url, estado, reloj) {
      const d = estado._canal || (estado._canal = { registros: [], respuestas: [] });
      // Sin internet, HTTPClient no logra conectarse al servidor (código negativo).
      const r = estado.sinInternet ? { codigo: -1, cuerpo: '', motivo: 'el módem no tiene internet' } : contestarThingSpeak(url, d, reloj);
      d.respuestas.push(r);
      return r;
    },
    panel: panelCanal,
    reiniciarEstado(estado) { delete estado._canal; },
    reiniciar: e6.simulacion.reiniciar,
  },

  preguntas: [
    {
      pregunta: '¿Por qué el programa espera 20 segundos entre un envío y otro?',
      opciones: ['Porque el DHT11 tarda 20 segundos en medir', 'Porque el plan gratuito de ThingSpeak acepta un dato cada 15 segundos; si mandas más seguido, contesta "0" y no lo guarda', 'Porque el WiFi se cansa'],
      correcta: 1,
      explicacion: 'Es el límite del servicio gratuito. Para la temperatura de un cuarto, un dato cada 20 segundos (o cada minuto) es más que suficiente.',
    },
    {
      pregunta: '¿Qué es la Write API Key y qué cuidado debes tener con ella?',
      opciones: ['Es la contraseña del WiFi; puedes compartirla', 'Es la clave que le da permiso de escribir en tu canal: si la publicas, cualquiera podría llenar tu canal de datos falsos', 'Es el nombre del sensor'],
      correcta: 1,
      explicacion: 'Trátala como una contraseña. Si la compartiste por error, en ThingSpeak puedes generar una nueva ("Generate New Write API Key").',
    },
    {
      pregunta: 'El monitor serie dice "Error al enviar, codigo -1". ¿Qué revisas primero?',
      opciones: ['Que la casa tenga internet (el WiFi puede estar prendido sin internet) y que la dirección empiece con http://', 'Los cables del DHT11', 'El número de registro'],
      correcta: 0,
      explicacion: 'Un código negativo quiere decir que el ESP32 no logró conectarse con el servidor. Si el sensor fallara, el programa diría "No se pudo leer el sensor".',
    },
  ],
  reto: {
    texto: 'Agrega un tercer dato a tu canal: la luz del cuarto con una LDR (como en A6) en el GPIO 34, como Field 3.',
    pista: 'En ThingSpeak activa Field 3 en "Channel Settings". En el código: int luz = analogRead(34); y antes de http.begin agrega url += "&field3="; url += String(luz); (en el ESP32, analogRead da de 0 a 4095).',
  },
};
