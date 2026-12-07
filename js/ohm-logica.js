// ==========================================================
// Circuito de la Ley de Ohm: pila → resistencia → LED rojo → pila.
// Sin three.js. Calcula la corriente y los voltajes como lo
// mediría un multímetro.
//
// Modelo del LED rojo de 5 mm (valores típicos):
//   - Ecuación del diodo: I = Is · (e^(Vd / nVt) − 1)
//   - Resistencia interna de unos 10 Ω.
//   - Con 20 mA tiene unos 2.0 V entre sus patitas.
//   - Más de 20 mA ya no se recomienda; con más de 40 mA se quema.
// ==========================================================

export const LED = {
  nVt: 0.05,               // V (n ≈ 2 a temperatura ambiente)
  vdA20mA: 1.8,            // V en la unión con 20 mA (más 0.2 V de la resistencia interna = 2.0 V)
  rInterna: 10,            // Ω
  iRecomendada: 0.020,     // A
  iQuema: 0.040,           // A
};
const IS = LED.iRecomendada / Math.exp(LED.vdA20mA / LED.nVt);

/** Voltaje en la unión del LED para una corriente dada. */
function vUnion(i) {
  return LED.nVt * Math.log(i / IS + 1);
}

/** Voltaje entre las patitas del LED (unión + resistencia interna). */
export function vLed(i) {
  return vUnion(i) + i * LED.rInterna;
}

/**
 * Resuelve el circuito.
 * @param {number} v       voltaje de la pila (V)
 * @param {number} r       resistencia (Ω); 0 = sin resistencia (un cable en su lugar)
 * @param {boolean} quemado el LED ya se quemó (circuito abierto)
 * @returns {{ i:number, vR:number, vLed:number, v:number }}
 */
export function resolver(v, r, quemado = false) {
  if (v <= 0) return { i: 0, vR: 0, vLed: 0, v: Math.max(0, v) };
  // LED quemado = circuito abierto: no pasa corriente y todo el voltaje queda en el LED.
  if (quemado) return { i: 0, vR: 0, vLed: v, v };
  // Bisección: buscamos la corriente con la que v = i·r + vLed(i).
  let bajo = 0;
  let alto = v / (r + LED.rInterna);
  for (let k = 0; k < 100; k++) {
    const i = (bajo + alto) / 2;
    if (i * r + vLed(i) > v) alto = i; else bajo = i;
  }
  const i = (bajo + alto) / 2;
  return { i, vR: i * r, vLed: v - i * r, v };
}

/** Cómo está el LED según la corriente. */
export function estadoLed(i, quemado) {
  if (quemado) return { clave: 'quemado', texto: '¡Se quemó! Pasó demasiada corriente. Ya no prende aunque bajes el voltaje.' };
  if (i > LED.iQuema) return { clave: 'quemando', texto: '¡Demasiada corriente! El LED se va a quemar.' };
  if (i > LED.iRecomendada * 1.05) return { clave: 'alto', texto: 'Brilla mucho, pero pasa más de 20 mA: se calienta y dura menos. Usa una resistencia más grande.' };
  if (i >= 0.005) return { clave: 'bien', texto: 'Brilla bien. La corriente está en un rango seguro (hasta 20 mA).' };
  if (i >= 0.0003) return { clave: 'poco', texto: 'Brilla poquito: pasa muy poca corriente.' };
  return { clave: 'apagado', texto: 'Apagado: el voltaje no alcanza para encender el LED (un LED rojo necesita unos 1.8 V).' };
}

/** Brillo para el modelo 3D (0 a 1). */
export function brillo(i) {
  if (i < 0.0002) return 0;
  return Math.min(1, Math.pow(i / LED.iRecomendada, 0.6));
}

/** Valores de resistencia del deslizador (0 = sin resistencia). */
export const RESISTENCIAS = [0, 47, 100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000];

/** Bandas de color de un valor de la lista (4 bandas, ±5 %). */
export function bandasDe(ohms) {
  const NOMBRES = ['negro', 'café', 'rojo', 'naranja', 'amarillo', 'verde', 'azul', 'violeta', 'gris', 'blanco'];
  const exp = Math.floor(Math.log10(ohms)) - 1;   // cuántos ceros después de los dos números
  const dos = Math.round(ohms / 10 ** exp);       // los dos primeros números
  return [NOMBRES[Math.floor(dos / 10)], NOMBRES[dos % 10], NOMBRES[exp], 'dorado'];
}

/** Formatos para la pantalla del multímetro. */
export function formatoVoltaje(v) { return v.toFixed(2); }
export function formatoCorriente(i) {
  const mA = i * 1000;
  return mA >= 100 ? mA.toFixed(0) : mA >= 10 ? mA.toFixed(1) : mA.toFixed(2);
}
