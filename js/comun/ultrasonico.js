// ==========================================================
// Sensor ultrasónico HC-SR04 para el editor de código (lo usa mini-cpp.js con pulseIn).
// Se porta como el real:
//   1. Mide solo cuando TRIG da un pulso HIGH de 10 µs o más y regresa a LOW (la "orden").
//   2. Unos 450 µs después (manda 8 "gritos" de 40 kHz) el pin ECHO sube y se queda en HIGH
//      el tiempo que tarda el sonido en ir y regresar.
//   3. pulseIn(ECHO, HIGH) mide cuánto dura ese HIGH. Si no hubo orden, si llegó tarde o si
//      escucha otro pin, espera hasta su tiempo máximo y da 0.
// Cuando da 0, explica por qué (sale como aviso en el editor).
//
//   const sensor = crearUltrasonico({ trig: 9, echo: 10, duracion: () => 1166 });
//   prepararPrograma(texto).crear({ pulseIn: sensor.medir });
//   sensor.ultimo   // { us, motivo, limite? } de la última medida (para mostrarlo en pantalla);
//                   // limite: pulseIn se rindió porque el eco tardó más que su tiempo máximo
// ==========================================================

/** µs entre que TRIG regresa a LOW y que ECHO sube (el sensor manda su ráfaga de sonido). */
export const RETRASO_ECO = 450;
/** El HC-SR04 pide una orden de al menos 10 µs en TRIG. */
export const ORDEN_MINIMA = 10;

/**
 * @param {{ trig: number, echo: number, duracion: () => number }} op
 *   duracion: µs que dura el eco (ida y vuelta del sonido) según la distancia de la simulación.
 */
export function crearUltrasonico({ trig, echo, duracion }) {
  let usada = null;   // momento (µs) de la orden que ya se midió
  let ultimo = null;  // { us, motivo }

  const nada = (limite, clave, motivo) => {
    ultimo = { us: 0, motivo };
    return { us: 0, espera: limite, clave, motivo };
  };

  /** Lo que pide mini-cpp.js: pulseIn(pin, nivel, limite) en el momento `ahora` (µs). */
  function medir(pin, nivel, limite, { ahora, flancos }) {
    if (pin !== echo) {
      if (pin === trig) {
        return nada(limite, 'trig', `pulseIn(${pin}, …) escucha el pin ${pin}, que es TRIG (por donde el Arduino da la orden de medir). El eco llega al pin ${echo}: usa pulseIn(${echo}, HIGH).`);
      }
      return nada(limite, 'otro', `al pin ${pin} no llega ningún pulso: el eco del sensor está conectado al pin ${echo}.`);
    }
    if (!nivel) {
      return nada(limite, 'low', `el eco es un pulso HIGH (el pin ECHO sube mientras el sonido va y regresa): usa pulseIn(${echo}, HIGH).`);
    }
    const f = flancos[trig] || {};
    if (f.subida === undefined) {
      return nada(limite, 'sin', `el sensor no recibió la orden de medir: antes de pulseIn, pon TRIG (pin ${trig}) en HIGH, espera delayMicroseconds(10) y regrésalo a LOW. Sin eco, pulseIn espera hasta su tiempo máximo y da 0.`);
    }
    if (f.bajada === undefined || f.bajada < f.subida) {
      return nada(limite, 'alto', `TRIG (pin ${trig}) se quedó en HIGH: el sensor mide cuando TRIG regresa a LOW. Falta digitalWrite(${trig}, LOW) después de delayMicroseconds(10).`);
    }
    if (f.bajada === usada) {
      return nada(limite, 'usada', 'esa orden ya se midió: cada pulseIn necesita su propia orden en TRIG (HIGH 10 microsegundos y luego LOW) justo antes.');
    }
    usada = f.bajada;
    const ancho = Math.round(f.bajada - f.subida);
    if (ancho < ORDEN_MINIMA) {
      return nada(limite, 'corta', `la orden en TRIG duró ${ancho} microsegundos y el HC-SR04 pide al menos ${ORDEN_MINIMA} (delayMicroseconds(10)). Con menos, el sensor puede no medir; aquí no mide.`);
    }
    const inicio = f.bajada + RETRASO_ECO;
    if (ahora > inicio) {
      return nada(limite, 'tarde', `entre la orden en TRIG y pulseIn pasaron ${Math.round(ahora - f.bajada)} microsegundos y el eco ya había empezado: pulseIn debe ir justo después de digitalWrite(TRIG, LOW).`);
    }
    const us = Math.max(1, Math.round(duracion()));
    const espera = inicio + us - ahora;
    // Si el eco dura más que el tiempo máximo de pulseIn, el Arduino da 0 (el editor lo recorta).
    ultimo = espera > limite ? { us: 0, motivo: '', limite } : { us, motivo: '' };
    return { us, espera };
  }

  return {
    medir,
    get ultimo() { return ultimo; },
  };
}
