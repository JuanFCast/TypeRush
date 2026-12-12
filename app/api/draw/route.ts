import { NextResponse } from "next/server";
import { createPublicClient } from "viem";
import { celo } from "viem/chains";
import { CELO_TRANSPORT } from "@/lib/chain";
import { modeKey } from "@/lib/contractsV3";
import { displayPlayerName } from "@/lib/displayName";
import { loadPlayerNames } from "@/lib/playerNames";
import { getSupabaseAdmin, hasSupabaseAdmin } from "@/lib/supabaseAdmin";
import {
  drawFreezeSeconds,
  drawSeed,
  isDrawDay,
  MAX_TICKETS_PER_PLAY,
  pickWinner,
  TICKET_STEP,
  ticketsForScore,
  type TicketEntry,
} from "@/lib/draw";

export const dynamic = "force-dynamic";

/**
 * GET /api/draw?day=<día on-chain>&mode=es|en — auditoría PÚBLICA de un sorteo.
 *
 * Devuelve lo congelado al liquidar (lista de boletas, bloque, semilla) y lo
 * vuelve a comprobar en vivo:
 *   1. `seedCheck`  — pide el bloque a Celo y recalcula la semilla. El hash del
 *      bloque lo pone la cadena, no nosotros: una semilla inventada no pasa.
 *      Comprueba además que sea el PRIMER bloque tras el congelamiento.
 *   2. `winnerCheck` — vuelve a expandir la lista y comprueba que la boleta
 *      `semilla mod total` es de quien cobró.
 *
 * Cada partida se identifica por el hash de la transacción que la pagó (cada
 * jugador conoce los suyos) y por su alias actual, nunca por la wallet: la regla de MiniPay es no
 * pintar direcciones, y esta respuesta no necesita ninguna para verificarse.
 * Lo que la lista no puede probar sola es que esté COMPLETA; eso lo cubre que
 * cada jugador encuentre sus propias partidas en ella.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const day = Number(params.get("day"));
  const mode = params.get("mode") ?? "";
  if (!Number.isInteger(day) || day <= 0 || !["es", "en"].includes(mode)) {
    return NextResponse.json(
      { error: "bad-request", hint: "?day=<día on-chain>&mode=es|en" },
      { status: 400 },
    );
  }
  if (!isDrawDay(day)) {
    return NextResponse.json(
      { error: "not-a-draw-day", hint: "esta ronda se decidió por puntaje" },
      { status: 404 },
    );
  }
  if (!hasSupabaseAdmin()) {
    return NextResponse.json({ error: "no-database" }, { status: 503 });
  }

  const { data: row, error } = await getSupabaseAdmin()
    .from("v3_settlements")
    .select(
      "status, winner_wallet, tx_hash, draw_seed, draw_block, draw_tickets, draw_winning_ticket, draw_entries",
    )
    .eq("onchain_day", day)
    .eq("mode_id", mode)
    .maybeSingle();
  if (error) {
    // 42703 = faltan las columnas draw_* (`supabase/v3_draw.sql` sin ejecutar).
    return NextResponse.json(
      { error: error.code === "42703" ? "draw-not-set-up" : "db-error" },
      { status: error.code === "42703" ? 503 : 500 },
    );
  }
  if (!row) {
    return NextResponse.json({ error: "not-settled" }, { status: 404 });
  }

  const rule = {
    paidPlaysOnly: true,
    ticketsPerPlay: `1 + floor(score / ${TICKET_STEP}), max ${MAX_TICKETS_PER_PLAY}; score 0 = 0`,
    freezeAt: new Date(drawFreezeSeconds(day) * 1000).toISOString(),
    seed: "keccak256(abi.encodePacked(blockHash, keccak256(mode)))",
    winner: "entries sorted by txHash, each expanded into `tickets` slots; slot = seed mod total",
  };

  if (!row.draw_seed) {
    return NextResponse.json({
      day,
      mode,
      status: row.status,
      rule,
      draw: null,
      note:
        row.status === "rollover"
          ? "sin boletas: el pozo pasó intacto a la ronda siguiente"
          : "todavía no se sorteó",
    });
  }

  const stored = (row.draw_entries ?? []) as TicketEntry[];
  const entries = [...stored].sort((a, b) =>
    a.txHash < b.txHash ? -1 : a.txHash > b.txHash ? 1 : 0,
  );
  const seed = row.draw_seed as `0x${string}`;
  const landed = pickWinner(entries, seed);
  const winnerCheck = landed
    ? {
        slot: landed.index,
        txHash: landed.entry.txHash,
        matchesStoredSlot: landed.index === row.draw_winning_ticket,
        matchesPaidWallet:
          !!row.winner_wallet &&
          landed.entry.wallet === String(row.winner_wallet).toLowerCase(),
        ticketsMatchScores: entries.every((e) => e.tickets === ticketsForScore(e.score)),
      }
    : null;

  // Comprobación contra la cadena. Si el RPC falla se devuelve null, nunca un
  // "no coincide" falso: el bloque sigue en el explorador para verlo a mano.
  let seedCheck: {
    blockHash: string;
    blockTime: string;
    firstAfterFreeze: boolean;
    matches: boolean;
  } | null = null;
  try {
    const client = createPublicClient({ chain: celo, transport: CELO_TRANSPORT });
    const block = await client.getBlock({ blockNumber: BigInt(row.draw_block) });
    const prev = await client.getBlock({ blockNumber: BigInt(row.draw_block) - 1n });
    const freeze = BigInt(drawFreezeSeconds(day));
    if (block.hash) {
      seedCheck = {
        blockHash: block.hash,
        blockTime: new Date(Number(block.timestamp) * 1000).toISOString(),
        firstAfterFreeze: block.timestamp >= freeze && prev.timestamp < freeze,
        matches: drawSeed(block.hash, modeKey(mode)) === seed,
      };
    }
  } catch {
    /* ver arriba */
  }

  // El nombre es un adorno: si no se puede leer, la prueba sale igual sin él.
  const nameOf = await loadPlayerNames(getSupabaseAdmin(), entries).catch(
    () => () => "",
  );

  return NextResponse.json(
    {
      day,
      mode,
      status: row.status,
      rule,
      draw: {
        block: Number(row.draw_block),
        seed,
        totalTickets: row.draw_tickets,
        winningSlot: row.draw_winning_ticket,
        payoutTx: row.tx_hash,
        entries: entries.map((e) => ({
          txHash: e.txHash,
          // Un alias con forma de dirección tampoco sale (regla de MiniPay).
          name: displayPlayerName(nameOf(e.wallet), ""),
          score: e.score,
          tickets: e.tickets,
        })),
      },
      verification: {
        seedCheck,
        winnerCheck,
        blockExplorer: `https://celoscan.io/block/${row.draw_block}`,
      },
    },
    {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" },
    },
  );
}
