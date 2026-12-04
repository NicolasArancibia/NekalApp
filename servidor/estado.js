// Estado firmado para la vuelta de Google y Microsoft (vence en 10 min).
const crypto = require("node:crypto");

const VIDA_MS = 10 * 60 * 1000;

function firma(cuerpo, secreto) {
  return crypto.createHmac("sha256", secreto).update(cuerpo).digest("base64url");
}

function firmarEstado(datos, secreto, ahora) {
  const cuerpo = Buffer.from(
    JSON.stringify({ ...datos, vence: ahora + VIDA_MS }),
    "utf8",
  ).toString("base64url");
  return `${cuerpo}.${firma(cuerpo, secreto)}`;
}

// null si la firma no coincide o ya venció.
function verificarEstado(estado, secreto, ahora) {
  const [cuerpo, sello] = String(estado).split(".");
  if (!cuerpo || !sello) return null;
  const esperado = Buffer.from(firma(cuerpo, secreto));
  const recibido = Buffer.from(sello);
  if (esperado.length !== recibido.length) return null;
  if (!crypto.timingSafeEqual(esperado, recibido)) return null;
  let datos;
  try {
    datos = JSON.parse(Buffer.from(cuerpo, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  if (typeof datos.vence !== "number" || ahora >= datos.vence) return null;
  return datos;
}

module.exports = { firmarEstado, verificarEstado };
