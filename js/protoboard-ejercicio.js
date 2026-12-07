// ==========================================================
// Lógica del ejercicio "¿Están conectados estos dos puntos?"
// No usa three.js: funciona aunque el 3D no cargue.
//
// Protoboard de 400 puntos (igual que el modelo de modelos.js):
//  - Columnas 1 a 30. Filas a–e (arriba del canal) y f–j (abajo).
//    Los 5 agujeros de una columna del mismo lado están unidos.
//  - 4 líneas de alimentación de 25 agujeros: 'sup-', 'sup+' (arriba)
//    e 'inf-', 'inf+' (abajo). Cada línea está unida a lo largo.
// ==========================================================

export const RIELES = ['sup-', 'sup+', 'inf-', 'inf+'];
const NOMBRE_RIEL = {
  'sup+': 'línea + de arriba',
  'sup-': 'línea − de arriba',
  'inf+': 'línea + de abajo',
  'inf-': 'línea − de abajo',
};

/** Nombre del grupo de agujeros unidos por dentro (igual que conexion() de modelos.js). */
export function grupo(fila, col) {
  if (RIELES.includes(fila)) return `linea ${fila}`;
  return `columna ${col} ${'abcde'.includes(fila) ? 'a-e' : 'f-j'}`;
}

/** Nombre del agujero para el alumno: "c12" o "línea + de arriba, agujero 7". */
export function nombreAgujero(fila, col) {
  if (RIELES.includes(fila)) return `${NOMBRE_RIEL[fila]} (agujero ${col})`;
  return `${fila}${col}`;
}

/** Explicación de con quién está unido un agujero (modo Explorar). */
export function explicarAgujero(fila, col) {
  if (RIELES.includes(fila)) {
    return `Estás en la ${NOMBRE_RIEL[fila]}. Sus 25 agujeros están unidos por una laminita larga: `
      + 'por eso se usa para llevar el + o el − a todo el circuito.';
  }
  const lado = 'abcde'.includes(fila) ? 'abcde' : 'fghij';
  const otros = lado.split('').filter((f) => f !== fila).map((f) => `${f}${col}`);
  const lista = `${otros.slice(0, -1).join(', ')} y ${otros[otros.length - 1]}`;
  const otroLado = lado === 'abcde' ? 'f–j' : 'a–e';
  return `${fila}${col} está unido con ${lista} (la misma columna, del mismo lado del canal). `
    + `No está unido con ${fila}${col === 30 ? 29 : col + 1} (otra columna) ni con los agujeros ${otroLado} (están del otro lado del canal).`;
}

// ---------- Generador de preguntas ----------

const azar = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];
function dosDistintos(lista) {
  const a = elegir(lista);
  let b = elegir(lista);
  while (b === a) b = elegir(lista);
  return [a, b];
}

const TIPOS = {
  // Sí: misma columna y mismo lado del canal.
  mismaColumna() {
    const col = azar(1, 30);
    const [f1, f2] = dosDistintos(Math.random() < 0.5 ? [...'abcde'] : [...'fghij']);
    return {
      puntos: [[f1, col], [f2, col]],
      unidos: true,
      porque: `Los dos están en la columna ${col}, del mismo lado del canal: la misma laminita de metal los une.`,
    };
  },
  // Sí: misma línea de alimentación, aunque estén lejos.
  mismoRiel() {
    const riel = elegir(RIELES);
    const a = azar(1, 8), b = azar(17, 25);
    return {
      puntos: [[riel, a], [riel, b]],
      unidos: true,
      porque: `Aunque están lejos, los dos están en la ${NOMBRE_RIEL[riel]}: toda la línea es una sola laminita larga.`,
    };
  },
  // No: misma fila, distinta columna (el error más común).
  mismaFila() {
    const fila = elegir([...'abcdefghij']);
    const a = azar(1, 27);
    const b = a + azar(1, 3);
    return {
      puntos: [[fila, a], [fila, b]],
      unidos: false,
      porque: `Están en la misma fila (${fila}), pero en columnas distintas (${a} y ${b}). Cada columna tiene su propia laminita: las filas NO están unidas.`,
    };
  },
  // No: misma columna, pero cruzando el canal central.
  canal() {
    const col = azar(1, 30);
    const f1 = elegir([...'cde']), f2 = elegir([...'fgh']);
    return {
      puntos: [[f1, col], [f2, col]],
      unidos: false,
      porque: `Están en la columna ${col}, pero uno arriba del canal y otro abajo. El canal central separa las laminitas.`,
    };
  },
  // No: línea + y línea − del mismo lado.
  masMenos() {
    const lado = elegir(['sup', 'inf']);
    const col = azar(3, 23);
    return {
      puntos: [[`${lado}+`, col], [`${lado}-`, col + azar(-2, 2)]],
      unidos: false,
      porque: 'Uno está en la línea + y el otro en la línea −: son laminitas distintas. Si estuvieran unidas, la fuente quedaría en corto.',
    };
  },
  // No: líneas de arriba y de abajo.
  arribaAbajo() {
    const signo = elegir(['+', '-']);
    const col = azar(2, 24);
    return {
      puntos: [[`sup${signo}`, col], [`inf${signo}`, col]],
      unidos: false,
      porque: `Las líneas de arriba y las de abajo no están unidas entre sí, aunque las dos sean ${signo === '+' ? '+' : '−'}. Si quieres usar las dos, únelas con un cable.`,
    };
  },
  // No: un agujero de columna y uno de línea de alimentación, aunque estén cerca.
  columnaRiel() {
    const arriba = Math.random() < 0.5;
    const n = azar(2, 24);
    const riel = arriba ? elegir(['sup+', 'sup-']) : elegir(['inf+', 'inf-']);
    // La columna que queda más o menos debajo del agujero n de la línea.
    const col = Math.min(30, n + Math.floor((n - 1) / 5) + 1);
    return {
      puntos: [[arriba ? 'a' : 'j', col], [riel, n]],
      unidos: false,
      porque: 'Aunque están muy cerca, uno está en una columna y el otro en una línea de alimentación: no los une ninguna laminita.',
    };
  },
};

/** Ronda de 10 preguntas: 5 que sí están unidos y 5 que no, en desorden. */
export function nuevaRonda() {
  const orden = ['mismaColumna', 'mismaColumna', 'mismaColumna', 'mismoRiel', 'mismoRiel',
    'mismaFila', 'canal', 'masMenos', 'arribaAbajo', 'columnaRiel'];
  // Ningún agujero ni columna se repite en la ronda, para que no salgan preguntas casi iguales.
  const usados = new Set();
  const clave = ([f, c]) => (RIELES.includes(f) ? `${f}${c}` : `col${c}`);
  const preguntas = orden.map((t) => {
    let q;
    for (let intento = 0; intento < 50; intento++) {
      q = TIPOS[t]();
      if (!q.puntos.some((pt) => usados.has(clave(pt)))) break;
    }
    q.puntos.forEach((pt) => usados.add(clave(pt)));
    return { tipo: t, ...q };
  });
  for (let i = preguntas.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [preguntas[i], preguntas[j]] = [preguntas[j], preguntas[i]];
  }
  // Comprobación: la respuesta debe coincidir con los grupos.
  preguntas.forEach((p) => {
    const [[f1, c1], [f2, c2]] = p.puntos;
    p.unidos = grupo(f1, c1) === grupo(f2, c2);
  });
  return preguntas;
}

/** Mensaje final según la calificación. */
export function mensajeFinal(aciertos, total) {
  if (aciertos === total) return '¡Perfecto! Ya sabes leer la protoboard como un experto.';
  if (aciertos >= total * 0.8) return '¡Muy bien! Revisa las que fallaste y vuelve a intentarlo.';
  if (aciertos >= total * 0.6) return 'Vas bien. Recuerda: se unen las columnas de 5, no las filas; el canal separa; las líneas largas van a lo largo.';
  return 'Usa el modo "Explorar" con "Ver por dentro" y toca varios agujeros. Luego intenta otra ronda.';
}
