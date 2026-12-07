import { AppData, localDay, Reward } from "../model";
import type { Rachas } from "./dias";
import { sumarDias } from "./fechas";
import { esDePolvo } from "./polvo";

// Racha estilo Duolingo (7/12): cuenta los días en que abres Nekal. El polvo se gana
// solo, así que una racha por polvo solo se cortaba en un día vacío (un domingo
// libre). Ahora un día perdido por semana (lunes a domingo) lo cubre un escudo.
// Cada visita es un premio de 0 polvo con clave `<día>:visita`, agrupado por mes
// (`visitas-AAAA-MM`): viaja con la nube como el resto del historial y dos
// dispositivos se unen por clave sin chocar (syncModel). Puro, sin React.
export const RAZON_VISITA = "Visita";
export const esVisita = (clave: string) => clave.endsWith(":visita");

export const visitaDe = (dia: string): Reward => ({
  key: `${dia}:visita`,
  itemId: `visitas-${dia.slice(0, 7)}`,
  points: 0,
  at: `${dia}T12:00:00.000Z`,
  reason: RAZON_VISITA,
});

// Desde este día se anotan las visitas. Antes, la racha se medía con el polvo: esos
// días siguen contando, así nadie pierde la racha ni los logros que ya tenía.
export const INICIO_VISITAS = "2026-12-07";

const diasVisitados = (d: AppData): Set<string> => {
  const dias = new Set<string>();
  for (const r of d.rewards)
    if (esVisita(r.key)) dias.add(r.key.slice(0, 10));
    else if (esDePolvo(r.key)) {
      const dia = localDay(new Date(r.at));
      if (dia < INICIO_VISITAS) dias.add(dia);
    }
  return dias;
};

export const visitoHoy = (d: AppData, now: number): boolean => {
  const clave = `${localDay(new Date(now))}:visita`;
  return d.rewards.some((r) => r.key === clave);
};

// Devuelve el mismo objeto si hoy ya está anotado.
export function anotarVisita(d: AppData, now: number): AppData {
  if (visitoHoy(d, now)) return d;
  return {
    ...d,
    rewards: [...d.rewards, visitaDe(localDay(new Date(now)))],
  };
}

// Lunes de la semana de un día "AAAA-MM-DD" (local).
const lunesDe = (dia: string): string => {
  const [a, m, d] = dia.split("-").map(Number);
  const dow = new Date(a, m - 1, d).getDay();
  return sumarDias(dia, -((dow + 6) % 7));
};

// Se recorre desde la primera visita hasta hoy. Un día sin visita usa el escudo de
// su semana (no suma, pero no corta); sin escudo, la racha vuelve a cero. Hoy sin
// abrir todavía no corta.
export function rachaDeVisitas(d: AppData, now: number): Rachas {
  const dias = diasVisitados(d);
  if (!dias.size) return { racha: 0, record: 0, hoySuma: false };
  const hoy = localDay(new Date(now));
  const escudoUsado = new Set<string>();
  let record = 0,
    racha = 0;
  for (let dia = [...dias].sort()[0]; dia <= hoy; dia = sumarDias(dia, 1)) {
    if (dias.has(dia)) record = Math.max(record, ++racha);
    else if (dia === hoy) continue;
    else if (!escudoUsado.has(lunesDe(dia))) escudoUsado.add(lunesDe(dia));
    else racha = 0;
  }
  return { racha, record, hoySuma: dias.has(hoy) };
}
