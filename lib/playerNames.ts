import type { SupabaseClient } from "@supabase/supabase-js";
import { walletVariants } from "@/lib/identity";

/**
 * Alias ACTUAL de cada jugador, de una sola consulta. Solo servidor.
 *
 * Lo comparten el ranking de la ronda, la lista "En el sorteo de hoy" y la
 * prueba pública del sorteo: si cada uno resolviera nombres a su manera, la
 * misma persona saldría con dos nombres distintos en la misma pantalla.
 *
 * Sin alias devuelve "" (la UI pone "Jugador"); nunca una dirección.
 */
export async function loadPlayerNames(
  db: SupabaseClient,
  players: { wallet: string; playerId?: string | null }[],
): Promise<(wallet: string, playerId?: string | null) => string> {
  const ids = [...new Set(players.map((p) => p.playerId).filter(Boolean))] as string[];
  const wallets = [...new Set(players.map((p) => p.wallet.toLowerCase()))];
  const byId = new Map<string, string>();
  const byWallet = new Map<string, string>();

  for (const part of chunks(ids)) {
    const { data } = await db
      .from("player_profiles")
      .select("player_id, player_name")
      .in("player_id", part);
    for (const p of data ?? []) {
      if (p.player_name) byId.set(String(p.player_id), String(p.player_name));
    }
  }
  // ⚠️ Se buscan las DOS formas de escribir cada dirección: `wallet_address` no
  // está normalizada (hay perfiles en minúsculas y otros con checksum EIP-55).
  for (const part of chunks(wallets)) {
    const { data } = await db
      .from("player_profiles")
      .select("wallet_address, player_name, updated_at")
      .in("wallet_address", part.flatMap(walletVariants))
      .order("updated_at", { ascending: false });
    for (const p of data ?? []) {
      const w = String(p.wallet_address ?? "").toLowerCase();
      // El primero gana: producción tiene una wallet con dos perfiles.
      if (w && p.player_name && !byWallet.has(w)) {
        byWallet.set(w, String(p.player_name));
      }
    }
  }

  return (wallet, playerId) =>
    (playerId ? byId.get(playerId) : undefined) ??
    byWallet.get(wallet.toLowerCase()) ??
    "";
}

/** `.in()` viaja en la URL: en tandas para no pasarse del largo permitido. */
function chunks<T>(list: T[], size = 100): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}
