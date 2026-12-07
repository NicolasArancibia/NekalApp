import { useState } from "react";
import { View } from "react-native";
import { space } from "../../../styles/theme";
import {
  guardarEnlaceCanvas,
  quitarEnlaceCanvas,
} from "../../../utils/conexiones/servidorApp";
import { Button, Field, Txt } from "../base";

// Ajustes → Cuentas conectadas → Canvas (V2/H6). Solo lectura: Nekal lee el calendario
// de tu colegio con el enlace que te da Canvas; nunca cambia nada allí. El enlace es
// secreto: se manda al servidor, se guarda cifrado y no se vuelve a mostrar.
const MENSAJE: Record<string, string> = {
  ok: "Listo. Nekal leerá tu calendario de Canvas.",
  enlace:
    "Ese enlace no es de Canvas. Tiene que ser el de calendario (termina en .ics).",
  sesion: "Inicia sesión para guardar el enlace.",
  red: "No se pudo guardar. Reintenta.",
};

export default function BloqueCanvas() {
  const [enlace, setEnlace] = useState("");
  const [estado, setEstado] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function guardar() {
    setOcupado(true);
    const r = await guardarEnlaceCanvas(enlace.trim());
    setOcupado(false);
    setEstado(r);
    // Quita el enlace de la pantalla en cuanto se manda: es un secreto.
    if (r === "ok") setEnlace("");
  }

  async function quitar() {
    setOcupado(true);
    const ok = await quitarEnlaceCanvas();
    setOcupado(false);
    setEstado(ok ? "quitado" : "red");
  }

  return (
    <View style={{ gap: space.sm }}>
      <Txt variant="callout" weight={700} tone="secondary">
        Canvas
      </Txt>
      <Txt variant="callout" tone="secondary">
        Pega el enlace de calendario que te da tu colegio en Canvas. Solo se
        lee; nada cambia allí.
      </Txt>
      <Field
        label="Enlace de calendario"
        value={enlace}
        onChange={(v) => {
          setEnlace(v);
          setEstado("");
        }}
        placeholder="https://…instructure.com/feeds/calendars/….ics"
        keyboardType="default"
      />
      <Button
        title="Guardar enlace"
        variant="secondary"
        disabled={!enlace.trim() || ocupado}
        onPress={guardar}
      />
      {estado === "quitado" ? (
        <Txt variant="caption" tone="secondary">
          Quitado. Tu calendario de Canvas ya no se lee.
        </Txt>
      ) : estado ? (
        <Txt
          variant="caption"
          tone={estado === "ok" ? "secondary" : "danger"}
          accessibilityRole="alert"
        >
          {MENSAJE[estado]}
        </Txt>
      ) : null}
      <Button
        title="Quitar enlace"
        variant="plain"
        disabled={ocupado}
        onPress={quitar}
      />
    </View>
  );
}
