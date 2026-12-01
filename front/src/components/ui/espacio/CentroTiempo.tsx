import React, { useEffect } from "react";
import {
  Circle,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { color } from "../../../styles/theme";
import {
  anguloEsfera,
  POLVO_N,
  polvoEn,
  puntoEsfera,
} from "../../../utils/acomodo/centro";
import { Centro } from "../../../utils/prefsEspacio";

// El centro de hoy (I4, maqueta 10): un agujero negro con su disco, o una esfera
// de puntos que gira. Solo cambia cómo se ve; la distancia al centro sigue siendo
// la fecha. Va dentro de un <Svg>. `id` evita que dos centros en pantalla compartan
// degradados. Con «Reducir movimiento» queda quieto.
const CirculoAnimado = Animated.createAnimatedComponent(Circle);
const N_ESFERA = 120;
// El reloj corre sin reiniciarse; cada cálculo usa solo lo que necesita.
const RELOJ_MS = 1_000_000;

function PolvoAnimado({
  i,
  c,
  rHoy,
  r,
  t,
}: {
  i: number;
  c: number;
  rHoy: number;
  r: number;
  t: SharedValue<number>;
}) {
  const props = useAnimatedProps(() => {
    const p = polvoEn(i, t.value, rHoy, r);
    return { cx: c + p.dx, cy: c + p.dy, opacity: p.opacidad };
  });
  return (
    <CirculoAnimado
      animatedProps={props}
      r={0.8 + ((i * 7) % 5) * 0.22}
      fill={i % 3 ? color.cable : color.primary}
    />
  );
}

function PuntoEsferaAnimado({
  i,
  c,
  rs,
  t,
}: {
  i: number;
  c: number;
  rs: number;
  t: SharedValue<number>;
}) {
  const props = useAnimatedProps(() => {
    const p = puntoEsfera(i, N_ESFERA, anguloEsfera(t.value));
    return {
      cx: c + p.x * rs,
      cy: c + p.y * rs,
      r: 0.5 + p.f * 1.4,
      fill: p.f > 0.5 ? color.primary : color.cable,
      opacity: 0.35 + p.f * 0.65,
    };
  });
  return <CirculoAnimado animatedProps={props} />;
}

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
  const reducido = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reducido) return;
    t.value = withTiming(RELOJ_MS, {
      duration: RELOJ_MS,
      easing: Easing.linear,
    });
  }, [reducido]);

  // Brillo suave detrás del centro (maqueta 10).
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
    const rs = r * 1.2;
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
        {Array.from({ length: N_ESFERA }, (_, i) => (
          <PuntoEsferaAnimado key={i} i={i} c={c} rs={rs} t={t} />
        ))}
      </G>
    );
  }
  const rx = r * 2.25,
    ry = r * 0.62,
    giro = `rotate(-16 ${c} ${c})`,
    arco = (ancho: number, alto: number, lado: 0 | 1) =>
      `M ${c - ancho} ${c} A ${ancho} ${alto} 0 0 ${lado} ${c + ancho} ${c}`;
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
      {Array.from({ length: POLVO_N }, (_, i) => (
        <PolvoAnimado key={i} i={i} c={c} rHoy={rHoy} r={r} t={t} />
      ))}
    </G>
  );
}
