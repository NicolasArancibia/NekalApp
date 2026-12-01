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

// ——— La regla del polvo (V2/J, tarea 2) ———
const pv = require("../.test-build/progreso/polvo.js");
const sm = require("../.test-build/syncModel.js");
const en = (d, h = 9, mi = 0, a = 2030, mes = 4) =>
  new Date(a, mes, d, h, mi).toISOString();
const conCosas = (...cosas) => ({ ...m.emptyData(), items: cosas });
const cosa = (fields = {}) => ({
  ...m.newItem(),
  type: "Tarea",
  title: "Cosa",
  scheduledAt: en(12, 9),
  createdAt: en(1, 8),
  ...fields,
});
const externo = (diaCompleto = false) => ({
  creadoEn: "fuera",
  proveedor: "google",
  cuenta: "a@b.cl",
  calendario: "c",
  idExterno: "e1",
  version: "v1",
  firma: "f1",
  diaCompleto,
  soloLectura: false,
});

test("polvo: una cosa con fecha que llegó paga 3, una sola vez", () => {
  const d1 = pv.ganarPolvo(conCosas(cosa({ id: "a" })), now);
  assert.equal(pv.totalPolvo(d1), 3);
  assert.deepEqual(d1.rewards[0], {
    key: "a:polvo",
    itemId: "a",
    points: 3,
    at: new Date(now).toISOString(),
    reason: "Polvo estelar",
  });
  const d2 = pv.ganarPolvo(d1, now + 3600000);
  assert.equal(pv.totalPolvo(d2), 3);
  assert.equal(d2, d1);
});
test("polvo: sin fecha, nota e idea no pagan", () => {
  const d = conCosas(
    cosa({ id: "s", scheduledAt: "", dueAt: "" }),
    cosa({ id: "n", type: "Nota" }),
    cosa({ id: "i", type: "Idea" }),
  );
  assert.equal(pv.totalPolvo(pv.ganarPolvo(d, now)), 0);
});
test("polvo: un evento externo paga 3", () => {
  const d = conCosas(cosa({ id: "e", type: "Evento", origen: externo() }));
  assert.equal(pv.totalPolvo(pv.ganarPolvo(d, now)), 3);
});
test("polvo: un evento de día completo no paga", () => {
  const d = conCosas(cosa({ id: "f", type: "Evento", origen: externo(true) }));
  assert.equal(pv.totalPolvo(pv.ganarPolvo(d, now)), 0);
});
test("polvo: marcar hecho no cambia nada", () => {
  const pendiente = pv.ganarPolvo(conCosas(cosa({ id: "p" })), now);
  const hecha = pv.ganarPolvo(
    conCosas(cosa({ id: "p", status: "completado" })),
    now,
  );
  assert.equal(pv.totalPolvo(pendiente), pv.totalPolvo(hecha));
  assert.equal(pv.totalPolvo(hecha), 3);
});
test("polvo: una cosa creada después de su día no paga", () => {
  const vieja = cosa({ id: "v", scheduledAt: en(10, 9), createdAt: en(12, 12) });
  const delMismoDia = cosa({ id: "m", scheduledAt: en(12, 9), createdAt: en(12, 8) });
  assert.equal(pv.totalPolvo(pv.ganarPolvo(conCosas(vieja), now)), 0);
  assert.equal(pv.totalPolvo(pv.ganarPolvo(conCosas(delMismoDia), now)), 3);
});
test("polvo: lo que llegó antes de INICIO_POLVO no paga", () => {
  const d = conCosas(
    cosa({ id: "x", scheduledAt: en(1, 9, 0, 2026, 11), createdAt: en(20, 9, 0, 2026, 10) }),
  );
  assert.equal(pv.totalPolvo(pv.ganarPolvo(d, now)), 0);
});
test("polvo: el día es el día local (23:50 de hoy paga, 00:10 de mañana no)", () => {
  const tarde = cosa({ id: "t", scheduledAt: en(12, 23, 50) });
  const manana = cosa({ id: "u", scheduledAt: en(13, 0, 10) });
  assert.deepEqual(pv.pendientesDePolvo(conCosas(tarde, manana), now).map((i) => i.id), ["t"]);
});
test("polvo: si se borra antes de llegar no paga; si se borra después, el polvo se queda", () => {
  const borrada = cosa({ id: "b", deletedAt: en(11, 9) });
  assert.equal(pv.totalPolvo(pv.ganarPolvo(conCosas(borrada), now)), 0);
  const pagada = pv.ganarPolvo(conCosas(cosa({ id: "c" })), now);
  const luego = { ...pagada, items: [{ ...pagada.items[0], deletedAt: en(13, 9) }] };
  assert.equal(pv.totalPolvo(luego), 3);
});
test("polvo: cambiar la fecha después de pagar no paga otra vez", () => {
  const pagada = pv.ganarPolvo(conCosas(cosa({ id: "d" })), now);
  const movida = { ...pagada, items: [{ ...pagada.items[0], scheduledAt: en(11, 9) }] };
  assert.equal(pv.totalPolvo(pv.ganarPolvo(movida, now)), 3);
});
test("polvo: ganarPolvo devuelve el mismo objeto si no hay nada nuevo", () => {
  const vacio = m.emptyData();
  assert.equal(pv.ganarPolvo(vacio, now), vacio);
});
test("polvo: totalPolvo no cuenta los puntos viejos ni los presupuestos", () => {
  const d = {
    ...m.emptyData(),
    rewards: [
      { key: "z:budget", itemId: "z", points: 40, at: en(1), reason: "Presupuesto (no suma)" },
      { key: "k1", itemId: "z", points: 50, at: en(2), reason: "Ítem completado" },
      { key: "z:polvo", itemId: "z", points: 3, at: en(3), reason: "Polvo estelar" },
    ],
  };
  assert.equal(pv.totalPolvo(d), 3);
});
test("polvo: dos dispositivos que pagan lo mismo no chocan al sincronizar", () => {
  const base = conCosas(cosa({ id: "s1" }));
  const a = pv.ganarPolvo(base, now);
  const b = pv.ganarPolvo(base, now + 1000);
  const r = sm.mergeOperation(sm.recordsOf(a), sm.operation(base, b));
  assert.deepEqual(r.conflicts, []);
  const unido = sm.dataOf(r.records);
  assert.equal(pv.totalPolvo(unido), 3);
});
