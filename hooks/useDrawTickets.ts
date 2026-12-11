"use client";

import { useEffect, useState } from "react";
import type { ModeId } from "@/lib/passages";

export type DrawTickets =
  | { state: "idle" } // no hay sorteo, o no se ha preguntado
  | { state: "ready"; total: number; mine: number | null };

const REFRESH_MS = 20_000;

/**
 * Boletas de la ronda abierta: total y, si hay wallet, las tuyas.
 *
 * Si la lectura falla NO se enseña un cero: un "0 boletas" inventado diría que
 * nadie ha pagado. Se queda en `idle` (la línea no se pinta) hasta que haya un
 * dato de verdad, y un refresco fallido no borra uno que ya está en pantalla.
 */
export function useDrawTickets(
  mode: ModeId,
  address: string | null | undefined,
  enabled: boolean,
): DrawTickets {
  const [data, setData] = useState<DrawTickets>({ state: "idle" });

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setData({ state: "idle" });
    const load = async () => {
      try {
        const q = new URLSearchParams({ mode });
        if (address) q.set("address", address);
        const res = await fetch(`/api/draw/today?${q}`);
        if (!res.ok) return;
        const d = (await res.json()) as { draw?: boolean; total?: number; mine?: number | null };
        if (cancelled || !d.draw || typeof d.total !== "number") return;
        setData({ state: "ready", total: d.total, mine: d.mine ?? null });
      } catch {
        // Sin red: se conserva lo que ya hubiera.
      }
    };
    void load();
    const id = setInterval(() => void load(), REFRESH_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [mode, address, enabled]);

  return data;
}
