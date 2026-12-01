// Intro del Espacio (I4, maqueta 10): la primera vez que se entra, explica el
// círculo un concepto por paso y deja elegir el centro. Puro, sin React.
// Los pasos son datos: si cambia la pestaña, se cambia el texto aquí (ver
// DOCUMENTOS/V2/RECORDAR_ACTUALIZAR.md).
export type Foco =
  "centro" | "hoy" | "manana" | "vent" | "sf" | "pts" | "leyenda" | "todo";
export type PasoIntro = {
  id: "centro" | "hoy" | "anillos" | "origen" | "polvo";
  titulo: string;
  texto: string;
  foco: Foco[]; // lo que se ve; lo demás baja de intensidad
  elegirCentro?: boolean;
};

// Se guarda en el dispositivo: «1» = ya se vio (o se saltó).
export const CLAVE_INTRO = "nekal:espacio:intro";

export const PASOS_INTRO: PasoIntro[] = [
  {
    id: "centro",
    titulo: "Elige tu centro",
    texto: "Solo cambia cómo se ve. Lo puedes cambiar después en Ajustes.",
    foco: ["todo"],
    elegirCentro: true,
  },
  {
    id: "hoy",
    titulo: "El centro es hoy",
    texto: "Mientras más cerca del centro, más pronto lo tienes que hacer.",
    foco: ["centro", "hoy"],
  },
  {
    id: "anillos",
    titulo: "Más lejos, más adelante",
    texto:
      "Cada anillo es un tramo de tiempo: mañana, esta semana, más adelante. El cinturón de puntitos de afuera es lo que no tiene fecha.",
    foco: ["centro", "hoy", "manana", "vent", "sf"],
  },
  {
    id: "origen",
    titulo: "Cada logo es de dónde viene",
    texto:
      "Google, Outlook o Nekal. Un punto rojo es urgente. Toca uno para ver qué es.",
    foco: ["pts", "centro", "hoy", "leyenda"],
  },
  {
    id: "polvo",
    titulo: "Llega su día y se lo come",
    texto:
      "Cuando llega el día de algo, el centro se lo come y ganas polvo estelar.",
    foco: ["todo"],
  },
];

export const mostrarIntro = (visto: string | null) => visto !== "1";

// El paso que sigue; null = era el último.
export const siguienteIntro = (i: number): number | null =>
  i + 1 < PASOS_INTRO.length ? i + 1 : null;

// ¿Esta parte del círculo baja de intensidad en este paso?
export const atenuado = (paso: PasoIntro | null | undefined, parte: Foco) =>
  !!paso && !paso.foco.includes("todo") && !paso.foco.includes(parte);
