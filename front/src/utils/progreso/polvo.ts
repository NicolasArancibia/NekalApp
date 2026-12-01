import { activeItems, AppData, Item, localDay, passive } from "../model";
import { diasHasta, fechaDe } from "../espacio";

// Polvo estelar (V2/J): cada cosa con fecha da 3 de polvo cuando llega su día,
// sin hacer nada. Se anota en `rewards` con la clave `<id>:polvo`, así que se
// paga una sola vez por cosa aunque se sincronice o se reabra. Puro, sin React.
export const POLVO_POR_COSA = 3;
// El polvo cuenta desde este día: los puntos viejos no suman (empezar de cero).
export const INICIO_POLVO = "2026-12-02";
export const RAZON_POLVO = "Polvo estelar";

const claveDe = (id: string) => `${id}:polvo`;
const esDePolvo = (clave: string) => clave.endsWith(":polvo");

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

// Devuelve el mismo objeto si no hay nada nuevo que pagar.
export function ganarPolvo(d: AppData, now: number): AppData {
  const nuevos = pendientesDePolvo(d, now);
  if (!nuevos.length) return d;
  const at = new Date(now).toISOString();
  return {
    ...d,
    rewards: [
      ...d.rewards,
      ...nuevos.map((i) => ({
        key: claveDe(i.id),
        itemId: i.id,
        points: POLVO_POR_COSA,
        at,
        reason: RAZON_POLVO,
      })),
    ],
  };
}

export const totalPolvo = (d: AppData): number =>
  d.rewards
    .filter((r) => esDePolvo(r.key))
    .reduce((suma, r) => suma + r.points, 0);
