import { activeItems, AppData, Item, localDay, passive } from "../model";
import { diasHasta, fechaDe } from "../espacio";
import type { Rachas } from "./dias";
import { esperandoNube } from "../conexiones/estado";
import { sumarDias } from "./fechas";

// Polvo estelar (V2/J): cada cosa con fecha da 3 de polvo cuando llega su día,
// sin hacer nada. Se anota en `rewards` con la clave `<id>:polvo`, así que se
// paga una sola vez por cosa aunque se sincronice o se reabra. Puro, sin React.
export const POLVO_POR_COSA = 3;
// El polvo cuenta desde este día: los puntos viejos no suman (empezar de cero).
export const INICIO_POLVO = "2026-12-02";
export const RAZON_POLVO = "Polvo estelar";

const claveDe = (id: string) => `${id}:polvo`;
export const esDePolvo = (clave: string) => clave.endsWith(":polvo");

// Lo que debe pagar hoy: con fecha, ya llegada, no pasiva (nota o idea), que no
// sea de día completo (feriados, viajes) y que se tenía antes de que llegara su
// día (lo que se importa después de pasado no suma hacia atrás).
export function pendientesDePolvo(d: AppData, now: number): Item[] {
  const pagadas = new Set(
    d.rewards.filter((r) => esDePolvo(r.key)).map((r) => r.key),
  );
  return activeItems(d).filter((i) => {
    if (passive(i) || i.origen?.diaCompleto || pagadas.has(claveDe(i.id)))
      return false;
    const fecha = fechaDe(i);
    if (!fecha || diasHasta(fecha, now) > 0) return false;
    const dia = localDay(new Date(fecha));
    return dia >= INICIO_POLVO && dia >= localDay(new Date(i.createdAt));
  });
}

// Tope por día: crear 50 eventos no debe subir de nivel sin hacer nada. Lo que pasa
// del tope igual se lo come el centro (queda pagado), pero con 0 de polvo.
export const TOPE_POLVO_DIA = 10;

// Devuelve el mismo objeto si no hay nada nuevo que pagar.
export function ganarPolvo(d: AppData, now: number): AppData {
  const nuevos = pendientesDePolvo(d, now).sort((a, b) =>
    fechaDe(a).localeCompare(fechaDe(b)),
  );
  if (!nuevos.length) return d;
  const pagadasPorDia = new Map<string, number>();
  for (const r of d.rewards)
    if (esDePolvo(r.key) && r.points > 0) {
      const dia = localDay(new Date(r.at));
      pagadasPorDia.set(dia, (pagadasPorDia.get(dia) ?? 0) + 1);
    }
  return {
    ...d,
    rewards: [
      ...d.rewards,
      // `at` es el día de la cosa (cuando llegó), no cuándo se abrió la app: así la
      // racha y el polvo de la semana no dependen de abrir Nekal todos los días.
      ...nuevos.map((i) => {
        const dia = localDay(new Date(fechaDe(i)));
        const ya = pagadasPorDia.get(dia) ?? 0;
        const paga = ya < TOPE_POLVO_DIA;
        if (paga) pagadasPorDia.set(dia, ya + 1);
        return {
          key: claveDe(i.id),
          itemId: i.id,
          points: paga ? POLVO_POR_COSA : 0,
          at: new Date(fechaDe(i)).toISOString(),
          reason: RAZON_POLVO,
        };
      }),
    ],
  };
}

export const totalPolvo = (d: AppData): number =>
  d.rewards
    .filter((r) => esDePolvo(r.key))
    .reduce((suma, r) => suma + r.points, 0);

// Cuántas cosas se ha comido el centro (una recompensa de polvo por cosa).
export const cosasComidas = (d: AppData): number =>
  d.rewards.filter((r) => esDePolvo(r.key)).length;

const diasConPolvo = (d: AppData): Set<string> =>
  new Set(
    d.rewards
      .filter((r) => esDePolvo(r.key))
      .map((r) => localDay(new Date(r.at))),
  );

// Racha: días locales seguidos en los que el centro se comió algo. Hoy sin
// polvo todavía no corta la racha (igual que en `rachas` de dias.ts).
export function rachaDePolvo(d: AppData, now: number): Rachas {
  const dias = diasConPolvo(d);
  if (!dias.size) return { racha: 0, record: 0, hoySuma: false };
  const hoy = localDay(new Date(now));
  let record = 0,
    corrida = 0;
  for (let dia = [...dias].sort()[0]; dia <= hoy; dia = sumarDias(dia, 1)) {
    if (dias.has(dia)) record = Math.max(record, ++corrida);
    else if (dia < hoy) corrida = 0;
  }
  let racha = 0;
  let dia = dias.has(hoy) ? hoy : sumarDias(hoy, -1);
  while (dias.has(dia)) {
    racha++;
    dia = sumarDias(dia, -1);
  }
  return { racha, record, hoySuma: dias.has(hoy) };
}

// Polvo ganado desde el lunes (local) de esta semana.
export function polvoSemana(d: AppData, now: number): number {
  const hoy = new Date(now);
  const lunes = new Date(
    hoy.getFullYear(),
    hoy.getMonth(),
    hoy.getDate() - ((hoy.getDay() + 6) % 7),
  ).getTime();
  return d.rewards
    .filter((r) => esDePolvo(r.key) && Date.parse(r.at) >= lunes)
    .reduce((suma, r) => suma + r.points, 0);
}

// Antes de la primera sincronización con la nube los datos locales pueden estar
// viejos o vacíos (dispositivo nuevo): no se paga hasta que terminen de cargar.
export const puedeGanarPolvo = (estadoNube: string, ready: boolean): boolean =>
  ready && !esperandoNube(estadoNube);
