import React, { useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { color, size, space } from "../../../styles/theme";
import {
  AVISO_LEGAL,
  FECHA_LEGAL,
  PRIVACIDAD,
  SeccionLegal,
  TERMINOS,
} from "../../../utils/legal";
import { Card, Disclosure, Segmentos, Sheet, Txt } from "../base";

type Pestana = "terminos" | "privacidad";

function Seccion({ s }: { s: SeccionLegal }) {
  return (
    <Disclosure title={s.titulo}>
      {s.parrafos.map((p) => (
        <Txt key={p} variant="callout">
          {p}
        </Txt>
      ))}
    </Disclosure>
  );
}

export default function HojaTerminos({
  visible,
  onClose,
  inicial = "terminos",
}: {
  visible: boolean;
  onClose: () => void;
  inicial?: Pestana;
}) {
  const [pestana, setPestana] = useState<Pestana>(inicial);
  const secciones = pestana === "terminos" ? TERMINOS : PRIVACIDAD;
  return (
    <Sheet
      visible={visible}
      title="Términos y privacidad"
      onClose={onClose}
      pagina={pestana}
    >
      <Segmentos
        opciones={[
          ["terminos", "Términos"],
          ["privacidad", "Privacidad"],
        ]}
        valor={pestana}
        onCambio={setPestana}
      />
      <Card variant="plain" style={{ gap: space.sm }}>
        <View
          style={{ flexDirection: "row", gap: space.sm, alignItems: "center" }}
        >
          <Ionicons
            name="information-circle-outline"
            size={size.icon - 4}
            color={color.primary}
          />
          <Txt variant="callout" weight={600} style={{ flex: 1 }}>
            {AVISO_LEGAL}
          </Txt>
        </View>
      </Card>
      {secciones.map((s) => (
        <Seccion key={s.id} s={s} />
      ))}
      <Txt variant="caption" tone="secondary">
        Última actualización: {FECHA_LEGAL}.
      </Txt>
    </Sheet>
  );
}
