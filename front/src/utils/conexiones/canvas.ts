import type { EventoFuera } from "./eventos";

// Calendario de Canvas (.ics) de solo lectura. Puro, sin red: el servidor baja el
// archivo y esta función lo traduce a eventos de afuera (como los de Google).
// Cubre lo que trae Canvas: DTSTART/DTEND en UTC («Z»), con zona («TZID») y de día
// completo («VALUE=DATE»). Las repeticiones (RRULE) no se expanden: Canvas no las usa.
export type EventoIcs = {
  uid: string;
  titulo: string;
  inicio: string;
  fin: string | null;
  diaCompleto: boolean;
  lugar: string;
  descripcion: string;
  cancelado: boolean;
  modificado: string;
};

const desescapar = (v: string) =>
  v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");

// Quita los dobleces de línea (RFC 5545: una línea que empieza con espacio o tab sigue a la anterior).
const desplegar = (texto: string) => texto.replace(/\r?\n[ \t]/g, "");

// Hora de pared en una zona → instante UTC, con el desfase que tenga esa zona en ese momento.
function desdeZona(
  a: number,
  m: number,
  d: number,
  h: number,
  mi: number,
  s: number,
  zona: string,
): number {
  const utcFalso = Date.UTC(a, m - 1, d, h, mi, s);
  const f = new Intl.DateTimeFormat("en-US", {
    timeZone: zona,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const p = Object.fromEntries(
    f.formatToParts(new Date(utcFalso)).map((x) => [x.type, Number(x.value)]),
  );
  const vistoComoUtc = Date.UTC(
    p.year,
    p.month - 1,
    p.day,
    p.hour,
    p.minute,
    p.second,
  );
  return utcFalso - (vistoComoUtc - utcFalso);
}

// «20261207T120000Z», «20261207T120000», «20261207» (día completo).
function instante(
  valor: string,
  params: Record<string, string>,
): { iso: string; diaCompleto: boolean } | null {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(
    valor.trim(),
  );
  if (!m) return null;
  const [a, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (!m[4]) {
    // Día completo: medianoche local del dispositivo (igual que los de Google).
    return { iso: new Date(a, mo - 1, d).toISOString(), diaCompleto: true };
  }
  const h = Number(m[4]),
    mi = Number(m[5]),
    s = Number(m[6]);
  let t: number;
  if (m[7]) t = Date.UTC(a, mo - 1, d, h, mi, s);
  else if (params.TZID) {
    try {
      t = desdeZona(a, mo, d, h, mi, s, params.TZID);
    } catch {
      return null; // zona desconocida: mejor no mostrar el evento que mostrarlo a la hora equivocada
    }
  } else t = new Date(a, mo - 1, d, h, mi, s).getTime();
  return Number.isFinite(t)
    ? { iso: new Date(t).toISOString(), diaCompleto: false }
    : null;
}

// Un renglón «NOMBRE;PARAM=V:valor» → nombre, parámetros y valor (el valor puede traer «:»).
function partir(linea: string) {
  const corte = linea.indexOf(":");
  if (corte < 0) return null;
  const [nombre, ...params] = linea.slice(0, corte).split(";");
  const parametros: Record<string, string> = {};
  for (const p of params) {
    const i = p.indexOf("=");
    if (i > 0) parametros[p.slice(0, i).toUpperCase()] = p.slice(i + 1);
  }
  return {
    nombre: nombre.toUpperCase(),
    parametros,
    valor: linea.slice(corte + 1),
  };
}

export function parseIcs(texto: string): EventoIcs[] {
  const lineas = desplegar(texto).split(/\r?\n/);
  const eventos: EventoIcs[] = [];
  let actual: Record<
    string,
    { parametros: Record<string, string>; valor: string }
  > | null = null;
  for (const l of lineas) {
    if (l === "BEGIN:VEVENT") {
      actual = {};
      continue;
    }
    if (l === "END:VEVENT") {
      if (actual) {
        const e = aEvento(actual);
        if (e) eventos.push(e);
      }
      actual = null;
      continue;
    }
    if (!actual) continue;
    const p = partir(l);
    if (p && !(p.nombre in actual))
      actual[p.nombre] = { parametros: p.parametros, valor: p.valor };
  }
  return eventos;
}

function aEvento(
  c: Record<string, { parametros: Record<string, string>; valor: string }>,
): EventoIcs | null {
  const ini = c.DTSTART && instante(c.DTSTART.valor, c.DTSTART.parametros);
  if (!ini) return null;
  const fin = c.DTEND && instante(c.DTEND.valor, c.DTEND.parametros);
  const mod = c["LAST-MODIFIED"] ?? c.DTSTAMP;
  const modInst = mod && instante(mod.valor, mod.parametros);
  return {
    uid: desescapar(c.UID?.valor ?? ""),
    titulo: desescapar(c.SUMMARY?.valor ?? ""),
    inicio: ini.iso,
    fin: fin ? fin.iso : null,
    diaCompleto: ini.diaCompleto,
    lugar: desescapar(c.LOCATION?.valor ?? ""),
    descripcion: desescapar(c.DESCRIPTION?.valor ?? ""),
    cancelado: (c.STATUS?.valor ?? "").toUpperCase() === "CANCELLED",
    modificado: modInst ? modInst.iso : "",
  };
}

// Lo que el espejo entiende: siempre de solo lectura. La versión sale de la hora de
// última modificación, así un cambio en Canvas se nota en la siguiente lectura.
export function aEventosFuera(
  eventos: EventoIcs[],
  calendario = "canvas",
): EventoFuera[] {
  return eventos.map((e) => {
    const fin = e.fin ? Date.parse(e.fin) : Date.parse(e.inicio);
    const ini = Date.parse(e.inicio);
    const minutos = Math.max(0, Math.round((fin - ini) / 60000));
    return {
      id: e.uid,
      calendario,
      titulo: e.titulo,
      inicio: e.inicio,
      minutos,
      diaCompleto: e.diaCompleto,
      lugar: e.lugar,
      descripcion: e.descripcion,
      version: e.modificado,
      actualizado: e.modificado,
      soloLectura: true,
      cancelado: e.cancelado,
    };
  });
}
