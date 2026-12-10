// El ritmo de escritura: qué carreras cuentan y cuáles no.
//
//   npm test
//
// Se importa el módulo REAL (`lib/raceTrace.ts`). El caso que motiva todo es el
// del 2026-12-09: 283 caracteres, 193 PPM, 100 % de precisión, en un celular.

import test from "node:test";
import assert from "node:assert/strict";
import { checkTrace, MAX_JUMP, maxTracePoints } from "../lib/raceTrace.ts";

const PASSAGE = 283;

/** Traza de alguien que teclea letra a letra cada `msPerChar`. */
function typedByHand(chars, msPerChar) {
  return Array.from({ length: chars }, (_, i) => [(i + 1) * msPerChar, i + 1]);
}

/** Traza de Android: el teclado entrega la palabra entera al terminarla. */
function typedByWords(wordLengths, msPerWord) {
  let len = 0;
  return wordLengths.map((w, i) => {
    len += w;
    return [(i + 1) * msPerWord, len];
  });
}

const ok = (input) =>
  checkTrace({ passageLength: PASSAGE, serverAgeMs: 60_000, ...input });

test("una carrera tecleada letra a letra cuenta", () => {
  const trace = typedByHand(150, 200); // 60 PPM
  assert.deepEqual(ok({ trace, typedLength: 150, elapsedMs: 30_000 }), {
    ok: true,
  });
});

test("Android entregando palabras enteras cuenta", () => {
  const trace = typedByWords([6, 9, 4, 15, 8, 3, 12], 1500);
  assert.equal(ok({ trace, typedLength: 57, elapsedMs: 10_500 }).ok, true);
});

test("pegar el pasaje entero de golpe NO cuenta (el caso del lanzamiento)", () => {
  const trace = [[17_600, PASSAGE]];
  assert.deepEqual(ok({ trace, typedLength: PASSAGE, elapsedMs: 17_600 }), {
    ok: false,
    reason: "burst",
  });
});

test("pegar en trozos más grandes que el tope NO cuenta", () => {
  const trace = [
    [5_000, MAX_JUMP + 1],
    [10_000, MAX_JUMP * 2 + 2],
  ];
  assert.equal(ok({ trace, typedLength: MAX_JUMP * 2 + 2, elapsedMs: 10_000 }).ok, false);
});

test("sin traza no cuenta (cliente viejo o script)", () => {
  assert.deepEqual(ok({ trace: undefined, typedLength: 100, elapsedMs: 30_000 }), {
    ok: false,
    reason: "no-trace",
  });
  assert.equal(ok({ trace: [], typedLength: 100, elapsedMs: 30_000 }).ok, false);
});

test("sin nada escrito no hace falta traza", () => {
  assert.equal(ok({ trace: [], typedLength: 0, elapsedMs: 45_000 }).ok, true);
});

test("la carrera no puede durar más de lo que vio pasar el servidor", () => {
  const trace = typedByHand(100, 200);
  const verdict = checkTrace({
    trace,
    typedLength: 100,
    elapsedMs: 20_000,
    passageLength: PASSAGE,
    serverAgeMs: 4_000, // el resultado llegó 4 s después de entregar el pasaje
  });
  assert.deepEqual(verdict, { ok: false, reason: "clock" });
});

test("la traza tiene que terminar en lo que se mandó como texto", () => {
  const trace = typedByHand(100, 200);
  assert.deepEqual(ok({ trace, typedLength: 200, elapsedMs: 30_000 }), {
    ok: false,
    reason: "trace-mismatch",
  });
});

test("el tiempo de la traza no puede ir hacia atrás ni pasar del final", () => {
  assert.equal(
    ok({ trace: [[2_000, 3], [1_000, 6]], typedLength: 6, elapsedMs: 30_000 }).ok,
    false,
  );
  assert.equal(
    ok({ trace: [[40_000, 3]], typedLength: 3, elapsedMs: 10_000 }).ok,
    false,
  );
});

test("borrar también es parte de la traza y no la rompe", () => {
  const trace = [
    [300, 1],
    [600, 2],
    [900, 3],
    [1_200, 2],
    [1_500, 3],
  ];
  assert.equal(ok({ trace, typedLength: 3, elapsedMs: 2_000 }).ok, true);
});

test("puntos con forma rara o una traza gigante no cuentan", () => {
  assert.equal(ok({ trace: [[1, "a"]], typedLength: 1, elapsedMs: 2_000 }).ok, false);
  assert.equal(ok({ trace: [[1.5, 1]], typedLength: 1, elapsedMs: 2_000 }).ok, false);
  const huge = Array.from({ length: maxTracePoints(PASSAGE) + 1 }, (_, i) => [
    i,
    i % 2,
  ]);
  assert.equal(ok({ trace: huge, typedLength: 1, elapsedMs: 45_000 }).ok, false);
});
