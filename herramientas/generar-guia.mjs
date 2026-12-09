// ==========================================================
// Genera GUIA_MAESTRO.md con los mismos datos que guia.html
// (js/guia-datos.js + objetivo, tiempo y material de cada práctica).
//
//   node herramientas/generar-guia.mjs            → escribe GUIA_MAESTRO.md
//   node herramientas/generar-guia.mjs --revisar  → solo revisa (falla si no está al día)
// ==========================================================
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const imp = (rel) => import(pathToFileURL(path.join(raiz, rel)).href);
const { PRACTICAS } = await imp('js/comun/lista-practicas.js');
const { CONTENIDOS, CORTOS, FUENTES, ENFASIS, MODULOS, PRACTICAS_GUIA } = await imp('js/guia-datos.js');

const L = [];
const nums = (lista) => lista.map((i) => i + 1).sort((a, b) => a - b).join(', ');
L.push('# Guía para el maestro — Simulador de Electrónica 3D', '');
L.push('> Archivo generado con `node herramientas/generar-guia.mjs` a partir de las prácticas y de `js/guia-datos.js`.',
  '> Para cambiarlo, edita esos archivos y vuelve a generarlo. La misma guía se ve en `guia.html`.', '');
L.push('## Cómo usarlo en clase', '');
L.push('- **Con proyector:** activa "Modo proyector" (letra más grande y más contraste) y recorre el armado con "Siguiente" mientras los equipos arman el circuito real.');
L.push('- **En casa, desde el celular:** los alumnos repasan el armado, el código explicado y la simulación sin material.');
L.push('- **Sin internet:** abra el menú una vez con internet en cada computadora o celular y espere el aviso "Este equipo ya puede usar el simulador sin internet" (al pie del menú). Desde entonces funciona sin conexión: páginas, 3D, simulación, código y .ino. Las fotos reales solo se ven sin internet si ya se habían abierto antes.');
L.push('- **Orden sugerido:** módulos básicos (protoboard, colores, ley de Ohm) → A1 a A22 → R1 a R4 (robótica) → "Conoce el ESP32" → E1 a E12. Soldadura (S1 a S3) antes de soldar cualquier circuito.');
L.push('- **Cada práctica** trae objetivo, material, armado 3D paso a paso, código explicado, simulación, 3 preguntas y un reto. El código se descarga como `.ino` (`codigos/arduino` y `codigos/esp32`).');
L.push('- **Evaluación:** "Retos" tiene un examen con calificación y circuitos con un error para encontrar. El avance se guarda solo en el dispositivo de cada alumno.');
L.push('- **Seguridad:** todo es de bajo voltaje (5 V del USB o pilas AA). Nunca 127 V. Revisa las piezas con polaridad antes de conectar el USB.', '');
L.push('## Relación con el programa', '');
L.push('Contenidos de la disciplina de Tecnología del Programa sintético de la Fase 6 (Plan de estudio 2022), campo formativo "De lo Humano y lo Comunitario". Son los mismos para 1°, 2° y 3°.', '');
CONTENIDOS.forEach((c, i) => L.push(`${i + 1}. ${c}`));
L.push('', ENFASIS, '');
L.push('*La relación de cada práctica con estos contenidos es una sugerencia: ajústala a tu programa analítico y a tu codiseño.*', '');
L.push('Fuentes:', '');
FUENTES.forEach((f) => L.push(`- [${f.texto}](${f.url})`));
L.push('');

const grupos = [];
for (const placa of ['arduino', 'robotica', 'esp32', 'soldadura']) {
  const lista = PRACTICAS[placa].filter((p) => p.listo);
  const defs = [];
  for (const p of lista) defs.push((await imp(`js/practicas/${p.id}.js`)).default);
  grupos.push({ placa, lista: lista.map((p, i) => ({ ...p, def: defs[i], guia: PRACTICAS_GUIA[p.id] || {} })) });
}

L.push('## Resumen: tiempo y contenidos', '');
L.push('| Módulo o práctica | Tiempo | Contenidos |', '|---|---|---|');
MODULOS.forEach((m) => L.push(`| ${m.titulo} | ${m.tiempo} | ${nums(m.contenidos)} |`));
grupos.forEach((g) => g.lista.forEach((p) => L.push(`| ${p.numero}. ${p.titulo} | ${p.def.tiempo} | ${nums(p.guia.contenidos || [])} |`)));
L.push('');

L.push('## Módulos básicos', '');
MODULOS.forEach((m) => {
  L.push(`### ${m.titulo} (${m.tiempo})`, '');
  L.push(`- **Qué se ve:** ${m.aprende}`);
  L.push(`- **Contenidos:** ${m.contenidos.map((i) => CORTOS[i]).join(' · ')}`);
  L.push(`- **Para el maestro:** ${m.nota}`);
  L.push(`- Página: \`${m.pagina}\``, '');
});

grupos.forEach((g) => {
  L.push(`## ${{ esp32: 'Prácticas con ESP32', robotica: 'Robótica (con Arduino UNO)', soldadura: 'Soldadura' }[g.placa] || 'Prácticas con Arduino UNO'}`, '');
  g.lista.forEach((p) => {
    const d = p.def;
    L.push(`### ${p.numero}. ${p.titulo} (${d.tiempo})`, '');
    L.push(`- **Objetivo:** ${d.objetivo}`);
    L.push(`- **Qué se aprende:** ${p.guia.aprende || ''}`);
    L.push('- **Material por equipo:**');
    d.material.forEach((m) => L.push(`  - ${m.cantidad} × ${m.nombre}`));
    L.push(`- **Contenidos:** ${(p.guia.contenidos || []).map((i) => CORTOS[i]).join(' · ')}`);
    L.push(`- **Para el maestro:** ${p.guia.nota || ''}`);
    // Las de robótica guardan su .ino en codigos/arduino; las lecciones (E10) no tienen código.
    const carpetaIno = d.placa === 'esp32' ? 'esp32' : 'arduino';
    L.push(`- Página: \`practicas/${p.id}.html\`${d.codigo?.archivo ? ` · Código: \`codigos/${carpetaIno}/${d.codigo.archivo}\`` : ''}`, '');
  });
});

const texto = `${L.join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
const destino = path.join(raiz, 'GUIA_MAESTRO.md');
if (process.argv.includes('--revisar')) {
  let actual = '';
  try { actual = await readFile(destino, 'utf8'); } catch { /* no existe */ }
  if (actual !== texto) { console.error('GUIA_MAESTRO.md no está al día. Ejecuta: node herramientas/generar-guia.mjs'); process.exit(1); }
  console.log('GUIA_MAESTRO.md al día');
} else {
  await writeFile(destino, texto);
  console.log(`escrito GUIA_MAESTRO.md (${L.length} líneas)`);
}
