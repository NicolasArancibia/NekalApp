const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");

// Domingo 12 de mayo de 2030, 18:00 local.
const now = new Date(2030, 4, 12, 18, 0).getTime();
const item = (fields = {}) => ({ ...m.newItem(), title: "Cosa", ...fields });

test("saveItem: completar una cosa no paga con pagarPorHecho=false", () => {
  const t = item({ id: "t" });
  const d0 = m.saveItem(m.emptyData(), t, now, false);
  const d1 = m.saveItem(d0, { ...t, status: "completado" }, now, false);
  assert.deepEqual(d1.rewards, []);
  assert.equal(m.totalPoints(d1), 0);
});
test("saveItem: con pagarPorHecho=true paga como antes", () => {
  const t = item({ id: "t" });
  const d0 = m.saveItem(m.emptyData(), t, now, true);
  const d1 = m.saveItem(d0, { ...t, status: "completado" }, now, true);
  assert.ok(m.totalPoints(d1) > 0);
});
