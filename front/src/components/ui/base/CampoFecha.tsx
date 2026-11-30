import { useState } from "react";
import { Platform, View } from "react-native";
import { color, font, radius, space, type } from "../../../styles/theme";
import Field from "./Field";
import Txt from "./Txt";

// Fecha con selector nativo en la web (el iPhone abre su rueda de fechas).
// El valor usa el mismo formato de datos del editor: «AAAA-MM-DD» (fecha) o
// «AAAA-MM-DD HH:mm» (fechaHora). En nativo queda el campo de texto.
export default function CampoFecha({
  label,
  value,
  onChange,
  modo,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  modo: "fecha" | "fechaHora";
}) {
  const [focused, setFocused] = useState(false);
  if (Platform.OS !== "web")
    return (
      <Field
        label={label}
        value={value}
        onChange={onChange}
        placeholder={modo === "fecha" ? "AAAA-MM-DD" : "AAAA-MM-DD HH:mm"}
      />
    );
  // El input de hora local usa «T» entre fecha y hora; el editor usa un espacio.
  const aInput = value.trim().replace(" ", "T");
  return (
    <View style={{ gap: space.xs + 2 }}>
      <Txt variant="callout" weight={600}>
        {label}
      </Txt>
      <input
        aria-label={label}
        type={modo === "fecha" ? "date" : "datetime-local"}
        value={modo === "fecha" ? aInput.slice(0, 10) : aInput}
        onChange={(e) => onChange(e.target.value.replace("T", " "))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          boxSizing: "border-box",
          width: "100%",
          border: `1px solid ${focused ? color.primary : color.lineStrong}`,
          borderRadius: radius.sm,
          padding: space.md,
          minHeight: 46,
          backgroundColor: color.background,
          color: color.ink,
          fontFamily: font[500],
          fontSize: type.body.size,
        }}
      />
    </View>
  );
}
