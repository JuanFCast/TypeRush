"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { DURATION } from "@/lib/game";
import { useI18n } from "@/lib/i18n/client";
import type { DrawTickets } from "@/hooks/useDrawTickets";
import PrizeTicket from "@/components/draw/PrizeTicket";
import { hasPlayerAlias } from "@/lib/player";
import {
  ChallengeId,
  MODES,
  ModeId,
  getChallengesByMode,
} from "@/lib/passages";

type Props = {
  modeId: ModeId;
  onModeChange: (id: ModeId) => void;
  challengeId: ChallengeId;
  onChallengeChange: (id: ChallengeId) => void;
  onShowHowTo: () => void;
  /** Abre "¿Cómo funciona el sorteo?". */
  onShowDraw: () => void;
  /** ¿La ronda abierta es por sorteo? Y sus boletas. */
  draw: boolean;
  tickets: DrawTickets;
  /** El botón de jugar, que trae su propio estado leído del contrato. */
  playCta: ReactNode;
  /** Top 3 de la ronda: debajo en móvil, columna derecha en escritorio. */
  children: ReactNode;
};

/**
 * El reto del día, entero dentro de la BOLETA (diseño "B · Todo en la
 * boleta", escogido por Juan el 2026-12-18, el mismo de "Jugar otra"): arriba
 * el premio; en el talón se elige idioma y reto y está el botón. Antes era una
 * tarjeta blanca con etiqueta, título, párrafo, premio, dos grupos de opciones
 * y el botón al final, y en un teléfono había que bajar para encontrarlo.
 *
 * ⚠️ Medida que manda: en 360×640 (mínimo de MiniPay), con la cabecera y la
 * barra inferior puestas, el botón de jugar se ve SIN hacer scroll. El top 3
 * puede quedar debajo. Si añades algo aquí, vuelve a medir.
 *
 * La tarjeta no decide si la entrada es gratis o de pago ni tiene botón
 * propio: los trae `playCta`, que lo lee del CONTRATO.
 */
export default function DailyChallengeCard({
  modeId,
  onModeChange,
  challengeId,
  onChallengeChange,
  onShowHowTo,
  onShowDraw,
  draw,
  tickets,
  playCta,
  children,
}: Props) {
  const { t } = useI18n();
  const challenges = getChallengesByMode(modeId);
  // ¿Ya tiene alias? Se resuelve en un effect, no durante el render: el alias
  // vive en localStorage, que no existe en el servidor, y leerlo al pintar hace
  // que el HTML del servidor y el del cliente no coincidan (error de
  // hidratación). Empieza en `true` para no enseñar el enlace y esconderlo.
  const [hasAlias, setHasAlias] = useState(true);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setHasAlias(hasPlayerAlias());
  }, []);

  return (
    <section
      className="flex flex-col gap-3 min-[860px]:grid min-[860px]:grid-cols-[1.1fr_0.9fr] min-[860px]:items-start min-[860px]:gap-7"
      aria-label={t("play.tag")}
    >
      {/* ---------------- Columna de acción ---------------- */}
      <div className="flex min-w-0 flex-col gap-3">
        {/* Qué es esto, en dos líneas. "Reto diario" va en la frase y no como
            etiqueta en mayúsculas encima del título. */}
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-[1.2rem] font-extrabold leading-tight tracking-tight text-ink">
              {t("play.title", { seconds: DURATION })}
            </h1>
            <p className="mt-0.5 text-[0.8rem] font-semibold leading-snug text-muted">
              {t("play.intro")}
            </p>
          </div>
          <button
            type="button"
            onClick={onShowHowTo}
            aria-label={t("play.howto")}
            title={t("play.howto")}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-line bg-surface2 text-lg font-extrabold text-brand-deep shadow-card transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-deep"
          >
            ?
          </button>
        </div>

        <PrizeTicket modeId={modeId} draw={draw} tickets={tickets}>
          {/* Idioma del TEXTO que se teclea (y, por comodidad, también el de
              la app). El pasaje nunca se traduce. */}
          <div
            role="radiogroup"
            aria-label={t("play.mode.label")}
            className="grid grid-cols-2 gap-1 rounded-[14px] bg-white/8 p-1"
          >
            {MODES.map((m) => {
              const on = m.id === modeId;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onModeChange(m.id)}
                  className={`flex min-h-11 items-center justify-center gap-2 rounded-[10px] text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-white ${
                    on ? "bg-white text-base-dark" : "text-white/70"
                  }`}
                >
                  {/* Código del idioma y no bandera: un emoji de bandera lo
                      dibuja cada teléfono a su manera (o no lo dibuja). */}
                  <span
                    aria-hidden
                    className={`rounded-[5px] px-1 py-px font-mono text-[0.65rem] font-extrabold ${
                      on ? "bg-base-dark text-white" : "bg-white/25 text-base-dark"
                    }`}
                  >
                    {m.id.toUpperCase()}
                  </span>
                  {t(m.labelKey)}
                </button>
              );
            })}
          </div>

          {/* Retos: una sola fila que se desliza de lado, para no empujar el
              botón hacia abajo con una segunda línea. */}
          <div
            role="radiogroup"
            aria-label={t("play.challenge.label")}
            className="-mx-4 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {challenges.map((c) => {
              const on = c.id === challengeId;
              return (
                <button
                  key={c.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onChallengeChange(c.id)}
                  className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border px-3.5 text-[0.82rem] font-bold transition focus-visible:outline-2 focus-visible:outline-white ${
                    on
                      ? "border-celo bg-celo text-base-dark"
                      : "border-white/20 text-white/75"
                  }`}
                >
                  {t(c.titleKey)}
                </button>
              );
            })}
          </div>

          {/* El botón trae su propio estado de entrada leído del contrato: si
              la partida es gratis, cuánto cuesta si no, y en qué paso va la firma. */}
          {playCta}
        </PrizeTicket>

        <div className="-mt-1 flex flex-wrap items-center justify-center gap-x-5">
          {draw && (
            <button
              type="button"
              onClick={onShowDraw}
              className="min-h-11 text-sm font-bold text-brand-deep underline underline-offset-[3px]"
            >
              {t("draw.how.open")}
            </button>
          )}
          {/* Solo mientras no haya nombre: lleva a Perfil, donde el alias se
              edita en UN solo sitio. */}
          {!hasAlias && (
            <Link
              href="/perfil"
              className="inline-flex min-h-11 items-center text-sm font-bold text-brand-deep underline underline-offset-[3px]"
            >
              {t("alias.title")}
            </Link>
          )}
        </div>
      </div>

      {/* ---------------- Top 3 ---------------- */}
      <aside className="flex min-w-0 flex-col border-t border-line pt-4 min-[860px]:border-t-0 min-[860px]:pt-0">
        {children}
      </aside>
    </section>
  );
}
