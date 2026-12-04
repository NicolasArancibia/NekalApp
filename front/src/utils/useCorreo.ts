import { useMemo, useRef } from "react";
import { useApp } from "./AppContext";
import { useBandeja } from "./CorreoContext";
import { useConexiones } from "./ConexionesContext";
import { crearCerebro } from "./agente/cerebro";
import type { AvisoCuenta } from "./conexiones/bandeja";
import {
  type Borrador,
  type Clase,
  clave,
  esImportante,
  INSTRUCCIONES_CORREO,
  leerBorrador,
  pedidoBorrador,
} from "./conexiones/correoNeka";
import { temasDe } from "./conexiones/importancia";
import type { CorreoCompleto, CorreoResumen } from "./conexiones/tipos";

export type CorreoEnLista = CorreoResumen & { clase?: Clase };

// La bandeja la carga y la guarda CorreoProvider (al abrir la app); aquí solo se lee
// y se actúa sobre un correo.
export function useCorreo() {
  const { data } = useApp();
  const { cuentas, redCorreo } = useConexiones();
  const {
    prefs,
    cambiarPrefs,
    bandeja,
    actualizando,
    nekaFallo,
    memoria,
    leidos,
    marcarLeido,
    recargar,
  } = useBandeja();
  // De qué trata tu agenda, para mostrarlo en las preferencias.
  const temas = useMemo(() => temasDe(data, Date.now()), [data]);
  const dataRef = useRef(data);
  dataRef.current = data;
  const cuentasRef = useRef(cuentas);
  cuentasRef.current = cuentas;

  const cuentaDe = (c: CorreoResumen) => {
    const cuenta = cuentasRef.current.find(
      (x) => x.proveedor === c.proveedor && x.correo === c.cuenta,
    );
    if (!cuenta) throw new Error("La cuenta ya no está conectada.");
    return cuenta;
  };
  const tokenDe = async (c: CorreoResumen) => {
    const cuenta = cuentaDe(c);
    const red = redCorreo(cuenta);
    const token = await red.token(cuenta);
    if (!token) throw new Error("pase");
    return { red, token };
  };

  const enLista = (c: CorreoResumen): CorreoEnLista => ({
    ...c,
    leido: c.leido || leidos.has(clave(c)),
    clase: memoria.get(clave(c)),
  });
  const principales = (bandeja?.principales ?? []).map(enLista);
  const importante = (c: CorreoEnLista) => esImportante(c.clase, nekaFallo);

  return {
    estado: !cuentas.length
      ? ("sin_cuentas" as const)
      : bandeja
        ? ("listo" as const)
        : ("cargando" as const),
    actualizando,
    importantes: principales.filter(importante),
    mas: [
      ...principales.filter((c) => !importante(c)),
      ...(bandeja?.mas ?? []).map(enLista),
    ],
    total: (bandeja?.principales.length ?? 0) + (bandeja?.mas.length ?? 0),
    nekaFallo,
    avisos: (bandeja?.avisos ?? []) as AvisoCuenta[],
    recargar,
    prefs,
    cambiarPrefs,
    temas,

    // Abre el correo completo y lo marca leído (aquí y en el proveedor).
    async abrir(c: CorreoResumen): Promise<CorreoCompleto> {
      const { red, token } = await tokenDe(c);
      const completo = await red.abrir(token, c.cuenta, c.id);
      if (!c.leido && !leidos.has(clave(c))) {
        marcarLeido(clave(c));
        red.marcarLeido(token, c.id).catch(() => {
          // Si falla, sigue no leído allá; aquí ya se abrió.
        });
      }
      return { ...completo, leido: true };
    },

    // El texto completo va a Neka solo aquí, cuando la persona lo pide.
    async borrador(
      c: CorreoCompleto,
      indicacion: string,
    ): Promise<Borrador | null> {
      try {
        const nombre = dataRef.current.profile.name || cuentaDe(c).nombre;
        const r = await crearCerebro()
          .sesion(INSTRUCCIONES_CORREO, [], [])
          .enviar(pedidoBorrador(c, indicacion, nombre, Date.now()));
        return leerBorrador(r.texto);
      } catch {
        return null;
      }
    },

    async enviar(c: CorreoCompleto, texto: string): Promise<void> {
      const { red, token } = await tokenDe(c);
      await red.responder(token, c, texto);
    },
  };
}
