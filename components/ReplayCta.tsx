"use client";

import PlayV3Button from "./PlayV3Button";
import { TicketIcon } from "./brand/icons";
import { useDrawTickets } from "@/hooks/useDrawTickets";
import { usePrizePools } from "@/hooks/usePrizePools";
import { isDrawRoundNow, MAX_TICKETS_PER_PLAY } from "@/lib/draw";
import { formatScore } from "@/lib/game";
import { useI18n } from "@/lib/i18n/client";
import { ticketLead, ticketStub, type Phrase } from "@/lib/replayPitch";
import { useWalletSession } from "@/lib/walletSession";
import type { ChallengeId, ModeId } from "@/lib/passages";

// Ladeo de cada boleta del talón: un puñado de boletas, no una fila de iconos.
const TILT = ["-rotate-[10deg]", "rotate-[4deg] -translate-y-0.5", "-rotate-[2deg]"];

/**
 * "Jugar otra" en la pantalla de resultado, dentro de una BOLETA: arriba el
 * pozo de hoy, abajo —pasando la perforación— las boletas que dio o daría esta
 * carrera y el botón de pagar. El premio es lo que se ve primero, porque es lo
 * que hace que alguien pague la siguiente (modelo nerdos.fun, 2026-12-18).
 *
 * El botón es el MISMO `PlayV3Button` del lobby, con el mismo idioma y reto de
 * la carrera recién jugada: misma firma, pre-flight, nombre y errores.
 *
 * Nada se inventa: sin pozo leído no hay cifra (hay un hueco que late o el
 * error), y sin boletas leídas no se dice cuántas hay (`lib/replayPitch.ts`).
 */
export default function ReplayCta({
  mode,
  challengeId,
  score,
  played,
  onReady,
}: {
  mode: ModeId;
  challengeId: ChallengeId;
  score: number;
  /** ¿La carrera que acaba de terminar fue gratis o pagada? `null` = no se sabe. */
  played: "free" | "paid" | null;
  onReady: (r: { txHash: string; passage: string; wasFree: boolean }) => void;
}) {
  const { t, locale } = useI18n();
  const draw = isDrawRoundNow();
  const wallet = useWalletSession();
  const tickets = useDrawTickets(mode, wallet.address, draw);
  const { enabled, state, pools, present, closesIn, retry } = usePrizePools(mode);

  const say = (p: Phrase) =>
    t(
      p.key,
      Object.fromEntries(
        Object.entries(p.vars).map(([k, v]) => [
          k,
          k === "points" ? formatScore(v, locale) : v.toLocaleString(locale),
        ]),
      ),
    );

  const lead = draw ? ticketLead(tickets.state === "ready" ? tickets.total : null) : null;
  const stub = draw ? ticketStub({ played, score }) : null;

  return (
    <section
      aria-label={t(draw ? "lobby.prize_draw" : "lobby.prize")}
      className="ticket-rise relative overflow-hidden rounded-[22px] bg-base-dark text-white shadow-[0_14px_34px_rgba(17,35,29,0.28)]"
    >
      {/* Resplandor verde en la esquina: la boleta está "encendida". */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(18rem_9rem_at_85%_-10%,rgba(2,207,131,0.28),rgba(2,207,131,0)_70%)]"
      />

      <div className="relative px-[1.125rem] pb-3 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="text-xs font-bold text-white/80">
            {t(draw ? "lobby.prize_draw" : "lobby.prize")}
          </span>
          {/* Solo la cuenta atrás, sin hora ni país (se juega en todo el mundo). */}
          {/* Un reloj y la cifra: "Cierra en …" entero no cabe junto a la
              etiqueta en 360 px y empujaba el botón hacia abajo. */}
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
            pozo, y su frase no debe mover el botón de pagar. */}
        {draw && (
          <p className="min-h-[2.5rem] text-[0.8rem] font-semibold leading-snug text-white/85" aria-live="polite">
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
      <div aria-hidden className="ticket-perf relative mx-4 border-t-2 border-dashed border-white/20" />

      <div className="relative flex flex-col gap-3 px-4 pb-3.5 pt-3">
        {stub && (
          <div className="flex items-center gap-3">
            <span className="flex shrink-0 text-white/35">
              {Array.from({ length: MAX_TICKETS_PER_PLAY }, (_, i) => (
                <span key={i} className={`${TILT[i] ?? ""} ${i > 0 ? "-ml-3.5" : ""}`}>
                  {i < stub.filled ? (
                    <span
                      className="ticket-stamp block"
                      style={{ animationDelay: `${0.45 + i * 0.15}s` }}
                    >
                      <TicketIcon className="h-auto w-10" />
                    </span>
                  ) : (
                    <TicketIcon ghost className="h-auto w-10" />
                  )}
                </span>
              ))}
            </span>
            <p className="text-[0.82rem] font-semibold leading-snug text-white/90">
              {say(stub.phrase)}
              {stub.nudge && (
                <span className="mt-0.5 block text-xs text-white/70">{say(stub.nudge)}</span>
              )}
            </p>
          </div>
        )}

        <PlayV3Button
          mode={mode}
          challengeId={challengeId}
          onReady={onReady}
          variant="replay"
        />
      </div>
    </section>
  );
}
