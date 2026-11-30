import React from "react";
import {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import { color } from "../../../styles/theme";
import { Centro } from "../../../utils/prefsEspacio";

// El centro de hoy (I4, maqueta 10): un agujero negro con su disco, o una esfera
// de puntos. Solo cambia cómo se ve; la distancia al centro sigue siendo la fecha.
// Va dentro de un <Svg>. `id` evita que dos centros en pantalla compartan degradados.
export default function CentroTiempo({
  c,
  r,
  rHoy,
  tipo,
  opacidad = 1,
  id = "",
}: {
  c: number;
  r: number;
  rHoy: number;
  tipo: Centro;
  opacidad?: number;
  id?: string;
}) {
  // Brillo suave detrás del centro y polvo que cae hacia él (maqueta 10).
  const brillo = (
    <>
      <Defs>
        <RadialGradient id={`brillo${id}`} cx="50%" cy="50%" r="50%">
          <Stop offset="0%" stopColor={color.primary} stopOpacity={0.3} />
          <Stop offset="100%" stopColor={color.primary} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id={`disco${id}`} x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0%" stopColor={color.cable} stopOpacity={0.15} />
          <Stop offset="50%" stopColor={color.primarySoft} stopOpacity={0.95} />
          <Stop offset="100%" stopColor={color.primary} stopOpacity={0.5} />
        </LinearGradient>
      </Defs>
      <Circle cx={c} cy={c} r={rHoy * 1.12} fill={`url(#brillo${id})`} />
    </>
  );
  if (tipo === "esfera") {
    const N = 120,
      ga = Math.PI * (3 - Math.sqrt(5)),
      rs = r * 1.2;
    return (
      <G opacity={opacidad}>
        {brillo}
        <Circle
          cx={c}
          cy={c}
          r={rs * 1.35}
          fill="none"
          stroke={color.mapEdge}
          strokeWidth={0.8}
        />
        {Array.from({ length: N }, (_, i) => {
          const y = 1 - (2 * (i + 0.5)) / N,
            rr = Math.sqrt(1 - y * y),
            th = ga * i,
            x = Math.cos(th) * rr,
            f = (Math.sin(th) * rr + 1) / 2;
          return (
            <Circle
              key={i}
              cx={c + x * rs}
              cy={c + y * rs}
              r={0.5 + f * 1.4}
              fill={f > 0.5 ? color.primary : color.cable}
              opacity={0.35 + f * 0.65}
            />
          );
        })}
      </G>
    );
  }
  const rx = r * 2.25,
    ry = r * 0.62,
    giro = `rotate(-16 ${c} ${c})`,
    arco = (ancho: number, alto: number, lado: 0 | 1) =>
      `M ${c - ancho} ${c} A ${ancho} ${alto} 0 0 ${lado} ${c + ancho} ${c}`;
  const polvo = Array.from({ length: 18 }, (_, i) => {
    const u = i / 18,
      e = u * u * 0.6 + u * 0.4,
      rr = rHoy * 1.08 - (rHoy * 1.08 - r * 0.9) * e,
      a = i * 2.4 + u * 3.6;
    return (
      <Circle
        key={i}
        cx={c + rr * Math.cos(a)}
        cy={c + rr * Math.sin(a) * 0.92}
        r={0.8 + ((i * 7) % 5) * 0.22}
        fill={i % 3 ? color.cable : color.primary}
        opacity={Math.sin(Math.PI * Math.min(1, u * 1.05)) * 0.85}
      />
    );
  });
  return (
    <G opacity={opacidad}>
      {brillo}
      <Path
        d={arco(rx, ry, 1)}
        fill="none"
        stroke={`url(#disco${id})`}
        strokeWidth={2.2}
        strokeLinecap="round"
        opacity={0.55}
        transform={giro}
      />
      <Path
        d={arco(rx * 0.8, ry * 0.8, 1)}
        fill="none"
        stroke={color.cable}
        strokeWidth={1}
        opacity={0.5}
        transform={giro}
      />
      <Circle
        cx={c}
        cy={c}
        r={r + 3}
        fill="none"
        stroke={color.cable}
        strokeWidth={2.2}
        opacity={0.95}
      />
      <Circle cx={c} cy={c} r={r} fill={color.ink} />
      <Path
        d={`M ${c - r * 1.25} ${c - r * 0.35} A ${r * 1.3} ${r * 1.3} 0 0 1 ${c + r * 1.25} ${c - r * 0.35}`}
        fill="none"
        stroke={color.primarySoft}
        strokeWidth={1.1}
        strokeLinecap="round"
        opacity={0.7}
      />
      <Path
        d={arco(rx, ry, 0)}
        fill="none"
        stroke={`url(#disco${id})`}
        strokeWidth={2.6}
        strokeLinecap="round"
        transform={giro}
      />
      <Path
        d={arco(rx * 0.8, ry * 0.8, 0)}
        fill="none"
        stroke={color.primarySoft}
        strokeWidth={1}
        opacity={0.7}
        transform={giro}
      />
      {polvo}
    </G>
  );
}
