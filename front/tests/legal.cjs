const { test } = require("node:test");
const assert = require("node:assert/strict");
const legal = require("../.test-build/legal.js");

const todas = [...legal.TERMINOS, ...legal.PRIVACIDAD];
const texto = todas
  .flatMap((s) => [s.titulo, ...s.parrafos])
  .concat(legal.AVISO_LEGAL)
  .join("\n");

test("legal: hay secciones con título y párrafos", () => {
  assert.ok(legal.TERMINOS.length > 0 && legal.PRIVACIDAD.length > 0);
  for (const s of todas) {
    assert.ok(s.titulo.trim(), s.id);
    assert.ok(s.parrafos.length > 0 && s.parrafos.every((p) => p.trim()), s.id);
  }
  assert.equal(new Set(todas.map((s) => s.id)).size, todas.length);
});

test("legal: incluye el Uso Limitado de Google", () => {
  const s = legal.PRIVACIDAD.find((x) => x.id === "google-uso-limitado");
  assert.ok(s);
  const t = s.parrafos.join(" ");
  assert.match(t, /Google API Services User Data Policy/);
  assert.match(t, /Limited Use/);
});

test("legal: sin correos reales, con marcadores", () => {
  assert.doesNotMatch(texto, /[\w.+-]+@[\w-]+\.[\w.-]+/);
  assert.match(texto, /\[NOMBRE DEL RESPONSABLE\]/);
  assert.match(texto, /\[CORREO DE CONTACTO\]/);
});
