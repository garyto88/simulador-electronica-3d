// ==========================================================
// Retos (modo examen): examen de opción múltiple con calificación.
// Junta las preguntas de todas las prácticas que ya están listas (js/practicas/<id>.js)
// y las de los módulos básicos (retos-preguntas.js). No usa three.js.
// ==========================================================

import { todasLasPracticas } from './comun/lista-practicas.js';
import { PREGUNTAS_BASICAS } from './retos-preguntas.js';
import { marcar } from './comun/avance.js';

const APROBAR = 8; // calificación (de 10) con la que el módulo se marca como terminado

function el(etiqueta, attrs = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v);
  });
  hijos.flat().forEach((h) => h !== null && h !== undefined && e.append(h));
  return e;
}

/** Mezcla una lista (Fisher–Yates) sin cambiar la original. */
export function mezclar(lista, azar = Math.random) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Banco completo: [{ pregunta, opciones, correcta, explicacion, tema, pagina, placa }]. */
export async function cargarBanco() {
  const banco = [];
  PREGUNTAS_BASICAS.forEach((g) => g.preguntas.forEach((q) => banco.push({ ...q, tema: g.tema, pagina: g.pagina, placa: g.placa })));
  const listas = todasLasPracticas().filter((p) => p.listo);
  const modulos = await Promise.all(listas.map((p) => import(`./practicas/${p.id}.js`).then((m) => m.default).catch(() => null)));
  modulos.forEach((def, i) => {
    if (!def || !Array.isArray(def.preguntas)) return;
    const p = listas[i];
    def.preguntas.forEach((q) => banco.push({
      ...q, tema: `${p.numero}. ${p.titulo}`, pagina: `practicas/${p.id}.html#preguntas`, placa: def.placa, seccion: def.seccion || null,
    }));
  });
  return banco;
}

/** Arma un examen: n preguntas al azar del grupo elegido, con las opciones en otro orden. */
export function armarExamen(banco, grupo, n, azar = Math.random) {
  const filtro = {
    arduino: (q) => (q.placa === 'arduino' && !q.seccion) || q.placa === 'basico',
    robotica: (q) => q.seccion === 'robotica',
    soldadura: (q) => q.seccion === 'soldadura',
    esp32: (q) => q.placa === 'esp32',
    todo: () => true,
  }[grupo] || (() => true);
  return mezclar(banco.filter(filtro), azar).slice(0, n).map((q) => {
    const orden = mezclar(q.opciones.map((_, i) => i), azar);
    return { ...q, opciones: orden.map((i) => q.opciones[i]), correcta: orden.indexOf(q.correcta) };
  });
}

/** Calificación de 0 a 10 con un decimal. */
export const calificacion = (aciertos, total) => (total ? Math.round((aciertos / total) * 100) / 10 : 0);

export async function iniciarRetos(raiz) {
  const zona = raiz.querySelector('#examen');
  zona.textContent = 'Cargando preguntas…';
  let banco = [];
  try { banco = await cargarBanco(); } catch (e) { banco = []; }
  if (!banco.length) { zona.textContent = 'No se pudieron cargar las preguntas. Revisa tu conexión y vuelve a abrir la página.'; return; }

  const cuantas = (g) => armarExamen(banco, g, 1e6).length;
  let examen = [], respuestas = [], actual = 0, conRespuesta = false, grupoElegido = 'todo';

  // ---------- 1. Elegir el examen ----------
  function pantallaInicio() {
    zona.innerHTML = '';
    const grupos = [['arduino', 'Arduino'], ['robotica', 'Robótica'], ['esp32', 'ESP32'], ['soldadura', 'Soldadura'], ['todo', 'Todo']];
    const chipsGrupo = grupos.map(([id, nombre]) => el('button', {
      type: 'button', class: 'boton secundario chip-examen', 'aria-pressed': id === grupoElegido ? 'true' : 'false',
      onclick: () => { grupoElegido = id; chipsGrupo.forEach((b, i) => b.setAttribute('aria-pressed', grupos[i][0] === id ? 'true' : 'false')); },
    }, `${nombre} (${cuantas(id)})`));
    let numero = 10;
    const tamanos = [5, 10, 20];
    const chipsN = tamanos.map((n) => el('button', {
      type: 'button', class: 'boton secundario chip-examen', 'aria-pressed': n === numero ? 'true' : 'false',
      onclick: () => { numero = n; chipsN.forEach((b, i) => b.setAttribute('aria-pressed', tamanos[i] === n ? 'true' : 'false')); },
    }, `${n} preguntas`));
    const casilla = el('input', { type: 'checkbox', id: 'con-respuesta' });
    casilla.checked = conRespuesta;
    zona.append(
      el('h2', {}, 'Elige tu examen'),
      el('p', { class: 'etiqueta-campo' }, '¿De qué tema?'),
      el('div', { class: 'chips-examen', role: 'group', 'aria-label': 'Tema del examen' }, chipsGrupo),
      el('p', { class: 'etiqueta-campo' }, '¿Cuántas preguntas?'),
      el('div', { class: 'chips-examen', role: 'group', 'aria-label': 'Número de preguntas' }, chipsN),
      el('label', { class: 'casilla-examen', for: 'con-respuesta' }, casilla,
        ' Modo práctica: ver si acerté después de cada pregunta (si no, las respuestas se ven hasta el final, como en un examen).'),
      el('div', { class: 'banco-acciones' }, el('button', {
        type: 'button', class: 'boton', id: 'empezar',
        onclick: () => { conRespuesta = casilla.checked; empezar(armarExamen(banco, grupoElegido, numero)); },
      }, 'Empezar examen')),
      el('p', { class: 'nota' }, `Las preguntas salen al azar de ${banco.length} preguntas de las prácticas y los módulos. Las opciones cambian de orden cada vez.`),
    );
  }

  function empezar(lista) {
    examen = lista;
    respuestas = new Array(examen.length).fill(null);
    actual = 0;
    pantallaPregunta();
  }

  // ---------- 2. Una pregunta a la vez ----------
  function pantallaPregunta() {
    zona.innerHTML = '';
    const q = examen[actual];
    let elegida = respuestas[actual];
    let revisada = false;
    const barra = el('div', { class: 'barra-examen', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(examen.length), 'aria-valuenow': String(actual), 'aria-label': 'Avance del examen' },
      el('span', { style: `width: ${(actual / examen.length) * 100}%` }));
    const retro = el('p', { class: 'resultado', 'aria-live': 'polite' });
    const siguiente = el('button', { type: 'button', class: 'boton', disabled: 'true', onclick: () => avanzar() },
      actual === examen.length - 1 ? 'Terminar y ver mi calificación' : 'Siguiente →');
    const opciones = q.opciones.map((texto, i) => el('button', {
      type: 'button', class: 'opcion-examen', 'aria-pressed': elegida === i ? 'true' : 'false',
      onclick: () => elegir(i),
    }, el('span', { class: 'letra-opcion', 'aria-hidden': 'true' }, 'ABCD'[i]), el('span', {}, texto)));

    function elegir(i) {
      if (revisada) return;
      elegida = i;
      respuestas[actual] = i;
      opciones.forEach((b, k) => b.setAttribute('aria-pressed', k === i ? 'true' : 'false'));
      siguiente.removeAttribute('disabled');
      if (conRespuesta) {
        revisada = true;
        const bien = i === q.correcta;
        opciones[q.correcta].classList.add('correcta');
        if (!bien) opciones[i].classList.add('incorrecta');
        opciones.forEach((b) => b.setAttribute('aria-disabled', 'true'));
        retro.textContent = `${bien ? '✔ ¡Correcto! ' : '✘ No es esa. '}${q.explicacion}`;
        retro.className = `resultado ${bien ? 'bien' : 'mal'}`;
      }
    }
    function avanzar() {
      if (respuestas[actual] === null) return;
      if (actual < examen.length - 1) { actual += 1; pantallaPregunta(); } else pantallaFinal();
    }

    zona.append(
      el('p', { class: 'contador' }, `Pregunta ${actual + 1} de ${examen.length} · ${q.tema}`),
      barra,
      el('h2', { class: 'pregunta', id: 'texto-pregunta', tabindex: '-1' }, q.pregunta),
      el('div', { class: 'opciones-examen', role: 'group', 'aria-labelledby': 'texto-pregunta' }, opciones),
      retro,
      el('div', { class: 'banco-acciones' }, siguiente),
    );
    if (elegida !== null && elegida !== undefined) elegir(elegida);
    zona.querySelector('#texto-pregunta').focus({ preventScroll: true });
    zona.scrollIntoView({ block: 'nearest' });
  }

  // ---------- 3. Calificación y repaso ----------
  function pantallaFinal() {
    zona.innerHTML = '';
    const aciertos = examen.filter((q, i) => respuestas[i] === q.correcta).length;
    const cal = calificacion(aciertos, examen.length);
    const mensaje = cal === 10 ? '¡Perfecto! Dominas el tema.'
      : cal >= APROBAR ? '¡Muy bien! Repasa las que fallaste y vas por el 10.'
        : cal >= 6 ? 'Vas bien, pero conviene repasar las prácticas de las preguntas que fallaste.'
          : 'Repasa las prácticas de abajo y vuelve a intentarlo: cada vez salen preguntas distintas.';
    if (cal >= APROBAR) marcar('mod-retos', true);
    const falladas = examen.filter((q, i) => respuestas[i] !== q.correcta);
    zona.append(
      el('div', { class: `resultado-examen ${cal >= APROBAR ? 'aprobado' : cal >= 6 ? 'regular' : 'repasar'}` },
        el('p', { class: 'numero-calificacion' }, String(cal)),
        el('p', {}, el('strong', {}, `${aciertos} de ${examen.length} correctas. `), mensaje)),
      el('div', { class: 'banco-acciones' },
        falladas.length ? el('button', { type: 'button', class: 'boton', onclick: () => empezar(falladas.map((q) => ({ ...q }))) }, `Repetir las ${falladas.length} que fallé`) : null,
        el('button', { type: 'button', class: falladas.length ? 'boton secundario' : 'boton', onclick: () => pantallaInicio() }, 'Hacer otro examen')),
      el('h2', {}, 'Repaso'),
      el('ol', { class: 'repaso-examen' }, examen.map((q, i) => {
        const bien = respuestas[i] === q.correcta;
        return el('li', { class: bien ? 'bien' : 'mal' },
          el('p', { class: 'pregunta-repaso' }, `${bien ? '✔' : '✘'} ${q.pregunta}`),
          bien ? null : el('p', {}, 'Tu respuesta: ', el('span', { class: 'tachada' }, q.opciones[respuestas[i]])),
          el('p', {}, 'Respuesta correcta: ', el('strong', {}, q.opciones[q.correcta])),
          el('p', { class: 'nota' }, q.explicacion, ' ', el('a', { href: q.pagina }, `Repasar: ${q.tema}`)));
      })),
    );
    zona.scrollIntoView({ block: 'start' });
  }

  pantallaInicio();
}
