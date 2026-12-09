// ==========================================================
// Guía para el maestro (guia.html). Junta los datos de cada práctica (objetivo, tiempo, material)
// con js/guia-datos.js (relación con el programa, qué se aprende y notas). No usa three.js.
// ==========================================================

import { PRACTICAS } from './comun/lista-practicas.js';
import { CONTENIDOS, CORTOS, FUENTES, ENFASIS, MODULOS, PRACTICAS_GUIA } from './guia-datos.js';

function el(etiqueta, attrs = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v);
  });
  hijos.flat().forEach((h) => h !== null && h !== undefined && e.append(h));
  return e;
}

const numeros = (lista) => lista.map((i) => i + 1).sort((a, b) => a - b).join(', ');

/** Carga las prácticas listas con su definición completa. */
export async function cargarPracticas() {
  const grupos = [['arduino', 'Prácticas con Arduino UNO'], ['robotica', 'Robótica (con Arduino UNO)'], ['esp32', 'Prácticas con ESP32'], ['soldadura', 'Soldadura']];
  const salida = [];
  for (const [placa, titulo] of grupos) {
    const lista = PRACTICAS[placa].filter((p) => p.listo);
    const defs = await Promise.all(lista.map((p) => import(`./practicas/${p.id}.js`).then((m) => m.default).catch(() => null)));
    salida.push({ placa, titulo, practicas: lista.map((p, i) => ({ ...p, def: defs[i], guia: PRACTICAS_GUIA[p.id] || {} })) });
  }
  return salida;
}

export async function iniciarGuia(zona) {
  const grupos = await cargarPracticas();

  // Relación con el programa
  const relacion = el('section', { class: 'seccion-guia', id: 'programa' },
    el('h2', {}, 'Relación con el programa'),
    el('p', {}, 'Contenidos de la disciplina de Tecnología del Programa sintético de la Fase 6 (Plan de estudio 2022), campo formativo "De lo Humano y lo Comunitario". Son los mismos para 1°, 2° y 3°; cambia la profundidad de los procesos de desarrollo de aprendizaje.'),
    el('ol', { class: 'contenidos-guia' }, CONTENIDOS.map((c) => el('li', {}, c))),
    el('p', {}, ENFASIS),
    el('p', { class: 'nota' }, 'La relación de cada práctica con estos contenidos es una sugerencia para planear: ajústela a su programa analítico y a su codiseño.'),
    el('p', { class: 'nota' }, 'Fuentes: ', ...FUENTES.flatMap((f, i) => [i ? ' · ' : '', el('a', { href: f.url, rel: 'noopener' }, f.texto)])),
  );

  // Tabla resumen
  const filas = [
    ...MODULOS.map((m) => ({ nombre: m.titulo, pagina: m.pagina, tiempo: m.tiempo, contenidos: m.contenidos })),
    ...grupos.flatMap((g) => g.practicas.map((p) => ({ nombre: `${p.numero}. ${p.titulo}`, pagina: `practicas/${p.id}.html`, tiempo: p.def?.tiempo || '', contenidos: p.guia.contenidos || [] }))),
  ];
  const tabla = el('section', { class: 'seccion-guia', id: 'resumen' },
    el('h2', {}, 'Resumen: tiempo y contenidos'),
    el('div', { class: 'tabla-envoltura' },
      el('table', { class: 'tabla-comparacion tabla-guia' },
        el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, 'Módulo o práctica'), el('th', { scope: 'col' }, 'Tiempo'), el('th', { scope: 'col' }, 'Contenidos (número)'))),
        el('tbody', {}, filas.map((f) => el('tr', {},
          el('th', { scope: 'row' }, el('a', { href: f.pagina }, f.nombre)),
          el('td', { 'data-et': 'Tiempo' }, f.tiempo),
          el('td', { 'data-et': 'Contenidos', title: f.contenidos.map((i) => CORTOS[i]).join(', ') }, numeros(f.contenidos))))))),
  );

  // Detalle
  const modulos = el('section', { class: 'seccion-guia', id: 'modulos' },
    el('h2', {}, 'Módulos básicos (antes de las prácticas)'),
    MODULOS.map((m) => el('details', { class: 'detalle-guia' },
      el('summary', {}, m.titulo, el('span', { class: 'tiempo-guia' }, m.tiempo)),
      el('p', {}, el('strong', {}, 'Qué se ve: '), m.aprende),
      el('p', {}, el('strong', {}, 'Contenidos: '), m.contenidos.map((i) => CORTOS[i]).join(' · ')),
      el('p', {}, el('strong', {}, 'Para el maestro: '), m.nota),
      el('p', {}, el('a', { href: m.pagina }, 'Abrir el módulo')))),
  );
  const detalle = grupos.map((g) => el('section', { class: 'seccion-guia', id: `practicas-${g.placa}` },
    el('h2', {}, g.titulo),
    g.practicas.map((p) => {
      const d = p.def || {};
      const ino = d.codigo?.archivo ? `codigos/${p.placa === 'esp32' || d.placa === 'esp32' ? 'esp32' : 'arduino'}/${d.codigo.archivo}` : null;
      return el('details', { class: 'detalle-guia', id: `guia-${p.id}` },
        el('summary', {}, `${p.numero}. ${p.titulo}`, el('span', { class: 'tiempo-guia' }, d.tiempo || '')),
        el('p', {}, el('strong', {}, 'Objetivo: '), d.objetivo || p.resumen),
        el('p', {}, el('strong', {}, 'Qué se aprende: '), p.guia.aprende || ''),
        el('p', { class: 'sin-margen' }, el('strong', {}, 'Material por equipo:')),
        el('ul', {}, (d.material || []).map((m) => el('li', {}, `${m.cantidad} × ${m.nombre}`))),
        el('p', {}, el('strong', {}, 'Contenidos: '), (p.guia.contenidos || []).map((i) => CORTOS[i]).join(' · ')),
        el('p', {}, el('strong', {}, 'Para el maestro: '), p.guia.nota || ''),
        el('p', {}, el('a', { href: `practicas/${p.id}.html` }, 'Abrir la práctica'), ino ? ' · ' : '', ino ? el('a', { href: ino, download: '' }, `Descargar ${d.codigo.archivo}`) : null),
      );
    }),
  ));

  zona.append(relacion, tabla, modulos, ...detalle);
}
