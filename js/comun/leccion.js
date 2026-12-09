// ==========================================================
// Plantilla de LECCIÓN: una página de explicación sin circuito ni código (por ejemplo, E10, Internet de las cosas).
// La definición vive en js/practicas/<id>.js, como las prácticas, para que la guía, el examen y el avance la
// encuentren igual:
//   { id, tipo: 'leccion', placa, numero, titulo, objetivo, tiempo, material: [{ cantidad, nombre }],
//     secciones: [{ titulo, parrafos: ['…'], lista?: ['…'], casillas?: ['…'] (para palomear), tabla?: { columnas, filas }, nota? }],
//     seccion?: 'soldadura' (la lista a la que regresa; si no, la de su placa),
//     interactivo?(contenedor, raiz) → dibuja algo interactivo (va antes de las secciones),
//     preguntas: [{ pregunta, opciones, correcta, explicacion }], reto: { texto, pista } }
// ==========================================================

import { iniciarModoProyector } from './ui.js';
import { seccionTerminado, estaTerminado } from './avance.js';

function el(etiqueta, atributos = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(atributos).forEach(([k, v]) => {
    if (v === undefined || v === null || v === false) return;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  });
  hijos.flat().forEach((h) => { if (h !== null && h !== undefined && h !== false) e.append(h); });
  return e;
}

/** Preguntas con retroalimentación (mismo aspecto que las de las prácticas). */
function crearPreguntas(def) {
  let aciertos = 0, contestadas = 0;
  const marcador = el('p', { class: 'contador', 'aria-live': 'polite' });
  const actualizar = () => { marcador.textContent = `Contestadas: ${contestadas} de ${def.preguntas.length} · Correctas: ${aciertos}`; };
  const campos = def.preguntas.map((q, i) => {
    const retro = el('p', { class: 'retro', hidden: true });
    const campo = el('fieldset', { class: 'pregunta-campo' }, el('legend', {}, `${i + 1}. ${q.pregunta}`));
    q.opciones.forEach((texto, k) => campo.append(el('label', { class: 'opcion' },
      el('input', {
        type: 'radio', name: `pregunta-${i}`, value: String(k),
        onchange: () => {
          if (campo.dataset.contestada) return;
          campo.dataset.contestada = 'si';
          contestadas += 1;
          const bien = k === q.correcta;
          if (bien) aciertos += 1;
          campo.querySelectorAll('input').forEach((inp) => { inp.disabled = true; });
          campo.querySelectorAll('.opcion')[q.correcta].classList.add('correcta');
          if (!bien) campo.querySelectorAll('.opcion')[k].classList.add('incorrecta');
          retro.hidden = false;
          retro.className = `retro ${bien ? 'bien' : 'mal'}`;
          retro.textContent = `${bien ? '✔ ¡Correcto!' : `✘ La respuesta es: ${q.opciones[q.correcta]}.`} ${q.explicacion}`;
          actualizar();
        },
      }),
      el('span', {}, texto))));
    campo.append(retro);
    return campo;
  });
  actualizar();
  return [marcador, ...campos];
}

export function iniciarLeccion(def, { raiz = '../' } = {}) {
  iniciarModoProyector(document.getElementById('boton-proyector'));
  const main = document.getElementById('practica');
  main.innerHTML = '';
  document.title = `${def.numero}. ${def.titulo} · Simulador de Electrónica 3D`;
  const listaPagina = { soldadura: ['soldadura', 'soldadura'], robotica: ['robotica', 'robótica'] }[def.seccion]
    || (def.placa === 'esp32' ? ['esp32', 'ESP32'] : ['arduino', 'Arduino']);
  const chip = el('span', { class: 'chip-terminada', hidden: !estaTerminado(def.id) }, '✔ Terminada');
  window.addEventListener('avance-cambio', () => { chip.hidden = !estaTerminado(def.id); });

  main.append(
    el('p', { class: 'volver' }, el('a', { href: `${raiz}${listaPagina[0]}.html` }, `← Todas las prácticas de ${listaPagina[1]}`)),
    el('header', { class: 'practica-encabezado' },
      el('p', { class: 'practica-numero' }, `${def.numero} · Lección (sin circuito)${def.tiempo ? ` · ${def.tiempo}` : ''}`),
      el('h1', {}, def.titulo, chip),
      el('p', { class: 'objetivo' }, el('strong', {}, 'Objetivo: '), def.objetivo)),
    def.material?.length ? el('section', { class: 'material', 'aria-labelledby': 'titulo-material' },
      el('h2', { id: 'titulo-material' }, 'Material'),
      el('ul', { class: 'lista-material' }, def.material.map((m) => el('li', {}, el('span', { class: 'cantidad' }, `${m.cantidad} ×`), el('span', {}, m.nombre))))) : null,
  );

  if (def.interactivo) {
    const caja = el('section', { class: 'leccion-interactivo' });
    main.append(caja);
    def.interactivo(caja, raiz);
  }

  def.secciones.forEach((s, i) => {
    const id = `seccion-${i + 1}`;
    main.append(el('section', { class: 'seccion-leccion', 'aria-labelledby': id },
      el('h2', { id }, s.titulo),
      ...(s.parrafos || []).map((p) => el('p', {}, p)),
      s.lista ? el('ul', { class: 'lista-leccion' }, s.lista.map((t) => {
        const [neg, resto] = Array.isArray(t) ? t : [null, t];
        return el('li', {}, neg ? el('strong', {}, `${neg} `) : null, resto);
      })) : null,
      s.casillas ? el('ul', { class: 'lista-casillas' }, s.casillas.map((t) => el('li', {},
        el('label', {}, el('input', { type: 'checkbox' }), el('span', {}, t))))) : null,
      s.tabla ? el('div', { class: 'tabla-envoltura' }, el('table', { class: 'tabla-comparacion' },
        el('thead', {}, el('tr', {}, s.tabla.columnas.map((c) => el('th', { scope: 'col' }, c)))),
        el('tbody', {}, s.tabla.filas.map((f) => el('tr', {},
          el('th', { scope: 'row' }, f[0]), ...f.slice(1).map((c, k) => el('td', { 'data-et': s.tabla.columnas[k + 1] }, c))))))) : null,
      s.nota ? el('p', { class: 'nota' }, s.nota) : null));
  });

  main.append(el('section', { class: 'seccion-leccion', id: 'preguntas', 'aria-labelledby': 'titulo-preguntas' },
    el('h2', { id: 'titulo-preguntas' }, 'Comprueba lo que aprendiste'),
    ...crearPreguntas(def),
    def.reto ? el('section', { class: 'reto' },
      el('h3', {}, '🏆 Reto extra'),
      el('p', {}, def.reto.texto),
      def.reto.pista ? el('details', {}, el('summary', {}, 'Ver una pista'), el('p', {}, def.reto.pista)) : null) : null,
    seccionTerminado(def.id, 'práctica')));
}
