// ==========================================================
// Código de colores: explicación paso a paso y ejercicio "al revés"
// (dan un valor y el alumno arma las bandas). Sin three.js.
// ==========================================================

import { COLOR_POR_NOMBRE, valorResistencia, textoOhms, conMiles } from './comun/colores-resistencia.js';

/** Colores que tiene sentido elegir en cada banda (los de los kits). */
export const OPCIONES = [
  ['café', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco'],          // 1.ª: no empieza en negro
  ['negro', 'café', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco'],
  ['negro', 'café', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'dorado', 'plateado'],        // multiplicador
  ['café', 'rojo', 'dorado', 'plateado'],                                                         // tolerancia
];

export const NOMBRE_BANDA = ['1.ª banda: primer número', '2.ª banda: segundo número', '3.ª banda: multiplicador', '4.ª banda: tolerancia'];
export const CORTO_BANDA = ['1', '2', '×', '±'];

/** Qué significa un color en una banda: "4", "× 100", "± 5 %". */
export function significado(color, banda) {
  const c = COLOR_POR_NOMBRE[color];
  if (!c) return '';
  if (banda <= 1) return String(c.digito);
  if (banda === 2) return `× ${conMiles(c.multiplicador)}`;
  return `± ${c.tolerancia} %`;
}

/** Cómo leer el multiplicador con palabras. */
function ceros(color) {
  const m = COLOR_POR_NOMBRE[color].multiplicador;
  if (m === 0.1) return 'divide entre 10';
  if (m === 0.01) return 'divide entre 100';
  const n = Math.round(Math.log10(m));
  if (n === 0) return 'no agrega ceros';
  return `agrega ${n} ${n === 1 ? 'cero' : 'ceros'}`;
}

/**
 * Explicación paso a paso de unas bandas.
 * @returns {{ ohms:number, tolerancia:number, valor:string, pasos:string[] }}
 */
export function explicar(bandas) {
  const v = valorResistencia(bandas);
  const [b1, b2, m, t] = bandas;
  const d1 = COLOR_POR_NOMBRE[b1].digito, d2 = COLOR_POR_NOMBRE[b2].digito;
  const mult = COLOR_POR_NOMBRE[m].multiplicador;
  const min = v.ohms * (1 - v.tolerancia / 100);
  const max = v.ohms * (1 + v.tolerancia / 100);
  const pasos = [
    `${b1} = ${d1} y ${b2} = ${d2} → el número es ${d1}${d2}.`,
    `${m} = × ${conMiles(mult)} (${ceros(m)}) → ${d1}${d2} × ${conMiles(mult)} = ${conMiles(v.ohms)} Ω.`,
  ];
  if (v.ohms >= 1000) pasos.push(`${conMiles(v.ohms)} Ω es lo mismo que ${textoOhms(v.ohms)} (k = mil, M = millón).`);
  pasos.push(`${t} = ± ${v.tolerancia} % → al medirla con el multímetro puede dar entre ${conMiles(min)} Ω y ${conMiles(max)} Ω.`);
  return { ...v, valor: textoOhms(v.ohms), pasos };
}

// ---------- Ejercicio "al revés" ----------

/** Valores que más se usan en las prácticas (todos con ±5 %, banda dorada). */
export const VALORES_RETO = [
  ['café', 'negro', 'negro'],      // 10 Ω
  ['amarillo', 'violeta', 'negro'], // 47 Ω
  ['café', 'negro', 'café'],        // 100 Ω
  ['rojo', 'rojo', 'café'],         // 220 Ω
  ['naranja', 'naranja', 'café'],   // 330 Ω
  ['amarillo', 'violeta', 'café'],  // 470 Ω
  ['azul', 'gris', 'café'],         // 680 Ω
  ['café', 'negro', 'rojo'],        // 1 kΩ
  ['café', 'verde', 'rojo'],        // 1.5 kΩ
  ['rojo', 'rojo', 'rojo'],         // 2.2 kΩ
  ['amarillo', 'violeta', 'rojo'],  // 4.7 kΩ
  ['café', 'negro', 'naranja'],     // 10 kΩ
  ['rojo', 'rojo', 'naranja'],      // 22 kΩ
  ['amarillo', 'violeta', 'naranja'], // 47 kΩ
  ['café', 'negro', 'amarillo'],    // 100 kΩ
  ['café', 'negro', 'verde'],       // 1 MΩ
].map((b) => [...b, 'dorado']);

/** Ronda de `n` valores distintos, en desorden. */
export function nuevaRondaReves(n = 8) {
  const lista = VALORES_RETO.slice();
  for (let i = lista.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [lista[i], lista[j]] = [lista[j], lista[i]];
  }
  return lista.slice(0, n).map((bandas) => ({ bandas, ...valorResistencia(bandas) }));
}

/**
 * Revisa las bandas que armó el alumno.
 * @returns {{ bien:boolean, texto:string }}
 */
export function comprobar(armadas, reto) {
  const v = valorResistencia(armadas);
  const solucion = reto.bandas.join(', ');
  if (v.ohms === reto.ohms && v.tolerancia === reto.tolerancia) {
    return { bien: true, texto: `${reto.bandas.slice(0, 3).join(', ')} y dorado = ${textoOhms(reto.ohms)} ± 5 %.` };
  }
  let pista;
  if (v.ohms === reto.ohms) {
    pista = 'El valor está bien, pero la 4.ª banda debe ser dorada (± 5 %).';
  } else if (armadas[0] === reto.bandas[0] && armadas[1] === reto.bandas[1]) {
    pista = 'Los dos números están bien; revisa el multiplicador (cuántos ceros se agregan).';
  } else {
    const d = String(reto.ohms); // todos los valores del reto son enteros de 10 Ω o más
    pista = `Escribe el valor en ohms (${conMiles(reto.ohms)} Ω): los dos primeros números son ${d[0]} y ${d[1]}, y luego cuenta los ceros que siguen.`;
  }
  return { bien: false, texto: `Tu resistencia vale ${textoOhms(v.ohms)} ± ${v.tolerancia} %. ${pista} La respuesta es: ${solucion}.` };
}
