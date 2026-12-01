import React, { useEffect } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Txt } from "../base";

// El rótulo de un anillo (HOY, MAÑANA…), arriba en el pasillo libre (maqueta 10).
// Al cambiar de ventana sube o baja con su anillo y se apaga si el anillo se apaga.
const DURACION = 450;

export default function EtiquetaAnillo({
  texto,
  radio,
  c,
  visible = true,
  opacidad,
}: {
  texto: string;
  radio: number;
  c: number;
  visible?: boolean;
  opacidad: number;
}) {
  const reducido = useReducedMotion();
  const rv = useSharedValue(radio);
  const vv = useSharedValue(visible ? 1 : 0);
  useEffect(() => {
    rv.value = reducido
      ? radio
      : withTiming(radio, {
          duration: DURACION,
          easing: Easing.out(Easing.cubic),
        });
  }, [radio, reducido]);
  useEffect(() => {
    const meta = visible ? 1 : 0;
    vv.value = reducido ? meta : withTiming(meta, { duration: DURACION });
  }, [visible, reducido]);
  const estilo = useAnimatedStyle(() => ({
    opacity: vv.value * opacidad,
    top: c - rv.value - 22,
  }));
  return (
    <Animated.View
      style={[{ position: "absolute", left: c - 60, width: 120 }, estilo]}
    >
      <Txt
        variant="caption"
        weight={700}
        tone="secondary"
        style={{ textAlign: "center", letterSpacing: 0.4 }}
      >
        {texto}
      </Txt>
    </Animated.View>
  );
}
