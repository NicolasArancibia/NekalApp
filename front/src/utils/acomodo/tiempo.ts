import {
  arbol,
  diasHasta,
  enVentana,
  estaAtrasada,
  Estado,
  estadoDe,
  fechaDe,
  timedItems,
  Ventana,
} from "../espacio";
import { AppData, Item, localDay, passive } from "../model";

// Acomodo de la vista Tiempo (spec B §3.1): hoy al centro, un anillo por
// tramo de tiempo y una porción del círculo por mesa. Puro, sin React.
export type Radios = {
  centro: number;
  hoy: number;
  manana: number;
  ventanaDesde: number;
  ventanaHasta: number;
  sinFecha: number;
};
// Grados, 0 = arriba, sentido horario.
export type Sector = { workspaceId: string; desde: number; hasta: number };
export type NodoTiempo = {
  id: string;
  workspaceId: string;
  x: number;
  y: number;
  estado: Estado;
  anillo: "hoy" | "manana" | "ventana" | "sinFecha";
};

const SEPARACION = 14; // px entre centros de dos cosas
const SECTOR_MINIMO = 30;

// I4 (maqueta 11): en «Hoy» el anillo de hoy crece y los vacíos se juntan con él;
// en las demás ventanas los anillos son los mismos.
export const radiosPara = (lado: number, v: Ventana = "semana"): Radios =>
  v === "hoy"
    ? {
        centro: 0.07 * lado,
        hoy: 0.3 * lado,
        manana: 0.3 * lado,
        ventanaDesde: 0.3 * lado,
        ventanaHasta: 0.3 * lado,
        sinFecha: 0.47 * lado,
      }
    : {
        centro: 0.07 * lado,
        hoy: 0.14 * lado,
        manana: 0.24 * lado,
        ventanaDesde: 0.3 * lado,
        ventanaHasta: 0.4 * lado,
        sinFecha: 0.47 * lado,
      };

// Qué anillos se dibujan: en «Hoy» no hay mañana ni banda.
export const anillosVisibles = (v: Ventana) => ({
  manana: v !== "hoy",
  ventana: v !== "hoy",
});

// Último día que cabe en la banda de la ventana (desde el día 2).
const ultimoDia = (v: Ventana) =>
  ({ hoy: 6, semana: 6, "2semanas": 13, todo: 30 })[v];

// En «Todo» la banda es progresiva: los primeros 14 días ocupan el 60 % y lo
// demás, hasta 180 días, se reparte en el resto. Así lo lejano no se amontona.
const DIAS_TODO = 14;
const LIMITE_TODO = 180;
const TRAMO_TODO = 0.6;

// Dónde cae un día dentro de la banda: 0 (día 2) a 1 (borde).
export function escalaBanda(dias: number, v: Ventana): number {
  if (v === "todo") {
    if (dias <= DIAS_TODO)
      return (Math.max(2, dias) - 2) / (DIAS_TODO - 2) * TRAMO_TODO;
    return (
      TRAMO_TODO +
      (1 - TRAMO_TODO) *
        Math.min(1, Math.log(dias / DIAS_TODO) / Math.log(LIMITE_TODO / DIAS_TODO))
    );
  }
  const ultimo = ultimoDia(v);
  return (Math.min(dias, ultimo) - 2) / (ultimo - 2);
}

// Lo contrario: a qué día corresponde un lugar de la banda (0 a 1).
export function diasEnBanda(t: number, v: Ventana): number {
  const x = Math.min(1, Math.max(0, t));
  if (v === "todo") {
    if (x <= TRAMO_TODO)
      return 2 + Math.round((x / TRAMO_TODO) * (DIAS_TODO - 2));
    return Math.round(
      DIAS_TODO *
        Math.exp(
          ((x - TRAMO_TODO) / (1 - TRAMO_TODO)) *
            Math.log(LIMITE_TODO / DIAS_TODO),
        ),
    );
  }
  return 2 + Math.round(x * (ultimoDia(v) - 2));
}

const pendientes = (d: AppData) =>
  timedItems(d).filter((i) => !passive(i) && i.status !== "completado");

// Proporcional a lo pendiente de cada mesa, con un mínimo de 30°.
export function sectores(d: AppData): Sector[] {
  const mesas = arbol(d).map((a) => a.mesa);
  const cuenta = (id: string) =>
    pendientes(d).filter((i) => i.workspaceId === id).length;
  const total = mesas.reduce((s, w) => s + cuenta(w.id), 0);
  const sobra = 360 - SECTOR_MINIMO * mesas.length;
  let desde = 0;
  return mesas.map((w, k) => {
    const ancho =
      !total || sobra < 0
        ? 360 / mesas.length
        : SECTOR_MINIMO + (sobra * cuenta(w.id)) / total;
    const s = {
      workspaceId: w.id,
      desde,
      hasta: k === mesas.length - 1 ? 360 : desde + ancho,
    };
    desde = s.hasta;
    return s;
  });
}

type Puesto = { item: Item; anillo: NodoTiempo["anillo"]; r: number };

function puesto(i: Item, v: Ventana, now: number, rs: Radios): Puesto | null {
  if (passive(i) || !enVentana(i, v, now)) return null;
  if (!fechaDe(i)) return { item: i, anillo: "sinFecha", r: rs.sinFecha };
  const dias = diasHasta(fechaDe(i), now);
  if (dias <= 0) return { item: i, anillo: "hoy", r: rs.hoy };
  // Lo que está en curso más allá del tiempo elegido va afuera.
  if (v === "hoy") return { item: i, anillo: "sinFecha", r: rs.sinFecha };
  if (dias === 1) return { item: i, anillo: "manana", r: rs.manana };
  const ultimo = ultimoDia(v);
  if (dias > ultimo && v !== "todo")
    return { item: i, anillo: "sinFecha", r: rs.sinFecha };
  const t = escalaBanda(dias, v);
  return {
    item: i,
    anillo: "ventana",
    r: rs.ventanaDesde + t * (rs.ventanaHasta - rs.ventanaDesde),
  };
}

// `pasillo` (grados, I4/10): un hueco libre arriba, a las 12, donde van los
// rótulos de los anillos. Sin él (0) el acomodo es el de siempre.
export function acomodoTiempo(
  d: AppData,
  v: Ventana,
  now: number,
  lado: number,
  pasillo = 0,
): { nodos: NodoTiempo[]; sectores: Sector[]; radios: Radios } {
  const radios = radiosPara(lado, v);
  const lista = sectores(d);
  const c = lado / 2;
  const mitad = (pasillo * Math.PI) / 360;
  const escala = (2 * Math.PI - 2 * mitad) / (2 * Math.PI);
  const nodos: NodoTiempo[] = [];
  const grupos = new Map<string, Puesto[]>();
  for (const i of timedItems(d)) {
    const p = estaAtrasada(i, now) ? null : puesto(i, v, now, radios);
    if (!p || !lista.some((s) => s.workspaceId === i.workspaceId)) continue;
    const k = `${i.workspaceId}|${p.anillo}`;
    grupos.set(k, [...(grupos.get(k) ?? []), p]);
  }
  for (const s of lista)
    for (const anillo of ["hoy", "manana", "ventana", "sinFecha"] as const) {
      const ps = (grupos.get(`${s.workspaceId}|${anillo}`) ?? []).sort(
        (p, q) =>
          fechaDe(p.item).localeCompare(fechaDe(q.item)) ||
          p.item.id.localeCompare(q.item.id),
      );
      if (!ps.length) continue;
      // Cuántas caben en el arco a la distancia mínima; lo que sobra pasa a
      // otra fila, 14 px más afuera.
      const r0 = Math.min(...ps.map((p) => p.r));
      const paso = 2 * Math.asin(Math.min(1, SEPARACION / 2 / r0));
      // El arco de la mesa, comprimido para dejar el pasillo libre arriba.
      const ancho = (((s.hasta - s.desde) * Math.PI) / 180) * escala;
      const inicio = mitad + ((s.desde * Math.PI) / 180) * escala;
      const caben = Math.max(1, Math.floor(ancho / paso));
      ps.forEach((p, n) => {
        const fila = Math.floor(n / caben);
        const enFila = Math.min(caben, ps.length - fila * caben);
        const angulo = inicio + ((n % caben) + 0.5) * (ancho / enFila);
        const r = p.r + fila * SEPARACION;
        nodos.push({
          id: p.item.id,
          workspaceId: p.item.workspaceId,
          x: c + r * Math.sin(angulo),
          y: c - r * Math.cos(angulo),
          estado: estadoDe(p.item, d, v, now),
          anillo,
        });
      });
    }
  return { nodos, sectores: lista, radios };
}

// Burbujas «+N» (spec H2 §4): si un sector y anillo juntan más de `max` puntos,
// se dibujan los 3 primeros y el resto va en una burbuja en su centro; tocarla
// abre la lista. No se pierde ninguno.
export type Burbuja = {
  workspaceId: string;
  anillo: NodoTiempo["anillo"];
  x: number;
  y: number;
  ids: string[];
};
const PUNTOS_A_LA_VISTA = 3;

// I4: cuántos puntos caben en una fila de cada anillo. Sin mesas todo vive en un
// solo círculo, así que el tope de 6 de antes juntaba de más. `pasillo` son los
// grados libres arriba, donde van los rótulos.
export function capacidadAnillos(
  radios: Radios,
  pasillo = 0,
): Record<NodoTiempo["anillo"], number> {
  const arco = 2 * Math.PI * (1 - pasillo / 360);
  const caben = (r: number) =>
    Math.max(PUNTOS_A_LA_VISTA * 2, Math.floor((arco * r) / SEPARACION));
  return {
    hoy: caben(radios.hoy),
    manana: caben(radios.manana),
    ventana: caben(radios.ventanaDesde),
    sinFecha: caben(radios.sinFecha),
  };
}

// La burbuja se dibuja sobre su anillo, hacia donde están los puntos que junta.
// El promedio de los puntos de un círculo completo caía cerca del centro y la
// burbuja parecía algo de HOY (I4). `c` es el centro del círculo.
function posicionEnAnillo(
  resto: NodoTiempo[],
  c: number,
): { x: number; y: number } {
  const r =
    resto.reduce((s, n) => s + Math.hypot(n.x - c, n.y - c), 0) / resto.length;
  let sen = 0;
  let cos = 0;
  for (const n of resto) {
    const d = Math.hypot(n.x - c, n.y - c) || 1;
    sen += (n.x - c) / d;
    cos += -(n.y - c) / d;
  }
  // Muy repartidos: no hay dirección clara; va a la derecha, que no tiene rótulos.
  const angulo =
    Math.hypot(sen, cos) < 0.25 * resto.length
      ? Math.PI / 2
      : Math.atan2(sen, cos);
  return { x: c + r * Math.sin(angulo), y: c - r * Math.cos(angulo) };
}

export function agruparNodos(
  nodos: NodoTiempo[],
  max: number | Partial<Record<NodoTiempo["anillo"], number>> = 6,
  c?: number,
): { puntos: NodoTiempo[]; burbujas: Burbuja[] } {
  const grupos = new Map<string, NodoTiempo[]>();
  for (const n of nodos) {
    const k = `${n.workspaceId}|${n.anillo}`;
    grupos.set(k, [...(grupos.get(k) ?? []), n]);
  }
  const puntos: NodoTiempo[] = [];
  const burbujas: Burbuja[] = [];
  for (const g of grupos.values()) {
    const tope = typeof max === "number" ? max : (max[g[0].anillo] ?? 6);
    if (g.length <= tope) {
      puntos.push(...g);
      continue;
    }
    // Con la capacidad del anillo se muestran todos los que caben menos uno.
    const visibles =
      typeof max === "number"
        ? PUNTOS_A_LA_VISTA
        : Math.max(PUNTOS_A_LA_VISTA, tope - 1);
    const resto = g.slice(visibles);
    puntos.push(...g.slice(0, visibles));
    const pos =
      c === undefined
        ? {
            x: resto.reduce((s, n) => s + n.x, 0) / resto.length,
            y: resto.reduce((s, n) => s + n.y, 0) / resto.length,
          }
        : posicionEnAnillo(resto, c);
    burbujas.push({
      workspaceId: g[0].workspaceId,
      anillo: g[0].anillo,
      x: pos.x,
      y: pos.y,
      ids: resto.map((n) => n.id),
    });
  }
  return { puntos, burbujas };
}

// Al soltar: a qué día corresponde la distancia al centro. "" = sin fecha.
export function diaDesdeRadio(
  r: number,
  radios: Radios,
  v: Ventana,
  now: number,
): string {
  let dias: number;
  if (v === "hoy") {
    // Solo hay hoy y lo que no tiene fecha.
    if (r <= (radios.hoy + radios.sinFecha) / 2) dias = 0;
    else return "";
  } else if (r < (radios.hoy + radios.manana) / 2) dias = 0;
  else if (r < (radios.manana + radios.ventanaDesde) / 2) dias = 1;
  else if (r <= (radios.ventanaHasta + radios.sinFecha) / 2)
    dias = Math.max(
      2,
      diasEnBanda(
        (r - radios.ventanaDesde) / (radios.ventanaHasta - radios.ventanaDesde),
        v,
      ),
    );
  else return "";
  const hoy = new Date(now);
  return localDay(
    new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias),
  );
}
