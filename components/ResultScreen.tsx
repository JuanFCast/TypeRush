"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { formatScore, Stats } from "@/lib/game";
import { nextTicketAt, ticketsForScore } from "@/lib/draw";
import { PAY_CURRENCIES, entryLabel } from "@/lib/gameV2";
import { useI18n } from "@/lib/i18n/client";
import type { ModeId } from "@/lib/passages";
import { TicketIcon } from "./brand/icons";
import StatBlock from "./StatBlock";

// Tiempo que los botones quedan bloqueados al terminar, para no tocarlos por error.
const ARM_DELAY_MS = 3500;
// Con "Jugar otra" la espera se acorta a lo justo para que el último toque sobre
// el teclado (que se cierra al acabar) no caiga en el botón. Los 3,5 s frenaban
// la revancha justo en el momento de más ganas. Un toque por error tampoco cobra
// nada: abre la hoja de la wallet, que hay que confirmar.
const REPLAY_ARM_DELAY_MS = 1000;

/** Precio real de la siguiente entrada (la moneda de referencia es USDT). */
function nextEntryLabel(locale: string): string {
  const usdt = PAY_CURRENCIES.find((c) => c.id === "usdt");
  return usdt ? `${entryLabel(usdt, locale)} ${usdt.symbol}` : "";
}

// Piezas de confeti precalculadas (posición horizontal, retardo y color): así el
// render es estable y no hay Math.random() en cada pintado.
// Solo colores de la paleta: verde eléctrico, verde profundo y amarillo Celo.
// El azul y el mostaza de antes no eran de ninguna marca.
const CONFETTI = [
  { x: "6%", d: "0s", c: "var(--color-brand)" },
  { x: "14%", d: "0.25s", c: "var(--color-celo)" },
  { x: "23%", d: "0.1s", c: "var(--color-brand)" },
  { x: "32%", d: "0.4s", c: "var(--color-brand-deep)" },
  { x: "41%", d: "0.05s", c: "var(--color-celo)" },
  { x: "50%", d: "0.3s", c: "var(--color-brand)" },
  { x: "59%", d: "0.15s", c: "var(--color-brand-deep)" },
  { x: "68%", d: "0.45s", c: "var(--color-brand)" },
  { x: "77%", d: "0.2s", c: "var(--color-celo)" },
  { x: "86%", d: "0.35s", c: "var(--color-brand)" },
  { x: "93%", d: "0.08s", c: "var(--color-brand-deep)" },
];

type Props = {
  result: Stats;
  best: number;
  isNewBest: boolean;
  onBackToLobby: () => void;
  /**
   * Estado REAL de la siguiente entrada. El CTA no puede prometer otra carrera
   * gratis sin saberlo: mientras se comprueba dice lo neutro ("volver al reto").
   */
  entry?: "free" | "paid" | "checking";
  /** Modalidad recién jugada: el enlace al ranking abre el suyo, no otro. */
  modeId?: ModeId;
  /**
   * Ronda por sorteo: ¿esta carrera fue gratis o pagada? `null` fuera del
   * sorteo (o en práctica). Las boletas se calculan con la MISMA regla que el
   * robot; el servidor recalcula el puntaje, así que es una estimación fiel.
   */
  drawPlay?: "free" | "paid" | null;
  /**
   * La boleta de revancha (`ReplayCta`): si viene, la pantalla se arma
   * alrededor de ella (el premio manda, "Jugar otra" va dentro) y volver al
   * lobby pasa a ser "Cambiar de reto". Sin ella, todo queda como antes.
   */
  playCta?: ReactNode;
};

export default function ResultScreen({
  result,
  best,
  isNewBest,
  onBackToLobby,
  entry = "checking",
  modeId,
  drawPlay = null,
  playCta,
}: Props) {
  const { t, locale } = useI18n();
  // Botones bloqueados un momento: evita que el último tecleo rápido caiga
  // sobre un botón justo al terminar la carrera.
  const [armed, setArmed] = useState(false);
  const hasReplay = Boolean(playCta);
  useEffect(() => {
    const t = setTimeout(
      () => setArmed(true),
      hasReplay ? REPLAY_ARM_DELAY_MS : ARM_DELAY_MS,
    );
    return () => clearTimeout(t);
  }, [hasReplay]);

  const confetti = isNewBest && (
    // Confeti solo en récord: piezas CSS puras, invisibles con reduced-motion.
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {CONFETTI.map((p, i) => (
        <span
          key={i}
          className="confetti"
          style={{ "--x": p.x, "--d": p.d, "--c": p.c } as CSSProperties}
        />
      ))}
    </div>
  );

  // Con "Jugar otra" la pantalla es la BOLETA (maqueta A, escogida por Juan el
  // 2026-12-18): el logro arriba y compacto, el premio como protagonista, y el
  // botón dentro de la boleta. Todo cabe sin scroll en 360×640 (mínimo de
  // MiniPay) con la cabecera y la barra inferior puestas.
  if (hasReplay) {
    const facts: { label: string; value: string }[] = [
      { label: t("race.accuracy"), value: `${Math.round(result.accuracy * 100)} %` },
      { label: t("race.errors"), value: String(result.errors) },
      { label: t("result.corrections"), value: String(result.mistakes) },
    ];
    // Sin récord guardado no se pinta un 0: no hay nada que comparar.
    if (best > 0) facts.push({ label: t("result.best_short"), value: formatScore(best, locale) });

    return (
      <div className="screen-in relative mx-auto flex w-full max-w-md flex-1 flex-col gap-3 [justify-content:safe_center]">
        {confetti}

        {/* El logro: la velocidad en grande y el puntaje como un sello. */}
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p
              className={`text-xs font-semibold ${
                isNewBest ? "font-extrabold text-brand-deep" : "text-muted"
              }`}
            >
              {isNewBest ? t("result.new_best") : t("result.finished")}
            </p>
            <p className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-[3.5rem] font-extrabold leading-[0.9] tracking-[-0.04em] tabular-nums text-brand-deep">
                {result.wpm}
              </span>
              <span className="text-sm font-bold text-ink">{t("race.wpm")}</span>
            </p>
          </div>
          <span className="-rotate-6 shrink-0">
            <span className="success-pop block rounded-[14px] border-[2.5px] border-base-dark bg-celo px-3 pb-1.5 pt-1 text-center text-base-dark shadow-[3px_3px_0_var(--color-base-dark)]">
              <span className="block font-mono text-2xl font-extrabold leading-none tabular-nums">
                {formatScore(result.score, locale)}
              </span>
              <span className="text-[0.7rem] font-bold">{t("result.points_unit")}</span>
            </span>
          </span>
        </div>

        <dl
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${facts.length}, minmax(0, 1fr))` }}
        >
          {facts.map((f) => (
            <div
              key={f.label}
              className="flex flex-col-reverse items-center rounded-[10px] border border-line bg-surface2 px-0.5 py-1.5 text-center"
            >
              <dt className="w-full truncate text-[0.625rem] font-semibold tracking-[-0.01em] text-muted">{f.label}</dt>
              <dd className="font-mono text-[0.95rem] font-extrabold tabular-nums text-ink">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Bloqueado un instante (ver REPLAY_ARM_DELAY_MS), mientras la boleta
            sube: `inert` lo saca del toque, del foco y de los lectores. */}
        <div inert={!armed}>{playCta}</div>

        {drawPlay === "free" && (
          <p className="text-center text-xs leading-snug text-muted">{t("result.draw_free")}</p>
        )}

        <div className="-mt-1 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={onBackToLobby}
            disabled={!armed}
            className="min-h-11 text-sm font-bold text-brand-deep underline underline-offset-[3px] disabled:opacity-40"
          >
            {t("result.change_challenge")}
          </button>
          <Link
            href={modeId ? `/ranking?mode=${modeId}` : "/ranking"}
            className="flex min-h-11 items-center text-sm font-bold text-brand-deep underline underline-offset-[3px]"
          >
            {t("result.see_ranking_short")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-in relative flex flex-1 flex-col items-center justify-center text-center">
      {confetti}

      {isNewBest ? (
        <div className="success-pop mb-3 rounded-full border border-brand/30 bg-brand-soft px-4 py-1.5 text-sm font-bold text-brand-deep">
          ✦ {t("result.new_best")}
        </div>
      ) : (
        <div className="mb-3 text-sm font-semibold uppercase tracking-[0.15em] text-muted">
          {t("result.finished")}
        </div>
      )}

      {/* Métrica héroe: WPM */}
      <div className="font-mono text-7xl font-bold leading-none text-brand-deep">
        {result.wpm}
      </div>
      <div className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-muted">
        {t("result.wpm_caption")}
      </div>

      <div className="mt-7 grid w-full max-w-xs grid-cols-2 gap-2.5">
        <StatBlock
          label={t("race.accuracy")}
          value={`${Math.round(result.accuracy * 100)}%`}
        />
        <StatBlock label={t("race.errors")} value={result.errors} />
        <StatBlock label={t("result.corrections")} value={result.mistakes} />
        <StatBlock
          label={t("result.score")}
          value={formatScore(result.score, locale)}
          accent
        />
      </div>

      <div className="mt-5 font-mono text-sm text-muted">
        {best > 0 ? (
          <>
            {t("result.best_label")}{" "}
            <span className="font-bold text-ink">{formatScore(best, locale)}</span>
          </>
        ) : (
          <span>{t("result.no_best")}</span>
        )}
      </div>

      {/* Sorteo: cuántas boletas dio ESTA carrera (las gratis no participan). */}
      {drawPlay && (
        <p
          className="mt-3 max-w-xs rounded-xl border border-brand bg-brand-soft px-3 py-2 text-center text-sm font-semibold text-brand-deep"
          aria-live="polite"
        >
          {drawPlay === "paid" && ticketsForScore(result.score) > 0 && (
            <span className="success-pop mb-1.5 flex justify-center">
              {Array.from({ length: ticketsForScore(result.score) }, (_, i) => (
                <TicketIcon key={i} className={`h-8 w-auto ${i > 0 ? "-ml-3" : ""}`} />
              ))}
            </span>
          )}
          {drawPlay === "free"
            ? t("result.draw_free")
            : ticketsForScore(result.score) === 0
              ? t("result.draw_none")
              : ticketsForScore(result.score) === 1
                ? t("result.draw_one")
                : t("result.draw_many", { count: ticketsForScore(result.score) })}
          {/* El empujón de nerdos.fun: cuánto falta para la siguiente boleta,
              o —si fue gratis— cuántas habría dado pagada. */}
          {drawPlay === "paid" && nextTicketAt(result.score) !== null && (
            <span className="mt-1 block text-xs font-semibold">
              {t("result.draw_next", {
                points: formatScore(nextTicketAt(result.score) ?? 0, locale),
              })}
            </span>
          )}
          {drawPlay === "free" && ticketsForScore(result.score) > 0 && (
            <span className="mt-1 block text-xs font-semibold">
              {ticketsForScore(result.score) === 1
                ? t("result.draw_free_nudge_one")
                : t("result.draw_free_nudge", { count: ticketsForScore(result.score) })}
            </span>
          )}
        </p>
      )}

      <div className="mt-8 w-full max-w-xs">
        {!armed && (
          <div className="mb-3" aria-hidden>
            <div className="h-1 w-full overflow-hidden rounded-full bg-line">
              <div className="result-arm h-full rounded-full bg-brand/70" />
            </div>
            <p className="mt-2 text-center text-xs text-muted">
              {t("result.wait")}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onBackToLobby}
          disabled={!armed}
          className="h-14 w-full rounded-2xl bg-brand-deep text-lg font-bold text-white shadow-card transition hover:brightness-105 active:scale-[0.98] disabled:opacity-40"
        >
          {entry === "free"
            ? t("result.play_again")
            : t("result.back_to_challenges")}
        </button>

        {/* La verdad sobre la siguiente carrera, debajo del botón: nunca se
            promete otra gratis mientras no se sepa. */}
        {entry !== "checking" && (
          <p className="mt-2 text-center text-xs text-muted" aria-live="polite">
            {entry === "free"
              ? t("result.entry_free")
              : t("result.entry_paid", { amount: nextEntryLabel(locale) })}
          </p>
        )}

        {/* Acción secundaria: el ranking de la ronda que se acaba de jugar
            (antes era "volver al inicio", que hoy es el mismo sitio). */}
        <Link
          href={modeId ? `/ranking?mode=${modeId}` : "/ranking"}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-semibold text-brand-deep underline underline-offset-2"
        >
          {t("result.see_ranking")}
        </Link>
      </div>
    </div>
  );
}
