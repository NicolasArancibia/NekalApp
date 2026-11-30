const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");
const ti = require("../.test-build/acomodo/tiempo.js");

// I4 (maqueta 11): el selector de tiempo decide dónde se ve cada punto.
// Hoy: el anillo de hoy crece. Todo: escala progresiva, lo lejano no se amontona.
// Lunes 2 de noviembre de 2026, 10:10.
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

test("radiosPara: en «hoy» el anillo de hoy crece y mañana y la banda se juntan con él", () => {
  const h = ti.radiosPara(300, "hoy");
  const s = ti.radiosPara(300, "semana");
  assert.ok(h.hoy > s.hoy * 1.5);
  assert.equal(h.manana, h.hoy);
  assert.equal(h.ventanaDesde, h.hoy);
  assert.equal(h.ventanaHasta, h.hoy);
  assert.ok(h.hoy < h.sinFecha);
});
test("radiosPara: semana, 2 semanas y todo usan los mismos anillos", () => {
  const s = ti.radiosPara(300, "semana");
  assert.deepEqual(ti.radiosPara(300, "2semanas"), s);
  assert.deepEqual(ti.radiosPara(300, "todo"), s);
  assert.deepEqual(ti.radiosPara(300), s);
});
test("anillosVisibles: en «hoy» se apagan mañana y la banda", () => {
  assert.deepEqual(ti.anillosVisibles("hoy"), {
    manana: false,
    ventana: false,
  });
  for (const v of ["semana", "2semanas", "todo"])
    assert.deepEqual(ti.anillosVisibles(v), { manana: true, ventana: true });
});

test("escalaBanda: semana llega al borde el día 6 y 2 semanas el día 13", () => {
  assert.equal(ti.escalaBanda(2, "semana"), 0);
  assert.equal(ti.escalaBanda(6, "semana"), 1);
  assert.equal(ti.escalaBanda(2, "2semanas"), 0);
  assert.equal(ti.escalaBanda(13, "2semanas"), 1);
  assert.equal(ti.escalaBanda(40, "semana"), 1);
});
test("escalaBanda (todo): 14 días ocupan el 60 %, 180 días el borde, y siempre crece", () => {
  assert.equal(ti.escalaBanda(2, "todo"), 0);
  assert.ok(Math.abs(ti.escalaBanda(14, "todo") - 0.6) < 1e-9);
  assert.ok(Math.abs(ti.escalaBanda(180, "todo") - 1) < 1e-9);
  assert.equal(ti.escalaBanda(400, "todo"), 1);
  let ant = -1;
  for (const d of [2, 5, 10, 14, 15, 20, 31, 45, 60, 90, 120, 179, 180]) {
    const t = ti.escalaBanda(d, "todo");
    assert.ok(t > ant, "d=" + d);
    ant = t;
  }
});
test("diasEnBanda: es la inversa de escalaBanda (a un día)", () => {
  for (const v of ["semana", "2semanas", "todo"])
    for (const d of [2, 3, 5, 6, 9, 13, 20, 45, 100, 180]) {
      const tope = v === "semana" ? 6 : v === "2semanas" ? 13 : 180;
      if (d > tope) continue;
      const vuelta = ti.diasEnBanda(ti.escalaBanda(d, v), v);
      assert.ok(Math.abs(vuelta - d) <= 1, v + " " + d + " -> " + vuelta);
    }
});

test("acomodoTiempo (todo): lo lejano no se amontona en el borde", () => {
  const d = con(
    cosa("a", { scheduledAt: dia(31) }),
    cosa("b", { scheduledAt: dia(60) }),
    cosa("c", { scheduledAt: dia(120) }),
  );
  const r = ti.acomodoTiempo(d, "todo", now, 300);
  const dist = (id) => {
    const n = r.nodos.find((x) => x.id === id);
    return Math.hypot(n.x - 150, n.y - 150);
  };
  assert.ok(dist("a") < dist("b") - 2, "31 y 60 distintos");
  assert.ok(dist("b") < dist("c") - 2, "60 y 120 distintos");
  assert.ok(dist("c") <= r.radios.ventanaHasta + 1e-6);
});
test("acomodoTiempo (hoy): lo de hoy va en el anillo grande y lo en curso de otro día, afuera", () => {
  const d = con(
    cosa("hoy", { scheduledAt: dia(0, 11) }),
    cosa("manana", { scheduledAt: dia(1) }),
    cosa("curso", { scheduledAt: dia(3), status: "en curso" }),
  );
  const r = ti.acomodoTiempo(d, "hoy", now, 300);
  const por = Object.fromEntries(r.nodos.map((n) => [n.id, n]));
  assert.equal(por.hoy.anillo, "hoy");
  assert.equal(por.manana, undefined);
  assert.equal(por.curso.anillo, "sinFecha");
  const dist = (n) => Math.hypot(n.x - 150, n.y - 150);
  assert.ok(Math.abs(dist(por.hoy) - r.radios.hoy) < 1);
});
test("diaDesdeRadio: en «hoy» solo hay hoy o sin fecha; en «todo» la banda es progresiva", () => {
  const h = ti.radiosPara(300, "hoy");
  assert.equal(ti.diaDesdeRadio(h.hoy, h, "hoy", now), "2026-11-02");
  assert.equal(ti.diaDesdeRadio(h.sinFecha, h, "hoy", now), "");
  const s = ti.radiosPara(300, "todo");
  const medio = (s.ventanaDesde + s.ventanaHasta) / 2;
  const d1 = ti.diaDesdeRadio(medio, s, "todo", now);
  const d2 = ti.diaDesdeRadio(s.ventanaHasta, s, "todo", now);
  assert.ok(d1 < d2, "más lejos, más tarde");
  assert.equal(d2, m.localDay(new Date(2026, 10, 2 + 180)));
});
