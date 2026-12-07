import type { AppData } from "../model";
import type { Cuenta, CorreoResumen } from "./tipos";

// Qué correo es importante, por reglas fijas, antes de preguntarle a Neka. Así lo
// importante no cambia de una carga a otra y lo que es claramente ruido (tiendas,
// redes, avisos automáticos) ni se le envía a la IA. Puro y con pruebas.

export type RazonRegla = "persona" | "universidad" | "cuenta" | "relacionado";
export type Regla =
  { tipo: "ruido" } | { tipo: "importante"; razon: RazonRegla; sobre?: string };

// Lo que la persona elige (en este dispositivo): qué cuenta como importante.
export type PrefsCorreo = {
  personas: boolean;
  universidad: boolean;
  ruido: boolean; // esconder promociones y avisos automáticos
  proyectos: boolean; // temas que se repiten en tu agenda
  cuentas: string[]; // todo lo que llega a estas cuentas es importante
};
export const PREFS_CORREO: PrefsCorreo = {
  personas: true,
  universidad: true,
  ruido: true,
  proyectos: true,
  cuentas: [],
};
export type ReglasCorreo = {
  propios: string[];
  universidad: string[];
  prefs?: PrefsCorreo;
  temas?: string[];
};

export function leerPrefsCorreo(raw: string | null): PrefsCorreo {
  try {
    const p = raw ? JSON.parse(raw) : null;
    const si = (v: unknown, defecto: boolean) =>
      typeof v === "boolean" ? v : defecto;
    return {
      personas: si(p?.personas, true),
      universidad: si(p?.universidad, true),
      ruido: si(p?.ruido, true),
      proyectos: si(p?.proyectos, true),
      cuentas: Array.isArray(p?.cuentas)
        ? p.cuentas.filter((x: unknown) => typeof x === "string")
        : [],
    };
  } catch {
    return { ...PREFS_CORREO };
  }
}

// Dominios de la universidad que siempre cuentan (los de tus cuentas de trabajo se suman).
const UNIVERSIDAD = ["udd.cl"];
// Canvas manda sus avisos (tareas, notas, anuncios) desde instructure.com: son de tus
// ramos, aunque lleguen desde «notifications@».
const CANVAS = ["instructure.com"];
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

// Sin tildes y en minúsculas, para comparar «MAÍZ» con «maiz».
const sinTildes = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const escapar = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const contiene = (texto: string, tema: string) =>
  new RegExp(`(^|[^a-z0-9])${escapar(sinTildes(tema))}([^a-z0-9]|$)`).test(
    texto,
  );

// null = dudoso: lo decide Neka.
export function reglaDe(c: CorreoResumen, r: ReglasCorreo): Regla | null {
  const p = r.prefs ?? PREFS_CORREO;
  const correo = c.de.correo.toLowerCase();
  const dominio = dominioDe(correo);
  if (
    p.universidad &&
    (enDominio(dominio, r.universidad) || enDominio(dominio, CANVAS))
  )
    return { tipo: "importante", razon: "universidad" };
  // Tus correos de prueba a ti mismo siempre cuentan.
  if (r.propios.some((x) => x.toLowerCase() === correo))
    return { tipo: "importante", razon: "persona" };
  if (p.cuentas.some((x) => x.toLowerCase() === c.cuenta.toLowerCase()))
    return { tipo: "importante", razon: "cuenta" };
  const local = correo.split("@")[0] ?? "";
  if (
    p.ruido &&
    (c.lista || AUTOMATICO.test(local) || enDominio(dominio, RUIDO))
  )
    return { tipo: "ruido" };
  if (p.proyectos && r.temas?.length) {
    const texto = sinTildes(
      `${c.asunto} ${c.extracto.slice(0, 300)} ${c.de.nombre}`,
    );
    const tema = r.temas.find((t) => contiene(texto, t));
    if (tema) return { tipo: "importante", razon: "relacionado", sobre: tema };
  }
  if (p.personas && pareceDePersona(c.de.nombre))
    return { tipo: "importante", razon: "persona" };
  return null;
}

// Palabras de agenda que no dicen de qué trata algo.
const CORRIENTES = new Set([
  "para",
  "como",
  "desde",
  "hasta",
  "entre",
  "sobre",
  "esta",
  "este",
  "estos",
  "estas",
  "con",
  "sin",
  "que",
  "una",
  "uno",
  "unos",
  "reunión",
  "reunion",
  "tarea",
  "evento",
  "visita",
  "meeting",
  "clase",
  "revisar",
  "entregar",
  "hacer",
  "terminar",
  "preparar",
  "estudiar",
  "cita",
  "trabajo",
  "llamar",
  "comprar",
  "enviar",
  "pagar",
  "ir",
  "ver",
]);
const DIA_MS = 86_400_000;

// De qué trata tu agenda: los nombres de tus mesas y las palabras que se repiten en
// lo de estos días (de un mes atrás a dos meses adelante). Si tienes varias cosas
// de «maíz», un correo sobre maíz probablemente te importa.
export function temasDe(d: AppData, ahora: number): string[] {
  const salida = new Map<string, string>();
  for (const w of d.workspaces) {
    const n = w.name.trim().toLowerCase();
    if (n.length >= 3 && n !== "general") salida.set(sinTildes(n), n);
  }
  const cuenta = new Map<string, { n: number; texto: string }>();
  for (const i of d.items) {
    if (i.deletedAt) continue;
    const t = Date.parse(i.scheduledAt || i.dueAt);
    if (!(t >= ahora - 30 * DIA_MS && t <= ahora + 60 * DIA_MS)) continue;
    const vistas = new Set<string>();
    for (const palabra of i.title.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
      const k = sinTildes(palabra);
      if (k.length < 4 || CORRIENTES.has(palabra) || vistas.has(k)) continue;
      vistas.add(k);
      const previo = cuenta.get(k);
      cuenta.set(k, {
        n: (previo?.n ?? 0) + 1,
        texto: previo?.texto ?? palabra,
      });
    }
  }
  [...cuenta.entries()]
    .filter(([, v]) => v.n >= 2)
    .sort((a, b) => b[1].n - a[1].n || a[0].localeCompare(b[0]))
    .slice(0, 12)
    .forEach(([k, v]) => salida.set(k, v.texto));
  return [...salida.values()];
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
