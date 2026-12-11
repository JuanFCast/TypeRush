"use client";

import { useSyncExternalStore } from "react";
import { useI18n } from "@/lib/i18n/client";
import { isDrawRoundNow } from "@/lib/draw";

// Aviso de UNA vez: "el pozo ahora se sortea". Copiado de nerdos.fun
// (`DrawAnnouncement.tsx` de freaking-grammar).
//
// Es para quien conocía la regla anterior: el 2026-12-09, día del lanzamiento
// en MiniPay, ~720 personas jugaron con "el #1 se lo lleva todo". Quien llega
// después aprende la regla de la propia pantalla (línea del premio, contador de
// boletas, resultado), así que el aviso caduca solo en SHOW_UNTIL y el
// componente se puede borrar en cualquier limpieza posterior.
const DISMISS_KEY = "typerush.draw-announce.v1";
const SHOW_UNTIL = "2026-12-31";

// localStorage por useSyncExternalStore: en el servidor se responde "ya lo
// cerró", así el HTML del servidor no pinta nada y no hay desajuste de
// hidratación; luego manda el valor real del cliente.
let listeners: Array<() => void> = [];
function subscribe(cb: () => void) {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter((l) => l !== cb);
  };
}
function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === "1";
  } catch {
    return false;
  }
}

export default function DrawAnnouncement() {
  const dismissed = useSyncExternalStore(subscribe, readDismissed, () => true);
  const { t } = useI18n();

  if (dismissed) return null;
  // Solo cuando la ronda abierta YA es por sorteo, y solo unas semanas.
  if (!isDrawRoundNow()) return null;
  if (new Date().toISOString().slice(0, 10) > SHOW_UNTIL) return null;

  return (
    <section
      aria-labelledby="draw-announce-title"
      className="flex flex-col gap-1.5 rounded-3xl border border-brand bg-brand-soft px-4 py-3"
    >
      <h2 id="draw-announce-title" className="text-sm font-extrabold text-brand-deep">
        🎟 {t("draw.announce.title")}
      </h2>
      <p className="text-sm font-semibold leading-snug text-ink/80">
        {t("draw.announce.body")}
      </p>
      <button
        type="button"
        onClick={() => {
          try {
            window.localStorage.setItem(DISMISS_KEY, "1");
          } catch {
            // Modo privado: el aviso vuelve en la próxima visita.
          }
          for (const l of listeners) l();
        }}
        className="min-h-11 self-end px-2 text-sm font-bold text-brand-deep underline underline-offset-2"
      >
        {t("draw.announce.cta")}
      </button>
    </section>
  );
}
