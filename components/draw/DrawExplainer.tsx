"use client";

import { useState } from "react";
import { TicketIcon, TrophyIcon } from "@/components/brand/icons";
import StepDialog, { StepButton } from "@/components/tutorial/StepDialog";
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

  const close = () => {
    markDrawExplainerSeen();
    onClose();
  };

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

  return (
    <StepDialog
      label={t("draw.how.open")}
      index={index}
      count={STEPS}
      onIndex={setIndex}
      closeLabel={t("draw.how.close")}
      onClose={close}
      title={t(
        index === 0
          ? "draw.how.s1.title"
          : index === 1
            ? "draw.how.s2.title"
            : "draw.how.s3.title",
      )}
      text={t(
        index === 0
          ? "draw.how.s1.text"
          : index === 1
            ? "draw.how.s2.text"
            : "draw.how.s3.text",
      )}
      cta={
        <StepButton onClick={() => (isLast ? close() : setIndex(index + 1))}>
          {t(isLast ? "draw.how.done" : "common.next")}
        </StepButton>
      }
    >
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
          <div className="flex min-h-40 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-line bg-surface2 p-3">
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
    </StepDialog>
  );
}
