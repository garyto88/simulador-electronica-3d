// ==========================================================
// Genera los archivos .ino de codigos/arduino y codigos/esp32
// a partir de las prácticas (js/practicas/*.js), para que el código
// que se ve en la página y el que se descarga sean siempre iguales.
//
//   node herramientas/generar-ino.mjs            → escribe los .ino
//   node herramientas/generar-ino.mjs --revisar  → solo revisa (falla si hay diferencias)
//
// La práctica de ejemplo (ejemplo.js) se guarda en pruebas/, no en codigos/.
// ==========================================================
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const revisar = process.argv.includes('--revisar');
const carpetaPracticas = path.join(raiz, 'js', 'practicas');
let diferencias = 0;

for (const archivo of (await readdir(carpetaPracticas)).filter((a) => a.endsWith('.js')).sort()) {
  const def = (await import(pathToFileURL(path.join(carpetaPracticas, archivo)).href)).default;
  if (!def?.codigo?.archivo) continue;
  const texto = `${def.codigo.bloques.flatMap((b) => b.lineas.map((l) => l[0])).join('\n')}\n`;
  const carpeta = def.id === 'ejemplo'
    ? path.join(raiz, 'pruebas')
    : path.join(raiz, 'codigos', def.placa === 'esp32' ? 'esp32' : 'arduino');
  const destino = path.join(carpeta, def.codigo.archivo);
  let actual = null;
  try { actual = await readFile(destino, 'utf8'); } catch { /* todavía no existe */ }
  if (actual === texto) { console.log(`igual   ${path.relative(raiz, destino)}`); continue; }
  if (revisar) { diferencias++; console.log(`DISTINTO ${path.relative(raiz, destino)}`); continue; }
  await mkdir(carpeta, { recursive: true });
  await writeFile(destino, texto);
  console.log(`escrito ${path.relative(raiz, destino)}`);
}
if (revisar && diferencias) { console.error(`${diferencias} archivo(s) .ino no coinciden. Ejecuta: node herramientas/generar-ino.mjs`); process.exit(1); }
