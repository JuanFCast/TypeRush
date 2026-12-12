// El sorteo diario del pozo. Reemplaza a "el #1 por puntaje se lo lleva todo"
// desde la ronda DRAW_START_DAY. Copiado del modelo de Freaking Grammar /
// nerdos.fun (csacanam/freaking-grammar, `src/lib/draw.ts`).
//
// Por qué (2026-12-09, día del lanzamiento en MiniPay): los dos premios se los
// llevaron carreras de 156 y 193 PPM con cero errores en un celular, y 765 de
// 804 partidas fueron gratis. Quien pagaba alimentaba un pozo que no podía
// ganar. Con el sorteo, un puntaje perfecto (humano o no) compra como mucho 3
// boletas, igual que una buena carrera humana.
//
// LA REGLA
//   - Solo las partidas PAGADAS participan, y solo si terminaron con puntaje > 0.
//     Las gratis siguen contando para el ranking, que ahora es solo de gloria.
//   - Cada partida pagada: 1 boleta por jugar + 1 por cada TICKET_STEP puntos,
//     con un máximo de MAX_TICKETS_PER_PLAY (3). El tope es lo que impide que el
//     puntaje DECIDA el premio — no subirlo a la ligera.
//   - Sin límite de partidas: cada partida pagada suma sus boletas.
//   - Sin boletas no hay ganador: el pozo rueda intacto al día siguiente.
//
// EL AZAR
//   La semilla es el hash del primer bloque de Celo con timestamp ≥ cierre +
//   DRAW_FREEZE_SECONDS. Lo produce la cadena, nadie lo controla, y no existe
//   hasta que la lista de boletas ya está congelada: `/api/results` rechaza
//   resultados de una ronda pasado ese mismo instante. Si la semilla se
//   conociera ANTES de congelar la lista, quien tuviera una partida pagada sin
//   enviar podría elegir cuántas boletas declarar para caer en el número
//   ganador.
//
//   semilla = keccak256(abi.encodePacked(blockHash, modeKey))
//   ganador = boletas[semilla mod total], con las partidas ordenadas por hash
//   de transacción y cada una expandida en tantas casillas como boletas tenga.
//
// Todo esto es puro (sin red ni base de datos) salvo `findFirstBlockAtOrAfter`,
// que solo pide bloques. Las pruebas están en `tests/draw.test.mjs`.

import { encodePacked, hexToBigInt, keccak256, type Hex } from "viem";

/**
 * Primera ronda que se decide por sorteo: la que abre el 10 de diciembre de
 * 2026 a las 7 p. m. Colombia (día on-chain 20798). Las anteriores se cierran
 * con la regla con la que se jugaron — mejor puntaje — para no cambiarle las
 * reglas a una ronda empezada.
 */
export const DRAW_START_DAY = 20798;

export const TICKET_STEP = 500; // ≈ 25 PPM limpias da 2 boletas; ≈ 33 PPM, 3
export const MAX_TICKETS_PER_PLAY = 3;

export const DAY_SECONDS = 86_400;
/** Tras el cierre, cuánto se siguen aceptando resultados de partidas ya pagadas. */
export const DRAW_FREEZE_SECONDS = 12 * 60;

export function isDrawDay(day: number): boolean {
  return Number.isFinite(day) && day >= DRAW_START_DAY;
}

/**
 * ¿La ronda de AHORA es por sorteo? Solo para TEXTOS de la pantalla: usa el
 * reloj del dispositivo, que puede ir desfasado. Nada que mueva dinero o decida
 * una ronda debe usarlo — eso lee `currentDay()` del contrato.
 */
export function isDrawRoundNow(nowMs: number = Date.now()): boolean {
  return isDrawDay(Math.floor(nowMs / 1000 / DAY_SECONDS));
}

/** Fin de la ronda en segundos unix. `DAY_OFFSET` del contrato es 0. */
export function dayEndSeconds(day: number): number {
  return (day + 1) * DAY_SECONDS;
}

/** Instante en que la lista de boletas queda congelada y nace la semilla. */
export function drawFreezeSeconds(day: number): number {
  return dayEndSeconds(day) + DRAW_FREEZE_SECONDS;
}

export function ticketsForScore(score: number): number {
  if (!Number.isFinite(score) || score <= 0) return 0;
  return Math.min(MAX_TICKETS_PER_PLAY, 1 + Math.floor(score / TICKET_STEP));
}

/**
 * Puntos que hacen falta para la siguiente boleta, o `null` si ya tiene el
 * máximo (o no tiene ninguna: con 0 puntos no hay "siguiente", hay que jugar).
 * Es el empujón de nerdos.fun en la pantalla de resultado.
 */
export function nextTicketAt(score: number): number | null {
  const tickets = ticketsForScore(score);
  if (tickets <= 0 || tickets >= MAX_TICKETS_PER_PLAY) return null;
  return tickets * TICKET_STEP;
}

export interface DrawRow {
  txHash: string;
  wallet: string;
  score: number;
}

export interface TicketEntry {
  txHash: string;
  wallet: string;
  score: number;
  tickets: number;
}

/**
 * Partidas pagadas → lista de boletas, en un orden que cualquiera puede
 * reproducir: por hash de transacción. Quien llama ya debe haber filtrado a
 * las partidas PAGADAS; aquí solo se descartan las de 0 boletas.
 */
export function buildEntries(rows: DrawRow[]): TicketEntry[] {
  return rows
    .map((r) => ({
      txHash: r.txHash.toLowerCase(),
      wallet: r.wallet.toLowerCase(),
      score: r.score,
      tickets: ticketsForScore(r.score),
    }))
    .filter((e) => e.tickets > 0)
    .sort((a, b) => (a.txHash < b.txHash ? -1 : a.txHash > b.txHash ? 1 : 0));
}

export function totalTickets(entries: TicketEntry[]): number {
  return entries.reduce((n, e) => n + e.tickets, 0);
}

/** Boletas de UNA wallet en la lista (para "N boletas hoy · M tuyas"). */
export function ticketsOf(entries: TicketEntry[], wallet: string): number {
  const w = wallet.toLowerCase();
  return entries.reduce((n, e) => (e.wallet === w ? n + e.tickets : n), 0);
}

/**
 * Quién tiene boletas y cuántas, de más a menos. Es la lista "En el sorteo de
 * hoy": se enseña entera, también a quien pagó y sacó poco puntaje, porque esta
 * lista —y no el ranking— es la que decide el pozo.
 */
export function ticketHolders(
  entries: TicketEntry[],
): { wallet: string; tickets: number }[] {
  const byWallet = new Map<string, number>();
  for (const e of entries) {
    byWallet.set(e.wallet, (byWallet.get(e.wallet) ?? 0) + e.tickets);
  }
  return [...byWallet]
    .map(([wallet, tickets]) => ({ wallet, tickets }))
    .sort((a, b) => b.tickets - a.tickets || (a.wallet < b.wallet ? -1 : 1));
}

export function drawSeed(blockHash: Hex, modeKey: Hex): Hex {
  return keccak256(encodePacked(["bytes32", "bytes32"], [blockHash, modeKey]));
}

/**
 * Boleta ganadora. `index` es la casilla (0-based) dentro de la lista
 * expandida. `null` si no hay ninguna boleta.
 */
export function pickWinner(
  entries: TicketEntry[],
  seed: Hex,
): { index: number; total: number; entry: TicketEntry } | null {
  const total = totalTickets(entries);
  if (total <= 0) return null;
  const index = Number(hexToBigInt(seed) % BigInt(total));
  let cursor = 0;
  for (const entry of entries) {
    cursor += entry.tickets;
    if (index < cursor) return { index, total, entry };
  }
  return null; // inalcanzable: index < total
}

/** Lo mínimo de un cliente de viem que necesita la búsqueda del bloque. */
export type BlockSource = {
  getBlock(args?: { blockNumber?: bigint }): Promise<{
    number: bigint | null;
    timestamp: bigint;
    hash: Hex | null;
  }>;
};

/**
 * Primer bloque con `timestamp >= target`, o `null` si la cadena aún no llegó
 * a ese instante. Búsqueda binaria: Celo produce ~1 bloque por segundo, así
 * que el punto de partida estimado cae cerca y bastan ~20 lecturas.
 */
export async function findFirstBlockAtOrAfter(
  client: BlockSource,
  target: number,
): Promise<{ number: bigint; hash: Hex; timestamp: number } | null> {
  const goal = BigInt(target);
  const latest = await client.getBlock();
  if (latest.number === null || latest.timestamp < goal) return null;

  // `lo` tiene que quedar ANTES del objetivo. Se estima con 1 bloque/segundo y
  // se retrocede al doble mientras no lo esté.
  let back = latest.timestamp - goal + 600n;
  let lo = latest.number > back ? latest.number - back : 0n;
  for (;;) {
    const b = await client.getBlock({ blockNumber: lo });
    if (b.timestamp < goal || lo === 0n) break;
    back *= 2n;
    lo = latest.number > back ? latest.number - back : 0n;
  }
  let hi = latest.number; // timestamp >= goal
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    const b = await client.getBlock({ blockNumber: mid });
    if (b.timestamp >= goal) hi = mid;
    else lo = mid;
  }
  const found = await client.getBlock({ blockNumber: hi });
  if (!found.hash || found.number === null) return null;
  return { number: found.number, hash: found.hash, timestamp: Number(found.timestamp) };
}
