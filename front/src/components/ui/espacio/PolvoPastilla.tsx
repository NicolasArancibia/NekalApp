import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { color, motion, radius, shadow, space } from "../../../styles/theme";
import { miles } from "../../../utils/progreso/logros";
import { Caja, registrarPastilla } from "../../../utils/pastillaPolvo";
import { PressableScale, Txt } from "../base";

// La pastilla del polvo estelar (V2/J, maqueta 10): el total, un «+N» que sube
// cuando el centro se come algo, y al tocarla explica qué es. Con «Reducir
// movimiento» el número cambia sin animación.
export default function PolvoPastilla({ polvo }: { polvo: number }) {
  const reducido = useReducedMotion();
  const antes = useRef(polvo);
  const [ganado, setGanado] = useState(0);
  const [explica, setExplica] = useState(false);
  const escala = useSharedValue(1);
  const sube = useSharedValue(1);
  // La guía del Espacio mide la pastilla para hacer volar el «+3» hasta ella.
  const caja = useRef<View>(null);
  useEffect(() => {
    registrarPastilla(
      () =>
        new Promise<Caja | null>((res) => {
          if (!caja.current) return res(null);
          caja.current.measureInWindow((x, y, w, h) =>
            res(w || h ? { x, y, w, h } : null),
          );
        }),
    );
    return () => registrarPastilla(null);
  }, []);
  useEffect(() => {
    const dif = polvo - antes.current;
    antes.current = polvo;
    if (dif <= 0 || reducido) return;
    setGanado(dif);
    escala.value = withSequence(
      withSpring(1.18, motion.snappy),
      withSpring(1, motion.snappy),
    );
    sube.value = 0;
    sube.value = withTiming(1, { duration: 900 });
  }, [polvo]);
  useEffect(() => {
    if (!explica) return;
    const t = setTimeout(() => setExplica(false), 5000);
    return () => clearTimeout(t);
  }, [explica]);
  const pastilla = useAnimatedStyle(() => ({
    transform: [{ scale: escala.value }],
  }));
  const mas = useAnimatedStyle(() => ({
    opacity: 1 - sube.value,
    transform: [{ translateY: -22 * sube.value }],
  }));
  return (
    <View style={{ alignItems: "flex-end", zIndex: 10 }}>
      <Animated.View ref={caja} style={pastilla}>
        <PressableScale
          onPress={() => setExplica((v) => !v)}
          accessibilityRole="button"
          accessibilityLabel={`Polvo estelar: ${polvo}. Toca para saber qué es`}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: space.xs + 2,
            minHeight: 32,
            paddingHorizontal: space.md,
            borderRadius: radius.pill,
            backgroundColor: color.primarySoft,
          }}
        >
          <Ionicons name="planet-outline" size={16} color={color.primary} />
          <Txt variant="caption" weight={700} tone="primary">
            {miles(polvo)}
          </Txt>
        </PressableScale>
      </Animated.View>
      {ganado > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", right: space.md, top: 0 }, mas]}
        >
          <Txt variant="caption" weight={800} tone="primary">
            +{ganado}
          </Txt>
        </Animated.View>
      )}
      {explica && (
        <View
          style={{
            position: "absolute",
            top: 40,
            right: 0,
            width: 236,
            gap: space.xs,
            padding: space.md,
            borderRadius: radius.md,
            backgroundColor: color.surface,
            boxShadow: shadow.raised,
          }}
        >
          <Txt variant="callout" weight={700}>
            Polvo estelar
          </Txt>
          <Txt variant="caption" tone="secondary">
            Se gana cuando el centro se come lo que llega a su día. Cada cosa
            con fecha suma 3.
          </Txt>
        </View>
      )}
    </View>
  );
}
