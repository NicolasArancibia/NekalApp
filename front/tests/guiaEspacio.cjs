const { test } = require("node:test");
const assert = require("node:assert/strict");
const g = require("../.test-build/guiaEspacio.js");

// El tutorial le pasa la palabra a la guía del Espacio y la guía se la devuelve.
test("guiaEspacio: sin pedido no hay guía pedida", () => {
  g.terminarGuiaEspacio();
  assert.equal(g.guiaEspacioPedida(), false);
});
test("guiaEspacio: pedirla la deja pedida y terminarla avisa una sola vez", () => {
  let veces = 0;
  g.pedirGuiaEspacio(() => veces++);
  assert.equal(g.guiaEspacioPedida(), true);
  g.terminarGuiaEspacio();
  assert.equal(g.guiaEspacioPedida(), false);
  assert.equal(veces, 1);
  g.terminarGuiaEspacio();
  assert.equal(veces, 1);
});
test("guiaEspacio: un pedido nuevo reemplaza al anterior", () => {
  const llamadas = [];
  g.pedirGuiaEspacio(() => llamadas.push("a"));
  g.pedirGuiaEspacio(() => llamadas.push("b"));
  g.terminarGuiaEspacio();
  assert.deepEqual(llamadas, ["b"]);
});
