import React, { useEffect, useMemo, useRef, useState } from "react";
import { Image, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { color } from "../../../styles/theme";
import {
  esperaHuevo,
  esperaParticula,
  Geometria,
  MAX_PARTICULAS,
  nuevaParticula,
  Particula,
  posicion,
  PRIMER_HUEVO,
  visibilidad,
} from "../../../utils/acomodo/particulas";

const COHETE = require("../../../../assets/Img/Neka_Cohete.webp");
const LADO_COHETE = 58;

// Un vuelo: la partícula (o Neka en su cohete) cae en espiral hacia el centro.
function Vuelo({
  p,
  g,
  onFin,
}: {
  p: Particula;
  g: Geometria;
  onFin: () => void;
}) {
  const u = useSharedValue(0);
  useEffect(() => {
    u.value = withTiming(
      1,
      { duration: p.dur, easing: Easing.linear },
      (terminó) => {
        if (terminó) scheduleOnRN(onFin);
      },
    );
  }, []);
  const estilo = useAnimatedStyle(() => {
    const [x, y] = posicion(p, u.value, g);
    if (!p.huevo)
      return {
        opacity: visibilidad(u.value) * 0.85,
        transform: [
          { translateX: x - p.tam },
          { translateY: y - p.tam },
          { scale: 1 - 0.55 * u.value * u.value * u.value },
        ],
      };
    // El cohete apunta hacia donde va y, al final, da vueltas al caer.
    const [qx, qy] = posicion(p, Math.min(1, u.value + 0.02), g);
    const vuelta = Math.pow(Math.max(0, u.value - 0.8) / 0.2, 2) * 540;
    const rumbo = (Math.atan2(qy - y, qx - x) * 180) / Math.PI + vuelta;
    const escala =
      (1 - 0.75 * Math.pow(Math.max(0, u.value - 0.7) / 0.3, 2)) * 0.95;
    return {
      opacity: visibilidad(u.value),
      transform: [
        { translateX: x - LADO_COHETE / 2 },
        { translateY: y - LADO_COHETE / 2 },
        { rotate: `${rumbo}deg` },
        { scale: escala },
      ],
    };
  });
  return p.huevo ? (
    <Animated.View
      style={[
        {
          position: "absolute",
          // El fondo blanco de la imagen se funde con el fondo lavanda.
          mixBlendMode: "multiply",
        },
        estilo,
      ]}
    >
      <Image
        source={COHETE}
        accessibilityIgnoresInvertColors
        style={{
          width: LADO_COHETE,
          height: LADO_COHETE,
        }}
      />
    </Animated.View>
  ) : (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: 2 * p.tam,
          height: 2 * p.tam,
          borderRadius: p.tam,
          backgroundColor: p.morada ? color.primary : color.cable,
        },
        estilo,
      ]}
    />
  );
}

// Decoración del Espacio (maqueta 10): entran partículas al centro cada tanto y,
// muy rara vez, Neka en su cohete. Con «Reducir movimiento» no hay nada. No toca
// ningún dato ni recibe toques.
export default function ParticulasCentro({
  c,
  lado,
  centro,
  activo,
}: {
  c: number;
  lado: number;
  centro: number;
  activo: boolean;
}) {
  const reducido = useReducedMotion();
  const g = useMemo<Geometria>(() => ({ c, lado, centro }), [c, lado, centro]);
  const [vuelos, setVuelos] = useState<{ id: number; p: Particula }[]>([]);
  const siguiente = useRef(0);

  useEffect(() => {
    if (reducido || !activo) {
      setVuelos([]);
      return;
    }
    const lanzar = (huevo: boolean) => {
      const nuevo = {
        id: siguiente.current++,
        p: nuevaParticula(Math.random, huevo),
      };
      setVuelos((v) =>
        huevo
          ? v.some((x) => x.p.huevo)
            ? v
            : [...v, nuevo]
          : v.filter((x) => !x.p.huevo).length < MAX_PARTICULAS
            ? [...v, nuevo]
            : v,
      );
    };
    let t1: ReturnType<typeof setTimeout>, t2: ReturnType<typeof setTimeout>;
    const particula = () => {
      lanzar(false);
      t1 = setTimeout(particula, esperaParticula(Math.random));
    };
    const huevo = () => {
      lanzar(true);
      t2 = setTimeout(huevo, esperaHuevo(Math.random));
    };
    t1 = setTimeout(particula, 2200);
    t2 = setTimeout(
      huevo,
      PRIMER_HUEVO[0] + Math.random() * (PRIMER_HUEVO[1] - PRIMER_HUEVO[0]),
    );
    // Solo en desarrollo: nekalHuevo() lanza el cohete al momento.
    if (__DEV__) (globalThis as any).nekalHuevo = () => lanzar(true);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (__DEV__) delete (globalThis as any).nekalHuevo;
    };
  }, [reducido, activo]);

  if (reducido || !activo) return null;
  return (
    <View
      pointerEvents="none"
      aria-hidden
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: lado,
        height: lado,
      }}
    >
      {vuelos.map(({ id, p }) => (
        <Vuelo
          key={id}
          p={p}
          g={g}
          onFin={() => setVuelos((v) => v.filter((x) => x.id !== id))}
        />
      ))}
    </View>
  );
}
