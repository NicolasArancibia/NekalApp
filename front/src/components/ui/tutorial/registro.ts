import { useEffect, useRef, useSyncExternalStore } from "react";
import type { View } from "react-native";
import type { ObjetivoTutorial } from "../../../utils/tutorial";

// Dónde está en pantalla cada cosa que el tutorial ilumina, y el pedido de
// «Ver tutorial» desde Ajustes. Las vistas se miden en coordenadas de la
// ventana, las mismas del Modal del tutorial.
export type Rect = { x: number; y: number; w: number; h: number };
type Medidor = () => Promise<Rect | null>;
const medidores = new Map<ObjetivoTutorial, Medidor>();

function medirVista(v: View | null): Promise<Rect | null> {
  if (!v) return Promise.resolve(null);
  return new Promise((listo) =>
    v.measureInWindow((x, y, w, h) =>
      listo(w > 0 && h > 0 ? { x, y, w, h } : null),
    ),
  );
}

export const medirObjetivo = (id: ObjetivoTutorial) =>
  medidores.get(id)?.() ?? Promise.resolve(null);

function registrar(id: ObjetivoTutorial, f: Medidor) {
  medidores.set(id, f);
  return () => {
    if (medidores.get(id) === f) medidores.delete(id);
  };
}

// Una vista suelta (p. ej., el botón de Ajustes del Perfil).
export function useObjetivoTutorial(id: ObjetivoTutorial) {
  const ref = useRef<View>(null);
  useEffect(() => registrar(id, () => medirVista(ref.current)), [id]);
  return ref;
}

// La barra inferior: pestañas del mismo ancho. Cada una se ilumina sin la zona
// segura de abajo (`alto` = alto de la pestaña).
export function useBarraTutorial(pestanas: string[], alto: number) {
  const ref = useRef<View>(null);
  const clave = pestanas.join("|");
  useEffect(() => {
    const n = pestanas.length;
    const quitar = pestanas.map((p, i) =>
      registrar(`tab:${p}` as ObjetivoTutorial, () =>
        medirVista(ref.current).then((r) =>
          r ? { x: r.x + (i * r.w) / n, y: r.y, w: r.w / n, h: alto } : null,
        ),
      ),
    );
    return () => quitar.forEach((f) => f());
  }, [clave, alto]);
  return ref;
}

// «Ver tutorial» en Ajustes: un contador; el tutorial lo atiende cuando Ajustes se cierra.
let pedidos = 0;
const oyentes = new Set<() => void>();
export function pedirTutorial() {
  pedidos++;
  oyentes.forEach((f) => f());
}
export function usePedidosTutorial(): number {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => {
        oyentes.delete(f);
      };
    },
    () => pedidos,
    () => pedidos,
  );
}
