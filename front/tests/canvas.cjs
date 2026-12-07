const { test } = require("node:test");
const assert = require("node:assert/strict");
const cv = require("../.test-build/conexiones/canvas.js");

// Canvas (.ics, solo lectura): lectura pura del calendario que da el enlace de Canvas.
const ics = (...lineas) =>
  ["BEGIN:VCALENDAR", "VERSION:2.0", ...lineas, "END:VCALENDAR"].join("\r\n");
const evento = (...lineas) => ics("BEGIN:VEVENT", ...lineas, "END:VEVENT");

test("canvas: una entrega en UTC (Z) se lee con su hora exacta", () => {
  const [e] = cv.parseIcs(
    evento(
      "UID:tarea-1",
      "SUMMARY:Entrega informe",
      "DTSTART:20261210T150000Z",
      "DTEND:20261210T160000Z",
      "LAST-MODIFIED:20261201T100000Z",
    ),
  );
  assert.equal(e.uid, "tarea-1");
  assert.equal(e.titulo, "Entrega informe");
  assert.equal(e.inicio, "2026-12-10T15:00:00.000Z");
  assert.equal(e.fin, "2026-12-10T16:00:00.000Z");
  assert.equal(e.diaCompleto, false);
});

test("canvas: con zona horaria (TZID) convierte a la hora UTC correcta", () => {
  // 10 de diciembre a las 12:00 en Santiago (UTC-3 en verano) = 15:00 UTC.
  const [e] = cv.parseIcs(
    evento(
      "UID:x",
      "SUMMARY:Control",
      "DTSTART;TZID=America/Santiago:20261210T120000",
    ),
  );
  assert.equal(e.inicio, "2026-12-10T15:00:00.000Z");
});

test("canvas: día completo (VALUE=DATE) queda marcado como de todo el día", () => {
  const [e] = cv.parseIcs(
    evento("UID:d", "SUMMARY:Feriado", "DTSTART;VALUE=DATE:20261208"),
  );
  assert.equal(e.diaCompleto, true);
  assert.equal(e.inicio, new Date(2026, 11, 8).toISOString());
});

test("canvas: desdobla líneas y desescapa el texto", () => {
  const [e] = cv.parseIcs(
    evento(
      "UID:z",
      "SUMMARY:Lectura\\, cap. 3",
      "DESCRIPTION:Leer hasta la pág.\\nLlevar ",
      "\tlápiz",
      "DTSTART:20261210T150000Z",
    ),
  );
  assert.equal(e.titulo, "Lectura, cap. 3");
  assert.equal(e.descripcion, "Leer hasta la pág.\nLlevar lápiz");
});

test("canvas: marca cancelados y descarta lo que no tiene inicio válido", () => {
  const lista = cv.parseIcs(
    ics(
      "BEGIN:VEVENT",
      "UID:a",
      "STATUS:CANCELLED",
      "DTSTART:20261210T150000Z",
      "END:VEVENT",
      "BEGIN:VEVENT",
      "UID:b",
      "SUMMARY:sin fecha",
      "END:VEVENT",
    ),
  );
  assert.equal(lista.length, 1);
  assert.equal(lista[0].cancelado, true);
});

test("canvas: los eventos salen como de afuera, siempre de solo lectura", () => {
  const eventos = cv.parseIcs(
    evento(
      "UID:tarea-1",
      "SUMMARY:Entrega",
      "DTSTART:20261210T150000Z",
      "DTEND:20261210T153000Z",
      "LAST-MODIFIED:20261201T100000Z",
    ),
  );
  const [f] = cv.aEventosFuera(eventos);
  assert.equal(f.id, "tarea-1");
  assert.equal(f.calendario, "canvas");
  assert.equal(f.minutos, 30);
  assert.equal(f.soloLectura, true);
  assert.equal(f.version, "2026-12-01T10:00:00.000Z");
});

test("canvas: un evento sin fin dura 0 minutos, no falla", () => {
  const [f] = cv.aEventosFuera(
    cv.parseIcs(evento("UID:s", "DTSTART:20261210T150000Z")),
  );
  assert.equal(f.minutos, 0);
});

const ci = require("../.test-build/conexiones/canvasItems.js");
// Ahora: 1 de diciembre de 2026 a mediodía, hora local (ventana de 14 días atrás y 60 adelante).
const ahora = new Date(2026, 11, 1, 12).getTime();
const cal = (...eventos) => ics(...eventos.flatMap((l) => ["BEGIN:VEVENT", ...l, "END:VEVENT"]));

test("canvas en el calendario: arma ítems de solo lectura con su origen Canvas", () => {
  const [it] = ci.itemsDeCanvas(cal(["UID:t1", "SUMMARY:Entrega", "DTSTART:20261210T150000Z", "DTEND:20261210T160000Z"]), ahora);
  assert.equal(it.id, "canvas:t1");
  assert.equal(it.title, "Entrega");
  assert.equal(it.scheduledAt, "2026-12-10T15:00:00.000Z");
  assert.equal(it.duration, 60);
  assert.equal(it.origen.proveedor, "canvas");
  assert.equal(it.origen.creadoEn, "fuera");
  assert.equal(it.origen.soloLectura, true);
});

test("canvas en el calendario: deja fuera los cancelados y lo que cae fuera de la ventana", () => {
  const items = ci.itemsDeCanvas(
    cal(
      ["UID:ok", "DTSTART:20261210T150000Z"],
      ["UID:cancelado", "STATUS:CANCELLED", "DTSTART:20261210T150000Z"],
      ["UID:viejo", "DTSTART:20260101T150000Z"],
    ),
    ahora,
  );
  assert.deepEqual(items.map((i) => i.id), ["canvas:ok"]);
});

test("canvas en el calendario: un día completo no ocupa horas", () => {
  const [it] = ci.itemsDeCanvas(cal(["UID:f", "SUMMARY:Feriado", "DTSTART;VALUE=DATE:20261208"]), ahora);
  assert.equal(it.origen.diaCompleto, true);
  assert.equal(it.scheduledAt, "");
  assert.equal(it.startDate, "2026-12-08");
});
