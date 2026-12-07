const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");
const lb = require("../.test-build/libre.js");

// Tiempo libre (7/12): los huecos de tu jornada en los próximos días.
// Lunes 6 de mayo de 2030, 9:07 local. Jornada de 8 a 20.
const now = new Date(2030, 4, 6, 9, 7).getTime();
const ti = (h, min = 0, dia = 6) => new Date(2030, 4, dia, h, min).toISOString();
const cosa = (id, fields = {}) => ({
  ...m.newItem(),
  id,
  title: id,
  type: "Evento",
  ...fields,
});
const datos = (...items) => {
  const d = m.emptyData();
  return {
    ...d,
    preferences: { ...d.preferences, dayStart: 8, dayEnd: 20 },
    items,
  };
};
const horas = (b) =>
  b.map((x) => {
    const f = (s) => {
      const t = new Date(s);
      return `${t.getHours()}:${String(t.getMinutes()).padStart(2, "0")}`;
    };
    return `${f(x.inicio)}-${f(x.fin)}`;
  });

test("libre: hoy parte desde ahora (redondeado a 15 min) y salta lo agendado", () => {
  const d = datos(cosa("clase", { scheduledAt: ti(10), duration: 60 }));
  const [hoy] = lb.tiempoLibre(d, now, 1);
  assert.equal(hoy.dia, "2030-05-06");
  assert.deepEqual(horas(hoy.bloques), ["9:15-10:00", "11:00-20:00"]);
  assert.equal(hoy.minutos, 45 + 540);
});

test("libre: los días siguientes usan la jornada completa", () => {
  const d = datos(cosa("a", { scheduledAt: ti(12, 0, 7), duration: 90 }));
  const dias = lb.tiempoLibre(d, now, 3);
  assert.equal(dias.length, 3);
  assert.deepEqual(horas(dias[1].bloques), ["8:00-12:00", "13:30-20:00"]);
  assert.deepEqual(horas(dias[2].bloques), ["8:00-20:00"]);
});

test("libre: lo hecho, las notas y lo de todo el día no ocupan tiempo; los huecos chicos no cuentan", () => {
  const d = datos(
    cosa("hecha", { scheduledAt: ti(14, 0, 7), duration: 60, status: "completado" }),
    cosa("nota", { type: "Nota", scheduledAt: ti(15, 0, 7), duration: 60 }),
    cosa("feriado", {
      scheduledAt: ti(0, 0, 7),
      duration: 1440,
      origen: { creadoEn: "fuera", proveedor: "google", cuenta: "a@b.cl", calendario: "c", idExterno: "e", version: "v", firma: "f", diaCompleto: true, soloLectura: true },
    }),
    cosa("a", { scheduledAt: ti(8, 0, 7), duration: 60 }),
    cosa("b", { scheduledAt: ti(9, 20, 7), duration: 40 }),
  );
  const [, manana] = lb.tiempoLibre(d, now, 2);
  // 9:00-9:20 dura 20 min: menos de 30, no se muestra.
  assert.deepEqual(horas(manana.bloques), ["10:00-20:00"]);
});

test("libre: un día lleno no tiene bloques", () => {
  const d = datos(cosa("todo", { scheduledAt: ti(8, 0, 7), duration: 720 }));
  const [, manana] = lb.tiempoLibre(d, now, 2);
  assert.deepEqual(manana.bloques, []);
  assert.equal(manana.minutos, 0);
});
