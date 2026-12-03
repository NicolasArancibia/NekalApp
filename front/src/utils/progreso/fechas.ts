import { localDay } from "../model";

// Días de calendario, no milisegundos: el cambio de horario no corre la cuenta.
// Vive aparte para que `desde.ts` y `polvo.ts` no se importen en círculo.
export const sumarDias = (dia: string, n: number) => {
  const [y, m, d] = dia.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n));
};
