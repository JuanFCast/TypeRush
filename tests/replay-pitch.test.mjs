// Lo que dice la boleta de "Jugar otra" en la pantalla de resultado.
//
//   npm test
//
// Se importa el módulo REAL (`lib/replayPitch.ts`).

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { register } from "node:module";

// `lib/replayPitch.ts` importa `./draw` sin extensión, como todo `lib/`.
register("../scripts/_ts-resolve.mjs", import.meta.url);
const { ticketLead, ticketStub } = await import("../lib/replayPitch.ts");

test("solo con un 0 LEÍDO se dice que aún no hay boletas", () => {
  assert.deepEqual(ticketLead(0), { key: "replay.lead.empty", vars: {} });
});

test("si no se pudieron leer las boletas no se dice nada (ni un cero inventado)", () => {
  assert.equal(ticketLead(null), null);
  assert.equal(ticketLead(Number.NaN), null);
  assert.equal(ticketLead(-1), null);
});

test("con boletas en juego dice cuántas hay, en singular y en plural", () => {
  assert.deepEqual(ticketLead(1), { key: "draw.total_one", vars: {} });
  assert.deepEqual(ticketLead(14), { key: "draw.total", vars: { count: 14 } });
});

test("tras la gratis dice cuántas boletas habría dado pagando, con la regla del robot", () => {
  // 870 puntos → 1 + floor(870 / 500) = 2
  assert.deepEqual(ticketStub({ played: "free", score: 870 }), {
    phrase: { key: "replay.stub.would", vars: { points: 870, count: 2 } },
    filled: 2,
    nudge: null,
  });
  assert.equal(ticketStub({ played: "free", score: 120 }).phrase.key, "replay.stub.would_one");
  // Tope de 3 boletas por partida, por mucho puntaje que haga.
  assert.equal(ticketStub({ played: "free", score: 99999 }).filled, 3);
});

test("con puntaje 0 no promete boletas: explica la regla", () => {
  assert.deepEqual(ticketStub({ played: "free", score: 0 }), {
    phrase: { key: "replay.stub.rule", vars: { max: 3 } },
    filled: 0,
    nudge: null,
  });
});

test("tras una pagada dice las que GANÓ y cuánto falta para la siguiente", () => {
  assert.deepEqual(ticketStub({ played: "paid", score: 870 }), {
    phrase: { key: "result.draw_many", vars: { count: 2 } },
    filled: 2,
    nudge: { key: "result.draw_next", vars: { points: 1000 } },
  });
  assert.equal(ticketStub({ played: "paid", score: 300 }).phrase.key, "result.draw_one");
  // Con el máximo no hay "siguiente boleta".
  assert.equal(ticketStub({ played: "paid", score: 1500 }).nudge, null);
  assert.deepEqual(ticketStub({ played: "paid", score: 0 }).phrase, { key: "result.draw_none", vars: {} });
});

test("cada clave que puede salir existe en los dos idiomas", () => {
  const dict = readFileSync(new URL("../lib/i18n/dictionary.ts", import.meta.url), "utf8");
  const keys = new Set();
  for (const total of [null, 0, 1, 5]) {
    const lead = ticketLead(total);
    if (lead) keys.add(lead.key);
  }
  for (const played of ["free", "paid", null])
    for (const score of [0, 300, 870, 1500]) {
      const s = ticketStub({ played, score });
      keys.add(s.phrase.key);
      if (s.nudge) keys.add(s.nudge.key);
    }
  for (const key of keys) {
    const count = dict.split(`"${key}":`).length - 1;
    assert.equal(count, 2, `${key} debe estar en es y en en`);
  }
});
