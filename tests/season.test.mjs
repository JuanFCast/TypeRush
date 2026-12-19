// Modo navidad: las fechas, y que el script del <head> —que repite la regla en
// una línea— no se separe de `isChristmas()`.
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  SEASON_INIT_SCRIPT,
  SEASON_KEY,
  SPLASH_KEY,
  SPLASH_MS,
  SPLASH_START_AFTER_LOAD_MS,
  SPLASH_START_CAP_MS,
  inChristmasWindow,
} from "../lib/season.ts";

const DAYS = [
  [new Date(2026, 10, 30, 23, 59), false],
  [new Date(2026, 11, 1, 0, 0), true],
  [new Date(2026, 11, 31), true],
  [new Date(2027, 0, 10, 23, 59), true],
  [new Date(2027, 0, 11, 0, 0), false],
  [new Date(2027, 5, 15), false],
];

/** Corre el script del <head> con un navegador de mentira y mira qué enciende. */
function runHead({ date, pref = null, query = "", seen = false }) {
  const root = { dataset: {} };
  const store = (init) => {
    const m = new Map(init);
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  };
  const localStorage = store(pref ? [[SEASON_KEY, pref]] : []);
  const sessionStorage = store(seen ? [[SPLASH_KEY, "1"]] : []);
  class FakeDate extends Date {
    constructor() {
      super(date);
    }
  }
  new Function(
    "document", "location", "localStorage", "sessionStorage", "Date",
    "addEventListener", "requestAnimationFrame", "setTimeout",
    SEASON_INIT_SCRIPT,
  )(
    { documentElement: root, readyState: "loading" },
    { search: query }, localStorage, sessionStorage, FakeDate,
    () => {}, () => {}, () => {},
  );
  return { ...root.dataset, saved: localStorage.getItem(SEASON_KEY) };
}

test("del 1 de diciembre al 10 de enero, y se apaga sola el 11", () => {
  for (const [date, on] of DAYS) {
    assert.equal(inChristmasWindow(date), on, String(date));
    assert.equal(runHead({ date }).season === "navidad", on, `head ${date}`);
  }
});

test("la preferencia del jugador manda sobre la fecha", () => {
  assert.equal(runHead({ date: DAYS[2][0], pref: "off" }).season, undefined);
  assert.equal(runHead({ date: DAYS[5][0], pref: "on" }).season, "navidad");
});

test("?navidad= la fuerza y queda guardado", () => {
  const r = runHead({ date: DAYS[5][0], query: "?navidad=1" });
  assert.equal(r.season, "navidad");
  assert.equal(r.saved, "on");
});

test("la entrada sale una sola vez por sesión", () => {
  assert.equal(runHead({ date: DAYS[2][0] }).splash, "1");
  assert.equal(runHead({ date: DAYS[2][0], seen: true }).splash, undefined);
});

// Video del teléfono de Juan (2026-12-18): MiniPay tapa la app con su pantalla de
// carga hasta que la página termina de cargar, y la animación corría escondida
// detrás. Ahora espera al `load`.
test("la animación de la entrada no arranca hasta que la página terminó de cargar", () => {
  const root = { dataset: {} };
  const listeners = {};
  const timers = [];
  const store = () => {
    const m = new Map();
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) };
  };
  class FakeDate extends Date {
    constructor() {
      super(DAYS[2][0]);
    }
  }
  new Function(
    "document", "location", "localStorage", "sessionStorage", "Date",
    "addEventListener", "requestAnimationFrame", "setTimeout",
    SEASON_INIT_SCRIPT,
  )(
    { documentElement: root, readyState: "interactive" },
    { search: "" }, store(), store(), FakeDate,
    (type, fn) => { listeners[type] = fn; },
    () => {},
    (fn, ms) => timers.push({ fn, ms }),
  );
  // Antes del load: se ve, pero quieta.
  assert.equal(root.dataset.splash, "1");
  assert.equal(typeof listeners.load, "function");
  // El tope corre desde ya; los demás temporizadores aún no existen.
  assert.deepEqual(timers.map((t) => t.ms), [SPLASH_START_CAP_MS]);

  listeners.load();
  const start = timers.find((t) => t.ms === SPLASH_START_AFTER_LOAD_MS);
  assert.ok(start, "arranca un poco después del load");
  start.fn();
  assert.equal(root.dataset.splash, "run");

  // Si el tope llega después, no la reinicia.
  timers[0].fn();
  assert.equal(root.dataset.splash, "run");

  // Y se va a los SPLASH_MS de haber arrancado.
  const end = timers.find((t) => t.ms === SPLASH_MS - 300);
  assert.ok(end);
  end.fn();
  assert.equal(root.dataset.splash, "out");
});
