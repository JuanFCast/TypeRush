import { NextResponse } from "next/server";
import { getSupabaseAdmin, hasSupabaseAdmin } from "@/lib/supabaseAdmin";
import { closedDay, loadDrawRows, publicClient } from "@/lib/settleV3";
import { buildEntries, isDrawDay, ticketsOf, totalTickets } from "@/lib/draw";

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
 * La ronda la dice el contrato (`currentDay()`), nunca un reloj. Ninguna
 * wallet sale de aquí: solo dos números.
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
    const entries = buildEntries(
      await loadDrawRows(getSupabaseAdmin(), day, mode as "es" | "en"),
    );
    const mine = ADDR_RE.test(address) ? ticketsOf(entries, address) : null;
    return NextResponse.json(
      { day, draw: true, total: totalTickets(entries), mine },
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
