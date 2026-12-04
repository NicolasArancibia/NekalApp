// Google y Microsoft: inicio, canje del código, pase corto y revocación.
// La red se inyecta: red.post(url, cuerpo) -> { status, json }.

const GOOGLE = {
  auth: "https://accounts.google.com/o/oauth2/v2/auth",
  token: "https://oauth2.googleapis.com/token",
  revocar: "https://oauth2.googleapis.com/revoke",
  scope: "openid email profile https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/gmail.modify",
};
const MICROSOFT = {
  auth: "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
  token: "https://login.microsoftonline.com/common/oauth2/v2.0/token",
  scope: "openid profile email offline_access User.Read Calendars.ReadWrite Mail.ReadWrite Mail.Send",
};
const CONFIG = { google: GOOGLE, microsoft: MICROSOFT };

// Colas por clave: una renovación por cuenta a la vez (la llave de Microsoft rota).
const colas = new Map();
function enCola(clave, fn) {
  const previa = colas.get(clave) ?? Promise.resolve();
  const actual = previa.catch(() => {}).then(fn);
  colas.set(clave, actual.catch(() => {}));
  return actual;
}

function urlInicio(proveedor, { clientId, redirectUri, state, loginHint }) {
  const c = CONFIG[proveedor];
  const q = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: c.scope,
    state,
    prompt: proveedor === "google" ? "select_account consent" : "select_account",
  });
  if (proveedor === "google") q.set("access_type", "offline");
  else q.set("response_mode", "query");
  if (loginHint) q.set("login_hint", loginHint);
  return `${c.auth}?${q.toString()}`;
}

// El id_token llega directo del servidor de Google o Microsoft por HTTPS:
// se lee sin verificar la firma (OpenID, §3.1.3.7).
function reclamos(idToken) {
  const cuerpo = String(idToken).split(".")[1] ?? "";
  return JSON.parse(Buffer.from(cuerpo, "base64url").toString("utf8"));
}

async function canjearCodigo(proveedor, { codigo, redirectUri, red, cliente, ahora = Date.now() }) {
  const c = CONFIG[proveedor];
  const r = await red.post(
    c.token,
    new URLSearchParams({
      grant_type: "authorization_code",
      code: codigo,
      redirect_uri: redirectUri,
      client_id: cliente.id,
      client_secret: cliente.secreto,
    }).toString(),
  );
  if (r.status !== 200 || !r.json.refresh_token) throw new Error("canje");
  const claims = reclamos(r.json.id_token);
  const correo = String(claims.email ?? claims.preferred_username ?? "");
  if (!correo) throw new Error("canje");
  return {
    llave: { proveedor, correo, secreto: r.json.refresh_token, actualizado: ahora },
    correo,
    nombre: String(claims.name ?? correo),
  };
}

// { pase, llave } con la llave al día (Microsoft la rota), o "reconectar".
async function pase(llave, { red, ahora = Date.now(), cliente }) {
  const c = CONFIG[llave.proveedor];
  const cuerpo = {
    grant_type: "refresh_token",
    refresh_token: llave.secreto,
    client_id: cliente.id,
    client_secret: cliente.secreto,
  };
  if (llave.proveedor === "microsoft") cuerpo.scope = c.scope;
  const r = await red.post(c.token, new URLSearchParams(cuerpo).toString());
  if (r.status === 400 && r.json?.error === "invalid_grant") return "reconectar";
  if (r.status !== 200) throw new Error("red");
  const nueva = r.json.refresh_token
    ? { ...llave, secreto: r.json.refresh_token, actualizado: ahora }
    : llave;
  return {
    pase: {
      token: r.json.access_token,
      vence: ahora + (Number(r.json.expires_in) || 3600) * 1000,
      scopes: String(r.json.scope ?? "").split(" ").filter(Boolean),
    },
    llave: nueva,
  };
}

// Nunca lanza: si Google no responde, la llave local se borra igual.
// Microsoft no tiene revocación de refresh token por API: solo se borra aquí.
async function revocar(llave, { red }) {
  if (llave.proveedor !== "google") return;
  try {
    await red.post(GOOGLE.revocar, new URLSearchParams({ token: llave.secreto }).toString());
  } catch {
    // Si no se pudo revocar, la llave igual queda borrada del servidor.
  }
}

module.exports = { urlInicio, canjearCodigo, pase, revocar, enCola };
