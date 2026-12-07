import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { useApp } from "./AppContext";
import { anotarVisita, visitoHoy } from "./progreso/visitas";
import {
  ganarPolvo,
  pendientesDePolvo,
  puedeGanarPolvo,
} from "./progreso/polvo";

// Paga el polvo de lo que llegó a su día (V2/J): al cargar, al volver a la app,
// cada minuto (así pasa la medianoche) y cuando cambian los datos. Espera la
// primera sincronización con la nube para no pagar con datos viejos o vacíos.
export function usePolvo(): void {
  const { data, ready, change, cloudStatus } = useApp();
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    const s = AppState.addEventListener("change", (estado) => {
      if (estado === "active") setVuelta((v) => v + 1);
    });
    const reloj = setInterval(() => setVuelta((v) => v + 1), 60000);
    return () => {
      s.remove();
      clearInterval(reloj);
    };
  }, []);
  useEffect(() => {
    if (!puedeGanarPolvo(cloudStatus, ready)) return;
    const ahora = Date.now();
    // La racha cuenta los días que abres Nekal (7/12): se anota una vez al día.
    const falta = !visitoHoy(data, ahora);
    if (!falta && !pendientesDePolvo(data, ahora).length) return;
    try {
      change((d) => ganarPolvo(anotarVisita(d, ahora), ahora));
    } catch {
      // Datos cargando o importación en curso: se intenta de nuevo después.
    }
  }, [ready, cloudStatus, data, vuelta]);
}
