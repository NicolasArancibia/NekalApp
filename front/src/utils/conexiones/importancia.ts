import type { Cuenta, CorreoResumen } from "./tipos";

// Qué correo es importante, por reglas fijas, antes de preguntarle a Neka. Así lo
// importante no cambia de una carga a otra y lo que es claramente ruido (tiendas,
// redes, avisos automáticos) ni se le envía a la IA. Puro y con pruebas.

export type RazonRegla = "persona" | "universidad";
export type Regla =
  { tipo: "ruido" } | { tipo: "importante"; razon: RazonRegla };
export type ReglasCorreo = { propios: string[]; universidad: string[] };

// Dominios de la universidad que siempre cuentan (los de tus cuentas de trabajo se suman).
const UNIVERSIDAD = ["udd.cl"];
// Correos personales: no indican una institución.
const PUBLICOS = [
  "gmail.com",
  "googlemail.com",
  "outlook.com",
  "outlook.es",
  "hotmail.com",
  "hotmail.es",
  "live.com",
  "msn.com",
  "icloud.com",
  "me.com",
  "yahoo.com",
  "yahoo.es",
  "proton.me",
  "protonmail.com",
];
// Tiendas, redes y servicios que mandan promociones y avisos.
const RUIDO = [
  "linkedin.com",
  "licdn.com",
  "steampowered.com",
  "steamcommunity.com",
  "valvesoftware.com",
  "epicgames.com",
  "discord.com",
  "twitch.tv",
  "falabella.com",
  "falabella.cl",
  "ripley.cl",
  "paris.cl",
  "cencosud.cl",
  "lider.cl",
  "walmart.cl",
  "mercadolibre.com",
  "mercadolibre.cl",
  "mercadopago.com",
  "amazon.com",
  "paypal.com",
  "uber.com",
  "rappi.com",
  "pedidosya.com",
  "netflix.com",
  "spotify.com",
  "youtube.com",
  "anthropic.com",
  "claude.ai",
  "openai.com",
  "chatgpt.com",
  "facebook.com",
  "facebookmail.com",
  "meta.com",
  "instagram.com",
  "tiktok.com",
  "twitter.com",
  "x.com",
  "pinterest.com",
  "quora.com",
  "medium.com",
  "canva.com",
  "notion.so",
  "figma.com",
];
// Direcciones de envío automático.
const AUTOMATICO =
  /no[-_.]?reply|do[-_.]?not[-_.]?reply|^(notificaci[oó]nes?|notifications?|notify|newsletters?|news|mailer|mailer-daemon|boletin|marketing|promo(ciones|tions)?|ofertas|offers|alertas?|alerts?|avisos?|billing|receipts?|invoices?|boletas?|updates?|digest|bounce|system|automated|info|hello|hola|contacto|contact|support|soporte|ayuda|help|team|equipo|admin|accounts?)([-_.+0-9]|$)/i;
// Palabras que delatan una empresa o un servicio en el nombre.
const EMPRESA = new Set([
  "team",
  "equipo",
  "soporte",
  "support",
  "servicio",
  "servicios",
  "service",
  "ventas",
  "ofertas",
  "notificaciones",
  "notifications",
  "admin",
  "info",
  "news",
  "newsletter",
  "boletín",
  "centro",
  "banco",
  "tienda",
  "store",
  "seguridad",
  "security",
  "billing",
  "ayuda",
  "help",
  "mail",
  "correo",
  "comunidad",
  "community",
  "cuenta",
  "account",
]);

const dominioDe = (correo: string) =>
  correo.toLowerCase().split("@")[1]?.trim() ?? "";
const enDominio = (dominio: string, lista: string[]) =>
  lista.some((d) => dominio === d || dominio.endsWith(`.${d}`));

// «Ana Pérez», «Nicolás Arancibia»: dos a cuatro palabras con letras, sin palabras de empresa.
function pareceDePersona(nombre: string): boolean {
  const n = nombre.trim();
  if (!/^\p{L}[\p{L}'’.-]*(\s+\p{L}[\p{L}'’.-]*){1,3}$/u.test(n)) return false;
  return !n
    .toLowerCase()
    .split(/\s+/)
    .some((p) => EMPRESA.has(p));
}

// null = dudoso: lo decide Neka.
export function reglaDe(c: CorreoResumen, r: ReglasCorreo): Regla | null {
  const correo = c.de.correo.toLowerCase();
  const dominio = dominioDe(correo);
  if (enDominio(dominio, r.universidad))
    return { tipo: "importante", razon: "universidad" };
  if (r.propios.some((p) => p.toLowerCase() === correo))
    return { tipo: "importante", razon: "persona" };
  const local = correo.split("@")[0] ?? "";
  if (c.lista || AUTOMATICO.test(local) || enDominio(dominio, RUIDO))
    return { tipo: "ruido" };
  if (pareceDePersona(c.de.nombre))
    return { tipo: "importante", razon: "persona" };
  return null;
}

// Tus cuentas, y como universidad el dominio de cada una que no sea de correo personal.
export function reglasDe(cuentas: Cuenta[]): ReglasCorreo {
  const propios = cuentas.map((c) => c.correo);
  const trabajo = propios
    .map(dominioDe)
    .filter((d) => d && !PUBLICOS.includes(d));
  return {
    propios,
    universidad: [...new Set([...UNIVERSIDAD, ...trabajo])],
  };
}
