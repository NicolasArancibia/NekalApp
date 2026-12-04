const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { crearRutas } = require("../rutas");
const { crearAlmacen } = require("../almacen");
const { verificarEstado } = require("../estado");

const SECRETO = crypto.randomBytes(32);
const CLAVE = crypto.randomBytes(32);
const CLIENTES = {
  google: { id: "g-id", secreto: "g-secreto-largo" },
  microsoft: { id: "m-id", secreto: "m-secreto-largo" },
};
const ORIGENES = { beta: "https://beta.nekal.cl", www: "https://www.nekal.cl" };
const API = "https://beta.nekal.cl/api";
const AHORA = 1_700_000_000_000;
const jwt = (c) => `h.${Buffer.from(JSON.stringify(c)).toString("base64url")}.s`;

function montar({ respuestaRed } = {}) {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "nekal-rutas-"));
  const almacen = crearAlmacen({ carpeta, clave: CLAVE });
  const red = {
    async post(url, cuerpo) {
      if (respuestaRed) return respuestaRed(url, cuerpo);
      if (url.includes("token"))
        return { status: 200, json: { access_token: "AT", expires_in: 3600, scope: "openid email", refresh_token: "RT-1", id_token: jwt({ email: "ana@gmail.com", name: "Ana" }) } };
      return { status: 200, json: {} };
    },
  };
  const manejar = crearRutas({
    verificar: async (t) => {
      if (t === "bueno") return { uid: "uid123456", correo: "ana@gmail.com" };
      if (t === "otro") return { uid: "otroUid987", correo: "bea@gmail.com" };
      throw new Error("token");
    },
    almacen, red, clientes: CLIENTES, estadoSecreto: SECRETO, origenes: ORIGENES, apiBase: API,
    ahora: () => AHORA,
  });
  return { manejar, almacen };
}

const pedido = (o) => ({ metodo: "GET", ruta: "/api/salud", query: new URLSearchParams(), cabeceras: {}, cuerpo: "", ...o });
const conToken = (t, cuerpo) => pedido({ metodo: "POST", ruta: "/api/pase", cabeceras: { authorization: `Bearer ${t}`, origin: ORIGENES.beta }, cuerpo: JSON.stringify(cuerpo) });

test("salud responde ok sin token", async () => {
  const { manejar } = montar();
  const r = await manejar(pedido({}));
  assert.equal(r.status, 200);
  assert.deepEqual(JSON.parse(r.cuerpo), { ok: true });
});

test("pase sin token responde 401", async () => {
  const { manejar } = montar();
  const r = await manejar(pedido({ metodo: "POST", ruta: "/api/pase", cuerpo: "{}" }));
  assert.equal(r.status, 401);
});

test("conectar devuelve la dirección de Google con un estado firmado", async () => {
  const { manejar } = montar();
  const r = await manejar(pedido({ metodo: "POST", ruta: "/api/conectar", cabeceras: { authorization: "Bearer bueno", origin: ORIGENES.beta }, cuerpo: JSON.stringify({ proveedor: "google", origen: "beta" }) }));
  const url = new URL(JSON.parse(r.cuerpo).url);
  assert.equal(url.host, "accounts.google.com");
  assert.equal(verificarEstado(url.searchParams.get("state"), SECRETO, AHORA).uid, "uid123456");
});

test("la vuelta guarda la llave y regresa a beta sin ningún pase en la dirección", async () => {
  const { manejar, almacen } = montar();
  const inicio = await manejar(pedido({ metodo: "POST", ruta: "/api/conectar", cabeceras: { authorization: "Bearer bueno", origin: ORIGENES.beta }, cuerpo: JSON.stringify({ proveedor: "google", origen: "beta" }) }));
  const state = new URL(JSON.parse(inicio.cuerpo).url).searchParams.get("state");
  const r = await manejar(pedido({ ruta: "/api/google/vuelta", query: new URLSearchParams({ code: "c1", state }) }));
  assert.equal(r.status, 302);
  assert.match(r.cabeceras.Location, /^https:\/\/beta\.nekal\.cl\/#conexion=ok&proveedor=google/);
  assert.equal(r.cabeceras.Location.includes("RT-1"), false);
  assert.equal((await almacen.leer("uid123456", "google:ana@gmail.com")).secreto, "RT-1");
});

test("un estado usado dos veces no conecta de nuevo", async () => {
  const { manejar } = montar();
  const inicio = await manejar(pedido({ metodo: "POST", ruta: "/api/conectar", cabeceras: { authorization: "Bearer bueno", origin: ORIGENES.beta }, cuerpo: JSON.stringify({ proveedor: "google", origen: "beta" }) }));
  const state = new URL(JSON.parse(inicio.cuerpo).url).searchParams.get("state");
  await manejar(pedido({ ruta: "/api/google/vuelta", query: new URLSearchParams({ code: "c1", state }) }));
  const otra = await manejar(pedido({ ruta: "/api/google/vuelta", query: new URLSearchParams({ code: "c2", state }) }));
  assert.match(otra.cabeceras.Location, /motivo=reusado/);
});

test("el pase de otra persona no devuelve llaves ajenas", async () => {
  const { manejar, almacen } = montar();
  await almacen.guardar("uid123456", "google:ana@gmail.com", { proveedor: "google", correo: "ana@gmail.com", secreto: "RT-1", actualizado: 0 });
  const r = await manejar(conToken("otro", { proveedor: "google", correo: "ana@gmail.com" }));
  assert.equal(r.status, 404);
  assert.equal(JSON.parse(r.cuerpo).motivo, "sin_llave");
});

test("un pase con permiso quitado pide reconectar y borra la llave", async () => {
  const { manejar, almacen } = montar({
    respuestaRed: async () => ({ status: 400, json: { error: "invalid_grant" } }),
  });
  await almacen.guardar("uid123456", "google:ana@gmail.com", { proveedor: "google", correo: "ana@gmail.com", secreto: "RT-1", actualizado: 0 });
  const r = await manejar(conToken("bueno", { proveedor: "google", correo: "ana@gmail.com" }));
  assert.equal(r.status, 409);
  assert.equal(JSON.parse(r.cuerpo).motivo, "reconectar");
  assert.equal(await almacen.leer("uid123456", "google:ana@gmail.com"), null);
});

test("ninguna respuesta del pase trae el refresh token", async () => {
  const { manejar, almacen } = montar();
  await almacen.guardar("uid123456", "google:ana@gmail.com", { proveedor: "google", correo: "ana@gmail.com", secreto: "RT-1", actualizado: 0 });
  const r = await manejar(conToken("bueno", { proveedor: "google", correo: "ana@gmail.com" }));
  assert.equal(r.status, 200);
  assert.equal(r.cuerpo.includes("RT-1"), false);
  assert.equal(r.cuerpo.includes("g-secreto-largo"), false);
});

test("un origen no permitido no recibe permiso CORS", async () => {
  const { manejar } = montar();
  const malo = await manejar(pedido({ metodo: "OPTIONS", ruta: "/api/pase", cabeceras: { origin: "https://evil.test" } }));
  assert.equal(malo.cabeceras["Access-Control-Allow-Origin"], undefined);
  const bueno = await manejar(pedido({ metodo: "OPTIONS", ruta: "/api/pase", cabeceras: { origin: ORIGENES.beta } }));
  assert.equal(bueno.cabeceras["Access-Control-Allow-Origin"], ORIGENES.beta);
});
