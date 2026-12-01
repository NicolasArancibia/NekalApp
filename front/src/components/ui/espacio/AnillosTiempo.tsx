import React, { useEffect, useMemo } from "react";
import { Circle, G } from "react-native-svg";
import Animated, {
  Easing,
  SharedValue,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { color } from "../../../styles/theme";
import { Radios } from "../../../utils/acomodo/tiempo";
import { Foco } from "../../../utils/introEspacio";

// Los anillos del círculo (I4, maqueta 11). Al cambiar de ventana se deslizan a su
// nuevo radio y los que sobran se apagan. «Sin fecha» es un cinturón de asteroides
// que gira muy lento. Van dentro de un <Svg>.
const CirculoA = Animated.createAnimatedComponent(Circle);
const GrupoA = Animated.createAnimatedComponent(G);
const DURACION = 450;
const N_ASTEROIDES = 110;

function Anillo({
  c,
  r,
  visible,
  opacidad,
}: {
  c: number;
  r: number;
  visible: boolean;
  opacidad: number;
}) {
  const reducido = useReducedMotion();
  const rv = useSharedValue(r);
  const vv = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    rv.value = reducido
      ? r
      : withTiming(r, { duration: DURACION, easing: Easing.out(Easing.cubic) });
  }, [r, reducido]);
  useEffect(() => {
    const meta = visible ? 1 : 0;
    vv.value = reducido ? meta : withTiming(meta, { duration: DURACION });
  }, [visible, reducido]);
  const props = useAnimatedProps(() => ({
    r: rv.value,
    opacity: vv.value * opacidad,
  }));
  return (
    <CirculoA
      animatedProps={props}
      cx={c}
      cy={c}
      fill="none"
      stroke={color.mapEdge}
      strokeWidth={1.5}
    />
  );
}

function Cinturon({
  c,
  r,
  giro,
  opacidad,
}: {
  c: number;
  r: number;
  giro: SharedValue<number>;
  opacidad: number;
}) {
  // Siempre los mismos asteroides para un mismo tamaño: nada al azar.
  const asteroides = useMemo(() => {
    let s = 11;
    const azar = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    return Array.from({ length: N_ASTEROIDES }, (_, i) => {
      const a = (i / N_ASTEROIDES) * Math.PI * 2 + azar() * 0.05;
      const rr = r + (azar() - 0.5) * 8;
      return {
        x: c + rr * Math.sin(a),
        y: c - rr * Math.cos(a),
        tam: 0.6 + azar() * 1.1,
        opacidad: 0.55 + azar() * 0.4,
        tono: i % 3 ? color.mapEdge : color.cable,
      };
    });
  }, [c, r]);
  const props = useAnimatedProps(() => ({
    rotation: giro.value,
    originX: c,
    originY: c,
  }));
  return (
    <GrupoA animatedProps={props} opacity={opacidad}>
      {asteroides.map((a, i) => (
        <Circle
          key={i}
          cx={a.x}
          cy={a.y}
          r={a.tam}
          fill={a.tono}
          opacity={a.opacidad}
        />
      ))}
    </GrupoA>
  );
}

export default function AnillosTiempo({
  c,
  radios,
  visibles,
  op,
  giro,
}: {
  c: number;
  radios: Radios;
  visibles: { manana: boolean; ventana: boolean };
  // Intensidad de cada parte durante la intro (1 = normal).
  op: (parte: Foco) => number;
  giro: SharedValue<number>;
}) {
  return (
    <>
      <Anillo c={c} r={radios.hoy} visible opacidad={op("hoy")} />
      <Anillo
        c={c}
        r={radios.manana}
        visible={visibles.manana}
        opacidad={op("manana")}
      />
      <Anillo
        c={c}
        r={radios.ventanaDesde}
        visible={visibles.ventana}
        opacidad={op("vent")}
      />
      <Anillo
        c={c}
        r={radios.ventanaHasta}
        visible={visibles.ventana}
        opacidad={op("vent")}
      />
      <Cinturon c={c} r={radios.sinFecha} giro={giro} opacidad={op("sf")} />
    </>
  );
}
