const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { firmarEstado, verificarEstado } = require("../estado");

const secreto = crypto.randomBytes(32);
const AHORA = 1_700_000_000_000;
const DIEZ_MIN = 10 * 60 * 1000;

test("un estado firmado se verifica dentro de 10 min", () => {
  const estado = firmarEstado({ uid: "abc123", proveedor: "google" }, secreto, AHORA);
  const datos = verificarEstado(estado, secreto, AHORA + DIEZ_MIN - 1);
  assert.equal(datos.uid, "abc123");
  assert.equal(datos.proveedor, "google");
});

test("a los 10 min y 1 ms ya no vale", () => {
  const estado = firmarEstado({ uid: "abc123" }, secreto, AHORA);
  assert.equal(verificarEstado(estado, secreto, AHORA + DIEZ_MIN + 1), null);
});

test("un estado con un byte cambiado no vale", () => {
  const estado = firmarEstado({ uid: "abc123" }, secreto, AHORA);
  const alterado = (estado[0] === "A" ? "B" : "A") + estado.slice(1);
  assert.equal(verificarEstado(alterado, secreto, AHORA), null);
});

test("un estado firmado con otro secreto no vale", () => {
  const estado = firmarEstado({ uid: "abc123" }, secreto, AHORA);
  assert.equal(verificarEstado(estado, crypto.randomBytes(32), AHORA), null);
});
