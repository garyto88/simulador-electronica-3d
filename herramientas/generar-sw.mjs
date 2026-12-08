// ==========================================================
// Actualiza la lista de archivos y la versión de sw.js
// (el service worker que hace que el simulador funcione sin internet).
//
//   node herramientas/generar-sw.mjs            → escribe la lista en sw.js
//   node herramientas/generar-sw.mjs --revisar  → solo revisa (falla si no está al día)
//
// Correrlo cada vez que se agregue, quite o cambie un archivo del sitio.
// La versión es una huella (SHA-256) del contenido de todos los archivos:
// si algo cambia, cambia la versión y los equipos guardan la copia nueva.
// ==========================================================
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const revisar = process.argv.includes('--revisar');

// Qué se guarda: páginas, estilos, JavaScript, códigos .ino, manifiesto e íconos.
// No se guardan: pruebas/, herramientas/, los .md ni el propio sw.js.
const CARPETAS = [
  { dir: '.', ext: ['.html', '.webmanifest'], recursivo: false },
  { dir: 'practicas', ext: ['.html'], recursivo: false },
  { dir: 'css', ext: ['.css'], recursivo: true },
  { dir: 'js', ext: ['.js'], recursivo: true },
  { dir: 'codigos', ext: ['.ino'], recursivo: true },
  { dir: 'iconos', ext: ['.png', '.svg'], recursivo: false },
];

async function listar(dir, ext, recursivo) {
  const abs = path.join(raiz, dir);
  let entradas;
  try { entradas = await readdir(abs, { withFileTypes: true }); } catch { return []; }
  const salida = [];
  for (const e of entradas) {
    const rel = dir === '.' ? e.name : `${dir}/${e.name}`;
    if (e.isDirectory()) { if (recursivo) salida.push(...await listar(rel, ext, true)); }
    else if (ext.some((x) => e.name.endsWith(x))) salida.push(rel);
  }
  return salida;
}

const archivos = [];
for (const c of CARPETAS) archivos.push(...await listar(c.dir, c.ext, c.recursivo));
archivos.sort();

const huella = createHash('sha256');
for (const a of archivos) {
  huella.update(a + '\0');
  huella.update(await readFile(path.join(raiz, a)));
  huella.update('\0');
}
const version = huella.digest('hex').slice(0, 12);

// './' es la dirección del sitio sin "index.html" (como se comparte el enlace).
const lista = ['./', ...archivos];
const bloque = [
  '// --- INICIO LISTA (generado: no editar a mano) ---',
  `const VERSION = '${version}';`,
  'const ARCHIVOS = [',
  ...lista.map((a) => `  '${a}',`),
  '];',
  '// --- FIN LISTA ---',
].join('\n');

const rutaSw = path.join(raiz, 'sw.js');
const actual = await readFile(rutaSw, 'utf8');
const patron = /\/\/ --- INICIO LISTA[\s\S]*?\/\/ --- FIN LISTA ---/;
if (!patron.test(actual)) { console.error('No encontré el bloque INICIO/FIN LISTA en sw.js'); process.exit(2); }
const nuevo = actual.replace(patron, bloque);

if (revisar) {
  if (nuevo !== actual) {
    console.error('sw.js NO está al día. Corre: node herramientas/generar-sw.mjs');
    process.exit(1);
  }
  console.log(`sw.js al día: ${lista.length} archivos, versión ${version}.`);
} else {
  await writeFile(rutaSw, nuevo);
  console.log(`sw.js actualizado: ${lista.length} archivos, versión ${version}.`);
}
