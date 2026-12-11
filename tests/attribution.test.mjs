// Etiqueta de atribución de Celo (ERC-8021) en las transacciones del jugador.
//
//   npm test
//
// Importa la lógica REAL de `lib/attribution.ts` y decodifica el resultado con
// el propio SDK de Celo (`fromDataSuffix`), que es lo que harán sus indexadores.
// Se usa el código de pruebas de la guía (`celo_test1234`), nunca el real.

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fromDataSuffix } from "@celo/attribution-tags";
import { suffixFor, withAttributionData } from "../lib/attribution.ts";

const APPROVE = "0x095ea7b3" + "00".repeat(64);

test("un código válido produce un sufijo que el SDK de Celo decodifica", () => {
  const suffix = suffixFor("celo_test1234");
  assert.ok(suffix?.startsWith("0x"));
  const decoded = fromDataSuffix(withAttributionData(APPROVE, suffix));
  assert.deepEqual(decoded?.codes, ["celo_test1234"]);
});

test("la etiqueta va DESPUÉS del calldata y no lo altera", () => {
  const suffix = suffixFor("celo_test1234");
  const tagged = withAttributionData(APPROVE, suffix);
  assert.ok(tagged.startsWith(APPROVE));
  assert.equal(tagged.length, APPROVE.length + suffix.length - 2);
});

test("sin código, o con uno inválido, no se etiqueta (y se juega igual)", () => {
  for (const bad of [undefined, null, "", "   ", "Celo_Mayus", "con espacio", "a,b", "x".repeat(33)]) {
    assert.equal(suffixFor(bad), undefined, String(bad));
  }
  assert.equal(withAttributionData(APPROVE, undefined), APPROVE);
});

test("los espacios alrededor del código (copiado del correo) se ignoran", () => {
  assert.equal(suffixFor("  celo_test1234\n"), suffixFor("celo_test1234"));
});

test("approve, play y el claim de V2 llevan la etiqueta", () => {
  const play = readFileSync(new URL("../lib/playV3.ts", import.meta.url), "utf8");
  assert.equal(play.match(/dataSuffix: attributionSuffix\(\)/g)?.length, 2);
  const v2 = readFileSync(new URL("../lib/gameV2.ts", import.meta.url), "utf8");
  assert.match(v2, /withAttributionData\(claimData\)/);
});

test("el código real no está escrito en el repositorio", () => {
  const src = readFileSync(new URL("../lib/attribution.ts", import.meta.url), "utf8");
  assert.doesNotMatch(src, /["'`]celo_[a-z0-9]+["'`]/);
});
