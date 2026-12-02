import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { color, radius, size, space } from "../../../styles/theme";
import PressableScale from "./PressableScale";
import Txt from "./Txt";

// Elige una hora entera (0 a 23) con − y +, sin teclear. `value` y `onChange`
// llevan la hora como texto, igual que los campos que reemplaza.
export default function SelectorHora({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const n = Number(value);
  const hora = Number.isInteger(n) ? Math.min(23, Math.max(0, n)) : 0;
  const mover = (d: number) =>
    onChange(String(Math.min(23, Math.max(0, hora + d))));
  const boton = (d: number, icono: "remove" | "add", nombre: string) => (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={`${nombre} ${label}`}
      disabled={d < 0 ? hora === 0 : hora === 23}
      onPress={() => mover(d)}
      style={{
        width: size.minTouch,
        height: size.minTouch,
        borderRadius: radius.pill,
        backgroundColor: color.primarySoft,
        alignItems: "center",
        justifyContent: "center",
        opacity: (d < 0 ? hora === 0 : hora === 23) ? 0.4 : 1,
      }}
    >
      <Ionicons name={icono} size={20} color={color.primary} />
    </PressableScale>
  );
  return (
    <View style={{ gap: space.xs }}>
      <Txt variant="caption" tone="secondary">
        {label}
      </Txt>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {boton(-1, "remove", "Una hora menos en")}
        <Txt
          variant="headline"
          tabular
          accessibilityLabel={`${label}: ${hora} horas`}
        >
          {String(hora).padStart(2, "0")}:00
        </Txt>
        {boton(1, "add", "Una hora más en")}
      </View>
    </View>
  );
}
