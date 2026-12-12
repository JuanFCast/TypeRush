"use client";

import { useSyncExternalStore } from "react";
import ProfileCard from "@/components/profile/ProfileCard";
import { useI18n } from "@/lib/i18n/client";
import {
  SEASON_EVENT,
  inChristmasWindow,
  isChristmas,
  setChristmas,
} from "@/lib/season";

function subscribe(cb: () => void) {
  window.addEventListener(SEASON_EVENT, cb);
  return () => window.removeEventListener(SEASON_EVENT, cb);
}

/**
 * Encender o apagar el modo navidad. Solo sale en temporada, o si el jugador lo
 * dejó encendido a mano: fuera de fecha no hay nada que apagar. En el servidor
 * no se sabe la fecha del teléfono, así que ahí no se pinta.
 */
export default function SeasonToggle() {
  const { t } = useI18n();
  const state = useSyncExternalStore(
    subscribe,
    () => (isChristmas() ? "on" : inChristmasWindow() ? "off" : "hidden"),
    () => "hidden",
  );
  if (state === "hidden") return null;

  return (
    <ProfileCard tone="secondary" ariaLabel={t("season.title")}>
      <h2 className="text-sm font-bold text-ink">🎄 {t("season.title")}</h2>
      <p className="mt-1 text-xs text-muted">{t("season.hint")}</p>
      <div
        role="radiogroup"
        aria-label={t("season.title")}
        className="mt-3 grid w-full grid-cols-2 gap-2 rounded-xl border border-line bg-surface p-1"
      >
        {(["on", "off"] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={state === id}
            onClick={() => setChristmas(id === "on")}
            className={`min-h-11 rounded-lg py-2.5 text-sm font-semibold transition ${
              state === id ? "bg-surface2 text-brand-deep shadow-card" : "text-muted"
            }`}
          >
            {t(id === "on" ? "season.on" : "season.off")}
          </button>
        ))}
      </div>
    </ProfileCard>
  );
}
