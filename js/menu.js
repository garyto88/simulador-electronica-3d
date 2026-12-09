// Dibuja las tarjetas del menú principal a partir de js/comun/modulos.js
import { SECCIONES, ICONOS } from './comun/modulos.js';
import { iniciarModoProyector } from './comun/ui.js';
import { PRACTICAS } from './comun/lista-practicas.js';
import { leerAvance, resumen, borrarAvance, marcarTarjeta } from './comun/avance.js';

iniciarModoProyector(document.getElementById('boton-proyector'));

const destino = document.getElementById('menu-modulos');

function crearTarjeta(m) {
  const li = document.createElement('li');
  const el = document.createElement(m.listo ? 'a' : 'div');
  el.className = 'tarjeta' + (m.listo ? '' : ' pronto');
  if (m.listo) el.href = m.pagina;
  else el.setAttribute('aria-disabled', 'true');

  const icono = document.createElement('span');
  icono.className = 'icono';
  icono.innerHTML = ICONOS[m.icono] || '';

  const cuerpo = document.createElement('span');
  const h3 = document.createElement('h3');
  h3.textContent = m.titulo;
  const p = document.createElement('p');
  p.textContent = m.texto;
  cuerpo.append(h3, p);
  if (!m.listo) {
    const etiqueta = document.createElement('span');
    etiqueta.className = 'etiqueta';
    etiqueta.textContent = 'En construcción';
    cuerpo.append(etiqueta);
  }
  el.dataset.id = m.id;
  el.append(icono, cuerpo);
  li.append(el);
  return li;
}

destino.innerHTML = '';
SECCIONES.forEach((sec) => {
  const seccion = document.createElement('section');
  seccion.className = 'seccion';
  const h2 = document.createElement('h2');
  h2.textContent = sec.titulo;
  const ul = document.createElement('ul');
  ul.className = 'tarjetas';
  sec.modulos.forEach((m) => ul.append(crearTarjeta(m)));
  seccion.append(h2, ul);
  destino.append(seccion);
});

// ---------- Avance del alumno ----------
// Qué cuenta en cada tarjeta del menú (id de módulos y de prácticas listas).
const listas = (placa) => PRACTICAS[placa].filter((p) => p.listo).map((p) => p.id);
const CUENTA = {
  banco: ['mod-banco'], protoboard: ['mod-protoboard'], resistencias: ['mod-resistencias'], ohm: ['mod-ohm'],
  arduino: listas('arduino'), robotica: listas('robotica'), soldadura: listas('soldadura'), esp32: ['mod-esp32', ...listas('esp32')],
};

const panel = document.createElement('section');
panel.className = 'panel-avance';
panel.setAttribute('aria-labelledby', 'titulo-avance');
panel.innerHTML = `
  <h2 id="titulo-avance">Tu avance</h2>
  <p class="avance-texto" aria-live="polite"></p>
  <div class="barra-avance" role="progressbar" aria-valuemin="0" aria-labelledby="titulo-avance"><span></span></div>
  <p class="nota">Marca cada módulo y práctica al terminarla (el botón está al final de cada página).
    Se guarda solo en este dispositivo.</p>`;
const btnBorrar = document.createElement('button');
btnBorrar.type = 'button';
btnBorrar.className = 'boton secundario boton-chico';
btnBorrar.textContent = 'Borrar mi avance';
btnBorrar.addEventListener('click', () => {
  if (window.confirm('¿Seguro que quieres borrar tu avance? Se desmarcan todos los módulos y prácticas.')) borrarAvance();
});
panel.append(btnBorrar);
destino.before(panel);

function pintarAvance() {
  const { hechas, total } = resumen();
  panel.querySelector('.avance-texto').innerHTML = `<strong>${hechas} de ${total}</strong> módulos y prácticas terminados`;
  const barra = panel.querySelector('.barra-avance');
  barra.setAttribute('aria-valuemax', String(total));
  barra.setAttribute('aria-valuenow', String(hechas));
  barra.querySelector('span').style.width = `${total ? (hechas / total) * 100 : 0}%`;
  btnBorrar.hidden = hechas === 0;
  const a = leerAvance();
  destino.querySelectorAll('.tarjeta[data-id]').forEach((t) => {
    const ids = CUENTA[t.dataset.id];
    if (!ids) return;
    const n = ids.filter((id) => a.has(id)).length;
    if (ids.length === 1) marcarTarjeta(t, n === 1);
    else {
      marcarTarjeta(t, n > 0, n === ids.length ? `✔ ${n} de ${ids.length}` : `${n} de ${ids.length} terminadas`);
      t.classList.toggle('terminada', n === ids.length);
    }
  });
}
window.addEventListener('avance-cambio', pintarAvance);
pintarAvance();
