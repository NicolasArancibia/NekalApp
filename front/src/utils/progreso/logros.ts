import { AppData, LogroId } from "../model";
import { CONECTANDO, SINCRONIZANDO } from "../estadosNube";
import { nivelDe, puntosParaNivel } from "./nivel";
import { cosasComidas, totalPolvo } from "./polvo";
import { rachaDeVisitas } from "./visitas";

// Logros (spec E §6 y F, rehechos en V2/J): 21 iguales para todas las cuentas.
// Los ya vistos nunca se pierden.
export type Familia = "constancia" | "volumen" | "primeras";
export type Logro = {
  id: LogroId;
  familia: Familia;
  nombre: string;
  corto: string;
  icono: string;
  frase: string;
  pista?: string;
};
export type Hechos = {
  record: number; // mejor racha de días abriendo Nekal (escudo semanal)
  cosasComidas: number; // cosas que se comió el centro
  cuentas: number; // cuentas de Google u Outlook conectadas
  puntos: number; // polvo estelar
  nivel: number;
  audio: boolean;
  plan: boolean;
  amigos: number;
};
export type Cola =
  | { tipo: "uno"; id: LogroId }
  | { tipo: "resumen"; ids: LogroId[]; lanzamiento: boolean }
  | null;

// Separador de miles a mano: no depende del idioma del dispositivo.
export const miles = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

const umbral = (id: LogroId) => Number(id.split("-").pop());

const racha = (n: number): Logro => ({
  id: `racha-${n}` as LogroId,
  familia: "constancia",
  nombre: `Racha de ${n} días`,
  corto: `Racha de ${n} días`,
  icono: "flame-outline",
  frase: `Abriste Nekal ${n} días seguidos.`,
});
// «comidas-N» cuenta las cosas que se comió el centro. Antes era «listas-N» (puntaje
// por «hecho»): se cambió el id para que nadie herede un logro con otro significado.
const listas = (n: number): Logro => ({
  id: `comidas-${n}` as LogroId,
  familia: "volumen",
  nombre: `El centro se comió ${miles(n)} cosas`,
  corto: `${miles(n)} cosas`,
  icono: "planet-outline",
  frase: `Tu Espacio ya se comió ${miles(n)} cosas.`,
});
const nivel = (n: number): Logro => ({
  id: `nivel-${n}` as LogroId,
  familia: "volumen",
  nombre: `Nivel ${n}`,
  corto: `Nivel ${n}`,
  icono: "star-outline",
  frase: `Llegaste al nivel ${n}.`,
});
const primera = (
  id: LogroId,
  nombre: string,
  corto: string,
  icono: string,
  frase: string,
  pista: string,
): Logro => ({ id, familia: "primeras", nombre, corto, icono, frase, pista });

// V2/J: 21 logros. Salen «semana-perfecta», «primera-rutina», «primera-meta» y
// «primer-dia-100» (dependían de completar y de rutinas y metas). «primera-mesa»
// pasa a «primera-cuenta» (la primera cuenta conectada), con id nuevo.
export const CATALOGO: Logro[] = [
  ...[3, 7, 14, 30, 60, 100].map(racha),
  ...[10, 50, 100, 250, 500, 1000].map(listas),
  ...[5, 10, 15, 20].map(nivel),
  primera(
    "primera-cosa",
    "Primera cosa que se comió el centro",
    "Primera cosa",
    "planet-outline",
    "El centro se comió tu primera cosa.",
    "Espera a que llegue el día de algo con fecha.",
  ),
  primera(
    "primera-cuenta",
    "Primera cuenta conectada",
    "Primera cuenta",
    "link-outline",
    "Conectaste tu primera cuenta de Google u Outlook.",
    "Conecta tu calendario en Ajustes.",
  ),
  primera(
    "primer-audio",
    "Primer audio a Neka",
    "Primer audio",
    "mic-outline",
    "Le hablaste a Neka por primera vez.",
    "Mantén el micrófono y háblale a Neka.",
  ),
  primera(
    "primer-plan",
    "Primer plan de Neka aceptado",
    "Primer plan",
    "chatbubble-ellipses-outline",
    "Aceptaste tu primer plan de Neka.",
    "Acepta un plan que te proponga Neka.",
  ),
  primera(
    "primer-amigo",
    "Primer amigo",
    "Primer amigo",
    "people-outline",
    "Te hiciste amigo de alguien en Nekal.",
    "Agrega a alguien con su código.",
  ),
];
// Los logros vigentes; un id viejo ya visto que ya no está aquí se ignora.
const IDS_VIGENTES: LogroId[] = CATALOGO.map((l) => l.id);
export const TOTAL_LOGROS = IDS_VIGENTES.length;
// De una lista de ids (por ejemplo la tarjeta publicada por un amigo con una
// versión anterior) deja solo los que hoy existen en el catálogo.
export const logrosVigentes = (ids: LogroId[]): LogroId[] =>
  ids.filter((id) => IDS_VIGENTES.includes(id));

// `amigos`: amistades aceptadas (subproyecto F); no vive en AppData.
export function hechosDe(d: AppData, now: number, amigos = 0): Hechos {
  const puntos = totalPolvo(d);
  return {
    record: rachaDeVisitas(d, now).record,
    cosasComidas: cosasComidas(d),
    cuentas: d.conexiones.cuentas.length,
    puntos,
    nivel: nivelDe(puntos).nivel,
    audio: d.messages.some((x) => x.isUser && !!x.audio),
    plan: d.messages.some((x) => x.estado === "aceptado"),
    amigos,
  };
}

export function cumple(id: LogroId, h: Hechos): boolean {
  if (id.startsWith("racha-")) return h.record >= umbral(id);
  if (id.startsWith("comidas-")) return h.cosasComidas >= umbral(id);
  if (id.startsWith("nivel-")) return h.nivel >= umbral(id);
  return (
    (
      {
        "primera-cosa": h.cosasComidas >= 1,
        "primera-cuenta": h.cuentas >= 1,
        "primer-audio": h.audio,
        "primer-plan": h.plan,
        "primer-amigo": h.amigos >= 1,
      } as Record<string, boolean>
    )[id as string] ?? false
  );
}


export function avance(
  id: LogroId,
  h: Hechos,
): { valor: number; texto: string } {
  if (cumple(id, h)) return { valor: 1, texto: "Logrado" };
  const n = umbral(id);
  if (id.startsWith("racha-"))
    return { valor: Math.min(1, h.record / n), texto: `${h.record}/${n}` };
  if (id.startsWith("comidas-"))
    return {
      valor: Math.min(1, h.cosasComidas / n),
      texto: `${miles(h.cosasComidas)}/${miles(n)}`,
    };
  if (id.startsWith("nivel-")) {
    const valor = Math.min(1, h.puntos / puntosParaNivel(n));
    return { valor, texto: `${Math.round(valor * 100)}%` };
  }
  return { valor: 0, texto: "Pendiente" };
}

const vistoEn = (d: AppData, id: LogroId) =>
  d.logros.find((v) => v.id === id)?.at;

export const desbloqueados = (d: AppData, h: Hechos): LogroId[] =>
  IDS_VIGENTES.filter((id) => cumple(id, h) || !!vistoEn(d, id));

export const porVer = (d: AppData, h: Hechos): LogroId[] =>
  IDS_VIGENTES.filter((id) => cumple(id, h) && !vistoEn(d, id));

export function siguiente(d: AppData, h: Hechos): Cola {
  const ids = porVer(d, h);
  if (!ids.length) return null;
  if (ids.length < 4) return { tipo: "uno", id: ids[0] };
  return { tipo: "resumen", ids, lanzamiento: d.logros.length === 0 };
}

export function verLogros(d: AppData, ids: LogroId[], now: number): AppData {
  const at = new Date(now).toISOString();
  const nuevos = ids.filter(
    (id, k) => !vistoEn(d, id) && ids.indexOf(id) === k,
  );
  return nuevos.length
    ? { ...d, logros: [...d.logros, ...nuevos.map((id) => ({ id, at }))] }
    : d;
}

// 4 logrados más recientes y 4 bloqueados más cerca; se completa hasta 8.
export function paraPerfil(
  d: AppData,
  h: Hechos,
  now: number,
): { id: LogroId; logrado: boolean }[] {
  const ahora = new Date(now).toISOString();
  const logrados = desbloqueados(d, h).sort((a, b) =>
    (vistoEn(d, b) ?? ahora).localeCompare(vistoEn(d, a) ?? ahora),
  );
  const bloqueados = IDS_VIGENTES.filter((id) => !logrados.includes(id)).sort(
    (a, b) => avance(b, h).valor - avance(a, h).valor,
  );
  const nL = Math.min(logrados.length, Math.max(4, 8 - bloqueados.length));
  const nB = Math.min(bloqueados.length, 8 - nL);
  return [
    ...logrados.slice(0, nL).map((id) => ({ id, logrado: true })),
    ...bloqueados.slice(0, nB).map((id) => ({ id, logrado: false })),
  ];
}

// El modal de logro sale solo si no hay hojas abiertas, grabación ni plan de
// Neka, y (con cuenta) después de la primera sincronización (spec E §6.3).
export function listoParaLogro(e: {
  hojas: number;
  grabando: boolean;
  planAbierto: boolean;
  conCuenta: boolean;
  estadoNube: string;
}): boolean {
  const sincronizando =
    e.conCuenta &&
    (e.estadoNube === CONECTANDO || e.estadoNube === SINCRONIZANDO);
  return !e.hojas && !e.grabando && !e.planAbierto && !sincronizando;
}
