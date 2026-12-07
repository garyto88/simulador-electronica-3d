// ==========================================================
// Código de colores de resistencias (4 bandas), sin three.js.
// Lo usan los modelos 3D (modelos.js) y las páginas de ejercicios.
//
//   Banda 1 y 2 → los dos primeros números (dígitos)
//   Banda 3     → multiplicador (cuántos ceros se agregan)
//   Banda 4     → tolerancia (cuánto puede variar el valor real)
// ==========================================================

export const COLORES_RESISTENCIA = [
  { nombre: 'negro',    hex: 0x1b1b1b, digito: 0, multiplicador: 1 },
  { nombre: 'café',     hex: 0x7a4a26, digito: 1, multiplicador: 10, tolerancia: 1 },
  { nombre: 'rojo',     hex: 0xd0211b, digito: 2, multiplicador: 100, tolerancia: 2 },
  { nombre: 'naranja',  hex: 0xf07d12, digito: 3, multiplicador: 1e3 },
  { nombre: 'amarillo', hex: 0xf5d40f, digito: 4, multiplicador: 1e4 },
  { nombre: 'verde',    hex: 0x1f9a3a, digito: 5, multiplicador: 1e5, tolerancia: 0.5 },
  { nombre: 'azul',     hex: 0x1f4fd0, digito: 6, multiplicador: 1e6, tolerancia: 0.25 },
  { nombre: 'violeta',  hex: 0x7b2fbf, digito: 7, multiplicador: 1e7, tolerancia: 0.1 },
  { nombre: 'gris',     hex: 0x8a8a8a, digito: 8, multiplicador: 1e8, tolerancia: 0.05 },
  { nombre: 'blanco',   hex: 0xf5f5f5, digito: 9, multiplicador: 1e9 },
  { nombre: 'dorado',   hex: 0xc9a227, multiplicador: 0.1, tolerancia: 5 },
  { nombre: 'plateado', hex: 0xbfc4c9, multiplicador: 0.01, tolerancia: 10 },
];

export const COLOR_POR_NOMBRE = Object.fromEntries(COLORES_RESISTENCIA.map((c) => [c.nombre, c]));
// También acepta "cafe" sin acento.
COLOR_POR_NOMBRE.cafe = COLOR_POR_NOMBRE['café'];

/** Calcula el valor (en ohms) y la tolerancia (%) de 4 bandas. */
export function valorResistencia(bandas) {
  const [b1, b2, m, t] = bandas.map((n) => COLOR_POR_NOMBRE[n]);
  if (!b1 || !b2 || !m || b1.digito === undefined || b2.digito === undefined) return null;
  // Se redondea para evitar decimales raros (por ejemplo 4.7 × 0.1).
  const ohms = Math.round((b1.digito * 10 + b2.digito) * m.multiplicador * 1000) / 1000;
  return { ohms, tolerancia: t?.tolerancia ?? 20 };
}

/** Escribe un valor en ohms como se dice en clase: 220 Ω, 4.7 kΩ, 1 MΩ. */
export function textoOhms(ohms) {
  const corto = (x) => String(+x.toFixed(2));
  if (ohms >= 1e6) return `${corto(ohms / 1e6)} MΩ`;
  if (ohms >= 1e3) return `${corto(ohms / 1e3)} kΩ`;
  return `${corto(ohms)} Ω`;
}

/** Número con separador de miles con espacio (como se escribe en México en la escuela): 4 700. */
export function conMiles(n) {
  const [entero, dec] = String(+n.toFixed(3)).split('.');
  const conEspacios = entero.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return dec ? `${conEspacios}.${dec}` : conEspacios;
}
