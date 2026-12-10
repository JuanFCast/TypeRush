// Pedir nombre antes de jugar (modelo de Avíspate).
//
//   npm test
//
// Se importa el módulo REAL (`lib/aliasGate.ts`).

import test from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

// `lib/aliasGate.ts` importa `./alias` sin extensión, como todo `lib/`; el
// resolutor de Node no la completa. Mismo gancho que usa `scripts/settle-v3.mjs`.
register("../scripts/_ts-resolve.mjs", import.meta.url);
const { initialDraft, nameVerdict, needsNameBeforePlay, statusFromResponse } =
  await import("../lib/aliasGate.ts");

test("solo se pide nombre cuando se sabe que la wallet no tiene", () => {
  assert.equal(needsNameBeforePlay({ kind: "none" }), true);
  assert.equal(needsNameBeforePlay({ kind: "has", alias: "Juan" }), false);
  // Mientras se pregunta, o si la consulta falló, NO se bloquea el juego.
  assert.equal(needsNameBeforePlay({ kind: "unknown" }), false);
  assert.equal(needsNameBeforePlay({ kind: "unreadable" }), false);
});

test("lee la respuesta del servidor", () => {
  assert.deepEqual(statusFromResponse(true, { alias: "Juan" }), { kind: "has", alias: "Juan" });
  assert.deepEqual(statusFromResponse(true, { alias: null }), { kind: "none" });
  assert.deepEqual(statusFromResponse(true, {}), { kind: "none" });
  assert.deepEqual(statusFromResponse(false, { alias: "Juan" }), { kind: "unreadable" });
  assert.deepEqual(statusFromResponse(true, null), { kind: "unreadable" });
});

test("un alias con forma de dirección cuenta como no tener nombre", () => {
  assert.deepEqual(statusFromResponse(true, { alias: "0x12ab…cd34" }), { kind: "none" });
});

test("precarga el nombre local solo si sirve", () => {
  assert.equal(initialDraft("Lucía"), "Lucía");
  assert.equal(initialDraft("Player"), "");
  assert.equal(initialDraft("0x1234…abcd"), "");
  assert.equal(initialDraft("a"), "");
  assert.equal(initialDraft("no!válido"), "");
  assert.equal(initialDraft(null), "");
});

test("veredicto del nombre: reglas de alias + disponibilidad", () => {
  assert.deepEqual(nameVerdict("  Rayo  Veloz ", true), { ok: true, value: "Rayo Veloz" });
  assert.deepEqual(nameVerdict("x", true), { ok: false, error: "alias_too_short" });
  assert.deepEqual(nameVerdict("hola!", true), { ok: false, error: "alias_chars" });
  assert.deepEqual(nameVerdict("Rayo", false), { ok: false, error: "alias_taken" });
  // Sin poder preguntar, se deja pasar: decide el servidor al guardar.
  assert.deepEqual(nameVerdict("Rayo", null), { ok: true, value: "Rayo" });
});
