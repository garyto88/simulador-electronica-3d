// ==========================================================
// Lista de módulos del menú principal.
// Cuando un módulo esté terminado, cambia `listo` a true
// y el menú mostrará su tarjeta como enlace.
// ==========================================================

export const SECCIONES = [
  {
    titulo: 'Aprende lo básico',
    modulos: [
      {
        id: 'banco', pagina: 'banco.html', listo: true, icono: 'componentes',
        titulo: 'Banco de componentes',
        texto: 'Gira cada pieza en 3D, mira su foto real y aprende para qué sirve y cómo se conecta.',
      },
      {
        id: 'protoboard', pagina: 'protoboard.html', listo: true, icono: 'protoboard',
        titulo: 'La protoboard por dentro',
        texto: 'Descubre qué agujeros están conectados entre sí y ponte a prueba.',
      },
      {
        id: 'resistencias', pagina: 'resistencias.html', listo: true, icono: 'resistencia',
        titulo: 'Código de colores',
        texto: 'Cambia las bandas de una resistencia y averigua su valor. También al revés.',
      },
      {
        id: 'ohm', pagina: 'ohm.html', listo: true, icono: 'multimetro',
        titulo: 'Ley de Ohm y multímetro',
        texto: 'Mueve el voltaje y la resistencia, mide con un multímetro virtual y cuida tu LED.',
      },
    ],
  },
  {
    titulo: 'Prácticas',
    modulos: [
      {
        id: 'arduino', pagina: 'arduino.html', listo: true, icono: 'arduino',
        titulo: 'Prácticas con Arduino',
        texto: 'Prácticas guiadas: del LED que parpadea al sensor de distancia y más.',
      },
      {
        id: 'editor', pagina: 'editor.html?p=a1', listo: true, icono: 'codigo',
        titulo: 'Programa tú mismo',
        texto: 'Cambia el código de 31 prácticas (A1 a A22, R1 a R4, E1 a E4 y E8), ejecútalo y mira qué pasa. Te dice en qué línea está el error.',
      },
      {
        id: 'robotica', pagina: 'robotica.html', listo: true, icono: 'robot',
        titulo: 'Robótica',
        texto: 'Puente H, un carrito que avanza y gira, que esquiva obstáculos y que sigue una línea.',
      },
      {
        id: 'soldadura', pagina: 'soldadura.html', listo: true, icono: 'cautin',
        titulo: 'Soldadura',
        texto: 'Herramientas y seguridad para soldar, y cómo se ve una buena soldadura.',
      },
      {
        id: 'esp32', pagina: 'esp32.html', listo: true, icono: 'esp32',
        titulo: 'Apartado ESP32',
        texto: 'Conoce el ESP32 y haz prácticas con WiFi, Bluetooth, sensores, pantalla e Internet de las cosas.',
      },
    ],
  },
  {
    titulo: 'Evalúa y planea',
    modulos: [
      {
        id: 'retos', pagina: 'retos.html', listo: true, icono: 'retos',
        titulo: 'Retos (modo examen)',
        texto: 'Encuentra el error en circuitos 3D y contesta un examen con calificación.',
      },
      {
        id: 'guia', pagina: 'guia.html', listo: true, icono: 'guia',
        titulo: 'Guía para el maestro',
        texto: 'Objetivo, tiempo, material y relación con el programa de cada práctica.',
      },
    ],
  },
];

// Íconos dibujados con código (SVG), 40 × 40.
const T = 'stroke-linecap="round" stroke-linejoin="round"';
export const ICONOS = {
  componentes: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M14 8a6 6 0 0 1 12 0v12H14z" fill="#e53935"/><rect x="12" y="20" width="16" height="3" rx="1" fill="#b71c1c"/><path d="M17 23v12M23 23v9" stroke="#78909c" stroke-width="2" ${T}/></svg>`,
  protoboard: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="3" y="8" width="34" height="24" rx="3" fill="#fafafa" stroke="#90a4ae" stroke-width="2"/><path d="M6 12h28M6 28h28" stroke="#e53935" stroke-width="1.5"/><path d="M6 14h28M6 26h28" stroke="#1e88e5" stroke-width="1.5"/>${[9, 15, 21, 27, 33].map((x) => `<circle cx="${x}" cy="19" r="1.4" fill="#455a64"/><circle cx="${x}" cy="22" r="1.4" fill="#455a64"/>`).join('')}</svg>`,
  resistencia: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M2 20h8M30 20h8" stroke="#78909c" stroke-width="2.5" ${T}/><rect x="10" y="13" width="20" height="14" rx="6" fill="#e8d3a6"/><rect x="13" y="13" width="2.5" height="14" fill="#795548"/><rect x="18" y="13" width="2.5" height="14" fill="#212121"/><rect x="23" y="13" width="2.5" height="14" fill="#e53935"/></svg>`,
  multimetro: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="9" y="3" width="22" height="34" rx="4" fill="#fbc02d"/><rect x="12" y="7" width="16" height="9" rx="1.5" fill="#cfd8dc"/><text x="20" y="14.5" font-size="6" text-anchor="middle" font-family="monospace" fill="#263238">5.0</text><circle cx="20" cy="25" r="5" fill="#37474f"/><path d="M20 25l3-3" stroke="#fff" stroke-width="1.5" ${T}/></svg>`,
  arduino: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="3" y="8" width="34" height="24" rx="3" fill="#00838f"/><rect x="3" y="12" width="7" height="7" fill="#b0bec5"/><rect x="19" y="17" width="14" height="5" rx="1" fill="#263238"/><path d="M12 10h22M14 30h18" stroke="#263238" stroke-width="2.5"/></svg>`,
  esp32: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="8" y="4" width="24" height="32" rx="2" fill="#263238"/><rect x="12" y="6" width="16" height="12" rx="1" fill="#b0bec5"/><path d="M15 9h10M15 12h6" stroke="#78909c" stroke-width="1.2"/><path d="M8 9v24M32 9v24" stroke="#ffd54f" stroke-width="2" stroke-dasharray="1.5 2"/><path d="M14 26a8 8 0 0 1 12 0M16.5 29a4.5 4.5 0 0 1 7 0" stroke="#4fc3f7" stroke-width="1.8" fill="none" ${T}/></svg>`,
  retos: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="8" y="5" width="24" height="31" rx="3" fill="#fff" stroke="#546e7a" stroke-width="2"/><path d="M13 14l2.5 2.5L20 12M13 24l2.5 2.5L20 22" stroke="#2e7d32" stroke-width="2" fill="none" ${T}/><path d="M23 15h5M23 25h5" stroke="#90a4ae" stroke-width="2" ${T}/></svg>`,
  cautin: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M6 34l8-8" stroke="#90a4ae" stroke-width="3" ${T}/><path d="M14 26l3-3" stroke="#f26b1d" stroke-width="3" ${T}/><rect x="16" y="9" width="7" height="20" rx="3" transform="rotate(45 19.5 19)" fill="#1f5fa8"/><path d="M27 11l7-7" stroke="#263238" stroke-width="2.5" ${T}/><circle cx="9" cy="33" r="3" fill="#cfd8dc"/></svg>`,
  robot: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="7" y="12" width="26" height="15" rx="3" fill="#b8232a"/><rect x="12" y="7" width="16" height="7" rx="2" fill="#263238"/><circle cx="16" cy="19.5" r="2.4" fill="#fff"/><circle cx="24" cy="19.5" r="2.4" fill="#fff"/><circle cx="12" cy="31" r="5" fill="#263238"/><circle cx="28" cy="31" r="5" fill="#263238"/><circle cx="12" cy="31" r="1.8" fill="#ffd54f"/><circle cx="28" cy="31" r="1.8" fill="#ffd54f"/></svg>`,
  codigo: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><rect x="3" y="6" width="34" height="28" rx="4" fill="#0f1720"/><path d="M14 15l-5 5 5 5M26 15l5 5-5 5" stroke="#9ff0a8" stroke-width="2.5" fill="none" ${T}/><path d="M22 13l-4 14" stroke="#ffd54f" stroke-width="2.5" ${T}/></svg>`,
  guia: `<svg viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path d="M5 9c5-2 10-2 15 1v23c-5-3-10-3-15-1z" fill="#1e88e5"/><path d="M35 9c-5-2-10-2-15 1v23c5-3 10-3 15-1z" fill="#64b5f6"/></svg>`,
};
