// Pases cortos que trajo el servidor, en memoria. Se renuevan antes de vencer (V2/N).
import type { Pase } from "./servidor";

export const MARGEN_MS = 60_000;

export function crearCachePases(ahora: () => number = Date.now) {
  const pases = new Map<string, Pase>();
  return {
    // Solo devuelve el pase si todavía le quedan más de MARGEN_MS.
    get(clave: string): Pase | null {
      const p = pases.get(clave);
      return p && p.vence - ahora() > MARGEN_MS ? p : null;
    },
    set(clave: string, pase: Pase): void {
      pases.set(clave, pase);
    },
    borrar(clave: string): void {
      pases.delete(clave);
    },
  };
}
