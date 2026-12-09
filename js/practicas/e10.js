// ==========================================================
// E10. ¿Qué es el Internet de las cosas? Lección sin circuito (plantilla js/comun/leccion.js).
// Diagrama interactivo: el viaje de un dato (sensor → ESP32 → módem → internet → servidor → celular)
// y el de una orden (celular → servidor → internet → módem → ESP32 → LED), paso a paso o seguido.
// ==========================================================

const T = 'stroke-linecap="round" stroke-linejoin="round"';
/** Íconos de 48 × 48 hechos con código. */
const ICONO = {
  sensor: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="6" width="28" height="36" rx="4" fill="#1f8fd1"/><rect x="15" y="10" width="18" height="22" rx="2" fill="#e9f3fb"/>${[13, 17, 21, 25, 29].map((y) => `<path d="M17 ${y}h14" stroke="#9fc7e6" stroke-width="1.6"/>`).join('')}<path d="M18 42v4M24 42v4M30 42v4" stroke="#c9a227" stroke-width="2.4"/><circle cx="36" cy="12" r="7" fill="#f2a900"/><path d="M33 12h6M36 9v6" stroke="#fff" stroke-width="1.6" ${T}/></svg>`,
  esp32: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="4" width="32" height="40" rx="3" fill="#263238"/><rect x="13" y="7" width="22" height="15" rx="1.5" fill="#b0bec5"/><path d="M16 11h16M16 15h10" stroke="#78909c" stroke-width="1.4"/><path d="M8 10v30M40 10v30" stroke="#ffd54f" stroke-width="2.4" stroke-dasharray="2 2.4"/><path d="M17 33a10 10 0 0 1 14 0M20 37a5 5 0 0 1 8 0" stroke="#4fc3f7" stroke-width="2" fill="none" ${T}/></svg>`,
  modem: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="26" width="36" height="14" rx="4" fill="#eceff1" stroke="#546e7a" stroke-width="2"/><circle cx="14" cy="33" r="2" fill="#43a047"/><circle cx="21" cy="33" r="2" fill="#43a047"/><circle cx="28" cy="33" r="2" fill="#f2a900"/><path d="M14 26V14M34 26V14" stroke="#546e7a" stroke-width="2.4" ${T}/><path d="M18 12a8 8 0 0 1 12 0M14 8a14 14 0 0 1 20 0" stroke="#1f8fd1" stroke-width="2.2" fill="none" ${T}/></svg>`,
  internet: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="17" fill="#e3f2fd" stroke="#1565c0" stroke-width="2.4"/><path d="M7 24h34M24 7c-8 9-8 25 0 34M24 7c8 9 8 25 0 34" stroke="#1565c0" stroke-width="2" fill="none"/><path d="M10 15h28M10 33h28" stroke="#1565c0" stroke-width="1.6"/></svg>`,
  servidor: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 22a9 9 0 0 1 17-5 7 7 0 0 1 9 7 6 6 0 0 1-2 12H13a7 7 0 0 1 0-14z" fill="#eceff1" stroke="#546e7a" stroke-width="2"/><path d="M16 32l5-5 4 3 6-7" stroke="#0b6e4f" stroke-width="2.4" fill="none" ${T}/></svg>`,
  celular: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="13" y="3" width="22" height="42" rx="4" fill="#263238"/><rect x="16" y="8" width="16" height="30" rx="1.5" fill="#e8f5e9"/><text x="24" y="22" font-size="7" font-weight="700" text-anchor="middle" fill="#0b6e4f" font-family="Arial">26°</text><rect x="18" y="27" width="12" height="6" rx="3" fill="#0b6e4f"/><circle cx="24" cy="41.5" r="1.6" fill="#90a4ae"/></svg>`,
  led: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="18" r="14" fill="#ffd54f" opacity=".35"/><path d="M16 22a8 8 0 0 1 16 0v8H16z" fill="#e53935"/><rect x="14" y="30" width="20" height="3" rx="1" fill="#b71c1c"/><path d="M20 33v11M28 33v8" stroke="#78909c" stroke-width="2.2"/></svg>`,
};

/** Los 6 lugares por donde pasa la información. */
const NODOS = [
  { id: 'cosa', icono: 'sensor', nombre: 'Sensor', otro: { icono: 'led', nombre: 'LED' } },
  { id: 'esp32', icono: 'esp32', nombre: 'ESP32' },
  { id: 'modem', icono: 'modem', nombre: 'Módem WiFi' },
  { id: 'internet', icono: 'internet', nombre: 'Internet' },
  { id: 'servidor', icono: 'servidor', nombre: 'Servidor (la nube)' },
  { id: 'celular', icono: 'celular', nombre: 'Celular' },
];

/** Qué pasa en cada parada. Ida = medir y ver; regreso = dar una orden. */
export const VIAJES = {
  medir: {
    boton: '📡 Medir y ver en el celular',
    orden: [0, 1, 2, 3, 4, 5],
    paquete: '26 °C',
    textos: [
      'El sensor (por ejemplo, el DHT11 de E3) mide la temperatura: 26 °C. Todavía es solo una señal en un cable.',
      'El ESP32 lee el sensor y arma un mensaje: "temperatura = 26". Lo manda por WiFi, que son ondas de radio, como las de la radio del coche pero mucho más rápidas.',
      'El módem de la casa (el aparato con antenitas) recibe el mensaje por WiFi y lo manda a internet por el cable de la compañía de teléfono o de cable.',
      'Internet es una red enorme de computadoras conectadas entre sí. Pasan el mensaje de una a otra, como una carta de oficina en oficina, hasta llegar a la dirección correcta.',
      'El servidor es una computadora encendida todo el día en algún lugar del mundo (a eso le dicen "la nube"). Guarda los 26 °C con la hora y va dibujando una gráfica.',
      'Tú abres la app o la página en el celular, desde donde estés: el celular le pregunta al servidor y te muestra 26 °C y la gráfica. ¡Listo! Eso es el Internet de las cosas.',
    ],
  },
  ordenar: {
    boton: '💡 Prender el LED desde el celular',
    orden: [5, 4, 3, 2, 1, 0],
    paquete: 'LED: ON',
    textos: [
      'Desde la escuela, tocas el botón "Prender" en la app del celular. El celular manda la orden por internet (con los datos o con el WiFi de donde estés).',
      'La orden llega al servidor y ahí se queda guardada: "el LED debe estar prendido". El servidor es el punto de encuentro entre el celular y el ESP32.',
      'Internet lleva la respuesta de regreso hacia tu casa…',
      '…el módem de tu casa la recibe y la pasa por WiFi al ESP32. El módem no deja que cualquiera de afuera le hable al ESP32: el ESP32 es el que pregunta.',
      'El ESP32 le pregunta al servidor cada segundo: "¿hay órdenes nuevas para mí?". Esta vez la respuesta es "prende el LED", y pone su pin en HIGH.',
      'El LED se prende. Con un relevador o un módulo podría ser una bomba de agua de pecera o un ventilador, siempre de bajo voltaje en la escuela.',
    ],
  },
};

function interactivo(caja) {
  const reducir = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  caja.innerHTML = '';
  const titulo = document.createElement('h2');
  titulo.textContent = 'El viaje de un dato';
  const intro = document.createElement('p');
  intro.textContent = 'Elige un viaje y sigue el paquete de información parada por parada. Puedes ir paso a paso o dejar que avance solo.';
  const botones = document.createElement('div');
  botones.className = 'banco-acciones';
  const ruta = document.createElement('ol');
  ruta.className = 'iot-ruta';
  ruta.setAttribute('aria-label', 'Lugares por donde pasa la información');
  const nodosEl = NODOS.map((n) => {
    const li = document.createElement('li');
    li.className = 'iot-nodo';
    li.dataset.id = n.id;
    li.innerHTML = `<span class="iot-icono">${ICONO[n.icono]}</span><span class="iot-nombre">${n.nombre}</span>`;
    ruta.append(li);
    return li;
  });
  const paquete = document.createElement('span');
  paquete.className = 'iot-paquete';
  paquete.hidden = true;
  paquete.setAttribute('aria-hidden', 'true');
  ruta.append(paquete);

  const panel = document.createElement('div');
  panel.className = 'iot-explicacion';
  panel.setAttribute('aria-live', 'polite');
  const paso = document.createElement('p');
  paso.className = 'iot-paso';
  const texto = document.createElement('p');
  texto.textContent = 'Presiona uno de los botones de arriba para empezar.';
  panel.append(paso, texto);
  const control = document.createElement('div');
  control.className = 'banco-acciones';
  const btnAnterior = document.createElement('button');
  btnAnterior.type = 'button'; btnAnterior.className = 'boton secundario'; btnAnterior.textContent = '← Anterior';
  const btnSiguiente = document.createElement('button');
  btnSiguiente.type = 'button'; btnSiguiente.className = 'boton'; btnSiguiente.textContent = 'Siguiente →';
  const btnSolo = document.createElement('button');
  btnSolo.type = 'button'; btnSolo.className = 'boton secundario'; btnSolo.textContent = '▶ Que avance solo';
  control.append(btnAnterior, btnSiguiente, btnSolo);
  control.hidden = true;

  let viaje = null, i = 0, auto = null, animacion = null;
  const nombreDe = (k) => {
    const n = NODOS[k];
    return viaje === VIAJES.ordenar && n.otro ? n.otro.nombre : n.nombre;
  };
  /** Mueve el paquete al centro del nodo k (con animación salvo "reducir movimiento"). */
  function moverPaquete(k, animar) {
    const r = ruta.getBoundingClientRect();
    const n = nodosEl[k].querySelector('.iot-icono').getBoundingClientRect();
    const x = n.left + n.width / 2 - r.left, y = n.top - r.top - 11; // arriba del ícono, sin taparlo
    const antes = { x: parseFloat(paquete.dataset.x || x), y: parseFloat(paquete.dataset.y || y) };
    paquete.dataset.x = x; paquete.dataset.y = y;
    if (animacion) cancelAnimationFrame(animacion);
    if (!animar || reducir) { paquete.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`; return; }
    const inicio = performance.now(), dur = 600;
    const paso1 = (t) => {
      const f = Math.min(1, (t - inicio) / dur);
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      paquete.style.transform = `translate(${antes.x + (x - antes.x) * e}px, ${antes.y + (y - antes.y) * e}px) translate(-50%, -50%)`;
      if (f < 1) animacion = requestAnimationFrame(paso1);
    };
    animacion = requestAnimationFrame(paso1);
  }
  function mostrar(animar = true) {
    const k = viaje.orden[i];
    nodosEl.forEach((n, j) => {
      n.classList.toggle('activo', j === k);
      n.classList.toggle('visitado', viaje.orden.indexOf(j) < i);
    });
    // El primer nodo es "Sensor" al medir y "LED" al dar una orden.
    const cosa = nodosEl[0];
    const datos = viaje === VIAJES.ordenar ? NODOS[0].otro : NODOS[0];
    cosa.querySelector('.iot-icono').innerHTML = ICONO[datos.icono];
    cosa.querySelector('.iot-nombre').textContent = datos.nombre;
    cosa.classList.toggle('prendido', viaje === VIAJES.ordenar && i === viaje.orden.length - 1);
    paquete.hidden = false;
    paquete.textContent = viaje.paquete;
    moverPaquete(k, animar);
    paso.textContent = `Parada ${i + 1} de ${viaje.orden.length}: ${nombreDe(k)}`;
    texto.textContent = viaje.textos[i];
    btnAnterior.disabled = i === 0;
    btnSiguiente.disabled = i === viaje.orden.length - 1;
  }
  const parar = () => { if (auto) { clearInterval(auto); auto = null; btnSolo.textContent = '▶ Que avance solo'; } };
  function empezar(v) {
    parar();
    viaje = v; i = 0;
    delete paquete.dataset.x; delete paquete.dataset.y;
    control.hidden = false;
    mostrar(false);
  }
  btnAnterior.addEventListener('click', () => { parar(); if (i > 0) { i -= 1; mostrar(); } });
  btnSiguiente.addEventListener('click', () => { parar(); if (i < viaje.orden.length - 1) { i += 1; mostrar(); } });
  btnSolo.addEventListener('click', () => {
    if (auto) { parar(); return; }
    if (i === viaje.orden.length - 1) { i = 0; mostrar(false); }
    btnSolo.textContent = '⏸ Pausa';
    auto = setInterval(() => {
      i += 1; mostrar();
      if (i >= viaje.orden.length - 1) parar(); // llegó: el botón vuelve a "▶ Que avance solo"
    }, 3500);
  });
  Object.values(VIAJES).forEach((v) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'boton'; b.textContent = v.boton;
    b.addEventListener('click', () => empezar(v));
    botones.append(b);
  });
  // Si cambia el tamaño (girar el celular), el paquete se vuelve a poner en su lugar.
  window.addEventListener('resize', () => { if (viaje) moverPaquete(viaje.orden[i], false); });
  caja.append(titulo, intro, botones, ruta, panel, control);
}

export default {
  id: 'e10',
  tipo: 'leccion',
  placa: 'esp32',
  numero: 'E10',
  titulo: '¿Qué es el Internet de las cosas?',
  objetivo: 'Entender cómo viaja un dato desde un sensor hasta tu celular por internet, y cómo regresa una orden, antes de programarlo en E11 y E12.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Nada más el celular o la computadora: es una lección para explorar y leer' },
  ],
  interactivo,
  secciones: [
    {
      titulo: '¿Qué es?',
      parrafos: [
        'El Internet de las cosas (en inglés IoT, "Internet of Things") son objetos de todos los días que se conectan a internet para mandar lo que miden o para recibir órdenes: un foco, una planta, una alarma, un tinaco.',
        'No es una computadora ni un celular: es una "cosa" con un cerebro pequeño, como el ESP32, que tiene WiFi.',
      ],
      lista: [
        ['En la casa:', 'focos y contactos que se prenden desde el celular, timbres con cámara, sensores que avisan si se va a desbordar el tinaco.'],
        ['En el campo:', 'sensores de humedad en invernaderos y huertas que avisan cuándo regar, estaciones del clima.'],
        ['En la ciudad:', 'el aviso de cuánto falta para que llegue el camión, semáforos que cuentan coches, medidores de luz que mandan la lectura solos.'],
      ],
    },
    {
      titulo: 'Las 4 partes de un sistema IoT',
      tabla: {
        columnas: ['Parte', '¿Qué hace?', 'En nuestras prácticas'],
        filas: [
          ['La cosa', 'Mide (sensor) o hace algo (actuador)', 'DHT11, LDR, LED, relevador'],
          ['El cerebro', 'Lee los sensores, decide y se conecta', 'ESP32'],
          ['La conexión', 'Lleva los mensajes', 'WiFi de la casa + internet'],
          ['El servicio', 'Guarda, muestra y avisa', 'Un servidor en internet y una app o página en el celular'],
        ],
      },
      nota: 'Sensor: mide algo del mundo (temperatura, luz, distancia). Actuador: hace algo en el mundo (prende un LED, mueve un motor, abre una válvula).',
    },
    {
      titulo: 'La red de la casa no es lo mismo que internet',
      parrafos: [
        'En E5 y E6 el celular y el ESP32 estaban en la misma red WiFi: el celular le hablaba directo al ESP32. Si salías de tu casa, dejaba de funcionar.',
        'Esto pasa porque el módem protege la red de tu casa: desde afuera nadie puede entrar directo a tus aparatos (y está bien que sea así).',
        'Para controlar algo desde cualquier lugar se usa un servidor en internet como punto de encuentro: el ESP32 le manda sus datos y le pregunta si hay órdenes; el celular le pide los datos y le deja órdenes. Ninguno de los dos tiene que "entrar" a la casa del otro. Eso haremos en E11 y E12, con servicios gratuitos.',
      ],
    },
    {
      titulo: 'Palabras que vas a escuchar',
      lista: [
        ['WiFi:', 'conexión sin cables, por ondas de radio, entre los aparatos y el módem.'],
        ['Módem o router:', 'el aparato que conecta la red de tu casa con internet.'],
        ['Dirección IP:', 'el "número de casa" de cada aparato en una red (por ejemplo, 192.168.1.50 en E5).'],
        ['Servidor:', 'computadora que está prendida todo el tiempo y atiende a quien le pregunta.'],
        ['La nube:', 'así se le dice a los servidores que están en internet (no están en el cielo: son edificios llenos de computadoras).'],
        ['Protocolo:', 'las reglas para "platicar" entre aparatos, como HTTP (el de las páginas web) o MQTT (muy usado en IoT).'],
      ],
    },
    {
      titulo: 'Cuidados',
      lista: [
        ['Contraseñas:', 'el programa del ESP32 lleva el nombre y la clave de tu WiFi. Si compartes tu código, bórralas antes.'],
        ['Privacidad:', 'piensa qué datos mandas a internet. La temperatura de tu cuarto está bien; tu nombre, tu dirección o fotos, no.'],
        ['Seguridad eléctrica:', 'en la escuela, lo que se controla por internet es de bajo voltaje (un LED, un motor con pilas). Nunca conectes un relevador a 127 V.'],
        ['Que no falle:', 'si se va el internet, el aparato debe quedarse en un estado seguro (por ejemplo, la bomba apagada).'],
      ],
    },
  ],
  preguntas: [
    {
      pregunta: 'En E5 prendías el LED desde el celular, pero solo si estabas en la misma red WiFi. ¿Por qué?',
      opciones: ['Porque el celular le hablaba directo al ESP32 dentro de la red de la casa, y desde afuera el módem no deja entrar', 'Porque al ESP32 se le acaba la batería', 'Porque el WiFi solo funciona de noche'],
      correcta: 0,
      explicacion: 'Dentro de la casa el celular y el ESP32 se "ven". Desde afuera hace falta un servidor en internet que sirva de punto de encuentro.',
    },
    {
      pregunta: 'En un sistema IoT, ¿para qué sirve el servidor ("la nube")?',
      opciones: ['Para medir la temperatura', 'Para guardar los datos y ser el punto de encuentro entre el ESP32 y el celular', 'Para dar energía al ESP32'],
      correcta: 1,
      explicacion: 'El servidor guarda lo que manda el ESP32 (y dibuja gráficas) y guarda las órdenes del celular hasta que el ESP32 pregunta por ellas.',
    },
    {
      pregunta: '¿Cuál de estos es un actuador?',
      opciones: ['Un sensor de temperatura DHT11', 'Un LED o una bomba de agua que el ESP32 prende', 'El módem de la casa'],
      correcta: 1,
      explicacion: 'Un actuador hace algo en el mundo (luz, movimiento, abrir o cerrar). Un sensor, en cambio, mide.',
    },
  ],
  reto: {
    texto: 'Busca 3 aparatos del Internet de las cosas en tu casa, tu escuela o tu comunidad. Para cada uno escribe: qué mide o qué hace, a dónde manda sus datos y qué pasaría si se va el internet.',
    pista: 'Piensa en focos o contactos "inteligentes", cámaras, el aviso de llegada del camión, el medidor de luz, una estación del clima o un invernadero.',
  },
};
