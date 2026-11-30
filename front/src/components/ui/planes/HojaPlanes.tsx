import React from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { color, size, space } from "../../../styles/theme";
import { Button, Card, Sheet, Tag, Txt } from "../base";

// Solo para mostrar cómo serían los planes: no cobra ni cambia nada. En esta
// versión de prueba todas las cuentas tienen Pro activo.
type Plan = {
  nombre: string;
  precio: string;
  detalle: string;
  incluye: string[];
  destacado?: boolean;
};

const PLANES: Plan[] = [
  {
    nombre: "Gratis",
    precio: "$0",
    detalle: "Para ordenar tu día",
    incluye: [
      "Resumen, Calendario y Espacio",
      "Google Calendar y Outlook conectados",
      "Neka en el chat, con límite diario",
    ],
  },
  {
    nombre: "Pro",
    precio: "$3.990",
    detalle: "al mes · todo lo del plan Gratis y más",
    destacado: true,
    incluye: [
      "Correo con Neka: ordena, resume y responde",
      "Neka sin límite diario",
      "Usa Nekal desde Claude y otros asistentes",
    ],
  },
];

function TarjetaPlan({ plan }: { plan: Plan }) {
  return (
    <Card
      variant={plan.destacado ? "featured" : "plain"}
      style={{ gap: space.md }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Txt variant="headline">{plan.nombre}</Txt>
        {plan.destacado && <Tag text="Activo en esta cuenta" tone="primary" />}
      </View>
      <View style={{ gap: space.xs }}>
        <Txt variant="title">{plan.precio}</Txt>
        <Txt variant="callout" tone="secondary">
          {plan.detalle}
        </Txt>
      </View>
      <View style={{ gap: space.sm }}>
        {plan.incluye.map((t) => (
          <View
            key={t}
            style={{
              flexDirection: "row",
              gap: space.sm,
              alignItems: "center",
            }}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={size.icon - 4}
              color={color.primary}
            />
            <Txt variant="callout" style={{ flex: 1 }}>
              {t}
            </Txt>
          </View>
        ))}
      </View>
      <Button
        title={plan.destacado ? "Pro activo" : "Plan Gratis"}
        variant="secondary"
        disabled
        onPress={() => {}}
      />
    </Card>
  );
}

export default function HojaPlanes({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet visible={visible} title="Planes" onClose={onClose}>
      {PLANES.map((p) => (
        <TarjetaPlan key={p.nombre} plan={p} />
      ))}
      <Txt variant="caption" tone="secondary">
        Precios de ejemplo. Por ahora no se cobra nada y todas las cuentas
        tienen Pro.
      </Txt>
    </Sheet>
  );
}
