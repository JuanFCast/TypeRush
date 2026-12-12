"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { DURATION } from "@/lib/game";
import { useI18n } from "@/lib/i18n/client";
import { MAX_TICKETS_PER_PLAY } from "@/lib/draw";
import type { DrawTickets } from "@/hooks/useDrawTickets";
import PrizePanel from "@/components/draw/PrizePanel";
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
  /** ¿La ronda abierta es por sorteo? Y sus boletas. */
  draw: boolean;
  tickets: DrawTickets;
  /** El botón de jugar, que trae su propio estado leído del contrato. */
  playCta: ReactNode;
  /** Top 3 de la ronda: columna derecha en escritorio. */
  children: ReactNode;
};

/**
 * Tarjeta del reto diario: etiqueta, título, premio, cierre, modalidad, reto,
 * UN solo CTA, tutorial y top 3 en una sola unidad autosuficiente. Es el
 * equivalente del `DailyChallengeCard` de Avíspate.
 *
 * En móvil todo se apila; a partir de 860 px la MISMA tarjeta se abre en dos
 * columnas (acción | top 3) sin convertirse en dos tarjetas ni en otra
 * pantalla.
 *
 * ⚠️ La tarjeta ya no calcula si la entrada es gratis o de pago, ni tiene botón
 * propio: los trae `playCta`, que lo lee del CONTRATO. Antes había además una
 * línea de entrada basada en Supabase y un CTA de reserva; eran una segunda
 * fuente para la misma promesa, y se contradecían justo antes de cobrar.
 */
export default function DailyChallengeCard({
  modeId,
  onModeChange,
  challengeId,
  onChallengeChange,
  onShowHowTo,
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
      className="xmas-holly relative flex flex-col gap-4 rounded-3xl border border-line bg-surface2 p-5 shadow-card sm:p-6 min-[860px]:flex-row min-[860px]:items-stretch min-[860px]:gap-7 min-[860px]:p-7"
      aria-label={t("play.tag")}
    >
      {/* ---------------- Columna de acción ---------------- */}
      <div className="flex min-w-0 flex-col gap-3 min-[860px]:flex-[1.1]">
        <span className="self-start rounded-full border border-brand bg-brand-soft px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.08em] text-brand-deep">
          {t("play.tag")}
        </span>

        <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-ink">
          {t("play.title", { seconds: DURATION })}
        </h1>
        <p className="text-sm font-semibold leading-relaxed text-muted">
          {t(draw ? "play.support_draw" : "play.support", {
            max: MAX_TICKETS_PER_PLAY,
          })}
        </p>

        <PrizePanel modeId={modeId} draw={draw} tickets={tickets} />

        {/* Modalidad: el idioma del TEXTO que se teclea (y, por comodidad,
            también el de la app). El pasaje nunca se traduce. */}
        <Field label={t("play.mode.label")}>
          <div
            role="radiogroup"
            aria-label={t("play.mode.label")}
            className="grid grid-cols-2 gap-2"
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
                  className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border text-sm font-bold transition ${
                    on
                      ? "border-brand bg-brand-soft text-brand-deep"
                      : "border-line bg-surface text-muted"
                  }`}
                >
                  <span aria-hidden>{m.icon}</span>
                  {t(m.labelKey)}
                </button>
              );
            })}
          </div>
        </Field>

        {/* Retos de la modalidad: opciones compactas dentro de la tarjeta, sin
            una pantalla intermedia que haga sentir que se salió del lobby. */}
        <Field label={t("play.challenge.label")}>
          <div
            role="radiogroup"
            aria-label={t("play.challenge.label")}
            className="flex flex-wrap gap-2"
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
                  className={`min-h-11 rounded-xl border px-3.5 text-sm font-bold transition ${
                    on
                      ? "border-brand bg-brand-soft text-brand-deep"
                      : "border-line bg-surface text-muted"
                  }`}
                >
                  {t(c.titleKey)}
                </button>
              );
            })}
          </div>
        </Field>

        {/* El botón trae su propio estado de entrada leído del contrato: si la
            partida es gratis, cuánto cuesta si no, y en qué paso va la firma. */}
        {playCta}

        <div className="flex flex-wrap items-center justify-center gap-x-4">
          <button
            type="button"
            onClick={onShowHowTo}
            className="min-h-11 px-3 text-sm font-semibold text-brand-deep underline underline-offset-2"
          >
            {t("play.howto")}
          </button>
          {/* Solo mientras no haya nombre. Poner alias es opcional: sin él se
              aparece en el ranking como "Jugador", no como dirección.

              Lleva a Perfil en vez de abrir su propio modal: el alias se edita
              en UN solo sitio. */}
          {!hasAlias && (
            <Link
              href="/perfil"
              className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-brand-deep underline underline-offset-2"
            >
              {t("alias.title")}
            </Link>
          )}
        </div>
      </div>

      {/* ---------------- Columna del top 3 ---------------- */}
      <aside className="flex min-w-0 flex-col border-t border-line pt-4 min-[860px]:flex-[0.9] min-[860px]:border-l min-[860px]:border-t-0 min-[860px]:pl-7 min-[860px]:pt-0">
        {children}
      </aside>
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[0.65rem] font-bold uppercase tracking-[0.12em] text-muted">
        {label}
      </span>
      {children}
    </div>
  );
}
