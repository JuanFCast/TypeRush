// El sorteo del pozo: boletas, semilla, ganador y búsqueda del bloque.
//
//   npm test
//
// Se importa el módulo REAL (`lib/draw.ts`).

import test from "node:test";
import assert from "node:assert/strict";
import {
  buildEntries,
  dayEndSeconds,
  DRAW_START_DAY,
  drawFreezeSeconds,
  drawSeed,
  findFirstBlockAtOrAfter,
  isDrawDay,
  MAX_TICKETS_PER_PLAY,
  nextTicketAt,
  pickWinner,
  ticketHolders,
  ticketsForScore,
  ticketsOf,
  totalTickets,
} from "../lib/draw.ts";

const tx = (n) => "0x" + n.toString(16).padStart(64, "0");
const W1 = "0x1111111111111111111111111111111111111111";
const W2 = "0x2222222222222222222222222222222222222222";
const MODE_EN = "0x" + Buffer.from("en").toString("hex").padEnd(64, "0");
const MODE_ES = "0x" + Buffer.from("es").toString("hex").padEnd(64, "0");

test("la primera ronda por sorteo abre el 10 de diciembre a las 7 p. m. Colombia", () => {
  // Abre en el fin de la ronda anterior: 00:00 UTC = 7 p. m. del día anterior en Colombia.
  assert.equal(
    new Date(dayEndSeconds(DRAW_START_DAY - 1) * 1000).toISOString(),
    "2026-12-11T00:00:00.000Z",
  );
  assert.equal(isDrawDay(DRAW_START_DAY), true);
  assert.equal(isDrawDay(DRAW_START_DAY - 1), false); // la ronda en curso al cambiar
});

test("la lista se congela 12 minutos después del cierre", () => {
  assert.equal(drawFreezeSeconds(20798) - dayEndSeconds(20798), 12 * 60);
});

test("boletas: 1 por jugar + 1 cada 500 puntos, máximo 3", () => {
  assert.equal(ticketsForScore(0), 0);
  assert.equal(ticketsForScore(-5), 0);
  assert.equal(ticketsForScore(1), 1);
  assert.equal(ticketsForScore(499), 1);
  assert.equal(ticketsForScore(500), 2);
  assert.equal(ticketsForScore(999), 2);
  assert.equal(ticketsForScore(1000), 3);
  // Un puntaje imposible (el ganador del lanzamiento) saca lo mismo que uno bueno.
  assert.equal(ticketsForScore(18_142), MAX_TICKETS_PER_PLAY);
});

test("la lista se ordena por hash y descarta las partidas sin boletas", () => {
  const entries = buildEntries([
    { txHash: tx(3), wallet: W1, score: 600 },
    { txHash: tx(1), wallet: W2, score: 0 },
    { txHash: tx(2), wallet: W2.toUpperCase().replace("0X", "0x"), score: 100 },
  ]);
  assert.deepEqual(
    entries.map((e) => [e.txHash, e.tickets]),
    [
      [tx(2), 1],
      [tx(3), 2],
    ],
  );
  assert.equal(entries[0].wallet, W2); // en minúsculas
  assert.equal(totalTickets(entries), 3);
});

test("el ganador es la casilla semilla mod total, recorriendo las boletas en orden", () => {
  const entries = buildEntries([
    { txHash: tx(1), wallet: W1, score: 100 }, // casilla 0
    { txHash: tx(2), wallet: W2, score: 1200 }, // casillas 1, 2, 3
  ]);
  const at = (n) => pickWinner(entries, tx(n));
  assert.equal(at(0).entry.wallet, W1);
  assert.equal(at(1).entry.wallet, W2);
  assert.equal(at(3).entry.wallet, W2);
  assert.equal(at(4).entry.wallet, W1); // 4 mod 4 = 0
  assert.equal(at(4).total, 4);
});

test("sin boletas no hay ganador", () => {
  assert.equal(pickWinner([], tx(7)), null);
  assert.equal(pickWinner(buildEntries([{ txHash: tx(1), wallet: W1, score: 0 }]), tx(7)), null);
});

test("la semilla depende del bloque y de la modalidad", () => {
  const block = tx(0xabc);
  assert.equal(drawSeed(block, MODE_EN), drawSeed(block, MODE_EN));
  assert.notEqual(drawSeed(block, MODE_EN), drawSeed(block, MODE_ES));
  assert.notEqual(drawSeed(block, MODE_EN), drawSeed(tx(0xabd), MODE_EN));
});

test("se reparte con justicia: con muchas semillas, cada boleta gana su parte", () => {
  const entries = buildEntries([
    { txHash: tx(1), wallet: W1, score: 100 }, // 1 boleta
    { txHash: tx(2), wallet: W2, score: 1200 }, // 3 boletas
  ]);
  let w2 = 0;
  const N = 4000;
  for (let i = 0; i < N; i++) {
    if (pickWinner(entries, drawSeed(tx(i), MODE_EN)).entry.wallet === W2) w2++;
  }
  const share = w2 / N;
  assert.ok(share > 0.72 && share < 0.78, `W2 ganó ${share}`);
});

/** Cadena falsa: bloque n con timestamp START + n * step. */
function fakeChain(count, start, step = 1) {
  const reads = { n: 0 };
  const block = (n) => ({ number: n, timestamp: BigInt(start) + n * BigInt(step), hash: tx(Number(n) + 1) });
  return {
    reads,
    getBlock: async (args) => {
      reads.n++;
      return block(args?.blockNumber ?? BigInt(count - 1));
    },
  };
}

test("encuentra el primer bloque en o después del instante", async () => {
  const chain = fakeChain(100_000, 1_000_000);
  const found = await findFirstBlockAtOrAfter(chain, 1_050_000);
  assert.equal(found.number, 50_000n);
  assert.equal(found.timestamp, 1_050_000);
  assert.ok(chain.reads.n < 40, `${chain.reads.n} lecturas`);
});

test("con bloques de 5 s cae en el primero que alcanza el instante", async () => {
  const chain = fakeChain(10_000, 0, 5);
  const found = await findFirstBlockAtOrAfter(chain, 12_342);
  assert.equal(found.number, 2_469n); // 2469 * 5 = 12345 ≥ 12342; 2468 * 5 = 12340
});

test("si la cadena no ha llegado al instante, no hay bloque (se espera)", async () => {
  const chain = fakeChain(100, 1_000);
  assert.equal(await findFirstBlockAtOrAfter(chain, 5_000), null);
});

test("siguiente boleta: cuántos puntos faltan para sumar una más", () => {
  assert.equal(nextTicketAt(0), null); // sin boletas no hay "siguiente"
  assert.equal(nextTicketAt(120), 500); // 1 boleta → la 2.ª en 500
  assert.equal(nextTicketAt(500), 1000); // 2 boletas → la 3.ª en 1000
  assert.equal(nextTicketAt(999), 1000);
  assert.equal(nextTicketAt(1000), null); // ya tiene el máximo
});

test("boletas de una wallet: suma todas sus partidas, sin importar mayúsculas", () => {
  const entries = buildEntries([
    { txHash: tx(1), wallet: W1, score: 100 }, // 1
    { txHash: tx(2), wallet: W2, score: 1200 }, // 3
    { txHash: tx(3), wallet: W1, score: 600 }, // 2
  ]);
  assert.equal(ticketsOf(entries, W1), 3);
  assert.equal(ticketsOf(entries, W2.toUpperCase().replace("0X", "0x")), 3);
  assert.equal(ticketsOf(entries, "0x3333333333333333333333333333333333333333"), 0);
});

test("la lista del sorteo suma las partidas de cada quien, de más a menos", () => {
  const entries = buildEntries([
    { txHash: tx(1), wallet: W1, score: 100 },
    { txHash: tx(2), wallet: W2, score: 5000 },
    { txHash: tx(3), wallet: W1.toUpperCase().replace("0X", "0x"), score: 600 },
    { txHash: tx(4), wallet: W2, score: 0 }, // sin puntos no hay boletas
    { txHash: tx(5), wallet: W2, score: 10 },
  ]);
  const holders = ticketHolders(entries);
  assert.deepEqual(holders, [
    { wallet: W2, tickets: 4 },
    { wallet: W1, tickets: 3 },
  ]);
  assert.equal(holders.reduce((n, h) => n + h.tickets, 0), totalTickets(entries));
});
