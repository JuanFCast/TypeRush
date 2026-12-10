// ¿Hay que pedirle nombre al jugador antes de jugar? Modelo de Avíspate.
//
// Por qué (2026-12-10): tras el lanzamiento en MiniPay, de 748 jugadores solo
// 38 tenían alias, y el ranking y el Historial eran una lista de "Jugador". El
// alias era opcional desde 2026-08-09 y, desde que MiniPay prohíbe pintar
// direcciones, "sin alias" significa "sin nombre". Avíspate no deja jugar a una
// wallet sin nombre: lo pide antes de cobrar y lo guarda con la jugada.
//
// Aquí igual: si la wallet no tiene alias, el botón de jugar muestra un campo
// de nombre; el nombre viaja a `/api/plays` y el servidor lo pone solo si la
// wallet sigue sin uno (`claimAliasIfEmpty`). Puro, para probarlo con `npm test`.

import { validateAlias, type AliasError } from "./alias";
import { isAddressLikeName } from "./displayName";

/** Lo que se sabe del alias de la wallet conectada. */
export type AliasStatus =
  | { kind: "unknown" } // todavía preguntando
  | { kind: "has"; alias: string }
  | { kind: "none" }
  | { kind: "unreadable" }; // la consulta falló

/**
 * Solo se pide nombre cuando se SABE que no hay. Si la consulta falló no se
 * bloquea el juego (igual que Avíspate): se juega y el nombre se pide la
 * próxima vez. Dejar a alguien sin jugar por una lectura caída es peor que un
 * "Jugador" más en el ranking.
 */
export function needsNameBeforePlay(status: AliasStatus): boolean {
  return status.kind === "none";
}

/** Respuesta de `GET /api/wallet-alias?address=` → estado. */
export function statusFromResponse(ok: boolean, body: unknown): AliasStatus {
  if (!ok || !body || typeof body !== "object") return { kind: "unreadable" };
  const alias = (body as { alias?: unknown }).alias;
  if (typeof alias === "string" && alias.trim() && !isAddressLikeName(alias)) {
    return { kind: "has", alias };
  }
  if (alias === null || alias === undefined || typeof alias === "string") {
    return { kind: "none" };
  }
  return { kind: "unreadable" };
}

/** Lo que se precarga en el campo: el nombre local, si sirve como alias. */
export function initialDraft(localName: string | null | undefined): string {
  const raw = (localName ?? "").trim();
  if (!raw || raw.toLowerCase() === "player" || isAddressLikeName(raw)) return "";
  return validateAlias(raw).ok ? raw : "";
}

export type NameVerdict =
  | { ok: true; value: string }
  | { ok: false; error: AliasError | "alias_taken" };

/**
 * ¿Se puede jugar con este nombre? `available` es la respuesta del servidor:
 * `null` si no se pudo preguntar — entonces se deja pasar y decide el servidor
 * al guardar (si ya estaba tomado, la partida cuenta igual y el nombre se pide
 * otra vez la próxima).
 */
export function nameVerdict(draft: string, available: boolean | null): NameVerdict {
  const check = validateAlias(draft);
  if (!check.ok) return check;
  if (available === false) return { ok: false, error: "alias_taken" };
  return { ok: true, value: check.value };
}
