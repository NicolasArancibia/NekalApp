import React from "react";
import { View } from "react-native";
import Svg from "react-native-svg";
import { color, radius, shadow, size, space } from "../../../styles/theme";
import { PasoIntro, PASOS_INTRO } from "../../../utils/introEspacio";
import { Centro } from "../../../utils/prefsEspacio";
import { PressableScale, Txt } from "../base";
import CentroTiempo from "./CentroTiempo";

const OPCIONES: { centro: Centro; nombre: string }[] = [
  { centro: "agujero", nombre: "Agujero negro" },
  { centro: "esfera", nombre: "Esfera" },
];

// La guía de la primera vez en el Espacio (maqueta 10): una tarjeta abajo que
// explica un concepto por paso mientras el círculo resalta lo que explica.
export default function IntroEspacio({
  paso,
  indice,
  centro,
  onCentro,
  onSiguiente,
  onSaltar,
}: {
  paso: PasoIntro;
  indice: number;
  centro: Centro;
  onCentro: (c: Centro) => void;
  onSiguiente: () => void;
  onSaltar: () => void;
}) {
  const ultimo = indice === PASOS_INTRO.length - 1;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel="Cómo leer el Espacio"
      style={{
        position: "absolute",
        // Por encima del botón de crear.
        zIndex: 30,
        left: space.md,
        right: space.md,
        bottom: space.md,
        paddingHorizontal: space.lg,
        paddingTop: space.md,
        paddingBottom: space.sm,
        gap: space.xs,
        borderRadius: radius.lg,
        backgroundColor: color.surface,
        boxShadow: shadow.raised,
      }}
    >
      <Txt variant="caption" tone="secondary">
        {indice + 1} de {PASOS_INTRO.length}
      </Txt>
      <Txt variant="headline">{paso.titulo}</Txt>
      <Txt variant="callout" tone="secondary">
        {paso.texto}
      </Txt>
      {paso.elegirCentro && (
        <View
          style={{ flexDirection: "row", gap: space.md, marginTop: space.sm }}
        >
          {OPCIONES.map((o) => {
            const activo = o.centro === centro;
            return (
              <PressableScale
                key={o.centro}
                onPress={() => onCentro(o.centro)}
                accessibilityRole="radio"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={o.nombre}
                style={{
                  flex: 1,
                  alignItems: "center",
                  gap: space.xs,
                  paddingVertical: space.sm,
                  borderRadius: radius.md,
                  borderWidth: 2,
                  borderColor: activo ? color.primary : color.line,
                  backgroundColor: activo
                    ? color.primarySoft
                    : color.background,
                }}
              >
                <Svg width={56} height={56}>
                  <CentroTiempo
                    c={28}
                    r={9}
                    rHoy={19}
                    tipo={o.centro}
                    id={`intro${o.centro}`}
                  />
                </Svg>
                <Txt
                  variant="caption"
                  weight={700}
                  tone={activo ? "primary" : "ink"}
                >
                  {o.nombre}
                </Txt>
              </PressableScale>
            );
          })}
        </View>
      )}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: space.xs,
        }}
      >
        <PressableScale
          onPress={onSaltar}
          accessibilityRole="button"
          accessibilityLabel="Saltar la guía"
          style={{
            minHeight: size.minTouch,
            justifyContent: "center",
            paddingHorizontal: space.md,
          }}
        >
          <Txt variant="callout" weight={700} tone="secondary">
            Saltar
          </Txt>
        </PressableScale>
        <PressableScale
          onPress={onSiguiente}
          accessibilityRole="button"
          style={{
            minHeight: size.minTouch,
            justifyContent: "center",
            paddingHorizontal: space.xl,
            borderRadius: radius.pill,
            backgroundColor: color.primary,
          }}
        >
          <Txt variant="callout" weight={700} tone="onPrimary">
            {ultimo ? "Entendido" : "Siguiente"}
          </Txt>
        </PressableScale>
      </View>
    </View>
  );
}
