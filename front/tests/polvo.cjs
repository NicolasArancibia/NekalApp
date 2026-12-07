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
    at: en(12, 9),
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
  const vieja = cosa({
    id: "v",
    scheduledAt: en(10, 9),
    createdAt: en(12, 12),
  });
  const delMismoDia = cosa({
    id: "m",
    scheduledAt: en(12, 9),
    createdAt: en(12, 8),
  });
  assert.equal(pv.totalPolvo(pv.ganarPolvo(conCosas(vieja), now)), 0);
  assert.equal(pv.totalPolvo(pv.ganarPolvo(conCosas(delMismoDia), now)), 3);
});
test("polvo: lo que llegó antes de INICIO_POLVO no paga", () => {
  const d = conCosas(
    cosa({
      id: "x",
      scheduledAt: en(1, 9, 0, 2026, 11),
      createdAt: en(20, 9, 0, 2026, 10),
    }),
  );
  assert.equal(pv.totalPolvo(pv.ganarPolvo(d, now)), 0);
});
test("polvo: el día es el día local (23:50 de hoy paga, 00:10 de mañana no)", () => {
  const tarde = cosa({ id: "t", scheduledAt: en(12, 23, 50) });
  const manana = cosa({ id: "u", scheduledAt: en(13, 0, 10) });
  assert.deepEqual(
    pv.pendientesDePolvo(conCosas(tarde, manana), now).map((i) => i.id),
    ["t"],
  );
});
test("polvo: si se borra antes de llegar no paga; si se borra después, el polvo se queda", () => {
  const borrada = cosa({ id: "b", deletedAt: en(11, 9) });
  assert.equal(pv.totalPolvo(pv.ganarPolvo(conCosas(borrada), now)), 0);
  const pagada = pv.ganarPolvo(conCosas(cosa({ id: "c" })), now);
  const luego = {
    ...pagada,
    items: [{ ...pagada.items[0], deletedAt: en(13, 9) }],
  };
  assert.equal(pv.totalPolvo(luego), 3);
});
test("polvo: cambiar la fecha después de pagar no paga otra vez", () => {
  const pagada = pv.ganarPolvo(conCosas(cosa({ id: "d" })), now);
  const movida = {
    ...pagada,
    items: [{ ...pagada.items[0], scheduledAt: en(11, 9) }],
  };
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
      {
        key: "z:budget",
        itemId: "z",
        points: 40,
        at: en(1),
        reason: "Presupuesto (no suma)",
      },
      {
        key: "k1",
        itemId: "z",
        points: 50,
        at: en(2),
        reason: "Ítem completado",
      },
      {
        key: "z:polvo",
        itemId: "z",
        points: 3,
        at: en(3),
        reason: "Polvo estelar",
      },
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

// ——— Racha y polvo de la semana (V2/J, tarea 4) ———
const polvoDelDia = (dia) => ({
  key: `r${dia}:polvo`,
  itemId: `r${dia}`,
  points: 3,
  at: en(dia, 10),
  reason: "Polvo estelar",
});
const conPolvoLosDias = (...dias) => ({
  ...m.emptyData(),
  rewards: dias.map(polvoDelDia),
});

test("polvo: la racha cuenta días seguidos con polvo y hoy sin polvo no la corta", () => {
  const d = conPolvoLosDias(9, 10, 11); // hoy es el 12 y todavía no hay
  assert.deepEqual(pv.rachaDePolvo(d, now), {
    racha: 3,
    record: 3,
    hoySuma: false,
  });
  const conHoy = conPolvoLosDias(9, 10, 11, 12);
  assert.deepEqual(pv.rachaDePolvo(conHoy, now), {
    racha: 4,
    record: 4,
    hoySuma: true,
  });
});
test("polvo: un día sin polvo corta la racha y el record guarda la mejor", () => {
  const d = conPolvoLosDias(1, 2, 3, 4, 11, 12);
  assert.deepEqual(pv.rachaDePolvo(d, now), {
    racha: 2,
    record: 4,
    hoySuma: true,
  });
});
test("polvo: sin polvo no hay racha", () => {
  assert.deepEqual(pv.rachaDePolvo(m.emptyData(), now), {
    racha: 0,
    record: 0,
    hoySuma: false,
  });
});
test("polvo: el polvo de la semana cuenta desde el lunes", () => {
  // Hoy es domingo 12; el lunes de esta semana fue el 6. El 5 es de la semana anterior.
  assert.equal(pv.polvoSemana(conPolvoLosDias(5, 6, 12), now), 6);
});
test("polvo: cosasComidas cuenta solo las recompensas de polvo", () => {
  const d = {
    ...conPolvoLosDias(9, 10),
    rewards: [
      ...conPolvoLosDias(9, 10).rewards,
      {
        key: "x:budget",
        itemId: "x",
        points: 5,
        at: en(1),
        reason: "Presupuesto (no suma)",
      },
    ],
  };
  assert.equal(pv.cosasComidas(d), 2);
});

// ——— Cuándo se paga (V2/J, tarea 6) ———
test("polvo: no se paga mientras se espera a la nube", () => {
  const nube = require("../.test-build/estadosNube.js");
  assert.equal(pv.puedeGanarPolvo(nube.CONECTANDO, true), false);
  assert.equal(pv.puedeGanarPolvo(nube.SINCRONIZANDO, true), false);
  assert.equal(pv.puedeGanarPolvo("Al día", true), true);
  assert.equal(pv.puedeGanarPolvo("Modo local", true), true);
  assert.equal(pv.puedeGanarPolvo("Al día", false), false);
});

// ——— Arreglos de la revisión final (V2/J) ———
test("polvo: la racha cuenta el día de la cosa, no el día en que se pagó", () => {
  // Cosas de los días 10, 11 y 12; la app se abre solo el 12.
  const d = pv.ganarPolvo(
    conCosas(
      cosa({ id: "x10", scheduledAt: en(10, 9) }),
      cosa({ id: "x11", scheduledAt: en(11, 9) }),
      cosa({ id: "x12", scheduledAt: en(12, 9) }),
    ),
    now,
  );
  assert.deepEqual(pv.rachaDePolvo(d, now), {
    racha: 3,
    record: 3,
    hoySuma: true,
  });
});
test("polvo: el polvo de la semana cuenta el día de la cosa, no el día en que se pagó", () => {
  // El domingo 5 es de la semana anterior aunque se pague hoy.
  const d = pv.ganarPolvo(
    conCosas(
      cosa({ id: "dom", scheduledAt: en(5, 9) }),
      cosa({ id: "hoy", scheduledAt: en(12, 9) }),
    ),
    now,
  );
  assert.equal(pv.polvoSemana(d, now), 3);
});
test("polvo: pagar polvo y cobrar puntos por hecho (versión vieja) no choca al sincronizar", () => {
  const t = cosa({ id: "q" });
  const base = conCosas(t);
  // La nube ya tiene el polvo; otro dispositivo completa y cobra por hecho.
  const hecho = m.saveItem(base, { ...t, status: "completado" }, now, true);
  const r1 = sm.mergeOperation(
    sm.recordsOf(pv.ganarPolvo(base, now)),
    sm.operation(base, hecho),
  );
  assert.deepEqual(r1.conflicts, []);
  const u1 = sm.dataOf(r1.records);
  assert.equal(pv.totalPolvo(u1), 3);
  assert.ok(m.totalPoints(u1) > 3);
  // Al revés: la nube tiene lo cobrado por hecho y otro dispositivo paga el polvo.
  const r2 = sm.mergeOperation(
    sm.recordsOf(hecho),
    sm.operation(base, pv.ganarPolvo(base, now)),
  );
  assert.deepEqual(r2.conflicts, []);
  const u2 = sm.dataOf(r2.records);
  assert.equal(pv.totalPolvo(u2), 3);
  assert.ok(m.totalPoints(u2) > 3);
});

// ——— Tope diario (7/12): crear 50 eventos no sube de nivel sin hacer nada ———
test("polvo: paga hasta 10 cosas por día (30 de polvo); el resto se come con 0", () => {
  const muchas = Array.from({ length: 12 }, (_, k) =>
    cosa({ id: `m${k}`, scheduledAt: en(12, 8, k) }),
  );
  const d1 = pv.ganarPolvo(conCosas(...muchas), now);
  assert.equal(pv.TOPE_POLVO_DIA, 10);
  assert.equal(pv.totalPolvo(d1), 30);
  assert.equal(pv.cosasComidas(d1), 12);
  assert.deepEqual(pv.pendientesDePolvo(d1, now), []);
  // Una más el mismo día, después: ya no suma.
  const otra = cosa({ id: "otra", scheduledAt: en(12, 17) });
  const d2 = pv.ganarPolvo({ ...d1, items: [...d1.items, otra] }, now);
  assert.equal(pv.totalPolvo(d2), 30);
  // Otro día tiene su propio tope.
  const ayer = cosa({ id: "ayer", scheduledAt: en(11, 9) });
  const d3 = pv.ganarPolvo({ ...d2, items: [...d2.items, ayer] }, now);
  assert.equal(pv.totalPolvo(d3), 33);
});
