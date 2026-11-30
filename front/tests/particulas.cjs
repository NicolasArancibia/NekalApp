const { test } = require("node:test");
const assert = require("node:assert/strict");
const pa = require("../.test-build/acomodo/particulas.js");

// Un «azar» fijo para que las pruebas no dependan de la suerte.
const fijo = (v) => () => v;
const g = { c: 150, lado: 300, centro: 21 };
const dist = ([x, y]) => Math.hypot(x - g.c, y - g.c);

test("partículas: una normal dura entre 2,5 y 3,7 s y gira hacia un lado", () => {
  const a = pa.nuevaParticula(fijo(0), false);
  const b = pa.nuevaParticula(fijo(0.999), false);
  assert.equal(a.huevo, false);
  assert.ok(a.dur >= 2500 && b.dur <= 3700 + 1e-6);
  assert.ok(Math.abs(a.sweep) >= 1.1 && Math.abs(b.sweep) <= 1.7 + 1e-6);
  assert.ok(a.tam >= 0.9 && b.tam <= 1.7 + 1e-6);
});
test("partículas: el easter egg dura 4,8 s y gira .85 rad", () => {
  const h = pa.nuevaParticula(fijo(0.3), true);
  assert.equal(h.huevo, true);
  assert.equal(h.dur, 4800);
  assert.equal(Math.abs(h.sweep), 0.85);
});
test("partículas: parten fuera de los anillos y caen al centro", () => {
  for (const huevo of [false, true]) {
    const p = pa.nuevaParticula(fijo(0.4), huevo);
    const r = [0, 0.25, 0.5, 0.75, 1].map((u) => dist(pa.posicion(p, u, g)));
    assert.ok(Math.abs(r[0] - g.lado * (huevo ? 0.72 : 0.66)) < 1e-6);
    assert.ok(Math.abs(r[4] - g.centro * 0.6) < 1e-6);
    for (let i = 1; i < r.length; i++) assert.ok(r[i] < r[i - 1], "se acerca");
  }
});
test("partículas: aparecen y desaparecen suave", () => {
  assert.equal(pa.visibilidad(0), 0);
  assert.equal(pa.visibilidad(0.5), 1);
  assert.ok(pa.visibilidad(1) < 0.05);
});
test("partículas: la espera entre una y otra está en su rango", () => {
  assert.equal(pa.esperaParticula(fijo(0)), 800);
  assert.equal(pa.esperaParticula(fijo(1)), 2400);
  assert.equal(pa.esperaHuevo(fijo(0)), 50000);
  assert.equal(pa.esperaHuevo(fijo(1)), 100000);
  assert.equal(pa.MAX_PARTICULAS, 9);
});
