const { test } = require("node:test");
const assert = require("node:assert/strict");
const m = require("../.test-build/model.js");
const e = require("../.test-build/espacio.js");

const item = (fields = {}) => ({ ...m.newItem(), title: "Cosa", ...fields });

test("logo de origen: Google y Outlook para lo importado; nada para lo tuyo", () => {
  const de = (proveedor) =>
    item({
      origen: { proveedor, cuenta: "x@x.cl", creadoEn: "fuera", id: "1" },
    });
  assert.equal(e.logoDeItem(de("google")), "google");
  assert.equal(e.logoDeItem(de("microsoft")), "outlook");
  assert.equal(e.logoDeItem(item()), null);
});

test("logo de origen: lo creado en Nekal y copiado sigue siendo tuyo", () => {
  const copia = item({
    origen: {
      proveedor: "google",
      cuenta: "x@x.cl",
      creadoEn: "nekal",
      id: "1",
    },
  });
  assert.equal(e.logoDeItem(copia), null);
});
