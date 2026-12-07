const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { enlaceValido, bajarIcs } = require("../canvas");
const { crearRutas } = require("../rutas");
const { crearAlmacen } = require("../almacen");

const CLAVE = crypto.randomBytes(32);
const ENLACE = "https://colegio.instructure.com/feeds/calendars/user_abc123.ics";
const ICS = "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:a\r\nEND:VEVENT\r\nEND:VCALENDAR";

test("enlace de Canvas: solo https a instructure.com con el feed de calendario", () => {
  assert.equal(enlaceValido(ENLACE), true);
  assert.equal(enlaceValido("http://colegio.instructure.com/feeds/calendars/u.ics"), false);
  assert.equal(enlaceValido("https://evil.com/feeds/calendars/u.ics"), false);
  assert.equal(enlaceValido("https://instructure.com.evil.com/feeds/calendars/u.ics"), false);
  assert.equal(enlaceValido("https://colegio.instructure.com/courses/1"), false);
  assert.equal(enlaceValido("https://user:clave@colegio.instructure.com/feeds/calendars/u.ics"), false);
  assert.equal(enlaceValido("no es una url"), false);
  assert.equal(enlaceValido(42), false);
});

test("bajar el .ics: no sigue redirecciones y rechaza respuestas que no son calendario", async () => {
  let opciones;
  const ok = async (u, o) => {
    opciones = o;
    return { status: 200, headers: new Map([["content-length", String(ICS.length)]]), text: async () => ICS };
  };
  assert.equal(await bajarIcs(ENLACE, ok), ICS);
  assert.equal(opciones.redirect, "manual");
  await assert.rejects(bajarIcs(ENLACE, async () => ({ status: 302, headers: new Map(), text: async () => "" })));
  await assert.rejects(bajarIcs(ENLACE, async () => ({ status: 200, headers: new Map(), text: async () => "<html>" })));
});

const pedido = (o) => ({ metodo: "GET", ruta: "/api/salud", query: new URLSearchParams(), cabeceras: {}, cuerpo: "", ...o });
const conSesion = (metodo, cuerpo) =>
  pedido({ metodo, ruta: "/api/canvas", cabeceras: { authorization: "Bearer bueno", origin: "https://beta.nekal.cl" }, cuerpo: cuerpo ? JSON.stringify(cuerpo) : "" });

function montar(fetchIcs) {
  const carpeta = fs.mkdtempSync(path.join(os.tmpdir(), "nekal-canvas-"));
  const almacen = crearAlmacen({ carpeta, clave: CLAVE });
  const manejar = crearRutas({
    verificar: async (t) => {
      if (t === "bueno") return { uid: "uid123456" };
      throw new Error("token");
    },
    almacen, red: { post: async () => ({ status: 500, json: {} }) },
    clientes: {}, estadoSecreto: crypto.randomBytes(32),
    origenes: { beta: "https://beta.nekal.cl", www: "https://www.nekal.cl" },
    apiBase: "https://beta.nekal.cl/api", fetchIcs,
  });
  return { manejar, almacen };
}

test("canvas: sin sesión no guarda ni lee nada", async () => {
  const { manejar } = montar(async () => ({ status: 200 }));
  const r = await manejar(pedido({ metodo: "POST", ruta: "/api/canvas", cuerpo: JSON.stringify({ url: ENLACE }) }));
  assert.equal(r.status, 401);
});

test("canvas: guarda el enlace cifrado y no lo devuelve; leer baja el calendario", async () => {
  const { manejar, almacen } = montar(async () => ({ status: 200, headers: new Map(), text: async () => ICS }));
  const g = await manejar(conSesion("POST", { url: ENLACE }));
  assert.equal(g.status, 200);
  assert.equal(g.cuerpo.includes("user_abc123"), false);
  assert.equal(await almacen.leer("uid123456", "canvas:enlace"), ENLACE);
  const l = await manejar(conSesion("GET"));
  assert.equal(l.status, 200);
  assert.equal(JSON.parse(l.cuerpo).ics, ICS);
});

test("canvas: un enlace que no es de Canvas se rechaza sin guardarlo", async () => {
  const { manejar, almacen } = montar(async () => ({ status: 200 }));
  const r = await manejar(conSesion("POST", { url: "https://evil.com/feeds/calendars/u.ics" }));
  assert.equal(r.status, 400);
  assert.equal(await almacen.leer("uid123456", "canvas:enlace"), null);
});

test("canvas: leer sin enlace responde 404; borrar lo quita", async () => {
  const { manejar, almacen } = montar(async () => ({ status: 200, headers: new Map(), text: async () => ICS }));
  assert.equal((await manejar(conSesion("GET"))).status, 404);
  await manejar(conSesion("POST", { url: ENLACE }));
  assert.equal((await manejar(conSesion("DELETE"))).status, 200);
  assert.equal(await almacen.leer("uid123456", "canvas:enlace"), null);
});

test("canvas: si Canvas falla, responde 502 sin detalles", async () => {
  const { manejar } = montar(async () => ({ status: 503, headers: new Map() }));
  await manejar(conSesion("POST", { url: ENLACE }));
  const r = await manejar(conSesion("GET"));
  assert.equal(r.status, 502);
  assert.equal(r.cuerpo.includes("instructure"), false);
});
