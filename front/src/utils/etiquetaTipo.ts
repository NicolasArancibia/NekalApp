import type { ItemType } from "./model";

// Nombre en español de cada tipo, para mostrar. Los valores guardados no cambian.
const ETIQUETAS: Record<ItemType, string> = {
  Nota: "Nota",
  Idea: "Idea",
  Evento: "Evento",
  Visita: "Visita",
  Meeting: "Reunión",
  Deadline: "Entrega",
  Goal: "Meta",
  Tarea: "Tarea",
};

export const etiquetaTipo = (t: ItemType): string => ETIQUETAS[t] ?? t;

// Lo que se ofrece al crear: lo simple. El resto sigue existiendo en los datos.
export const TIPOS_AL_CREAR: ItemType[] = [
  "Tarea",
  "Evento",
  "Deadline",
  "Nota",
];
