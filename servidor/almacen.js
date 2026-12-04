// Una llave cifrada por persona, en su propio archivo (fuera de la web).
const fs = require("node:fs/promises");
const path = require("node:path");
const { cifrar, descifrar } = require("./cifrado");

const UID_VALIDO = /^[A-Za-z0-9_-]{6,128}$/;

function crearAlmacen({ carpeta, clave }) {
  const archivo = (uid) => path.join(carpeta, `${uid}.json`);
  const valido = (uid) => typeof uid === "string" && UID_VALIDO.test(uid);

  return {
    async leer(uid) {
      if (!valido(uid)) return null;
      let sobre;
      try {
        sobre = await fs.readFile(archivo(uid), "utf8");
      } catch {
        return null;
      }
      return JSON.parse(descifrar(sobre, clave));
    },

    async guardar(uid, llave) {
      if (!valido(uid)) throw new Error("uid");
      await fs.mkdir(carpeta, { recursive: true });
      const destino = archivo(uid);
      const temporal = `${destino}.tmp`;
      await fs.writeFile(temporal, cifrar(JSON.stringify(llave), clave), "utf8");
      await fs.rename(temporal, destino);
    },

    async borrar(uid) {
      if (!valido(uid)) return;
      await fs.rm(archivo(uid), { force: true });
    },
  };
}

module.exports = { crearAlmacen };
