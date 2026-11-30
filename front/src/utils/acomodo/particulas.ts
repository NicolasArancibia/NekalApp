// Partículas decorativas del Espacio (I4, maqueta 10): de vez en cuando entra un
// puntito desde fuera del mapa, se curva y cae al centro; muy rara vez entra Neka
// en un cohete. No cambian ningún dato. Puro, sin React.
export type Particula = {
  huevo: boolean;
  dur: number; // ms
  a0: number; // ángulo de partida, radianes
  sweep: number; // cuánto gira hasta llegar, radianes
  tam: number;
  morada: boolean;
};
export type Geometria = { c: number; lado: number; centro: number };

export const MAX_PARTICULAS = 9;
const ENTRE_PARTICULAS = [800, 2400] as const;
const ENTRE_HUEVOS = [50000, 100000] as const;
// El primer huevo tarda un poco más: no aparece apenas se abre el Espacio.
export const PRIMER_HUEVO = [40000, 80000] as const;

type Azar = () => number;
const entre = (azar: Azar, [a, b]: readonly [number, number]) =>
  a + azar() * (b - a);
export const esperaParticula = (azar: Azar) => entre(azar, ENTRE_PARTICULAS);
export const esperaHuevo = (azar: Azar) => entre(azar, ENTRE_HUEVOS);

export function nuevaParticula(azar: Azar, huevo: boolean): Particula {
  return {
    huevo,
    dur: huevo ? 4800 : 2500 + azar() * 1200,
    a0: azar() * Math.PI * 2,
    sweep: (azar() < 0.5 ? -1 : 1) * (huevo ? 0.85 : 1.1 + azar() * 0.6),
    tam: 0.9 + azar() * 0.8,
    morada: azar() < 0.5,
  };
}

// Dónde está en el instante u (0 a 1): una espiral que se cierra hacia el centro.
export function posicion(
  p: Pick<Particula, "huevo" | "a0" | "sweep">,
  u: number,
  g: Geometria,
): [number, number] {
  "worklet";
  const r0 = g.lado * (p.huevo ? 0.72 : 0.66);
  const rFin = g.centro * 0.6;
  const k = Math.pow(u, p.huevo ? 1.5 : 1.8);
  const r = r0 - (r0 - rFin) * k;
  const ang = p.a0 + p.sweep * u;
  return [g.c + r * Math.cos(ang), g.c + r * Math.sin(ang)];
}

// Entra y sale suave: transparente al partir y al llegar.
export function visibilidad(u: number): number {
  "worklet";
  return Math.min(1, u * 10) * (1 - Math.max(0, u - 0.93) * 14);
}
