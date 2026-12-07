import { useEffect, useState } from "react";
import type { Item } from "./model";
import { itemsDeCanvas } from "./conexiones/canvasItems";
import { leerIcsCanvas } from "./conexiones/servidorApp";

// Eventos de Canvas para el calendario (V2/H6): se leen del servidor al entrar y cada
// 5 minutos. No se guardan en Nekal; sin enlace o sin servidor la lista queda vacía.
const CADA = 5 * 60 * 1000;

export function useCanvasItems(): Item[] {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    let vivo = true;
    async function cargar() {
      const ics = await leerIcsCanvas();
      if (vivo) setItems(ics ? itemsDeCanvas(ics, Date.now()) : []);
    }
    cargar();
    const t = setInterval(cargar, CADA);
    return () => {
      vivo = false;
      clearInterval(t);
    };
  }, []);
  return items;
}
