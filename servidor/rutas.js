// Las rutas /api. Función pura: pedido → respuesta. index.js la conecta a HTTP.
const crypto = require("node:crypto");
const { firmarEstado, verificarEstado } = require("./estado");
const { urlInicio, canjearCodigo, pase, revocar, enCola } = require("./proveedores");
const { enlaceValido, bajarIcs } = require("./canvas");

const PROVEEDORES = ["google", "microsoft"];
const CABECERAS_JSON = { "Content-Type": "application/json", "Cache-Control": "no-store" };

const CANVAS_CUENTA = "canvas:enlace";

function crearRutas({ verificar, almacen, red, clientes, estadoSecreto, origenes, apiBase, fetchIcs, ahora = () => Date.now() }) {
  const usados = new Map(); // n del estado → vence (evita reusar una vuelta)

  const cors = (origen) =>
    Object.values(origenes).includes(origen)
      ? {
          "Access-Control-Allow-Origin": origen,
          "Access-Control-Allow-Headers": "Authorization, Content-Type",
          "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
          Vary: "Origin",
        }
      : {};

  const json = (status, cuerpo, origen) => ({ status, cabeceras: { ...CABECERAS_JSON, ...cors(origen) }, cuerpo: JSON.stringify(cuerpo) });

  const volver = (origen, hash) => ({
    status: 302,
    cabeceras: { Location: `${origenes[origen] ?? origenes.beta}/#${hash}`, "Cache-Control": "no-store" },
    cuerpo: "",
  });

  async function sesion(pedido) {
    const m = /^Bearer (.+)$/.exec(pedido.cabeceras.authorization ?? "");
    if (!m) return null;
    try {
      return await verificar(m[1]);
    } catch {
      return null;
    }
  }

  function leerCuerpo(pedido) {
    try {
      return JSON.parse(pedido.cuerpo || "{}");
    } catch {
      return null;
    }
  }

  async function conectar(pedido, origen) {
    const s = await sesion(pedido);
    if (!s) return json(401, { motivo: "sesion" }, origen);
    const c = leerCuerpo(pedido);
    if (!c || !PROVEEDORES.includes(c.proveedor) || !origenes[c.origen])
      return json(400, { motivo: "datos" }, origen);
    const state = firmarEstado(
      { uid: s.uid, proveedor: c.proveedor, origen: c.origen, n: crypto.randomBytes(12).toString("hex") },
      estadoSecreto,
      ahora(),
    );
    const url = urlInicio(c.proveedor, {
      clientId: clientes[c.proveedor].id,
      redirectUri: `${apiBase}/${c.proveedor}/vuelta`,
      state,
      loginHint: typeof c.loginHint === "string" ? c.loginHint : undefined,
    });
    return json(200, { url }, origen);
  }

  async function vuelta(pedido, proveedor) {
    const estado = verificarEstado(pedido.query.get("state") ?? "", estadoSecreto, ahora());
    const origen = estado?.origen ?? "beta";
    if (!estado || estado.proveedor !== proveedor) return volver(origen, `conexion=error&proveedor=${proveedor}&motivo=state`);
    for (const [n, vence] of usados) if (vence <= ahora()) usados.delete(n);
    if (usados.has(estado.n)) return volver(origen, `conexion=error&proveedor=${proveedor}&motivo=reusado`);
    usados.set(estado.n, estado.vence);
    if (pedido.query.get("error")) return volver(origen, `conexion=error&proveedor=${proveedor}&motivo=cancelado`);
    const codigo = pedido.query.get("code");
    if (!codigo) return volver(origen, `conexion=error&proveedor=${proveedor}&motivo=sin_codigo`);
    try {
      const r = await canjearCodigo(proveedor, {
        codigo,
        redirectUri: `${apiBase}/${proveedor}/vuelta`,
        red,
        cliente: clientes[proveedor],
        ahora: ahora(),
      });
      await almacen.guardar(estado.uid, `${proveedor}:${r.correo}`, r.llave);
      const hash = new URLSearchParams({ conexion: "ok", proveedor, correo: r.correo, nombre: r.nombre });
      return volver(origen, hash.toString());
    } catch {
      return volver(origen, `conexion=error&proveedor=${proveedor}&motivo=red`);
    }
  }

  async function pasePedido(pedido, origen) {
    const s = await sesion(pedido);
    if (!s) return json(401, { motivo: "sesion" }, origen);
    const c = leerCuerpo(pedido);
    if (!c || !PROVEEDORES.includes(c.proveedor) || typeof c.correo !== "string")
      return json(400, { motivo: "datos" }, origen);
    const cuenta = `${c.proveedor}:${c.correo}`;
    return enCola(`${s.uid}|${cuenta}`, async () => {
      const llave = await almacen.leer(s.uid, cuenta);
      if (!llave) return json(404, { motivo: "sin_llave" }, origen);
      let r;
      try {
        r = await pase(llave, { red, ahora: ahora(), cliente: clientes[c.proveedor] });
      } catch {
        return json(502, { motivo: "red" }, origen);
      }
      if (r === "reconectar") {
        await almacen.borrar(s.uid, cuenta);
        return json(409, { motivo: "reconectar" }, origen);
      }
      await almacen.guardar(s.uid, cuenta, r.llave);
      return json(200, { token: r.pase.token, vence: r.pase.vence, scopes: r.pase.scopes }, origen);
    });
  }

  async function desconectar(pedido, origen) {
    const s = await sesion(pedido);
    if (!s) return json(401, { motivo: "sesion" }, origen);
    const c = leerCuerpo(pedido);
    if (!c || !PROVEEDORES.includes(c.proveedor) || typeof c.correo !== "string")
      return json(400, { motivo: "datos" }, origen);
    const cuenta = `${c.proveedor}:${c.correo}`;
    const llave = await almacen.leer(s.uid, cuenta);
    if (llave) await revocar(llave, { red, cliente: clientes[c.proveedor] });
    await almacen.borrar(s.uid, cuenta);
    return json(200, { ok: true }, origen);
  }

  // Enlace de Canvas: se guarda cifrado por persona y el servidor lo lee para no
  // necesitar CORS. Nunca se devuelve al navegador, solo el contenido del calendario.
  async function canvasGuardar(pedido, origen) {
    const s = await sesion(pedido);
    if (!s) return json(401, { motivo: "sesion" }, origen);
    const c = leerCuerpo(pedido);
    if (!c || !enlaceValido(c.url)) return json(400, { motivo: "enlace" }, origen);
    await almacen.guardar(s.uid, CANVAS_CUENTA, c.url.trim());
    return json(200, { ok: true }, origen);
  }

  async function canvasLeer(pedido, origen) {
    const s = await sesion(pedido);
    if (!s) return json(401, { motivo: "sesion" }, origen);
    const url = await almacen.leer(s.uid, CANVAS_CUENTA);
    if (!url) return json(404, { motivo: "sin_enlace" }, origen);
    try {
      return json(200, { ics: await bajarIcs(url, fetchIcs) }, origen);
    } catch {
      return json(502, { motivo: "red" }, origen);
    }
  }

  async function canvasBorrar(pedido, origen) {
    const s = await sesion(pedido);
    if (!s) return json(401, { motivo: "sesion" }, origen);
    await almacen.borrar(s.uid, CANVAS_CUENTA);
    return json(200, { ok: true }, origen);
  }

  return async function manejar(pedido) {
    const origen = pedido.cabeceras.origin ?? pedido.cabeceras.Origin;
    if (pedido.metodo === "OPTIONS") return { status: 204, cabeceras: cors(origen), cuerpo: "" };
    const ruta = pedido.ruta;
    if (pedido.metodo === "GET" && ruta === "/api/salud") return json(200, { ok: true }, origen);
    if (pedido.metodo === "POST" && ruta === "/api/conectar") return conectar(pedido, origen);
    if (pedido.metodo === "GET" && ruta === "/api/google/vuelta") return vuelta(pedido, "google");
    if (pedido.metodo === "GET" && ruta === "/api/microsoft/vuelta") return vuelta(pedido, "microsoft");
    if (pedido.metodo === "POST" && ruta === "/api/pase") return pasePedido(pedido, origen);
    if (pedido.metodo === "DELETE" && ruta === "/api/cuenta") return desconectar(pedido, origen);
    if (pedido.metodo === "POST" && ruta === "/api/canvas") return canvasGuardar(pedido, origen);
    if (pedido.metodo === "GET" && ruta === "/api/canvas") return canvasLeer(pedido, origen);
    if (pedido.metodo === "DELETE" && ruta === "/api/canvas") return canvasBorrar(pedido, origen);
    return json(404, { motivo: "no_existe" }, origen);
  };
}

module.exports = { crearRutas };
