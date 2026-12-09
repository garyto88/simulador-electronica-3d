// ==========================================================
// "Encuentra el error" (retos.html): muestra en 3D un circuito de una práctica con una falla
// puesta a propósito; el alumno elige qué está mal y luego se señala la pieza en el 3D.
// ==========================================================

import { RETOS_ERROR } from './retos-errores.js';
import { todasLasPracticas } from './comun/lista-practicas.js';
import { mezclar, calificacion } from './retos.js';

function el(etiqueta, attrs = {}, ...hijos) {
  const e = document.createElement(etiqueta);
  Object.entries(attrs).forEach(([k, v]) => {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v !== null && v !== undefined && v !== false) e.setAttribute(k, v);
  });
  hijos.flat().forEach((h) => h !== null && h !== undefined && e.append(h));
  return e;
}

const infoPractica = (id) => todasLasPracticas().find((p) => p.id === id);

/**
 * Definición de práctica "con error": mismo montaje + la modificación del reto.
 * pasos[1] señala las piezas con el error (para el letrero amarillo).
 */
export function defConError(def, reto) {
  return {
    ...def,
    montaje(ctx) {
      const piezas = def.montaje(ctx);
      const { pb, uno } = piezas;
      if (pb) pb.updateMatrix(); // algunas prácticas (robótica) no usan protoboard
      uno.updateMatrix();
      const h = {
        ...ctx,
        hoyo: (f, c) => pb.userData.hoyo(f, c).applyMatrix4(pb.matrix),
        pinUno: (n) => uno.userData.pines[n].clone().applyMatrix4(uno.matrix),
      };
      reto.modificar(piezas, h);
      return piezas;
    },
    pasos: [
      { piezas: [] },
      { piezas: reto.marcar, nuevo: '¡Aquí está el error!', enfoque: reto.marcar },
    ],
    simulacion: { ...(def.simulacion || {}), enfoque: reto.enfoque || null, direccion: null },
    // El 3D queda como al final del armado de la práctica y luego se aplica lo que el reto cambie (p. ej. un jumper puesto).
    alMostrarPaso: (def.alMostrarPaso || reto.ajustar) ? (n, piezas) => {
      if (def.alMostrarPaso) def.alMostrarPaso(def.pasos.length - 1, piezas);
      if (reto.ajustar) reto.ajustar(piezas);
    } : undefined,
  };
}

export function iniciarErrores(zona) {
  let lista = [], actual = 0, aciertos = 0, visor = null;
  let crearVisor = null;

  function limpiarVisor() {
    if (visor) { visor.vista.destruir(); visor = null; }
  }

  function inicio() {
    limpiarVisor();
    zona.innerHTML = '';
    zona.append(
      el('h2', {}, 'Encuentra el error'),
      el('p', {}, `Cada circuito viene de una práctica, pero tiene UNA falla puesta a propósito. Lee qué pasa, gira el circuito en 3D, búscala y elige qué está mal. Son ${RETOS_ERROR.length} circuitos.`),
      el('div', { class: 'banco-acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => empezar() }, 'Empezar')),
    );
  }

  function empezar() {
    lista = mezclar(RETOS_ERROR).map((r) => {
      const orden = mezclar(r.opciones.map((_, i) => i));
      return { ...r, opciones: orden.map((i) => r.opciones[i]), correcta: orden.indexOf(r.correcta) };
    });
    actual = 0; aciertos = 0;
    mostrar();
  }

  async function mostrar() {
    limpiarVisor();
    zona.innerHTML = '';
    const reto = lista[actual];
    const info = infoPractica(reto.practica);
    const escena = el('div', { class: 'escena-3d escena-error', 'data-descripcion': `Circuito de la práctica ${info?.numero || ''} con un error para encontrar.` });
    const retro = el('p', { class: 'resultado', 'aria-live': 'polite' });
    const siguiente = el('button', { type: 'button', class: 'boton', hidden: 'true', onclick: () => { actual += 1; if (actual < lista.length) mostrar(); else final(); } },
      actual === lista.length - 1 ? 'Ver mi resultado' : 'Siguiente circuito →');
    let contestada = false;
    const opciones = reto.opciones.map((texto, i) => el('button', {
      type: 'button', class: 'opcion-examen', 'aria-pressed': 'false',
      onclick: () => {
        if (contestada) return;
        contestada = true;
        const bien = i === reto.correcta;
        if (bien) aciertos += 1;
        opciones.forEach((b, k) => { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); b.setAttribute('aria-disabled', 'true'); });
        opciones[reto.correcta].classList.add('correcta');
        if (!bien) opciones[i].classList.add('incorrecta');
        retro.textContent = `${bien ? '✔ ¡Lo encontraste! ' : '✘ No es eso. '}${reto.explicacion}`;
        retro.className = `resultado ${bien ? 'bien' : 'mal'}`;
        if (visor) visor.mostrarPaso(1);
        siguiente.removeAttribute('hidden');
      },
    }, el('span', { class: 'letra-opcion', 'aria-hidden': 'true' }, 'ABCD'[i]), el('span', {}, texto)));

    zona.append(
      el('p', { class: 'contador' }, `Circuito ${actual + 1} de ${lista.length} · basado en la práctica ${info ? `${info.numero}. ${info.titulo}` : reto.practica}`),
      el('div', { class: 'barra-examen', 'aria-hidden': 'true' }, el('span', { style: `width: ${(actual / lista.length) * 100}%` })),
      el('p', { class: 'sintoma' }, el('strong', {}, '¿Qué pasa? '), reto.sintoma),
      escena,
      el('h3', { class: 'pregunta', id: 'pregunta-error' }, '¿Qué está mal?'),
      el('div', { class: 'opciones-examen', role: 'group', 'aria-labelledby': 'pregunta-error' }, opciones),
      retro,
      el('div', { class: 'banco-acciones' }, siguiente,
        el('a', { class: 'boton secundario', href: `practicas/${reto.practica}.html` }, 'Ver la práctica bien armada')),
    );
    zona.scrollIntoView({ block: 'nearest' });

    try {
      if (!crearVisor) crearVisor = (await import('./comun/practica3d.js')).crearVisorPractica;
      const def = (await import(`./practicas/${reto.practica}.js`)).default;
      if (!zona.contains(escena)) return; // ya se cambió de circuito
      visor = crearVisor(escena, defConError(def, reto));
      if (visor) visor.mostrarSimulacion();
    } catch (e) {
      escena.textContent = 'No se pudo cargar el circuito 3D (revisa tu conexión). Puedes contestar con la descripción.';
    }
  }

  function final() {
    limpiarVisor();
    zona.innerHTML = '';
    const cal = calificacion(aciertos, lista.length);
    zona.append(
      el('div', { class: `resultado-examen ${cal >= 8 ? 'aprobado' : cal >= 6 ? 'regular' : 'repasar'}` },
        el('p', { class: 'numero-calificacion' }, String(cal)),
        el('p', {}, el('strong', {}, `Encontraste ${aciertos} de ${lista.length} errores. `),
          cal >= 8 ? '¡Tienes ojo de técnico!' : 'Revisa las prácticas y vuelve a intentarlo: los circuitos salen en otro orden.')),
      el('p', {}, 'Antes de conectar el USB, revisa siempre: la patita larga del LED, que cada parte tenga su camino a GND, que los cables lleguen a la columna correcta y que las piezas con polaridad (diodo, sensores) estén al derecho.'),
      el('div', { class: 'banco-acciones' }, el('button', { type: 'button', class: 'boton', onclick: () => empezar() }, 'Volver a jugar')),
    );
  }

  inicio();
}
