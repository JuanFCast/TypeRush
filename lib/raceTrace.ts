// El ritmo de escritura de una carrera, y la regla que decide si es humano.
//
// Por qué existe (2026-12-09, día del lanzamiento en MiniPay): los dos premios
// del primer día se los llevaron carreras de 156 y 193 PPM con 100 % de
// precisión y cero errores, en un celular. El servidor recalculaba el puntaje
// contra su propio pasaje, pero solo recibía el texto FINAL y el tiempo que
// decía el teléfono: no tenía forma de distinguir "lo escribió" de "lo pegó
// todo de golpe". `onPaste` del navegador no basta — el portapapeles del
// teclado (Gboard, Samsung) inserta el texto sin disparar el evento de pegar.
//
// Ahora la app manda, junto al resultado, la traza: cada vez que cambia la
// longitud de lo escrito, `[ms desde el arranque, longitud]`. El servidor la
// revisa con `checkTrace`. Esto es puro (sin red ni base de datos) para poder
// probarlo con `npm test`.
//
// ⚠️ Un programa que falsifique la traza entera sigue pudiendo pasar: todo lo
// que viene del teléfono se puede inventar. Esto sube el listón del tramposo
// casual (pegar el pasaje), no lo vuelve imposible.

/** `[ms desde que arrancó el reloj, caracteres escritos en ese momento]`. */
export type TracePoint = [number, number];

/**
 * Lo máximo que puede crecer lo escrito en un solo evento. En Android el
 * teclado "compone" la palabra entera y la entrega al terminarla, así que un
 * humano honesto salta de a una palabra (la más larga de los pasajes tiene 14
 * caracteres). 40 deja margen para teclados que componen dos palabras juntas;
 * pegar un pasaje (~300 caracteres) queda muy por encima.
 */
export const MAX_JUMP = 40;

/** Holgura entre relojes: el del teléfono y el del servidor no son el mismo. */
export const CLOCK_SLACK_MS = 500;

/** Cuántos puntos se aceptan como máximo (borrar también cuenta como evento). */
export function maxTracePoints(passageLength: number): number {
  return passageLength * 4 + 50;
}

export type TraceVerdict = { ok: true } | { ok: false; reason: string };

/**
 * ¿Es creíble esta carrera?
 * - `serverAgeMs`: cuánto pasó, según el SERVIDOR, desde que entregó el pasaje.
 *   La carrera no puede haber durado más que eso.
 * - `elapsedMs`: lo que dice el teléfono que duró (ya acotado a 1 s–45 s).
 */
export function checkTrace(input: {
  trace: unknown;
  typedLength: number;
  elapsedMs: number;
  passageLength: number;
  serverAgeMs: number;
}): TraceVerdict {
  const { trace, typedLength, elapsedMs, passageLength, serverAgeMs } = input;

  if (elapsedMs > serverAgeMs + CLOCK_SLACK_MS) {
    return { ok: false, reason: "clock" };
  }
  // Sin nada escrito no hay puntaje que proteger.
  if (typedLength === 0) return { ok: true };

  if (!Array.isArray(trace) || trace.length === 0) {
    return { ok: false, reason: "no-trace" };
  }
  if (trace.length > maxTracePoints(passageLength)) {
    return { ok: false, reason: "trace-too-long" };
  }

  let prevT = 0;
  let prevLen = 0;
  for (const point of trace) {
    if (!Array.isArray(point) || point.length !== 2) {
      return { ok: false, reason: "bad-point" };
    }
    const [t, len] = point;
    if (!Number.isInteger(t) || !Number.isInteger(len)) {
      return { ok: false, reason: "bad-point" };
    }
    if (t < prevT || t > elapsedMs + CLOCK_SLACK_MS) {
      return { ok: false, reason: "bad-time" };
    }
    if (len < 0 || len > passageLength) {
      return { ok: false, reason: "bad-length" };
    }
    if (len - prevLen > MAX_JUMP) {
      return { ok: false, reason: "burst" };
    }
    prevT = t;
    prevLen = len;
  }

  if (prevLen !== typedLength) {
    return { ok: false, reason: "trace-mismatch" };
  }
  return { ok: true };
}
