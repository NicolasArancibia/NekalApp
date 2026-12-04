// Verifica el token de sesión de Firebase que manda la app. Sin cuenta de servicio.
const jose = require("jose");

// llaves(kid) devuelve la llave pública de Google para ese kid.
async function verificarFirebase(token, { proyecto, llaves, ahora }) {
  let payload;
  try {
    ({ payload } = await jose.jwtVerify(
      token,
      (header) => llaves(header.kid),
      {
        issuer: `https://securetoken.google.com/${proyecto}`,
        audience: proyecto,
        algorithms: ["RS256"],
        currentDate: new Date(ahora),
      },
    ));
  } catch {
    throw new Error("token");
  }
  if (!payload.sub) throw new Error("token");
  return { uid: payload.sub, correo: String(payload.email ?? "") };
}

module.exports = { verificarFirebase };
