const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { crearAlmacen } = require("../almacen");

const clave = crypto.randomBytes(32);
const nuevaCarpeta = () => fs.mkdtempSync(path.join(os.tmpdir(), "nekal-almacen-"));
const llave = (extra = {}) => ({
  proveedor: "google",
  correo: "ana@gmail.com",
  secreto: "1//refresh-secreto-largo",
  actualizado: 1700000000000,
  ...extra,
});
const UID = "uid123456";

test("guardar y leer devuelve la misma llave", async () => {
  const a = crearAlmacen({ carpeta: nuevaCarpeta(), clave });
  await a.guardar(UID, llave());
  assert.deepEqual(await a.leer(UID), llave());
});

test("el archivo en disco no contiene el secreto en texto", async () => {
  const carpeta = nuevaCarpeta();
  const a = crearAlmacen({ carpeta, clave });
  await a.guardar(UID, llave());
  const crudo = fs.readFileSync(path.join(carpeta, `${UID}.json`), "utf8");
  assert.equal(crudo.includes("refresh-secreto-largo"), false);
});

test("un uid con / o .. se rechaza", async () => {
  const a = crearAlmacen({ carpeta: nuevaCarpeta(), clave });
  await assert.rejects(a.guardar("../otro", llave()));
  await assert.rejects(a.guardar("a/b/cdef12", llave()));
  assert.equal(await a.leer("../otro"), null);
});

test("escribir dos veces deja solo la última versión sin archivos a medias", async () => {
  const carpeta = nuevaCarpeta();
  const a = crearAlmacen({ carpeta, clave });
  await a.guardar(UID, llave({ secreto: "primera" }));
  await a.guardar(UID, llave({ secreto: "segunda" }));
  assert.equal((await a.leer(UID)).secreto, "segunda");
  assert.deepEqual(fs.readdirSync(carpeta).sort(), [`${UID}.json`]);
});

test("borrar elimina el archivo", async () => {
  const carpeta = nuevaCarpeta();
  const a = crearAlmacen({ carpeta, clave });
  await a.guardar(UID, llave());
  await a.borrar(UID);
  assert.equal(await a.leer(UID), null);
  assert.equal(fs.existsSync(path.join(carpeta, `${UID}.json`)), false);
});
