"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n/client";

type Proof = {
  draw: {
    block: number;
    seed: string;
    totalTickets: number;
    winningSlot: number;
    entries: { txHash: string; name?: string; tickets: number }[];
  } | null;
  verification?: {
    seedCheck: { firstAfterFreeze: boolean; matches: boolean } | null;
    winnerCheck: {
      txHash: string;
      matchesStoredSlot: boolean;
      matchesPaidWallet: boolean;
      ticketsMatchScores: boolean;
    } | null;
    blockExplorer: string;
  };
};

const short = (hex: string) => `${hex.slice(0, 10)}…${hex.slice(-6)}`;

/**
 * "¿Cómo se sorteó?" en una ronda del historial: bloque, boleta ganadora y las
 * boletas de cada partida. Plegado, y sin pedir nada hasta que se abre.
 *
 * Antes este enlace llevaba al JSON de `/api/draw`, que a un jugador no le dice
 * nada. El JSON sigue público para quien quiera rehacer la cuenta.
 */
export default function DrawProof({ day, mode }: { day: number; mode: string }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [proof, setProof] = useState<Proof | "loading" | "error" | null>(null);

  const toggle = async () => {
    setOpen(!open);
    // Ya está (o viene en camino): no se vuelve a pedir. Un error sí reintenta.
    if (open || (proof !== null && proof !== "error")) return;
    setProof("loading");
    try {
      const res = await fetch(`/api/draw?day=${day}&mode=${mode}`);
      if (!res.ok) throw new Error("draw_proof_failed");
      const data = (await res.json()) as Proof;
      setProof(data.draw ? data : "error");
    } catch {
      setProof("error");
    }
  };

  const ready = proof !== null && typeof proof === "object" ? proof : null;
  const draw = ready?.draw;
  const seed = ready?.verification?.seedCheck;
  const winner = ready?.verification?.winnerCheck;
  // Solo se afirma "comprobado" si TODAS las comprobaciones pasaron.
  const verified =
    !!seed?.matches &&
    seed.firstAfterFreeze &&
    !!winner?.matchesStoredSlot &&
    winner.matchesPaidWallet &&
    winner.ticketsMatchScores;

  const ranges = (draw?.entries ?? []).map((e, i, list) => {
    const before = list.slice(0, i).reduce((n, x) => n + x.tickets, 0);
    return { ...e, from: before + 1, to: before + e.tickets };
  });

  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => void toggle()}
        aria-expanded={open}
        className="min-h-11 text-xs font-bold text-brand-deep underline underline-offset-2"
      >
        {t(open ? "draw.proof.hide" : "draw.proof.show")}
      </button>

      {open && (proof === "loading" || proof === "error") && (
        <p className="text-xs text-muted" aria-live="polite">
          {t(proof === "error" ? "draw.proof.error" : "draw.proof.loading")}
        </p>
      )}

      {open && draw && ready && (
        <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-3 text-xs">
          <p className="font-semibold leading-relaxed text-ink">
            {t("draw.proof.how")}
          </p>
          {verified && (
            <p className="font-bold text-brand-deep">✓ {t("draw.proof.verified")}</p>
          )}
          <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
            <dt className="text-muted">{t("draw.proof.winning")}</dt>
            <dd className="font-bold text-ink">
              {t("draw.proof.winning_value", {
                n: (draw.winningSlot + 1).toLocaleString(locale),
                total: draw.totalTickets.toLocaleString(locale),
              })}
            </dd>
            <dt className="text-muted">{t("draw.proof.block")}</dt>
            <dd>
              <a
                href={ready.verification?.blockExplorer}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-brand-deep underline underline-offset-2"
              >
                #{draw.block} ↗
              </a>
            </dd>
            <dt className="text-muted">{t("draw.proof.seed")}</dt>
            <dd className="font-mono text-ink" title={draw.seed}>
              {short(draw.seed)}
            </dd>
          </dl>
          <ol className="flex max-h-48 flex-col gap-0.5 overflow-y-auto">
            {ranges.map((r) => (
              <li
                key={r.txHash}
                className={`flex justify-between gap-3 rounded-md px-1.5 py-1 ${
                  r.txHash === winner?.txHash
                    ? "bg-celo/40 font-extrabold text-ink"
                    : "text-muted"
                }`}
              >
                <span className="truncate">{r.name || t("ranking.anonymous")}</span>
                <span className="shrink-0 tabular-nums">
                  {r.from === r.to
                    ? t("draw.proof.range_one", { from: r.from })
                    : t("draw.proof.range", { from: r.from, to: r.to })}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
