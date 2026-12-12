"use client";

import { useEffect, useRef, useState } from "react";
import { TicketIcon, TrophyIcon } from "@/components/brand/icons";
import StepDialog, { StepButton } from "@/components/tutorial/StepDialog";
import { MAX_TICKETS_PER_PLAY } from "@/lib/draw";
import { DURATION } from "@/lib/game";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";
import { playError, playKey, unlockAudio } from "@/lib/sound";
import RaceDemo from "../RaceDemo";
import TypeField from "../TypeField";

const STEPS = 4;
const TRY = 1;
/** Se deja leer el "¡Eso!" antes de pasar solo al paso siguiente. */
const ADVANCE_MS = 900;

/**
 * "Cómo jugar" en 4 pasos, como el tutorial de Avíspate: la idea, pruébalo tú,
 * qué pasa si fallas, y a jugar. Antes era una lista de 6 frases.
 *
 * Nada aquí es una imitación: el paso 1 es la carrera en miniatura y en el 2 se
 * escribe en el MISMO campo de la carrera (`TypeField`), así que quien termina
 * el tutorial ya abrió el teclado y ya jugó un poco.
 */
export default function HowToPlay({ onClose }: { onClose: () => void }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const next = () => {
    unlockAudio();
    setIndex((i) => Math.min(i + 1, STEPS - 1));
  };

  const TITLES: MessageKey[] = [
    "howto.s1.title",
    "howto.s2.title",
    "howto.s3.title",
    "howto.s4.title",
  ];
  const TEXTS: MessageKey[] = [
    "howto.s1.text",
    "howto.s2.text",
    "howto.s3.text",
    "howto.s4.text",
  ];
  const vars = { seconds: DURATION, max: MAX_TICKETS_PER_PLAY };

  return (
    <StepDialog
      label={t("howto.title")}
      index={index}
      count={STEPS}
      // En la práctica las flechas son del campo de texto.
      onIndex={index === TRY ? undefined : setIndex}
      closeLabel={t("howto.skip")}
      onClose={onClose}
      title={t(TITLES[index], vars)}
      text={t(TEXTS[index], vars)}
      alignTop={index === TRY}
      cta={
        index === TRY ? (
          // Siempre hay salida: si el teclado no abre, nadie se queda atrapado.
          <button
            type="button"
            onClick={next}
            className="min-h-11 px-3 text-sm font-bold text-brand-deep underline underline-offset-4"
          >
            {t("howto.s2.skip")}
          </button>
        ) : (
          <StepButton onClick={index === STEPS - 1 ? onClose : next}>
            {t(
              index === 0
                ? "howto.try"
                : index === STEPS - 1
                  ? "howto.play"
                  : "common.next",
            )}
          </StepButton>
        )
      }
    >
      {index === 0 && (
        <div className="w-full text-left">
          <RaceDemo />
        </div>
      )}
      {index === TRY && <Practice onDone={next} />}
      {index === 2 && <Colours />}
      {index === 3 && (
        <ul className="flex w-full flex-col gap-2">
          <Fact icon={<span className="text-lg font-extrabold">{DURATION}</span>}>
            {t("howto.s4.fact_time")}
          </Fact>
          <Fact icon={<TrophyIcon className="h-6 w-6" />}>
            {t("howto.s4.fact_free")}
          </Fact>
          <Fact icon={<TicketIcon className="h-6 w-auto" />} strong>
            {t("howto.s4.fact_paid", vars)}
          </Fact>
        </ul>
      )}
    </StepDialog>
  );
}

/** Se escribe una frase corta. Al terminarla bien, el tutorial sigue solo. */
function Practice({ onDone }: { onDone: () => void }) {
  const { t } = useI18n();
  const phrase = t("howto.s2.phrase");
  const [typed, setTyped] = useState("");
  const [mistakes, setMistakes] = useState<Set<number>>(new Set());

  const done = typed === phrase;
  const wrong = [...typed].some((ch, i) => ch !== phrase[i]);

  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  });
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => onDoneRef.current(), ADVANCE_MS);
    return () => clearTimeout(id);
  }, [done]);

  const onInput = (value: string) => {
    if (done) return;
    // Suena igual que la carrera: una tecla nueva, bien o mal.
    if (value.length > typed.length) {
      const last = value.length - 1;
      if (value[last] === phrase[last]) playKey();
      else playError();
    }
    setTyped(value);
    // Igual que en la carrera: una letra fallada queda marcada aunque se corrija.
    const missed = [...value].flatMap((ch, i) => (ch !== phrase[i] ? [i] : []));
    if (missed.some((i) => !mistakes.has(i))) {
      setMistakes(new Set([...mistakes, ...missed]));
    }
  };

  return (
    <div className="flex w-full flex-col gap-3 text-left">
      <TypeField
        passage={phrase}
        typed={typed}
        active={!done}
        started
        mistakeIndices={mistakes}
        onInput={onInput}
      />
      <p
        aria-live="polite"
        className={`min-h-12 text-center text-base font-extrabold ${
          done ? "success-pop text-brand-deep" : wrong ? "text-danger" : "text-muted"
        }`}
      >
        {t(
          done
            ? "howto.s2.right"
            : wrong
              ? "howto.s2.wrong"
              : typed
                ? "howto.s2.going"
                : "howto.s2.hint",
        )}
      </p>
    </div>
  );
}

/** Los tres colores de la carrera, con las mismas clases que los pintan. */
function Colours() {
  const { t } = useI18n();
  const word = t("howto.s3.word");
  const at = word.length - 3;
  const rows = [
    { cls: "ch-done", shown: word, label: t("howto.s3.ok"), hint: t("howto.s3.ok_hint") },
    {
      cls: "ch-wrong",
      shown: word.slice(0, at) + t("howto.s3.wrong_letter"),
      label: t("howto.s3.wrong"),
      hint: t("howto.s3.wrong_hint"),
    },
    { cls: "ch-fixed", shown: word, label: t("howto.s3.fixed"), hint: t("howto.s3.fixed_hint") },
  ];
  return (
    <ul className="flex w-full flex-col gap-2">
      {rows.map((r) => (
        <li
          key={r.cls}
          className="flex items-center gap-3 rounded-2xl border-2 border-line bg-surface2 px-4 py-3 text-left"
        >
          <span
            aria-hidden
            className="w-[6.5rem] shrink-0 font-mono text-xl font-bold tracking-tight"
          >
            {[...word].map((ch, i) => (
              <span
                key={i}
                className={`ch ${
                  i === at ? r.cls : i < r.shown.length ? "ch-done" : ""
                }`}
              >
                {i < r.shown.length ? r.shown[i] : ch}
              </span>
            ))}
          </span>
          <span className="flex flex-col">
            <strong className="text-base font-extrabold text-ink">{r.label}</strong>
            <small className="text-xs font-semibold text-muted">{r.hint}</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Fact({
  icon,
  strong = false,
  children,
}: {
  icon: React.ReactNode;
  strong?: boolean;
  children: React.ReactNode;
}) {
  return (
    <li
      className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left ${
        strong ? "border-brand bg-brand-soft" : "border-line bg-surface2"
      }`}
    >
      <span
        aria-hidden
        className="grid h-10 w-12 shrink-0 place-items-center text-brand-deep"
      >
        {icon}
      </span>
      <span className="text-sm font-bold leading-snug text-ink">{children}</span>
    </li>
  );
}
