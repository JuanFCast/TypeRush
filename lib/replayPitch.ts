import type { MessageKey } from "./i18n";
import { MAX_TICKETS_PER_PLAY, nextTicketAt, ticketsForScore } from "./draw";

/**
 * Qué dice la BOLETA de la pantalla de resultado, la que lleva "Jugar otra".
 *
 * Copiado de nerdos.fun (2026-12-18): tras el lanzamiento en MiniPay solo el
 * 7,7 % de los jugadores de cada día pagaba después de su partida gratis, contra
 * el 57 % en nerdos. Allí el resultado ofrece la revancha en un toque y habla
 * del PREMIO; aquí devolvía al lobby y lo último que se leía era un precio.
 *
 * La boleta tiene dos partes y cada una dice UNA cosa:
 * - arriba (`ticketLead`), debajo del pozo: cuántas boletas hay hoy en juego;
 * - el talón (`ticketStub`), junto al botón: cuántas dio —o daría— ESTA carrera.
 *
 * Todo lo que se afirma sale de un dato leído, nunca supuesto. El pozo no pasa
 * por aquí: la boleta lo pinta en grande solo cuando se leyó, y si no, no pone
 * cifra. Las cifras van como números; el componente las formatea con el idioma.
 */
export type Phrase = {
  key: MessageKey;
  vars: Record<string, number>;
};

/**
 * Boletas en juego hoy (`/api/draw/today`). `null` si no se pudieron leer: en
 * ese caso no se dice nada. Solo con un 0 LEÍDO se dice que nadie ha pagado, y
 * con "podría": otros pueden pagar antes del cierre.
 */
export function ticketLead(totalTickets: number | null): Phrase | null {
  if (totalTickets === null || !Number.isFinite(totalTickets) || totalTickets < 0) return null;
  if (totalTickets === 0) return { key: "replay.lead.empty", vars: {} };
  if (totalTickets === 1) return { key: "draw.total_one", vars: {} };
  return { key: "draw.total", vars: { count: totalTickets } };
}

export type TicketStub = {
  phrase: Phrase;
  /** Cuántas boletas se pintan llenas (de `MAX_TICKETS_PER_PLAY`). */
  filled: number;
  /** "Llega a N puntos y ganas una boleta extra" — solo tras una pagada. */
  nudge: Phrase | null;
};

/**
 * Boletas de ESTA carrera, con la misma regla que usa el robot del sorteo
 * (`ticketsForScore`). Pagada → las que GANÓ. Gratis → las que le habría dado
 * pagando: ese es el empujón a la revancha.
 */
export function ticketStub({
  played,
  score,
}: {
  played: "free" | "paid" | null;
  score: number;
}): TicketStub {
  const n = ticketsForScore(score);

  if (played === "paid") {
    const next = nextTicketAt(score);
    return {
      phrase:
        n === 0
          ? { key: "result.draw_none", vars: {} }
          : n === 1
            ? { key: "result.draw_one", vars: {} }
            : { key: "result.draw_many", vars: { count: n } },
      filled: n,
      nudge: next === null ? null : { key: "result.draw_next", vars: { points: next } },
    };
  }

  // Puntaje 0 (no daría boletas): se explica la regla, no se promete nada.
  if (n === 0) {
    return {
      phrase: { key: "replay.stub.rule", vars: { max: MAX_TICKETS_PER_PLAY } },
      filled: 0,
      nudge: null,
    };
  }
  return {
    phrase:
      n === 1
        ? { key: "replay.stub.would_one", vars: { points: score } }
        : { key: "replay.stub.would", vars: { points: score, count: n } },
    filled: n,
    nudge: null,
  };
}
