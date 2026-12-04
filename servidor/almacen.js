// Las llaves de una persona, cifradas, en un solo archivo por uid (fuera de la web).
// Dentro, un mapa { "proveedor:correo": llave }.
const fs = require("node:fs/promises");
const path = require("node:path");
const { cifrar, descifrar } = require("./cifrado");

const UID_VALIDO = /^[A-Za-z0-9_-]{6,128}$/;

function crearAlmacen({ carpeta, clave }) {
  const archivo = (uid) => path.join(carpeta, `${uid}.json`);
  const valido = (uid) => typeof uid === "string" && UID_VALIDO.test(uid);

  async function leerMapa(uid) {
    if (!valido(uid)) return {};
    let sobre;
    try {
      sobre = await fs.readFile(archivo(uid), "utf8");
    } catch {
      return {};
    }
    return JSON.parse(descifrar(sobre, clave));
  }

  async function escribirMapa(uid, mapa) {
    if (!valido(uid)) throw new Error("uid");
    const destino = archivo(uid);
    if (Object.keys(mapa).length === 0) {
      await fs.rm(destino, { force: true });
      return;
    }
    await fs.mkdir(carpeta, { recursive: true });
    const temporal = `${destino}.tmp`;
    await fs.writeFile(temporal, cifrar(JSON.stringify(mapa), clave), "utf8");
    await fs.rename(temporal, destino);
  }

  return {
    async leer(uid, cuenta) {
      return (await leerMapa(uid))[cuenta] ?? null;
    },
    async guardar(uid, cuenta, llave) {
      const mapa = await leerMapa(uid);
      mapa[cuenta] = llave;
      await escribirMapa(uid, mapa);
    },
    async borrar(uid, cuenta) {
      const mapa = await leerMapa(uid);
      delete mapa[cuenta];
      await escribirMapa(uid, mapa);
    },
  };
}

module.exports = { crearAlmacen };
