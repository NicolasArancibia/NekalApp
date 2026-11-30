// Tutorial de primer uso (maqueta H/04, parte B): la app se oscurece, se
// ilumina una zona a la vez y Neka explica para qué sirve. Puro y con pruebas
// (tests/tutorial.cjs); la interfaz vive en components/ui/tutorial/.

export type PestanaTutorial =
  "Resumen" | "Calendario" | "EspacioTrabajo" | "Chat" | "Perfil";
// Lo que se ilumina: una pestaña de la barra inferior o el botón de Ajustes.
export type ObjetivoTutorial = `tab:${PestanaTutorial}` | "ajustes";

export type PasoTutorial = {
  id: string;
  pestana: PestanaTutorial;
  objetivo: ObjetivoTutorial;
  titulo: string;
  texto: string;
};

// Solo lo que existe hoy: sin mesas, grupos, rutinas ni atrasadas (vistasActivas.ts).
export const PASOS: PasoTutorial[] = [
  {
    id: "resumen",
    pestana: "Resumen",
    objetivo: "tab:Resumen",
    titulo: "Tu día, de un vistazo",
    texto:
      "Neka te cuenta qué viene hoy. Toca el círculo de una cosa para marcarla hecha: suma puntos y sube tu nivel.",
  },
  {
    id: "calendario",
    pestana: "Calendario",
    objetivo: "tab:Calendario",
    titulo: "Mes o Agenda",
    texto:
      "En la Agenda ves cada día con sus horas y los choques. Neka puede arreglarlos por ti.",
  },
  {
    // La pestaña Espacio se va a rediseñar: este texto es genérico a propósito.
    id: "espacio",
    pestana: "EspacioTrabajo",
    objetivo: "tab:EspacioTrabajo",
    titulo: "Tu Espacio",
    texto:
      "Todas tus cosas juntas, según qué tan pronto vienen. Toca una para ver qué es.",
  },
  {
    id: "ia",
    pestana: "Chat",
    objetivo: "tab:Chat",
    titulo: "Neka: chat y correo",
    texto:
      "Pídele lo que quieras: «¿qué tengo hoy?», «arregla los choques». Te propone un plan y tú decides. En Correo te ayuda a responder.",
  },
  {
    id: "perfil",
    pestana: "Perfil",
    objetivo: "tab:Perfil",
    titulo: "Tu progreso",
    texto:
      "Cada cosa que haces suma puntos, sube tu nivel y desbloquea logros. Con una cuenta, aquí también agregas amigos.",
  },
  {
    id: "ajustes",
    pestana: "Perfil",
    objetivo: "ajustes",
    titulo: "Ajustes",
    texto:
      "Tu cuenta, las cuentas conectadas y tu jornada. Desde aquí puedes ver este tutorial otra vez.",
  },
];

// Momento del recorrido: -1 = bienvenida, 0…n-1 = pasos, n = «Todo listo».
export const BIENVENIDA = -1;

export const inicio = (desde: "primeraVez" | "ajustes") =>
  desde === "ajustes" ? 0 : BIENVENIDA;
export const siguiente = (i: number) => Math.min(i + 1, PASOS.length);
export const anterior = (i: number) => Math.max(i - 1, 0);
export const terminado = (i: number) => i >= PASOS.length;
export const esUltimo = (i: number) => i === PASOS.length - 1;
export const pasoEn = (i: number): PasoTutorial | null => PASOS[i] ?? null;

// Se muestra solo una vez, después de «Conecta tus cuentas» y sin otras hojas
// abiertas (el modal de logro también cuenta como hoja). Con conexiones
// disponibles, la cuenta es nueva si la hoja se le ofreció en esta sesión: si ya
// se ofreció antes (otro dispositivo), no vuelve a salir solo.
export function mostrarTutorial(o: {
  visto: boolean;
  cargado: boolean;
  esperandoNube: boolean;
  conexionesDisponibles: boolean;
  seOfrecieronConexiones: boolean;
  ofrecerConexiones: boolean;
  hojas: number;
}): boolean {
  return (
    o.cargado &&
    !o.visto &&
    !o.esperandoNube &&
    !o.ofrecerConexiones &&
    o.hojas === 0 &&
    (!o.conexionesDisponibles || o.seOfrecieronConexiones)
  );
}

// «Visto» se guarda en el dispositivo, por cuenta: las reglas de Firestore no
// aceptan campos nuevos en settings ni logros fuera del catálogo.
export const VISTO = "1";
export const claveVisto = (uid: string | null) =>
  `nekal:tutorial:visto:${uid ?? "invitado"}`;
export const leerVisto = (raw: string | null) => raw === VISTO;
