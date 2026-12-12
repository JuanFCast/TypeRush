"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/lib/i18n/client";

type Props = {
  /** Nombre del diálogo para lectores de pantalla. */
  label: string;
  index: number;
  count: number;
  /** Con las flechas del teclado. Sin él (paso de práctica) no se navega. */
  onIndex?: (index: number) => void;
  closeLabel: string;
  onClose: () => void;
  title: string;
  text: string;
  /** El dibujo o la práctica del paso. */
  children: ReactNode;
  /** Botón de abajo, siempre a la vista. */
  cta: ReactNode;
  /** Contenido pegado arriba: el paso donde se abre el teclado del celular. */
  alignTop?: boolean;
};

/**
 * Marco de los tutoriales por pasos: a pantalla completa, con el logo, las
 * pastillas de avance y "Saltar" arriba, una sola idea en el centro y el botón
 * fijo abajo. Es la estructura de Avíspate (`howto-*`), y la comparten "Cómo
 * jugar" y "¿Cómo funciona el sorteo?" para que se sientan la misma cosa.
 *
 * En un portal: el lobby entra con `.screen-in`, y una animación de `transform`
 * atrapa a los `fixed` de dentro — saldría por detrás de la cabecera.
 */
export default function StepDialog({
  label,
  index,
  count,
  onIndex,
  closeLabel,
  onClose,
  title,
  text,
  children,
  cta,
  alignTop = false,
}: Props) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);

  // El listener se instala una vez y lee siempre lo último.
  const live = useRef({ index, count, onIndex, onClose });
  useEffect(() => {
    live.current = { index, count, onIndex, onClose };
  });

  // Foco dentro al abrir y de vuelta a quien la abrió al cerrar; sin scroll del
  // fondo; Escape cierra, las flechas pasan de paso y Tab no se escapa.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      const now = live.current;
      if (e.key === "Escape") now.onClose();
      if (e.key === "ArrowRight") now.onIndex?.(Math.min(now.index + 1, now.count - 1));
      if (e.key === "ArrowLeft") now.onIndex?.(Math.max(now.index - 1, 0));
      if (e.key !== "Tab") return;
      const focusables = [
        ...(dialogRef.current?.querySelectorAll<HTMLElement>(
          "button:not([disabled]), textarea:not([disabled])",
        ) ?? []),
      ];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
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

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      tabIndex={-1}
      className="step-dialog fixed inset-0 z-50 flex justify-center px-4 outline-none"
    >
      <div className="flex min-h-0 w-full max-w-[32rem] flex-col">
        <header className="flex shrink-0 items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/typerush-icon.webp"
            alt=""
            className="brand-icon h-9 w-9 shrink-0 object-contain"
          />
          <div
            role="img"
            aria-label={t("common.step", { n: index + 1, total: count })}
            className="flex flex-1 justify-center gap-1.5"
          >
            {Array.from({ length: count }, (_, i) => (
              <span
                key={i}
                className={`h-2.5 w-7 rounded-full border-2 transition-colors ${
                  i === index
                    ? "border-base-dark bg-brand"
                    : i < index
                      ? "border-transparent bg-brand/40"
                      : "border-transparent bg-line"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 shrink-0 rounded-full border-2 border-line bg-surface2 px-4 text-sm font-bold text-ink shadow-card transition active:translate-y-0.5"
          >
            {closeLabel}
          </button>
        </header>

        {/* El centro hace scroll si falta altura; cabecera y botón, fijos. */}
        <div className="-mx-4 flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden px-4 py-4">
          <section
            key={index}
            className={`screen-in flex w-full flex-col items-center gap-5 text-center ${
              alignTop ? "" : "my-auto"
            }`}
          >
            <div className="flex flex-col gap-2">
              <span className="text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-muted">
                {t("common.step", { n: index + 1, total: count })}
              </span>
              <h2 className="text-balance text-[1.6rem] font-extrabold leading-tight tracking-tight text-ink">
                {title}
              </h2>
              <p className="mx-auto max-w-[28rem] text-balance text-[0.95rem] font-semibold leading-relaxed text-muted">
                {text}
              </p>
            </div>
            {children}
          </section>
        </div>

        <div className="flex shrink-0 flex-col items-center gap-1">{cta}</div>
      </div>
    </div>,
    document.body,
  );
}

/** El botón principal de cada paso. */
export function StepButton({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-14 w-full rounded-2xl bg-brand-deep text-lg font-extrabold text-white shadow-pop transition active:scale-[0.98]"
    >
      {children}
    </button>
  );
}
