const { test } = require("node:test");
const assert = require("node:assert/strict");
const ce = require("../.test-build/acomodo/centro.js");

// El centro se mueve (I4, maqueta 10): el polvo cae en espiral hacia el agujero
// y la esfera de puntos gira. Aquí solo la matemática, sin pantalla.
const rHoy = 47;
const r = 23;

test("polvoEn: nunca sale del anillo de hoy ni entra al agujero", () => {
  for (let i = 0; i < ce.POLVO_N; i++)
    for (let t = 0; t < ce.VUELTA_POLVO_MS; t += 250) {
      const p = ce.polvoEn(i, t, rHoy, r);
      const d = Math.hypot(p.dx, p.dy / 0.92);
      assert.ok(d <= rHoy * 1.08 + 1e-6, "afuera " + d);
      assert.ok(d >= r * 0.9 - 1e-6, "adentro " + d);
    }
});
test("polvoEn: se mueve con el tiempo", () => {
  const a = ce.polvoEn(3, 1000, rHoy, r);
  const b = ce.polvoEn(3, 1600, rHoy, r);
  assert.ok(Math.hypot(a.dx - b.dx, a.dy - b.dy) > 1);
});
test("polvoEn: se repite cada vuelta", () => {
  const a = ce.polvoEn(5, 2000, rHoy, r);
  const b = ce.polvoEn(5, 2000 + ce.VUELTA_POLVO_MS, rHoy, r);
  assert.ok(Math.abs(a.dx - b.dx) < 1e-6 && Math.abs(a.dy - b.dy) < 1e-6);
});
test("polvoEn: la opacidad va de 0 a 0,85", () => {
  for (let t = 0; t < ce.VUELTA_POLVO_MS; t += 300) {
    const o = ce.polvoEn(0, t, rHoy, r).opacidad;
    assert.ok(o >= 0 && o <= 0.85 + 1e-9);
  }
});
test("polvoEn: cada partícula parte en otro punto", () => {
  const a = ce.polvoEn(0, 500, rHoy, r);
  const b = ce.polvoEn(1, 500, rHoy, r);
  assert.ok(a.dx !== b.dx || a.dy !== b.dy);
});

test("puntoEsfera: queda dentro del círculo y f entre 0 y 1", () => {
  for (let i = 0; i < 120; i++) {
    const p = ce.puntoEsfera(i, 120, 1.3);
    assert.ok(Math.hypot(p.x, p.y) <= 1 + 1e-9);
    assert.ok(p.f >= 0 && p.f <= 1);
  }
});
test("puntoEsfera: al girar cambia de lugar y a una vuelta vuelve", () => {
  const a = ce.puntoEsfera(10, 120, 0.4);
  const b = ce.puntoEsfera(10, 120, 0.9);
  assert.ok(Math.hypot(a.x - b.x, a.f - b.f) > 0.01);
  const c = ce.puntoEsfera(10, 120, 0.4 + 2 * Math.PI);
  assert.ok(Math.abs(a.x - c.x) < 1e-9 && Math.abs(a.f - c.f) < 1e-9);
});
test("anguloEsfera: crece con el tiempo y es fijo para un mismo instante", () => {
  assert.ok(ce.anguloEsfera(2000) > ce.anguloEsfera(1000));
  assert.equal(ce.anguloEsfera(1234), ce.anguloEsfera(1234));
});
