import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useApp } from "./AppContext";
import { useConexiones } from "./ConexionesContext";
import { crearCerebro } from "./agente/cerebro";
import { type Bandeja, traerBandeja, unaALaVez } from "./conexiones/bandeja";
import { type Clase, clasificar } from "./conexiones/correoNeka";
import { claveCuenta, esperandoNube } from "./conexiones/estado";
import {
  type PrefsCorreo,
  PREFS_CORREO,
  leerPrefsCorreo,
  reglasDe,
  temasDe,
} from "./conexiones/importancia";

// La bandeja vive aquí, fuera de la pestaña: carga al abrir la app, se refresca sola
// y al entrar a Correo ya está lista. Sigue solo en memoria (spec H3 §5.2: los
// correos no se guardan); lo que Neka y las reglas ya ordenaron se recuerda mientras
// la app está abierta (§6.5.3).
const CINCO_MIN = 5 * 60_000;
// Lo que la persona eligió que es importante: se recuerda en este dispositivo.
const CLAVE_PREFS = "nekal:correo:importancia";

type Ctx = {
  prefs: PrefsCorreo;
  cambiarPrefs: (cambio: Partial<PrefsCorreo>) => void;
  bandeja: Bandeja | null;
  actualizando: boolean;
  nekaFallo: boolean;
  memoria: Map<string, Clase>;
  // Correos que se abrieron aquí (sirve mientras el proveedor aún los trae sin leer).
  leidos: Set<string>;
  marcarLeido: (clave: string) => void;
  recargar: () => Promise<void>;
};
const Contexto = createContext<Ctx | null>(null);

export function CorreoProvider({ children }: { children: React.ReactNode }) {
  const { data, cloudStatus } = useApp();
  const { cuentas, redCorreo } = useConexiones();
  const memoria = useRef(new Map<string, Clase>()).current;
  const [bandeja, setBandeja] = useState<Bandeja | null>(null);
  const [actualizando, setActualizando] = useState(false);
  const [nekaFallo, setNekaFallo] = useState(false);
  const [prefs, setPrefs] = useState<PrefsCorreo>(PREFS_CORREO);
  const [prefsListas, setPrefsListas] = useState(false);
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  useEffect(() => {
    AsyncStorage.getItem(CLAVE_PREFS)
      .then((raw) => setPrefs(leerPrefsCorreo(raw)))
      .catch(() => {})
      .finally(() => setPrefsListas(true));
  }, []);
  const cambiarPrefs = useCallback((cambio: Partial<PrefsCorreo>) => {
    const nuevas = { ...prefsRef.current, ...cambio };
    prefsRef.current = nuevas;
    setPrefs(nuevas);
    AsyncStorage.setItem(CLAVE_PREFS, JSON.stringify(nuevas)).catch(() => {});
  }, []);
  const [leidos, setLeidos] = useState<Set<string>>(() => new Set());
  const marcarLeido = useCallback(
    (k: string) => setLeidos((s) => new Set(s).add(k)),
    [],
  );
  // Antes de la primera sincronización los datos locales pueden estar viejos (el
  // calendario que Neka mira para ordenar): se espera una vez y no se vuelve a esperar.
  const [arranco, setArranco] = useState(false);
  useEffect(() => {
    if (!esperandoNube(cloudStatus)) setArranco(true);
  }, [cloudStatus]);
  const dataRef = useRef(data);
  dataRef.current = data;
  const cuentasRef = useRef(cuentas);
  cuentasRef.current = cuentas;
  const firma = cuentas.map(claveCuenta).join("|");

  const cargar = useCallback(async () => {
    const lista = cuentasRef.current;
    if (!lista.length) return;
    setActualizando(true);
    try {
      const b = await traerBandeja(lista, redCorreo, Date.now());
      let fallo = false;
      if (b.principales.length)
        try {
          fallo = (
            await clasificar({
              cerebro: crearCerebro(),
              correos: b.principales,
              data: dataRef.current,
              ahora: Date.now(),
              memoria,
              reglas: {
                ...reglasDe(lista),
                prefs: prefsRef.current,
                temas: temasDe(dataRef.current, Date.now()),
              },
            })
          ).fallo;
        } catch {
          // Sin Firebase / IA no se esconde nada que las reglas no hayan decidido.
          fallo = true;
        }
      setNekaFallo(fallo);
      setBandeja(b);
    } finally {
      setActualizando(false);
    }
  }, [redCorreo, memoria]);
  // Una recarga a la vez: al abrir, al tirar y por el reloj no se pisan.
  const recargar = useMemo(() => unaALaVez(cargar), [cargar]);

  // Al cambiar las cuentas se parte de cero.
  useEffect(() => {
    setBandeja(null);
  }, [firma]);

  // Si cambia lo que es importante, se ordena de nuevo con las reglas nuevas.
  const firmaPrefs = JSON.stringify(prefs);
  useEffect(() => {
    memoria.clear();
    if (firma && arranco && prefsListas) void recargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firmaPrefs]);

  // Al abrir la app, cada 5 min y al volver a ella.
  useEffect(() => {
    if (!firma || !arranco || !prefsListas) return;
    void recargar();
    const t = setInterval(() => void recargar(), CINCO_MIN);
    const s = AppState.addEventListener("change", (e) => {
      if (e === "active") void recargar();
    });
    return () => {
      clearInterval(t);
      s.remove();
    };
  }, [firma, arranco, prefsListas, recargar]);

  const valor = useMemo(
    () => ({
      prefs,
      cambiarPrefs,
      bandeja,
      actualizando,
      nekaFallo,
      memoria,
      leidos,
      marcarLeido,
      recargar,
    }),
    [
      prefs,
      cambiarPrefs,
      bandeja,
      actualizando,
      nekaFallo,
      memoria,
      leidos,
      marcarLeido,
      recargar,
    ],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useBandeja(): Ctx {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error("CorreoProvider missing");
  return ctx;
}
