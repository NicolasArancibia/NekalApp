import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Ventana } from "../../../utils/espacio";
import { Centro, leerPrefs } from "../../../utils/prefsEspacio";

const CLAVE = "nekal:espacio";

// Lo que se elige en este dispositivo (spec H2 §5, I4): el último tiempo y el
// centro del círculo. La primera vez: semana y agujero negro.
export function useEspacioPrefs() {
  const [ventana, setVentanaState] = useState<Ventana>("semana");
  const [centro, setCentroState] = useState<Centro>("agujero");
  const [listo, setListo] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(CLAVE)
      .then((raw) => {
        const p = leerPrefs(raw);
        setVentanaState(p.ventana);
        setCentroState(p.centro);
      })
      .catch(() => {})
      .finally(() => setListo(true));
  }, []);
  const guardar = (v: Ventana, c: Centro) =>
    AsyncStorage.setItem(
      CLAVE,
      JSON.stringify({ ventana: v, centro: c }),
    ).catch(() => {});
  const setVentana = (v: Ventana) => {
    setVentanaState(v);
    guardar(v, centro);
  };
  const setCentro = (c: Centro) => {
    setCentroState(c);
    guardar(ventana, c);
  };
  return { ventana, centro, listo, setVentana, setCentro };
}
