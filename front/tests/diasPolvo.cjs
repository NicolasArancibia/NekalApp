const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");
const d = require("../.test-build/progreso/dias.js");

const HOY = "2026-12-02";
const DIA = "2026-12-04"; // viernes
const premio = (k, day, points = 3, key = `i${k}:polvo`) => ({
  key,
  itemId: `i${k}`,
  points,
  at: new Date(`${day}T10:00:00`).toISOString(),
  reason: "",
});
const datos = (rewards) => ({ ...m.emptyData(), rewards });
const cosas = (n, day = DIA) =>
  Array.from({ length: n }, (_, k) => premio(k, day));

test("tus días en polvo: el tono sigue las cosas comidas (0, 1-2, 3-4, 5-7, 8+)", () => {
  const tono = (n) => d.historialPolvo(datos(cosas(n)), DIA, DIA)[0].tono;
  assert.deepEqual(
    [0, 1, 2, 3, 4, 5, 7, 8, 12].map(tono),
    [0, 1, 1, 2, 2, 3, 3, 4, 4],
  );
});

test("tus días en polvo: suma cosas y polvo por su día", () => {
  const [x] = d.historialPolvo(datos(cosas(2)), DIA, DIA);
  assert.equal(x.cosas, 2);
  assert.equal(x.polvo, 6);
});

test("tus días en polvo: ignora lo que no es polvo y lo de otros días", () => {
  const rewards = [
    ...cosas(1),
    premio(9, DIA, 50, "x:budget"),
    premio(8, DIA, 40, "y"),
    premio(7, "2026-11-20"),
  ];
  const [x] = d.historialPolvo(datos(rewards), DIA, DIA);
  assert.equal(x.cosas, 1);
  assert.equal(x.polvo, 3);
});

test("tus días en polvo: la semana cubre 12 semanas de lunes a hoy", () => {
  const dias = d.semanas12Polvo(datos([]), Date.parse(`${HOY}T12:00:00`));
  assert.equal(dias[dias.length - 1].dia, HOY);
  assert.ok(dias.length > 0);
  assert.equal(
    dias.every((x) => x.tono === 0),
    true,
  );
});

test("tus días en polvo: textos", () => {
  const con = (cosasN, polvo, dia) =>
    d.textoDiaPolvo({ dia, cosas: cosasN, polvo, tono: 2 }, HOY);
  assert.equal(con(3, 9, HOY), "Hoy · 3 cosas · 9 de polvo");
  assert.equal(con(1, 3, DIA), "viernes 4 de dic · 1 cosa · 3 de polvo");
  assert.equal(con(0, 0, HOY), "Hoy · sin polvo todavía");
  assert.equal(con(0, 0, DIA), "Sin polvo");
});
