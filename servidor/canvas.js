// El enlace de calendario de Canvas (.ics) es un secreto: trae un token. Solo se
// acepta https a un colegio de instructure.com y, al bajarlo, no se siguen
// redirecciones (así el servidor no se usa para leer otras direcciones).
const LIMITE_ICS = 2 * 1024 * 1024;

function enlaceValido(texto) {
  if (typeof texto !== "string" || texto.length > 2000) return false;
  let u;
  try {
    u = new URL(texto.trim());
  } catch {
    return false;
  }
  const host = u.hostname.toLowerCase();
  return (
    u.protocol === "https:" &&
    !u.username &&
    !u.password &&
    (host === "instructure.com" || host.endsWith(".instructure.com")) &&
    u.pathname.startsWith("/feeds/calendars/") &&
    u.pathname.endsWith(".ics")
  );
}

// `fetchFn` se inyecta (en producción, fetch global). Devuelve el texto o lanza.
async function bajarIcs(url, fetchFn) {
  const r = await fetchFn(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(10000),
    headers: { Accept: "text/calendar" },
  });
  if (r.status !== 200) throw new Error(`canvas ${r.status}`);
  const largo = Number(r.headers?.get?.("content-length") ?? 0);
  if (largo > LIMITE_ICS) throw new Error("canvas grande");
  const texto = await r.text();
  if (texto.length > LIMITE_ICS) throw new Error("canvas grande");
  if (!texto.includes("BEGIN:VCALENDAR")) throw new Error("canvas no es ics");
  return texto;
}

module.exports = { enlaceValido, bajarIcs, LIMITE_ICS };
