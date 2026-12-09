// ==========================================================
// S3. Soldadura 3: buenas y malas soldaduras. Lección con una galería 3D de uniones (buena, fría, puente, exceso
// y poca): al tocar una, la cámara se acerca y aparece cómo se ve, por qué pasa y cómo corregirla.
// ==========================================================

export const TIPOS = [
  {
    id: 'buena', nombre: '✔ Buena (volcán)',
    seVe: 'Brillante y lisa, con forma de volcán o cono: los lados son cóncavos (curvos hacia adentro), cubre toda la pista de cobre y sube un poco por la patita.',
    porque: 'La pista y la patita estaban calientes, la punta limpia y se puso la cantidad justa.',
    corrige: 'Nada que corregir. Solo corta la patita sobrante con las pinzas, sin jalar la unión (con lentes puestos).',
  },
  {
    id: 'fria', nombre: '✘ Fría',
    seVe: 'Una bola gris y opaca, con grumos, que no se extiende sobre la pista; a veces se ve una rajadita alrededor de la patita.',
    porque: 'No se calentaron la pista y la patita antes de poner la soldadura, se derritió solo en la punta, o la pieza se movió mientras se enfriaba.',
    corrige: 'Limpia la punta, recalienta la unión 1 a 2 segundos y agrega un poquito de soldadura nueva (trae fundente fresco). Déjala quieta mientras se enfría.',
  },
  {
    id: 'puente', nombre: '✘ Puente',
    seVe: 'La soldadura une dos pistas vecinas que no debían tocarse. Eso es un corto circuito: la corriente se va por donde no debe.',
    porque: 'Demasiada soldadura, o la punta arrastró soldadura de una pista a la otra. Pasa mucho en pines que están muy juntos.',
    corrige: 'Con la punta limpia, pásala por en medio de las dos pistas para separarlas. Si no se separan, quita la soldadura de más con el desoldador. Luego revisa con el multímetro (continuidad) que ya no estén unidas.',
  },
  {
    id: 'exceso', nombre: '✘ Exceso',
    seVe: 'Una bola grande que esconde la patita y la pista: no se alcanza a ver si la soldadura mojó bien, y puede tocar a la pista de junto.',
    porque: 'Se dejó la soldadura demasiado tiempo en la unión.',
    corrige: 'Calienta la bola, acerca la punta del desoldador (ya cargado) y dispara para chupar el sobrante. Después vuelve a soldar con menos.',
  },
  {
    id: 'poca', nombre: '✘ Poca',
    seVe: 'Se ve el cobre de la pista o el agujero alrededor de la patita. La unión es delgada y débil: con el tiempo o un golpe se puede abrir.',
    porque: 'Se retiró la soldadura demasiado pronto.',
    corrige: 'Recalienta la unión y agrega un poco más de soldadura hasta que se forme el volcán y cubra toda la pista.',
  },
];

function interactivo(caja) {
  const titulo = document.createElement('h2');
  titulo.textContent = 'Galería de soldaduras';
  const intro = document.createElement('p');
  intro.textContent = 'Las uniones se ven 3 veces más grandes, como con lupa. Toca cada tipo: la cámara se acerca a esa unión. Gírala con el dedo o el ratón para verla de lado. Abajo aparece cómo se ve, por qué pasa y cómo corregirla.';
  const chips = document.createElement('div');
  chips.className = 'banco-acciones';
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Tipos de soldadura');
  const escena = document.createElement('div');
  escena.className = 'escena-3d escena-soldadura';
  escena.dataset.descripcion = 'Cinco uniones soldadas en pedacitos de placa: buena, fría, puente, exceso y poca';
  const ficha = document.createElement('div');
  ficha.className = 'iot-explicacion';
  ficha.setAttribute('aria-live', 'polite');
  ficha.innerHTML = '<p>Elige un tipo de soldadura.</p>';
  caja.append(titulo, intro, chips, escena, ficha);

  let visor = null, elegido = -1; // si tocan antes de que cargue el 3D, la cámara va ahí al cargar
  const botones = TIPOS.map((t, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'boton secundario'; b.textContent = t.nombre;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      botones.forEach((x, k) => x.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      ficha.innerHTML = '';
      const h = document.createElement('p'); h.className = 'iot-paso'; h.textContent = t.nombre;
      ficha.append(h);
      [['Cómo se ve:', t.seVe], ['Por qué pasa:', t.porque], ['Cómo se corrige:', t.corrige]].forEach(([et, tx]) => {
        const p = document.createElement('p'); const s = document.createElement('strong'); s.textContent = `${et} `; p.append(s, tx); ficha.append(p);
      });
      elegido = i;
      if (visor) visor.mostrarPaso(i);
    });
    chips.append(b);
    return b;
  });

  import('../comun/practica3d.js').then(({ crearVisorPractica }) => {
    visor = crearVisorPractica(escena, {
      camara: [0.0, 0.15, 0.27],
      montaje({ M }) {
        const piezas = {};
        TIPOS.forEach((t, i) => {
          const e = M.ejemploSoldadura(t.id);
          e.scale.setScalar(3); // aumentada 3 veces, como con lupa
          e.position.x = (i - 2) * 0.054;
          piezas[t.id] = e;
        });
        return piezas;
      },
      pasos: TIPOS.map((t) => ({ piezas: [], enfoque: [t.id], direccion: [0.15, 0.7, 1] })),
    });
    if (visor && elegido >= 0) visor.mostrarPaso(elegido);
  }).catch(() => { escena.textContent = 'No se pudo cargar la galería en 3D. Las fichas de abajo funcionan igual.'; });
}

export default {
  id: 's3',
  tipo: 'leccion',
  placa: 'arduino',
  seccion: 'soldadura',
  numero: 'S3',
  titulo: 'Soldadura 3: buenas y malas soldaduras',
  objetivo: 'Reconocer a simple vista una buena soldadura y los 4 errores más comunes (fría, puente, exceso y poca), y saber cómo corregir cada uno.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Tus soldaduras de práctica (placa perforada), una lupa, el equipo de S1, desoldador y multímetro' },
  ],
  interactivo,
  secciones: [
    {
      titulo: 'Revisa cada unión con estas 4 preguntas',
      casillas: [
        '¿Es brillante y lisa (no gris ni con grumos)?',
        '¿Tiene forma de volcán y cubre toda la pista de cobre?',
        '¿Está separada de las pistas vecinas (sin puentes)?',
        '¿Se ve la patita saliendo de la soldadura (no está escondida en una bola)?',
      ],
      nota: 'Con soldadura sin plomo, una buena unión puede verse un poco menos brillante (satinada) que con plomo, pero igual debe tener forma de volcán y cubrir la pista.',
    },
    {
      titulo: 'Comprueba con el multímetro',
      parrafos: [
        'En la posición de continuidad (el símbolo de la bocinita), el multímetro pita si dos puntos están unidos. Úsalo con el circuito desconectado: sin pilas y sin USB.',
        'Entre la patita y la pista que le toca: debe pitar. Entre dos pistas vecinas que no deben estar unidas: NO debe pitar; si pita, hay un puente.',
      ],
    },
    {
      titulo: 'Para quitar soldadura',
      lista: [
        ['Desoldador (bomba):', 'baja el émbolo hasta que se trabe, calienta la soldadura, acerca la punta de teflón y aprieta el botón: chupa la soldadura derretida.'],
        ['Malla desoldante:', 'una cinta de cobre trenzado; pon la malla sobre la soldadura y el cautín encima: la soldadura se sube a la malla. Corta el pedazo usado.'],
      ],
      nota: 'Las dos herramientas se calientan: no toques la malla mientras el cautín está encima.',
    },
  ],
  preguntas: [
    {
      pregunta: 'Una unión quedó como bola gris y opaca, con grumos. ¿Qué tipo es y cómo se corrige?',
      opciones: ['Es buena; así se ven siempre', 'Es fría: se recalienta 1 a 2 s y se agrega un poquito de soldadura nueva', 'Es un puente: se corta con pinzas'],
      correcta: 1,
      explicacion: 'Una soldadura fría no mojó la pista. Con calor y fundente fresco se vuelve a formar el volcán.',
    },
    {
      pregunta: '¿Por qué un puente de soldadura entre dos pistas vecinas es un problema?',
      opciones: ['Porque se ve feo', 'Porque hace un corto: une dos puntos del circuito que no debían tocarse', 'Porque pesa más'],
      correcta: 1,
      explicacion: 'La corriente se va por el puente. El circuito falla y algunas piezas se pueden calentar o dañar.',
    },
    {
      pregunta: '¿Cómo compruebas que ya no hay puente entre dos pistas?',
      opciones: ['Con el multímetro en continuidad, con el circuito desconectado: no debe pitar', 'Conectando las pilas y viendo si sale humo', 'Tocando las pistas con el dedo'],
      correcta: 0,
      explicacion: 'Si el multímetro no pita entre las dos pistas, ya están separadas. Nunca pruebes "a ver si sale humo".',
    },
  ],
  reto: {
    texto: 'Suelda 5 resistencias en una placa perforada (con el maestro), revisa cada unión con las 4 preguntas y la lupa, y clasifícalas como en la galería. Corrige las que no sean buenas y vuelve a revisarlas.',
    pista: 'Haz una tabla en tu libreta: número de unión, tipo (buena, fría, puente, exceso, poca) y qué hiciste para corregirla. Usa el multímetro para buscar puentes.',
  },
};
