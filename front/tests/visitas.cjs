const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");
const vi = require("../.test-build/progreso/visitas.js");
const sm = require("../.test-build/syncModel.js");

// Racha estilo Duolingo (7/12): cuenta los días que abres Nekal; un día perdido
// por semana (lunes a domingo) lo cubre un escudo y no la corta.
// Domingo 12 de mayo de 2030, 18:00 local.
const now = new Date(2030, 4, 12, 18, 0).getTime();
const dia = (d) => `2030-05-${String(d).padStart(2, "0")}`;
const abrio = (...dias) => ({
  ...m.emptyData(),
  rewards: dias.map((d) => vi.visitaDe(dia(d))),
});

test("visitas: abrir la app anota el día una sola vez y no da polvo", () => {
  const d1 = vi.anotarVisita(m.emptyData(), now);
  assert.equal(d1.rewards.length, 1);
  assert.equal(d1.rewards[0].points, 0);
  assert.equal(d1.rewards[0].key, "2030-05-12:visita");
  assert.equal(vi.anotarVisita(d1, now + 3600000), d1);
  assert.equal(vi.visitoHoy(d1, now), true);
  assert.equal(m.totalPoints(d1), 0);
});

test("visitas: días seguidos suman; hoy sin abrir todavía no corta", () => {
  assert.deepEqual(vi.rachaDeVisitas(abrio(9, 10, 11, 12), now), {
    racha: 4,
    record: 4,
    hoySuma: true,
  });
  assert.deepEqual(vi.rachaDeVisitas(abrio(9, 10, 11), now), {
    racha: 3,
    record: 3,
    hoySuma: false,
  });
});

test("visitas: un día perdido en la semana lo cubre el escudo", () => {
  // Semana del lunes 6 al domingo 12: falta el jueves 9.
  assert.deepEqual(vi.rachaDeVisitas(abrio(6, 7, 8, 10, 11, 12), now), {
    racha: 6,
    record: 6,
    hoySuma: true,
  });
});

test("visitas: dos días perdidos en la misma semana cortan la racha", () => {
  assert.deepEqual(vi.rachaDeVisitas(abrio(6, 7, 10, 11, 12), now), {
    racha: 3,
    record: 3,
    hoySuma: true,
  });
});

test("visitas: el escudo vuelve cada lunes", () => {
  // Falta el sábado 4 (semana anterior) y el miércoles 8 (esta semana): uno por semana.
  assert.deepEqual(
    vi.rachaDeVisitas(abrio(1, 2, 3, 5, 6, 7, 9, 10, 11, 12), now),
    {
      racha: 10,
      record: 10,
      hoySuma: true,
    },
  );
});

test("visitas: sin visitas no hay racha", () => {
  assert.deepEqual(vi.rachaDeVisitas(m.emptyData(), now), {
    racha: 0,
    record: 0,
    hoySuma: false,
  });
});

test("visitas: dos dispositivos que abren el mismo mes se unen sin conflicto", () => {
  const base = m.emptyData();
  // Este dispositivo abrió el 10; la nube ya tiene el 11 (desde otro dispositivo).
  const op = sm.operation(base, abrio(10));
  const r = sm.mergeOperation(sm.recordsOf(abrio(11)), op);
  assert.deepEqual(r.conflicts, []);
  const path = Object.keys(r.records).find((p) => p.startsWith("rewards/"));
  assert.deepEqual(
    r.records[path].entries.map((x) => x.key).sort(),
    ["2030-05-10:visita", "2030-05-11:visita"],
  );
});

test("visitas: los días con polvo de antes del cambio siguen contando (no se pierde la racha)", () => {
  const hoy = new Date(2026, 11, 7, 18, 0).getTime();
  const polvo = (d) => ({
    key: `x${d}:polvo`,
    itemId: `x${d}`,
    points: 3,
    at: new Date(2026, 11, d, 10).toISOString(),
    reason: "Polvo estelar",
  });
  const d = {
    ...m.emptyData(),
    rewards: [polvo(4), polvo(5), polvo(6), vi.visitaDe("2026-12-07")],
  };
  assert.equal(vi.INICIO_VISITAS, "2026-12-07");
  assert.deepEqual(vi.rachaDeVisitas(d, hoy), { racha: 4, record: 4, hoySuma: true });
  // Desde el cambio, el polvo solo ya no suma días (hay que abrir la app).
  const despues = new Date(2026, 11, 9, 18, 0).getTime();
  const conPolvo8 = { ...d, rewards: [...d.rewards, polvo(8)] };
  assert.deepEqual(vi.rachaDeVisitas(conPolvo8, despues).racha, 4);
});
