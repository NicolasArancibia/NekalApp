import { AppData, localDay, passive } from "./model";
import { ocupaTiempo, timedItems } from "./espacio";

// Tiempo libre (7/12): los huecos de tu jornada en los próximos días, con la misma
// idea de «ocupado» que usa Neka para buscar hueco (buscarHueco en planner.ts): lo
// pendiente con hora ocupa; lo hecho, las notas e ideas y lo de todo el día no.
// Puro, sin React.
export type Bloque = { inicio: string; fin: string; minutos: number };
export type DiaLibre = { dia: string; bloques: Bloque[]; minutos: number };

const CUARTO = 15 * 60000;

export function tiempoLibre(
  d: AppData,
  now: number,
  dias = 7,
  minimo = 30,
): DiaLibre[] {
  const ocupado = timedItems(d)
    .filter(
      (i) =>
        i.scheduledAt &&
        !passive(i) &&
        i.status !== "completado" &&
        ocupaTiempo(i),
    )
    .map((i) => {
      const a = Date.parse(i.scheduledAt);
      return [a, a + i.duration * 60000] as const;
    })
    .sort((x, y) => x[0] - y[0]);
  const hoy = new Date(now);
  const out: DiaLibre[] = [];
  for (let k = 0; k < dias; k++) {
    const base = new Date(
      hoy.getFullYear(),
      hoy.getMonth(),
      hoy.getDate() + k,
    ).getTime();
    let desde = base + d.preferences.dayStart * 3600000;
    const hasta = base + d.preferences.dayEnd * 3600000;
    if (k === 0) desde = Math.max(desde, Math.ceil(now / CUARTO) * CUARTO);
    const bloques: Bloque[] = [];
    const agregar = (a: number, b: number) => {
      const minutos = Math.round((b - a) / 60000);
      if (minutos >= minimo)
        bloques.push({
          inicio: new Date(a).toISOString(),
          fin: new Date(b).toISOString(),
          minutos,
        });
    };
    let cursor = desde;
    for (const [a, b] of ocupado) {
      if (b <= cursor || a >= hasta) continue;
      if (a > cursor) agregar(cursor, Math.min(a, hasta));
      cursor = Math.max(cursor, b);
      if (cursor >= hasta) break;
    }
    if (cursor < hasta) agregar(cursor, hasta);
    out.push({
      dia: localDay(new Date(base)),
      bloques,
      minutos: bloques.reduce((n, x) => n + x.minutos, 0),
    });
  }
  return out;
}

// «3 h 30 min», «45 min», «2 h».
export function duracionTexto(minutos: number): string {
  const h = Math.floor(minutos / 60),
    m = minutos % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}
