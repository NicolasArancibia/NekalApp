import { useSyncExternalStore } from "react";

// El tutorial general le pasa la palabra a la guía del Espacio (I4): al llegar al
// paso «Tu Espacio» se abre la guía de ahí mismo (eliges tu centro y ves cómo se
// lee) y, cuando termina, el tutorial sigue con el paso que viene. Estado en
// memoria; el «ya la vi» de la guía vive en introEspacio.ts.
let alTerminar: (() => void) | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

// El tutorial pide la guía; `fin` se llama cuando la guía termina o se salta.
export function pedirGuiaEspacio(fin: () => void) {
  alTerminar = fin;
  avisar();
}

// La guía terminó: libera el pedido y le avisa al tutorial (una sola vez).
export function terminarGuiaEspacio() {
  const fin = alTerminar;
  alTerminar = null;
  avisar();
  fin?.();
}

export const guiaEspacioPedida = () => alTerminar !== null;

export function useGuiaEspacioPedida(): boolean {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => {
        oyentes.delete(f);
      };
    },
    guiaEspacioPedida,
    guiaEspacioPedida,
  );
}
