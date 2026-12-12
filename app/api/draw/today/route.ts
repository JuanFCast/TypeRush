import { NextResponse } from "next/server";
import { getSupabaseAdmin, hasSupabaseAdmin } from "@/lib/supabaseAdmin";
import { closedDay, loadDrawRows, publicClient } from "@/lib/settleV3";
import {
  buildEntries,
  isDrawDay,
  ticketHolders,
  ticketsOf,
  totalTickets,
} from "@/lib/draw";
import { loadPlayerNames } from "@/lib/playerNames";
import { opaqueId } from "@/lib/roundRanking";

export const dynamic = "force-dynamic";

const ADDR_RE = /^0x[0-9a-fA-F]{40}$/;

/**
 * GET /api/draw/today?mode=es|en[&address=0x…] — boletas de la ronda ABIERTA.
 *
 * Es el "🎟 12 boletas hoy · 2 tuyas" de nerdos.fun: ver tus posibilidades es
 * lo que hace entendible (y atractivo) pagar una partida. Cuenta con la MISMA
 * regla y la MISMA consulta que usará el robot al sortear (`loadDrawRows` +
 * `buildEntries`), así que el número que ve el jugador es el que entra al
 * sorteo — salvo los resultados que todavía no han llegado.
 *
 * `holders` es la lista de "En el sorteo de hoy": alias, boletas y un id opaco,
 * el mismo de `/api/ranking/round`, con el que el ranking sabe cuántas boletas
 * tiene cada fila.
 *
 * La ronda la dice el contrato (`currentDay()`), nunca un reloj. Ninguna
 * wallet sale de aquí.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const mode = params.get("mode") ?? "";
  const address = params.get("address") ?? "";
  if (!["es", "en"].includes(mode)) {
    return NextResponse.json({ error: "bad-mode" }, { status: 400 });
  }
  if (!hasSupabaseAdmin()) {
    return NextResponse.json({ error: "no-database" }, { status: 503 });
  }

  let day: number;
  try {
    day = (await closedDay(publicClient())) + 1;
  } catch {
    return NextResponse.json({ error: "chain-unavailable" }, { status: 503 });
  }
  if (!isDrawDay(day)) {
    return NextResponse.json({ day, draw: false });
  }

  try {
    const db = getSupabaseAdmin();
    const rows = await loadDrawRows(db, day, mode as "es" | "en");
    const entries = buildEntries(rows);
    const me = ADDR_RE.test(address) ? address.toLowerCase() : null;
    const mine = me ? ticketsOf(entries, me) : null;
    const nameOf = await loadPlayerNames(db, rows);
    const idOf = new Map(rows.map((r) => [r.wallet.toLowerCase(), r.playerId]));
    const holders = ticketHolders(entries).map((h) => ({
      playerId: opaqueId(h.wallet),
      name: nameOf(h.wallet, idOf.get(h.wallet)),
      tickets: h.tickets,
      you: h.wallet === me,
    }));
    return NextResponse.json(
      { day, draw: true, total: totalTickets(entries), mine, holders },
      {
        // Con dirección la respuesta es de una persona: no se cachea en la CDN.
        headers: {
          "Cache-Control": mine === null
            ? "public, s-maxage=15, stale-while-revalidate=30"
            : "private, no-store",
        },
      },
    );
  } catch {
    return NextResponse.json({ error: "db-error" }, { status: 500 });
  }
}
