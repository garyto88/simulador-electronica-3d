// Dibuja las tarjetas del menú principal a partir de js/comun/modulos.js
import { SECCIONES, ICONOS } from './comun/modulos.js';
import { iniciarModoProyector } from './comun/ui.js';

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
