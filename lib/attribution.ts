import { toDataSuffix } from "@celo/attribution-tags";
import type { Hex } from "viem";

/**
 * Etiqueta de atribución de Celo (ERC-8021) para las transacciones del jugador.
 *
 * Son ~31 bytes que se pegan AL FINAL del calldata. El contrato no los lee
 * (el decodificador ABI solo mira lo que necesita), así que no cambian qué
 * hace la transacción; solo permiten a Celo contar la actividad que trae
 * TypeRush. Guía: github.com/celo-org/attribution-tags (BUILDERS.md).
 *
 * El código lo emitió Celo y pidió no publicarlo. Como el repo es público,
 * vive en `NEXT_PUBLIC_CELO_ATTRIBUTION_TAG` (Vercel / `.env.local`), no aquí.
 * (Acaba en el bundle y en cada transacción igual; lo que se evita es dejar
 * escrito en el código fuente qué código es de TypeRush.)
 *
 * Regla: la etiqueta NUNCA bloquea una partida. Sin variable, o con un valor
 * inválido, no se etiqueta y se juega igual.
 */

const CODE_RE = /^[a-z0-9_]{1,32}$/;

/** El sufijo para un código, o `undefined` si el código no es válido. Puro. */
export function suffixFor(code: string | undefined | null): Hex | undefined {
  const clean = (code ?? "").trim();
  if (!CODE_RE.test(clean)) return undefined;
  try {
    return toDataSuffix(clean) as Hex;
  } catch {
    return undefined;
  }
}

// Acceso LITERAL a la variable: Next solo hornea `process.env.NEXT_PUBLIC_X`
// escrito así, no por clave dinámica.
const SUFFIX = suffixFor(process.env.NEXT_PUBLIC_CELO_ATTRIBUTION_TAG);

/** Sufijo listo para `dataSuffix` de wagmi/viem; `undefined` = sin etiqueta. */
export function attributionSuffix(): Hex | undefined {
  return SUFFIX;
}

/** Calldata ya codificado + etiqueta (para `eth_sendTransaction` crudo). */
export function withAttributionData(data: string, suffix = SUFFIX): string {
  if (!suffix) return data;
  return data + suffix.slice(2);
}
