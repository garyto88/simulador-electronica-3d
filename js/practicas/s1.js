// ==========================================================
// S1. Soldadura 1: seguridad y herramientas. Lección (plantilla js/comun/leccion.js) con una mesa de trabajo en 3D:
// al tocar una herramienta, la cámara va hacia ella y aparece su ficha. Lista de seguridad para palomear.
// El cautín se conecta a la corriente de la casa (127 V): es una herramienta, no un circuito de práctica;
// la lección insiste en revisar el cable y en que el maestro autorice conectarlo.
// ==========================================================

/** Herramientas de la mesa: pieza 3D, para qué sirve y su cuidado. */
export const HERRAMIENTAS = [
  {
    id: 'cautin', nombre: 'Cautín',
    para: 'Calienta los metales de la unión (la patita y la pista de cobre) para que la soldadura se derrita y los pegue. Un cautín de lápiz de 30 W llega a más de 350 °C en su punta.',
    cuidado: 'Tómalo siempre del mango, como un lápiz. Nunca toques la punta ni el tubo de metal: tardan varios minutos en enfriarse aunque ya esté desconectado.',
  },
  {
    id: 'base', nombre: 'Base con esponja',
    para: 'La espiral guarda el cautín caliente cada vez que lo sueltas. La esponja húmeda limpia la punta: se pasa rápido, sin apretar.',
    cuidado: 'El cautín nunca se deja sobre la mesa. La esponja va húmeda, no empapada (exprímela): con mucha agua, la punta se enfría de golpe.',
  },
  {
    id: 'soldadura', nombre: 'Soldadura',
    para: 'Alambre de estaño que se derrite con el calor. Por dentro trae fundente (una resina) que limpia el metal para que la soldadura se pegue. La sin plomo se derrite a unos 227 °C.',
    cuidado: 'En la escuela, de preferencia sin plomo. Sea cual sea, no te lleves las manos a la boca y lávatelas al terminar.',
  },
  {
    id: 'extractor', nombre: 'Extractor de humo',
    para: 'Jala el humo del fundente y lo pasa por un filtro de carbón, lejos de tu cara.',
    cuidado: 'Ese humo irrita los ojos y los pulmones. No te acerques a respirarlo: trabaja con el extractor prendido y la ventana abierta.',
  },
  {
    id: 'lentes', nombre: 'Lentes de seguridad',
    para: 'Protegen tus ojos de salpicaduras de soldadura caliente y de los pedacitos de alambre que saltan al cortar patitas.',
    cuidado: 'Se ponen antes de conectar el cautín y se quitan hasta que terminas de cortar patitas.',
  },
  {
    id: 'desoldador', nombre: 'Desoldador',
    para: 'Una bomba que "chupa" la soldadura derretida, para quitar una pieza o arreglar un error (lo usarás en S3).',
    cuidado: 'Al disparar, el émbolo salta hacia atrás: no lo apuntes a tu cara ni a la de tus compañeros.',
  },
];

/** Reglas para palomear antes de soldar (y al terminar). */
export const REGLAS = [
  'Lentes puestos y cabello recogido; sin pulseras, gorras colgando ni mangas sueltas.',
  'Mesa despejada: sin papeles, mochilas ni bebidas cerca del cautín.',
  'Extractor prendido y ventana abierta.',
  'Revisé el cable del cautín: sin cortes, quemaduras ni partes peladas. Se conecta a la corriente de la casa (127 V): lo conecta el maestro o yo con su permiso, y el cable queda lejos de la punta.',
  'Esponja húmeda (exprimida) y el cautín en su base cada vez que lo suelto.',
  'El circuito que voy a soldar está DESCONECTADO: sin pilas y sin USB.',
  'Al terminar: desconecto el cautín, lo dejo enfriar en su base, guardo todo y me lavo las manos.',
];

function interactivo(caja) {
  const titulo = document.createElement('h2');
  titulo.textContent = 'Tu mesa de trabajo';
  const intro = document.createElement('p');
  intro.textContent = 'Toca el nombre de cada herramienta: la cámara va hacia ella y abajo aparece para qué sirve y su cuidado. Puedes girar la mesa con el dedo o el ratón.';
  const chips = document.createElement('div');
  chips.className = 'banco-acciones';
  chips.setAttribute('role', 'group');
  chips.setAttribute('aria-label', 'Herramientas');
  const escena = document.createElement('div');
  escena.className = 'escena-3d escena-soldadura';
  escena.dataset.descripcion = 'Mesa de trabajo en 3D con cautín, base con esponja, soldadura, extractor de humo, lentes y desoldador';
  const ficha = document.createElement('div');
  ficha.className = 'iot-explicacion';
  ficha.setAttribute('aria-live', 'polite');
  ficha.innerHTML = '<p>Elige una herramienta.</p>';
  caja.append(titulo, intro, chips, escena, ficha);

  let visor = null, elegido = -1; // si tocan antes de que cargue el 3D, la cámara va ahí al cargar
  const botones = HERRAMIENTAS.map((h, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'boton secundario'; b.textContent = h.nombre;
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => {
      botones.forEach((x, k) => x.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      ficha.innerHTML = '';
      const t = document.createElement('p'); t.className = 'iot-paso'; t.textContent = h.nombre;
      const p1 = document.createElement('p'); p1.innerHTML = '<strong>Para qué sirve:</strong> '; p1.append(h.para);
      const p2 = document.createElement('p'); p2.innerHTML = '<strong>⚠️ Cuidado:</strong> '; p2.append(h.cuidado);
      ficha.append(t, p1, p2);
      elegido = i;
      if (visor) visor.mostrarPaso(i);
    });
    chips.append(b);
    return b;
  });

  // El 3D se carga aparte: si falla (sin internet la primera vez), las fichas siguen funcionando.
  import('../comun/practica3d.js').then(({ crearVisorPractica }) => {
    visor = crearVisorPractica(escena, {
      camara: [0.05, 0.32, 0.42],
      montaje({ THREE, M, MM }) {
        const tapete = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.002, 0.36), new THREE.MeshStandardMaterial({ color: 0x2f7a5a, roughness: 0.9 }));
        tapete.position.set(0, 0.001, -0.02);
        const mesa = new THREE.Group(); mesa.add(tapete); mesa.userData = { nombre: 'Tapete', pines: {} };
        const base = M.baseCautin();
        const cautin = M.cautin();
        cautin.rotation.z = -0.54; // guardado en la espiral, con el mango hacia arriba
        cautin.position.set(-18 * MM, 15 * MM, 0);
        cautin.userData.setCaliente(1);
        const soldadura = M.carreteSoldadura();
        soldadura.position.set(0.13, 0.002, -0.06);
        const extractor = M.extractorHumo();
        extractor.position.set(-0.03, 0.002, -0.15);
        extractor.userData.setPrendido(true);
        const lentes = M.lentesSeguridad();
        lentes.position.set(0.15, 0.002, 0.1);
        lentes.rotation.y = -0.4;
        const desoldador = M.desoldador();
        desoldador.position.set(-0.17, 0.002, 0.1);
        desoldador.rotation.y = 0.3;
        return { mesa, base, cautin, soldadura, extractor, lentes, desoldador };
      },
      pasos: HERRAMIENTAS.map((h) => ({ piezas: [], enfoque: h.id === 'cautin' ? ['cautin', 'base'] : [h.id] })),
    });
    if (visor && elegido >= 0) visor.mostrarPaso(elegido);
  }).catch(() => { escena.textContent = 'No se pudo cargar la mesa en 3D. Las fichas de abajo funcionan igual.'; });
}

export default {
  id: 's1',
  tipo: 'leccion',
  placa: 'arduino',
  seccion: 'soldadura',
  numero: 'S1',
  titulo: 'Soldadura 1: seguridad y herramientas',
  objetivo: 'Conocer las herramientas para soldar, para qué sirve cada una y las reglas de seguridad, antes de tocar un cautín.',
  tiempo: '50 min',
  material: [
    { cantidad: 1, nombre: 'Para ver y tocar (con el maestro): cautín de lápiz de 30 W con base y esponja, soldadura sin plomo de 0.8 mm, extractor de humo, lentes de seguridad y desoldador' },
  ],
  interactivo,
  secciones: [
    {
      titulo: '¿Qué es soldar?',
      parrafos: [
        'Soldar es unir dos metales (por ejemplo, la patita de una resistencia y una pista de cobre de una placa) con un metal que se derrite a menor temperatura: la soldadura. Al enfriarse queda una unión firme que además conduce la electricidad.',
        'El secreto: el cautín calienta los metales y son ellos los que derriten la soldadura. Si solo derrites la soldadura sobre la punta y la "embarras", queda una soldadura fría que falla (lo verás en S2 y S3).',
      ],
    },
    {
      titulo: 'Temperaturas que debes conocer',
      tabla: {
        columnas: ['Qué', 'Temperatura aproximada', 'Qué quiere decir'],
        filas: [
          ['Punta del cautín', '330 a 370 °C', 'Quema en menos de un segundo'],
          ['Soldadura sin plomo (Sn99.3 Cu0.7)', 'Se derrite a 227 °C', 'Necesita la punta bien caliente y limpia'],
          ['Soldadura con plomo (60/40)', 'Se derrite a unos 185 °C', 'Más fácil, pero el plomo es tóxico: lavarse las manos'],
          ['Agua hirviendo', '100 °C', 'Para comparar: la punta está mucho más caliente'],
        ],
      },
    },
    {
      titulo: 'Lista de seguridad (palomea antes de empezar)',
      parrafos: ['Hazla cada vez, aunque ya te la sepas. Si falta una, todavía no se conecta el cautín.'],
      casillas: REGLAS,
    },
    {
      titulo: 'Si te quemas',
      lista: [
        ['1.', 'Aleja la mano y avisa al maestro.'],
        ['2.', 'Pon la quemadura bajo el chorro de agua fría (no helada) de 10 a 20 minutos.'],
        ['3.', 'No pongas pasta de dientes, mantequilla, aceite ni hielo. No revientes las ampollas.'],
        ['4.', 'Si la quemadura es grande, en la cara o tiene ampollas, el maestro avisa para que la revise un médico.'],
      ],
      nota: 'La mayoría de las quemaduras pasan por tomar el cautín de la parte equivocada o por dejarlo sobre la mesa. Por eso la regla de oro es: el cautín, en la mano (del mango) o en su base.',
    },
  ],
  preguntas: [
    {
      pregunta: '¿Dónde va el cautín cada vez que lo sueltas, aunque sea un momento?',
      opciones: ['Sobre la mesa, con cuidado', 'En la espiral de su base', 'Colgando del cable'],
      correcta: 1,
      explicacion: 'Sobre la mesa puede rodar, quemar la mesa, un cable o a un compañero. La base lo sostiene con la punta al aire.',
    },
    {
      pregunta: '¿Para qué sirve la esponja húmeda de la base?',
      opciones: ['Para enfriar el cautín antes de guardarlo', 'Para limpiar la punta del cautín pasándola rápido', 'Para apagar la soldadura'],
      correcta: 1,
      explicacion: 'Una punta limpia y brillante pasa mejor el calor. Se pasa rápido; la esponja va húmeda pero exprimida.',
    },
    {
      pregunta: 'Te tocas la punta del cautín por accidente. ¿Qué haces primero?',
      opciones: ['Me pongo pasta de dientes', 'Aviso y pongo la quemadura bajo el chorro de agua fría de 10 a 20 minutos', 'La tapo con un trapo y sigo soldando'],
      correcta: 1,
      explicacion: 'El agua fría quita el calor de la piel y reduce el daño. La pasta, la mantequilla o el hielo pueden empeorar la quemadura.',
    },
  ],
  reto: {
    texto: 'Haz un cartel para tu mesa de trabajo con las 5 reglas de soldadura que te parezcan más importantes, con un dibujo para cada una.',
    pista: 'Piensa en lo que pasa antes (lentes, cable, extractor), durante (el cautín en su base, la punta limpia) y después (desconectar, enfriar, lavarse las manos).',
  },
};
