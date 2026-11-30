// El centro de hoy se mueve (I4, maqueta 10): el polvo cae en espiral hacia el
// agujero y la esfera de puntos gira. Solo cálculo, sin pantalla. Puro.
export const POLVO_N = 18;
// Una vuelta completa del polvo, en ms.
export const VUELTA_POLVO_MS = 9000;

// Posición del polvo i en el instante t (ms): dentro del anillo de hoy, cae hacia
// el agujero (radio r) y se repite cada vuelta. Coordenadas desde el centro.
export function polvoEn(
  i: number,
  t: number,
  rHoy: number,
  r: number,
): { dx: number; dy: number; opacidad: number } {
  "worklet";
  const u = (t / VUELTA_POLVO_MS + i / POLVO_N) % 1;
  const e = u * u * 0.6 + u * 0.4;
  const rr = rHoy * 1.08 - (rHoy * 1.08 - r * 0.9) * e;
  const a = i * 2.4 + u * 3.6;
  return {
    dx: rr * Math.cos(a),
    dy: rr * Math.sin(a) * 0.92,
    opacidad: Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.85,
  };
}

// Giro de la esfera (radianes) en el instante t (ms). Una vuelta cada ~18 s.
export function anguloEsfera(t: number): number {
  "worklet";
  return 0.6 + t * 0.00035;
}

// Punto i de una esfera de N puntos, girada `ang` alrededor del eje vertical.
// x, y en [-1, 1]; f = qué tan adelante está (0 atrás, 1 adelante).
export function puntoEsfera(
  i: number,
  N: number,
  ang: number,
): { x: number; y: number; f: number } {
  "worklet";
  const ga = Math.PI * (3 - Math.sqrt(5));
  const y = 1 - (2 * (i + 0.5)) / N;
  const rr = Math.sqrt(1 - y * y);
  const th = ga * i;
  const x0 = Math.cos(th) * rr;
  const z0 = Math.sin(th) * rr;
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const z = -x0 * sa + z0 * ca;
  return { x: x0 * ca + z0 * sa, y, f: (z + 1) / 2 };
}
