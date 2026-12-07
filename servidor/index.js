// Arranque: lee las variables del cPanel, conecta la red real y el HTTP. Sin lógica propia.
const http = require("node:http");
const crypto = require("node:crypto");
const jose = require("jose");
const { verificarFirebase } = require("./firebase");
const { crearAlmacen } = require("./almacen");
const { crearRutas } = require("./rutas");

const PROYECTO = "nekal-973b2";
const CERTS_FIREBASE = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const LIMITE_CUERPO = 16 * 1024;

function leerConfig(env) {
  const falta = ["NEKAL_CLAVE_CIFRADO", "NEKAL_SECRETO_ESTADO", "NEKAL_CARPETA_DATOS", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "MICROSOFT_CLIENT_ID", "MICROSOFT_CLIENT_SECRET"].filter((k) => !env[k]);
  if (falta.length) throw new Error(`Faltan variables: ${falta.join(", ")}`);
  const clave = Buffer.from(env.NEKAL_CLAVE_CIFRADO, "hex");
  if (clave.length !== 32) throw new Error("NEKAL_CLAVE_CIFRADO debe ser 64 caracteres hex");
  return {
    clave,
    estadoSecreto: Buffer.from(env.NEKAL_SECRETO_ESTADO, "utf8"),
    carpeta: env.NEKAL_CARPETA_DATOS,
    clientes: {
      google: { id: env.GOOGLE_CLIENT_ID, secreto: env.GOOGLE_CLIENT_SECRET },
      microsoft: { id: env.MICROSOFT_CLIENT_ID, secreto: env.MICROSOFT_CLIENT_SECRET },
    },
  };
}

// Llaves públicas de Firebase: se bajan y se guardan hasta que venzan (max-age).
function crearVerificador() {
  let llaves = new Map();
  let vence = 0;
  async function cargar() {
    if (Date.now() < vence) return;
    const r = await fetch(CERTS_FIREBASE);
    if (!r.ok) throw new Error("certs");
    const pems = await r.json();
    llaves = new Map(await Promise.all(Object.entries(pems).map(async ([kid, pem]) => [kid, await jose.importX509(pem, "RS256")])));
    const max = /max-age=(\d+)/.exec(r.headers.get("cache-control") ?? "");
    vence = Date.now() + (max ? Number(max[1]) * 1000 : 3600_000);
  }
  return async (token) => {
    await cargar();
    return verificarFirebase(token, { proyecto: PROYECTO, llaves: (kid) => llaves.get(kid), ahora: Date.now() });
  };
}

function redReal() {
  return {
    async post(url, cuerpo) {
      const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: cuerpo });
      const json = await r.json().catch(() => ({}));
      return { status: r.status, json };
    },
  };
}

function leerCuerpo(req) {
  return new Promise((resolver, rechazar) => {
    let total = 0;
    const partes = [];
    req.on("data", (c) => {
      total += c.length;
      if (total > LIMITE_CUERPO) {
        rechazar(new Error("grande"));
        req.destroy();
        return;
      }
      partes.push(c);
    });
    req.on("end", () => resolver(Buffer.concat(partes).toString("utf8")));
    req.on("error", rechazar);
  });
}

function arrancar(env = process.env) {
  const cfg = leerConfig(env);
  const apiBase = env.NEKAL_API_BASE ?? "https://beta.nekal.cl/api";
  const manejar = crearRutas({
    verificar: crearVerificador(),
    almacen: crearAlmacen({ carpeta: cfg.carpeta, clave: cfg.clave }),
    red: redReal(),
    fetchIcs: (url, init) => fetch(url, init),
    clientes: cfg.clientes,
    estadoSecreto: cfg.estadoSecreto,
    origenes: { beta: "https://beta.nekal.cl", www: "https://www.nekal.cl" },
    apiBase,
  });
  const servidor = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://local");
      const cuerpo = req.method === "GET" || req.method === "OPTIONS" ? "" : await leerCuerpo(req);
      const r = await manejar({ metodo: req.method, ruta: url.pathname, query: url.searchParams, cabeceras: req.headers, cuerpo });
      res.writeHead(r.status, r.cabeceras);
      res.end(r.cuerpo);
    } catch {
      res.writeHead(500, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ motivo: "interno" }));
    }
  });
  return servidor;
}

// En el cPanel (LiteSpeed) otro programa carga este archivo con require, así que no basta con
// `require.main === module`: se arranca siempre, salvo que se pida lo contrario (NEKAL_SIN_ARRANQUE=1).
if (process.env.NEKAL_SIN_ARRANQUE !== "1") {
  const puerto = Number(process.env.PORT) || 3000;
  arrancar().listen(puerto, () => console.log(`Nekal servidor en ${puerto}`));
}

module.exports = { arrancar, leerConfig };
