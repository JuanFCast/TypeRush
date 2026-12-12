"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { TicketIcon } from "@/components/brand/icons";
import type { DrawTickets } from "@/hooks/useDrawTickets";
import { usePrizePools } from "@/hooks/usePrizePools";
import { useI18n } from "@/lib/i18n/client";
import type { ModeId } from "@/lib/passages";

// Se pide solo al abrirse: casi nadie la mira dos veces.
const DrawExplainer = dynamic(() => import("./DrawExplainer"), { ssr: false });

/**
 * El premio de la ronda: pozo, cierre, boletas en juego y la puerta a "¿Cómo
 * funciona el sorteo?". Lo usan Jugar y el ranking, para que el premio se lea
 * igual en los dos sitios.
 *
 * Un pozo en CERO se muestra como cero: una ronda recién abierta vale 0 de
 * verdad. Lo que nunca se pinta es un número inventado cuando la lectura falló:
 * para eso está el estado de error con reintento.
 */
export default function PrizePanel({
  modeId,
  draw,
  tickets,
}: {
  modeId: ModeId;
  /** ¿La ronda abierta es por sorteo? */
  draw: boolean;
  tickets: DrawTickets;
}) {
  const { t, locale } = useI18n();
  const [howOpen, setHowOpen] = useState(false);
  const { enabled, state, pools, present, closesIn, retry } = usePrizePools(modeId);
  const label = (
    <span className="text-[0.7rem] font-bold uppercase tracking-[0.05em] text-white/80">
      {t(draw ? "lobby.prize_draw" : "lobby.prize")}
    </span>
  );

  return (
    <>
      {/* Altura reservada: el monto y las boletas llegan async y no deben
          empujar el botón de jugar hacia abajo cuando aparecen. */}
      <div className="xmas-lights flex min-h-[11.5rem] flex-col items-center justify-center gap-1 rounded-2xl border border-base-dark bg-base-dark px-4 py-3 text-center text-white">
        {!enabled ? (
          <span className="text-sm font-semibold text-white/80">
            {t("play.prize.preparing")}
          </span>
        ) : state === "error" ? (
          <>
            <span className="text-sm font-semibold text-white/80">
              {t("play.prize.error")}
            </span>
            <button
              type="button"
              onClick={retry}
              className="mt-1 min-h-11 rounded-xl border border-white/30 px-4 text-sm font-bold text-white transition active:scale-95"
            >
              {t("play.prize.retry")}
            </button>
          </>
        ) : state === "loading" || present.length === 0 ? (
          <>
            {label}
            <span
              aria-hidden
              className="h-8 w-40 animate-pulse rounded-lg bg-white/15"
            />
            <span className="sr-only">{t("play.prize.preparing")}</span>
          </>
        ) : (
          <>
            {label}
            <span className="flex flex-wrap items-baseline justify-center gap-x-2 gap-y-0.5">
              {present.map((c, i) => (
                <span key={c.id} className="flex items-baseline gap-1.5">
                  {i > 0 && (
                    <span className="text-lg font-black text-brand">+</span>
                  )}
                  <span className="font-mono text-4xl font-extrabold leading-tight tabular-nums text-brand">
                    {pools[c.id]}
                  </span>
                  <span className="text-sm font-bold text-white/90">
                    {c.symbol}
                  </span>
                </span>
              ))}
            </span>
            {/* Solo la cuenta atrás, sin hora ni país: se juega desde todo el
                mundo y el tiempo que queda se entiende igual en cualquier sitio. */}
            <span className="min-h-4 text-xs font-semibold tabular-nums text-white/80">
              {closesIn && t("play.closes_in", { time: closesIn })}
            </span>
          </>
        )}

        {draw && (
          <>
            {/* Siempre una línea, aunque cargue, para que el bloque no salte.
                Sin dato no se escribe un cero: no se sabe si hay boletas. */}
            <span
              className="mt-1 inline-flex min-h-7 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white"
              aria-live="polite"
            >
              <TicketIcon className="h-3.5 w-auto shrink-0" />
              {tickets.state !== "ready"
                ? "…"
                : tickets.total === 0
                  ? t("draw.none")
                  : [
                      tickets.total === 1
                        ? t("draw.total_one")
                        : t("draw.total", {
                            count: tickets.total.toLocaleString(locale),
                          }),
                      tickets.mine
                        ? t(tickets.mine === 1 ? "draw.mine_one" : "draw.mine", {
                            count: tickets.mine.toLocaleString(locale),
                          })
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
            </span>
            <button
              type="button"
              onClick={() => setHowOpen(true)}
              className="min-h-11 px-3 text-sm font-extrabold text-white underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-white"
            >
              {t("draw.how.open")}
            </button>
          </>
        )}
      </div>

      {howOpen && <DrawExplainer onClose={() => setHowOpen(false)} />}
    </>
  );
}
