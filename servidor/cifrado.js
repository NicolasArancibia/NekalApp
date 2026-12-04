// Cifrado de las llaves guardadas (AES-256-GCM). Sin dependencias.
const crypto = require("node:crypto");

function claveValida(clave) {
  if (!Buffer.isBuffer(clave) || clave.length !== 32)
    throw new Error("La clave debe tener 32 bytes");
}

// Formato: v1.<iv>.<cifrado>.<tag>, todo en base64url.
function cifrar(texto, clave) {
  claveValida(clave);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", clave, iv);
  const cifrado = Buffer.concat([c.update(texto, "utf8"), c.final()]);
  const tag = c.getAuthTag();
  return ["v1", iv, cifrado, tag].map((p, i) => (i === 0 ? p : p.toString("base64url"))).join(".");
}

function descifrar(sobre, clave) {
  claveValida(clave);
  const [version, iv, cifrado, tag] = String(sobre).split(".");
  if (version !== "v1" || !iv || !cifrado || !tag) throw new Error("Sobre inválido");
  const d = crypto.createDecipheriv("aes-256-gcm", clave, Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  return Buffer.concat([
    d.update(Buffer.from(cifrado, "base64url")),
    d.final(),
  ]).toString("utf8");
}

module.exports = { cifrar, descifrar };
