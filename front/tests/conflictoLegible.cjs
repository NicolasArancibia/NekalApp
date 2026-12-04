const { test } = require("node:test");
const assert = require("node:assert/strict");
const { diferencias: d } = require("../.test-build/conflictoLegible.js");
const base = {
  id: "a",
  title: "Estudiar",
  description: "",
  scheduledAt: "2026-12-03T15:00:00",
  duration: 30,
  status: "pendiente",
};
test("conflicto: cambio de título", () =>
  assert.deepEqual(d(base, { ...base, title: "Repasar" }), [
    { campo: "Título", local: "Estudiar", remoto: "Repasar" },
  ]));
test("conflicto: cambio de hora con formato legible", () =>
  assert.deepEqual(d(base, { ...base, scheduledAt: "2026-12-04T09:05:00" }), [
    {
      campo: "Fecha y hora",
      local: "jue 3 dic, 15:00",
      remoto: "vie 4 dic, 09:05",
    },
  ]));
test("conflicto: eliminado en un lado", () => {
  assert.deepEqual(d(base, undefined), [
    { campo: "Elemento", local: "Existe: Estudiar", remoto: "Eliminado" },
  ]);
  assert.equal(d(undefined, base)[0].local, "Eliminado");
});
test("conflicto: campos técnicos ignorados", () =>
  assert.deepEqual(
    d(base, {
      ...base,
      id: "b",
      updatedAt: "x",
      x: 1,
      y: 2,
      order: 3,
      copias: [1],
    }),
    [],
  ));
test("conflicto: estado y duración", () =>
  assert.deepEqual(d(base, { ...base, status: "completado", duration: 45 }), [
    { campo: "Duración", local: "30 min", remoto: "45 min" },
    { campo: "Estado", local: "pendiente", remoto: "completado" },
  ]));
test("conflicto: el área de una mesa se ve (antes parecía «algo interno»)", () => {
  const casa = { id: "demo-casa", name: "Casa", color: "#948BA6" };
  assert.deepEqual(d(casa, { ...casa, area: "hogar" }), [
    { campo: "Área", local: "Sin área", remoto: "hogar" },
  ]);
});
