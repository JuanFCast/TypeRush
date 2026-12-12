"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { TicketIcon, TrophyIcon } from "@/components/brand/icons";
import {
  DRAW_FREEZE_SECONDS,
  MAX_TICKETS_PER_PLAY,
  TICKET_STEP,
} from "@/lib/draw";
import { TICKET_WPM_HINT, markDrawExplainerSeen } from "@/lib/drawExplainer";
import { ENTRY_CURRENCIES, entryLabel } from "@/lib/gameV2";
import { useI18n } from "@/lib/i18n/client";

const STEPS = 3;
/** Ejemplo del paso 3: 30 boletas, 3 tuyas = 10 %. */
const EXAMPLE_TOTAL = 30;
const EXAMPLE_YOURS = new Set([4, 17, 25]);

/**
 * "¿Cómo funciona el sorteo?" en tres pasos cortos, con la estructura de
 * Avíspate (`components/DrawExplainer.tsx`): cómo se ganan boletas, qué pasa
 * con la partida gratis y cómo se elige al ganador, cada uno con su dibujo.
 *
 * Las cifras salen de `lib/draw.ts`, la misma regla que aplica el robot: si
 * cambian allá, cambian aquí.
 */
export default function DrawExplainer({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement>(null);

  const close = () => {
    markDrawExplainerSeen();
    onClose();
  };
  const closeFn = useRef(close);
  useEffect(() => {
    closeFn.current = close;
  });

  // Foco dentro al abrir y de vuelta a quien la abrió al cerrar; sin scroll del
  // fondo; Escape cierra, las flechas pasan de paso y Tab no se escapa.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeFn.current();
      if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, STEPS - 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
      if (e.key !== "Tab") return;
      const buttons = [
        ...(dialogRef.current?.querySelectorAll<HTMLElement>("button") ?? []),
      ];
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === dialogRef.current)) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  const currency = ENTRY_CURRENCIES[0];
  const price = `${entryLabel(currency, locale)} ${currency.symbol}`;
  const tiers = [
    t("draw.how.s1.t1"),
    ...TICKET_WPM_HINT.map((wpm, i) =>
      t("draw.how.s1.t_points", {
        points: ((i + 1) * TICKET_STEP).toLocaleString(locale),
        wpm,
      }),
    ),
  ].slice(0, MAX_TICKETS_PER_PLAY);
  const example = t("draw.how.s3.example", {
    total: EXAMPLE_TOTAL,
    mine: EXAMPLE_YOURS.size,
    pct: Math.round((EXAMPLE_YOURS.size / EXAMPLE_TOTAL) * 100),
  });
  const isLast = index === STEPS - 1;

  // En un portal: el lobby entra con `.screen-in`, y una animación de `transform`
  // atrapa a los `fixed` de dentro — la ventana salía recortada, por detrás de la
  // cabecera y de la barra de abajo.
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-base-dark/60 p-4"
      onClick={close}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("draw.how.open")}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="screen-in my-auto flex min-h-[34rem] w-full max-w-md flex-col rounded-3xl border border-line bg-surface2 p-5 shadow-pop outline-none"
      >
        <header className="flex items-center justify-between gap-3">
          <div className="flex gap-1.5" aria-hidden>
            {Array.from({ length: STEPS }, (_, i) => (
              <span
                key={i}
                className={`h-2 rounded-full transition-all ${
                  i === index ? "w-7 bg-brand-deep" : "w-2 bg-line"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={close}
            className="min-h-11 px-2 text-sm font-bold text-muted"
          >
            {t("draw.how.close")}
          </button>
        </header>

        <div
          key={index}
          aria-live="polite"
          className="screen-in flex flex-1 flex-col items-center justify-center gap-4 py-4 text-center"
        >
          <div className="flex flex-col gap-2">
            <span className="text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-brand-deep">
              {t("draw.how.kicker", { n: index + 1, total: STEPS })}
            </span>
            <h2 className="text-balance text-2xl font-extrabold leading-tight text-ink">
              {t(
                index === 0
                  ? "draw.how.s1.title"
                  : index === 1
                    ? "draw.how.s2.title"
                    : "draw.how.s3.title",
              )}
            </h2>
            <p className="text-balance text-sm font-semibold leading-relaxed text-muted">
              {index === 0
                ? t("draw.how.s1.text")
                : index === 1
                  ? t("draw.how.s2.text")
                  : t("draw.how.s3.text")}
            </p>
          </div>

          {index === 0 && (
            <>
              <ul className="flex w-full flex-col gap-2">
                {tiers.map((label, i) => (
                  <li
                    key={label}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-2.5 text-left ${
                      i === tiers.length - 1
                        ? "border-brand bg-brand-soft"
                        : "border-line bg-surface2"
                    }`}
                  >
                    <span className="flex w-[5.25rem] shrink-0 justify-center">
                      {Array.from({ length: i + 1 }, (_, k) => (
                        <TicketIcon
                          key={k}
                          className={`h-6 w-auto ${k > 0 ? "-ml-3" : ""}`}
                        />
                      ))}
                    </span>
                    <span className="flex flex-col">
                      <strong className="text-base font-extrabold text-ink">
                        {i === 0
                          ? t("draw.one_ticket")
                          : t("draw.n_tickets", { count: i + 1 })}
                      </strong>
                      <small className="text-xs font-semibold text-muted">
                        {label}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
              <p className="text-xs font-semibold text-muted">
                {t("draw.how.s1.note", { max: MAX_TICKETS_PER_PLAY })}
              </p>
            </>
          )}

          {index === 1 && (
            <div className="grid w-full grid-cols-2 gap-2.5">
              <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-line p-3">
                <strong className="text-sm font-extrabold text-ink">
                  {t("draw.how.s2.free")}
                </strong>
                <TrophyIcon className="h-8 w-8 text-brand-deep" />
                <span className="text-xs font-bold text-muted">
                  {t("draw.how.s2.free_gets")}
                </span>
              </div>
              <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-brand bg-brand-soft p-3">
                <strong className="text-sm font-extrabold text-ink">
                  {t("draw.how.s2.paid", { amount: price })}
                </strong>
                <span className="flex items-center gap-1.5">
                  <TrophyIcon className="h-8 w-8 text-brand-deep" />
                  <span className="font-extrabold text-brand-deep">+</span>
                  <TicketIcon className="h-7 w-auto" />
                </span>
                <span className="text-xs font-bold text-brand-deep">
                  {t("draw.how.s2.paid_gets")}
                </span>
              </div>
            </div>
          )}

          {index === 2 && (
            <>
              <div
                role="img"
                aria-label={example}
                className="grid grid-cols-10 gap-1.5"
              >
                {Array.from({ length: EXAMPLE_TOTAL }, (_, i) =>
                  EXAMPLE_YOURS.has(i) ? (
                    <TicketIcon key={i} className="draw-mine h-4 w-6" />
                  ) : (
                    <span
                      key={i}
                      className="h-4 w-6 rounded-[4px] border-2 border-line bg-surface"
                    />
                  ),
                )}
              </div>
              <p className="text-balance text-sm font-extrabold text-ink">
                {example}
              </p>
              <p className="text-xs font-semibold leading-relaxed text-muted">
                {t("draw.how.s3.note", { min: DRAW_FREEZE_SECONDS / 60 })}
              </p>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => (isLast ? close() : setIndex(index + 1))}
          className="h-12 w-full rounded-2xl bg-brand-deep text-base font-extrabold text-white shadow-card transition active:scale-[0.98]"
        >
          {t(isLast ? "draw.how.done" : "draw.how.next")}
        </button>
      </div>
    </div>,
    document.body,
  );
}
