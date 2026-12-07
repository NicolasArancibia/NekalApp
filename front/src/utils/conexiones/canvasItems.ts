import type { Item } from "../model";
import { localDay, newItem } from "../model";
import { aEventosFuera, parseIcs } from "./canvas";
import { limitesVentana } from "./eventos";

// Calendario de Canvas → ítems de solo lectura para mostrar en el calendario (V2/H6).
// No se guardan: la pantalla los junta con los de Nekal solo al mostrarlos.
// Puro: recibe el texto .ics y el momento actual.
export function itemsDeCanvas(ics: string, ahora: number): Item[] {
  const { desde, hasta } = limitesVentana(ahora);
  return aEventosFuera(parseIcs(ics))
    .filter((e) => !e.cancelado && e.inicio >= desde && e.inicio <= hasta)
    .map((e) => {
      const base = newItem("general", "Evento");
      return {
        ...base,
        id: `canvas:${e.id}`,
        title: e.titulo || "Evento de Canvas",
        description: e.descripcion,
        location: e.lugar,
        startDate: localDay(new Date(e.inicio)),
        scheduledAt: e.diaCompleto ? "" : e.inicio,
        duration: e.minutos || 30,
        flexible: false,
        origen: {
          proveedor: "canvas",
          cuenta: "canvas",
          calendario: "canvas",
          idExterno: e.id,
          version: e.version,
          firma: "",
          creadoEn: "fuera",
          diaCompleto: e.diaCompleto,
          soloLectura: true,
        },
      };
    });
}
