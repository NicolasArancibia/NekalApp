const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const { cifrar, descifrar } = require("../cifrado");

const clave = crypto.randomBytes(32);

test("cifrar y descifrar devuelve el texto original", () => {
  const sobre = cifrar("llave-secreta", clave);
  assert.equal(descifrar(sobre, clave), "llave-secreta");
});

test("dos cifrados del mismo texto son distintos", () => {
  assert.notEqual(cifrar("igual", clave), cifrar("igual", clave));
});

test("un sobre alterado lanza error", () => {
  const partes = cifrar("texto", clave).split(".");
  partes[2] = Buffer.from("otro").toString("base64url");
  assert.throws(() => descifrar(partes.join("."), clave));
});

test("una clave de 31 bytes lanza error", () => {
  assert.throws(() => cifrar("texto", crypto.randomBytes(31)));
});

test("el formato empieza con v1 y tiene cuatro partes", () => {
  const partes = cifrar("texto", clave).split(".");
  assert.equal(partes.length, 4);
  assert.equal(partes[0], "v1");
});
