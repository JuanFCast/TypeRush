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
  SPLASH_START_MIN_MS,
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
    "addEventListener", "requestAnimationFrame", "setTimeout", "performance",
    SEASON_INIT_SCRIPT,
  )(
    { documentElement: root, readyState: "loading" },
    { search: query }, localStorage, sessionStorage, FakeDate,
    () => {}, () => {}, () => {}, { now: () => 0 },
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

// Videos del iPhone de Juan (2026-12-18): MiniPay tapa la app con su pantalla de
// carga ~1,7 s desde que se abre, aunque la página ya haya cargado. Con solo
// esperar al `load`, el gorro caía escondido detrás.
function runTimeline({ loadAt }) {
  const root = { dataset: {} };
  const listeners = {};
  const timers = [];
  let now = 0;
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
    "addEventListener", "requestAnimationFrame", "setTimeout", "performance",
    SEASON_INIT_SCRIPT,
  )(
    { documentElement: root, readyState: "interactive" },
    { search: "" }, store(), store(), FakeDate,
    (type, fn) => { listeners[type] = fn; },
    () => {},
    (fn, ms) => timers.push({ fn, at: now + ms }),
    { now: () => now },
  );
  /** Avanza el reloj hasta `t`, disparando lo que toque; devuelve el estado. */
  const until = (t) => {
    for (;;) {
      const due = timers
        .filter((x) => !x.done && x.at <= t)
        .sort((a, b) => a.at - b.at)[0];
      if (!due) break;
      now = due.at;
      due.done = true;
      due.fn();
    }
    now = t;
    return root.dataset.splash;
  };
  const load = () => {
    until(loadAt);
    listeners.load();
  };
  return { root, until, load };
}

test("la entrada no se anima mientras MiniPay tapa la app, aunque la página ya cargó", () => {
  const r = runTimeline({ loadAt: 600 });
  assert.equal(r.root.dataset.splash, "1"); // se ve, quieta
  r.load();
  assert.equal(r.until(SPLASH_START_MIN_MS - 1), "1", "a los 1,999 s sigue quieta");
  assert.equal(r.until(SPLASH_START_MIN_MS), "run", "a los 2 s arranca");
  assert.equal(r.until(SPLASH_START_MIN_MS + SPLASH_MS - 300), "out");
});

test("si la página carga tarde, arranca poco después del load", () => {
  const r = runTimeline({ loadAt: 3000 });
  assert.equal(r.until(2999), "1", "sin load no arranca aunque pasen los 2 s");
  r.load();
  assert.equal(r.until(3000 + SPLASH_START_AFTER_LOAD_MS - 1), "1");
  assert.equal(r.until(3000 + SPLASH_START_AFTER_LOAD_MS), "run");
});

test("si el load nunca llega, arranca igual al tope", () => {
  const r = runTimeline({ loadAt: Infinity });
  assert.equal(r.until(SPLASH_START_CAP_MS - 1), "1");
  assert.equal(r.until(SPLASH_START_CAP_MS), "run");
});
