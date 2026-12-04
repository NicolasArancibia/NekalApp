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
const CUENTA = "google:ana@gmail.com";

test("guardar y leer devuelve la misma llave", async () => {
  const a = crearAlmacen({ carpeta: nuevaCarpeta(), clave });
  await a.guardar(UID, CUENTA, llave());
  assert.deepEqual(await a.leer(UID, CUENTA), llave());
});

test("el archivo en disco no contiene el secreto en texto", async () => {
  const carpeta = nuevaCarpeta();
  const a = crearAlmacen({ carpeta, clave });
  await a.guardar(UID, CUENTA, llave());
  const crudo = fs.readFileSync(path.join(carpeta, `${UID}.json`), "utf8");
  assert.equal(crudo.includes("refresh-secreto-largo"), false);
});

test("un uid con / o .. se rechaza al guardar y no devuelve nada al leer", async () => {
  const a = crearAlmacen({ carpeta: nuevaCarpeta(), clave });
  await assert.rejects(a.guardar("../otro", CUENTA, llave()));
  await assert.rejects(a.guardar("a/b/cdef12", CUENTA, llave()));
  assert.equal(await a.leer("../otro", CUENTA), null);
});

test("dos cuentas de la misma persona se guardan juntas", async () => {
  const a = crearAlmacen({ carpeta: nuevaCarpeta(), clave });
  await a.guardar(UID, CUENTA, llave());
  await a.guardar(UID, "microsoft:ana@outlook.com", llave({ proveedor: "microsoft", correo: "ana@outlook.com" }));
  assert.equal((await a.leer(UID, CUENTA)).correo, "ana@gmail.com");
  assert.equal((await a.leer(UID, "microsoft:ana@outlook.com")).proveedor, "microsoft");
});

test("escribir dos veces deja la última versión sin archivos a medias", async () => {
  const carpeta = nuevaCarpeta();
  const a = crearAlmacen({ carpeta, clave });
  await a.guardar(UID, CUENTA, llave({ secreto: "primera" }));
  await a.guardar(UID, CUENTA, llave({ secreto: "segunda" }));
  assert.equal((await a.leer(UID, CUENTA)).secreto, "segunda");
  assert.deepEqual(fs.readdirSync(carpeta).sort(), [`${UID}.json`]);
});

test("borrar quita la cuenta y, si era la última, el archivo", async () => {
  const carpeta = nuevaCarpeta();
  const a = crearAlmacen({ carpeta, clave });
  await a.guardar(UID, CUENTA, llave());
  await a.borrar(UID, CUENTA);
  assert.equal(await a.leer(UID, CUENTA), null);
  assert.equal(fs.existsSync(path.join(carpeta, `${UID}.json`)), false);
});
