"use client";

import { useState } from "react";
import { TicketIcon } from "@/components/brand/icons";
import type { DrawHolder, DrawTickets } from "@/hooks/useDrawTickets";
import { MAX_TICKETS_PER_PLAY, TICKET_STEP } from "@/lib/draw";
import { displayPlayerName } from "@/lib/displayName";
import { useI18n } from "@/lib/i18n/client";

/** Filas visibles antes de "Ver todos". */
const SHORT_LIST = 10;

/** Insignia con las boletas de un jugador. En cero no se pinta: ya lo dice. */
export function TicketBadge({ count }: { count: number }) {
  const { t } = useI18n();
  if (count <= 0) return null;
  const label = count === 1 ? t("draw.one_ticket") : t("draw.n_tickets", { count });
  return (
    <span
      title={label}
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-celo-deep/50 bg-celo/30 px-1.5 py-0.5 text-[0.65rem] font-extrabold leading-none tabular-nums text-ink"
    >
      <TicketIcon className="h-2.5 w-auto" />
      <span aria-hidden>{count}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

/**
 * "En el sorteo de hoy": quién tiene boletas, cuántas y qué chance le dan.
 *
 * El ranking ordena por puntaje y da gloria; ESTA lista decide el pozo, y por
 * eso sale aparte y completa, también quien pagó y escribió lento.
 */
export default function DrawHolders({ draw }: { draw: DrawTickets }) {
  const { t, locale } = useI18n();
  const [all, setAll] = useState(false);
  if (draw.state !== "ready") return null;

  const { holders, total } = draw;
  const short = holders.slice(0, SHORT_LIST);
  const me = holders.find((h) => h.you);
  const visible = all ? holders : me && !short.includes(me) ? [...short, me] : short;

  const chance = (h: DrawHolder) => {
    const ratio = h.tickets / total;
    return (ratio * 100).toLocaleString(locale, {
      maximumFractionDigits: ratio < 0.1 ? 1 : 0,
    });
  };

  return (
    <section
      aria-labelledby="draw-holders-title"
      className="xmas-holly rounded-2xl border border-line bg-surface2 px-4 py-3.5 shadow-card"
    >
      <h2
        id="draw-holders-title"
        className="flex items-center gap-2 text-base font-extrabold text-ink"
      >
        <TicketIcon className="h-4 w-auto" />
        {t("draw.holders.title")}
      </h2>
      <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
        {t("draw.holders.rule", {
          max: MAX_TICKETS_PER_PLAY,
          points: TICKET_STEP.toLocaleString(locale),
        })}
      </p>

      {holders.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-line px-4 py-5 text-center text-sm text-muted">
          {t("draw.holders.empty")}
        </p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1.5">
          {visible.map((h) => (
            <li
              key={h.playerId}
              className={`flex min-h-12 items-center justify-between gap-3 rounded-xl border px-3 py-1.5 ${
                h.you ? "border-brand bg-brand-soft" : "border-line"
              }`}
            >
              <span className="flex min-w-0 items-baseline gap-1.5">
                <span className="truncate text-sm font-bold text-ink">
                  {displayPlayerName(h.name, t("ranking.anonymous"))}
                </span>
                {h.you && (
                  <span className="shrink-0 text-[0.7rem] font-bold text-brand-deep">
                    {t("ranking.you")}
                  </span>
                )}
              </span>
              <span className="flex shrink-0 flex-col items-end">
                <span className="flex items-center gap-1.5 text-sm font-extrabold tabular-nums text-ink">
                  <TicketIcon className="h-3.5 w-auto" />
                  {h.tickets.toLocaleString(locale)}
                </span>
                <span className="text-[0.7rem] font-semibold tabular-nums text-muted">
                  {t("draw.holders.chance", { pct: chance(h) })}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {holders.length > SHORT_LIST && (
        <button
          type="button"
          onClick={() => setAll((v) => !v)}
          aria-expanded={all}
          className="mt-2 min-h-11 w-full text-sm font-bold text-brand-deep underline underline-offset-2"
        >
          {all
            ? t("draw.holders.less")
            : t("draw.holders.more", { count: holders.length })}
        </button>
      )}
    </section>
  );
}
