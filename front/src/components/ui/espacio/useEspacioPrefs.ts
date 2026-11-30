import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Ventana } from "../../../utils/espacio";
import { Centro, leerPrefs, PrefsEspacio } from "../../../utils/prefsEspacio";

const CLAVE = "nekal:espacio";

// Lo que se elige en este dispositivo (spec H2 §5, I4): el último tiempo y el
// centro del círculo. La primera vez: semana y agujero negro. Cada cambio
// guarda solo lo suyo sobre lo que ya hay, así Ajustes y el Espacio no se pisan.
export function useEspacioPrefs() {
  const [ventana, setVentanaState] = useState<Ventana>("semana");
  const [centro, setCentroState] = useState<Centro>("agujero");
  const [listo, setListo] = useState(false);
  const recargar = useCallback(
    () =>
      AsyncStorage.getItem(CLAVE)
        .then((raw) => {
          const p = leerPrefs(raw);
          setVentanaState(p.ventana);
          setCentroState(p.centro);
        })
        .catch(() => {}),
    [],
  );
  useEffect(() => {
    recargar().finally(() => setListo(true));
  }, [recargar]);
  const guardar = (cambio: Partial<PrefsEspacio>) =>
    AsyncStorage.getItem(CLAVE)
      .then((raw) =>
        AsyncStorage.setItem(
          CLAVE,
          JSON.stringify({ ...leerPrefs(raw), ...cambio }),
        ),
      )
      .catch(() => {});
  const setVentana = (v: Ventana) => {
    setVentanaState(v);
    guardar({ ventana: v });
  };
  const setCentro = (c: Centro) => {
    setCentroState(c);
    guardar({ centro: c });
  };
  return { ventana, centro, listo, setVentana, setCentro, recargar };
}
