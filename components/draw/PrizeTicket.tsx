"use client";

import type { ReactNode } from "react";
import type { DrawTickets } from "@/hooks/useDrawTickets";
import { usePrizePools } from "@/hooks/usePrizePools";
import { useI18n } from "@/lib/i18n/client";
import { ticketLead, type Phrase } from "@/lib/replayPitch";
import type { ModeId } from "@/lib/passages";

/** Frase con cifras → texto en el idioma de la app (puntos con su formato). */
export function usePhrase() {
  const { t, locale } = useI18n();
  return (p: Phrase) =>
    t(
      p.key,
      Object.fromEntries(
        Object.entries(p.vars).map(([k, v]) => [k, v.toLocaleString(locale)]),
      ),
    );
}

/**
 * La BOLETA de TypeRush: el bloque oscuro del premio que comparten el inicio
 * (Jugar) y el resultado ("Jugar otra"). Diseño escogido por Juan el
 * 2026-12-18 entre tres maquetas: el premio es lo primero que se ve, porque es
 * lo que hace que alguien juegue —y pague— la siguiente.
 *
 * Arriba: el pozo de hoy, la cuenta atrás y cuántas boletas hay en juego.
 * Después una perforación con muescas de boleta de verdad, y el TALÓN
 * (`children`): lo que cambia según la pantalla —elegir idioma y reto en el
 * inicio, las boletas de la carrera en el resultado— y siempre el botón.
 *
 * Nada se inventa: sin pozo leído no hay cifra (un hueco que late, o el error
 * con reintento), y sin boletas leídas no se dice cuántas hay.
 */
export default function PrizeTicket({
  modeId,
  draw,
  tickets,
  rise = false,
  children,
}: {
  modeId: ModeId;
  /** ¿La ronda abierta es por sorteo? */
  draw: boolean;
  tickets: DrawTickets;
  /** La boleta sube al aparecer (solo en el resultado: ahí es EL momento). */
  rise?: boolean;
  /** El talón. */
  children: ReactNode;
}) {
  const { t, locale } = useI18n();
  const say = usePhrase();
  const { enabled, state, pools, present, closesIn, retry } = usePrizePools(modeId);
  const lead = draw ? ticketLead(tickets.state === "ready" ? tickets.total : null) : null;
  const label = t(draw ? "lobby.prize_draw" : "lobby.prize");

  return (
    <section
      aria-label={label}
      className={`${rise ? "ticket-rise " : ""}relative overflow-hidden rounded-[22px] bg-base-dark text-white shadow-[0_14px_34px_rgba(17,35,29,0.28)]`}
    >
      {/* Resplandor verde en la esquina: la boleta está "encendida". */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(18rem_9rem_at_85%_-10%,rgba(2,207,131,0.28),rgba(2,207,131,0)_70%)]"
      />

      <div className="relative px-[1.125rem] pb-3 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="text-xs font-bold text-white/80">{label}</span>
          {/* Solo la cuenta atrás, sin hora ni país (se juega en todo el
              mundo). Un reloj y la cifra: "Cierra en …" entero no cabe junto
              a la etiqueta en 360 px y empujaba el botón hacia abajo. */}
          {closesIn && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-mono text-[0.7rem] font-bold tabular-nums text-white">
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="h-3 w-3"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span className="sr-only">{t("play.closes_in", { time: "" })}</span>
              {closesIn}
            </span>
          )}
        </div>

        {/* Altura fija: el monto llega async y no debe empujar el botón. */}
        <div className="flex min-h-[3rem] items-center" aria-live="polite">
          {!enabled ? (
            <span className="text-sm font-semibold text-white/80">
              {t("play.prize.preparing")}
            </span>
          ) : state === "error" ? (
            <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white/80">
              {t("play.prize.error")}
              <button
                type="button"
                onClick={retry}
                className="min-h-11 rounded-xl border border-white/30 px-3 text-sm font-bold text-white"
              >
                {t("play.prize.retry")}
              </button>
            </span>
          ) : state === "loading" || present.length === 0 ? (
            <>
              <span aria-hidden className="h-10 w-36 animate-pulse rounded-lg bg-white/15" />
              <span className="sr-only">{t("play.prize.preparing")}</span>
            </>
          ) : (
            <span className="flex flex-wrap items-baseline gap-x-2">
              {present.map((c) => (
                <span key={c.id} className="flex items-baseline gap-2">
                  <span className="font-mono text-[2.6rem] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-brand">
                    {pools[c.id]}
                  </span>
                  <span className="text-base font-extrabold">{c.symbol}</span>
                </span>
              ))}
            </span>
          )}
        </div>

        {/* Dos líneas reservadas: las boletas de hoy llegan después que el
            pozo, y su frase no debe mover el botón. */}
        {draw && (
          <p
            className="min-h-[2.5rem] text-[0.8rem] font-semibold leading-snug text-white/85"
            aria-live="polite"
          >
            {lead && say(lead)}
            {lead &&
            lead.key !== "replay.lead.empty" &&
            tickets.state === "ready" &&
            tickets.mine
              ? ` · ${t(tickets.mine === 1 ? "draw.mine_one" : "draw.mine", {
                  count: tickets.mine.toLocaleString(locale),
                })}`
              : null}
          </p>
        )}
      </div>

      {/* Perforación, con las muescas de una boleta de verdad a los lados. */}
      <div
        aria-hidden
        className="ticket-perf relative mx-4 border-t-2 border-dashed border-white/20"
      />

      <div className="relative flex flex-col gap-3 px-4 pb-3.5 pt-3">{children}</div>
    </section>
  );
}
