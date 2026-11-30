import type { Ventana } from "./espacio";

// Lo que el Espacio recuerda en el dispositivo (spec H2 §5): el tiempo elegido y
// el centro del círculo (I4, maqueta 10). Un valor viejo con la vista («mesas» o
// «plano») se ignora, porque el Espacio ya solo tiene el círculo.
export const VENTANAS: Ventana[] = ["hoy", "semana", "2semanas", "todo"];
export const CENTROS = ["agujero", "esfera"] as const;
export type Centro = (typeof CENTROS)[number];
export type PrefsEspacio = { ventana: Ventana; centro: Centro };

export function leerPrefs(raw: string | null): PrefsEspacio {
  try {
    const p = raw ? JSON.parse(raw) : null;
    const ventana = VENTANAS.find((v) => v === p?.ventana);
    const centro = CENTROS.find((c) => c === p?.centro);
    return { ventana: ventana ?? "semana", centro: centro ?? "agujero" };
  } catch {
    return { ventana: "semana", centro: "agujero" };
  }
}
