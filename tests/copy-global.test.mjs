// La app se juega desde todo el mundo (casi todo MiniPay está en África): el
// cierre se enseña como cuenta atrás, nunca como una hora de Colombia.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("ningún texto que ve el jugador habla de la hora de Colombia", () => {
  for (const file of ["../lib/i18n/dictionary.ts", "../lib/legal.ts"]) {
    const code = readFileSync(new URL(file, import.meta.url), "utf8")
      .split("\n")
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      .join("\n");
    assert.doesNotMatch(code, /colombia|7(:00)? ?p\.? ?m/i, file);
  }
});
