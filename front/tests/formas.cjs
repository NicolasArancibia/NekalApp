const { test } = require("node:test");
const assert = require("node:assert/strict");
const formas = require("../.test-build/cuenta/formas.js");

test("formas: qué se puede vincular", () => {
  assert.deepEqual(
    formas.formasPorVincular(["password"]).map((f) => f.id),
    ["google.com", "microsoft.com"],
  );
  assert.deepEqual(
    formas.formasPorVincular(["password", "google.com"]).map((f) => f.id),
    ["microsoft.com"],
  );
  assert.deepEqual(formas.formasPorVincular(["password", "google.com", "microsoft.com"]), []);
});

test("formas: avisos de vincular", () => {
  assert.match(formas.avisoVincular("auth/credential-already-in-use"), /propio Nekal/);
  assert.equal(formas.avisoVincular("auth/popup-closed-by-user"), "");
  assert.match(formas.avisoVincular("algo-raro"), /No se pudo/);
});
