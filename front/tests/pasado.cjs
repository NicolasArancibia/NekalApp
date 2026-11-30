const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");
const esp = require("../.test-build/espacio.js");
const atr = require("../.test-build/atrasadas.js");
const tiempo = require("../.test-build/acomodo/tiempo.js");

// V2/I: «como un calendario normal», lo que ya pasó, pasó. Con las atrasadas
// apagadas no hay lista, ni pregunta de Neka, y lo pasado sale del círculo.
const now = new Date(2026, 10, 2, 10, 10).getTime();
const dia = (n, h = 9) => new Date(2026, 10, 2 + n, h, 0).toISOString();
const viejo = "2026-09-01T00:00:00.000Z";
const cosa = (id, fields = {}) => ({
  ...m.newItem(),
  id,
  title: id,
  startDate: "2026-09-01",
  createdAt: viejo,
  updatedAt: viejo,
  ...fields,
});
const con = (...items) => ({ ...m.emptyData(), items });

test("atrasadas apagadas: no hay lista ni pregunta, aunque haya cosas viejas", () => {
  const d = con(cosa("vieja", { dueAt: dia(-9), priority: "urgente" }));
  assert.deepEqual(esp.atrasadas(d, now, false), []);
  assert.equal(atr.siguientePregunta(d, now, {}, false), null);
  assert.equal(esp.atrasadas(d, now, true).length, 1);
});
test("enVentana apagada: ayer ya no entra; hoy y mañana sí", () => {
  assert.equal(esp.enVentana(cosa("ayer", { scheduledAt: dia(-1) }), "semana", now, false), false);
  assert.equal(esp.enVentana(cosa("hoy", { scheduledAt: dia(0, 20) }), "semana", now, false), true);
  assert.equal(esp.enVentana(cosa("man", { scheduledAt: dia(1) }), "semana", now, false), true);
  assert.equal(esp.enVentana(cosa("ayer", { scheduledAt: dia(-1) }), "semana", now, true), true);
});
test("la app trae las atrasadas apagadas y las mesas ocultas", () => {
  const src = require("node:fs").readFileSync(
    require("node:path").join(__dirname, "../src/utils/vistasActivas.ts"),
    "utf8",
  );
  assert.match(src, /ATRASADAS_ACTIVAS = false/);
  assert.match(src, /MESAS_ACTIVAS = false/);
});
