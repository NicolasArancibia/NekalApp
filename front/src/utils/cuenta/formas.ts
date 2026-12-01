// Formas de entrar a una cuenta de Nekal (Firebase Auth). Puro: sin red.
// Una cuenta puede tener varias; se vinculan desde Ajustes → Formas de entrar.
export type FormaId = "password" | "google.com" | "microsoft.com";

export const FORMAS: { id: FormaId; nombre: string }[] = [
  { id: "password", nombre: "Correo y contraseña" },
  { id: "google.com", nombre: "Google" },
  { id: "microsoft.com", nombre: "Outlook" },
];

// Las formas que todavía se pueden vincular (las que la cuenta no tiene).
// Correo y contraseña no se vincula aquí: se crea con la cuenta.
export function formasPorVincular(usadas: string[]): { id: FormaId; nombre: string }[] {
  return FORMAS.filter((f) => f.id !== "password" && !usadas.includes(f.id));
}

// Mensaje claro para los errores de vincular.
export function avisoVincular(codigo: string): string {
  if (codigo === "auth/credential-already-in-use")
    return "Esa cuenta ya tiene su propio Nekal. Entra con ella o bórrala primero.";
  if (codigo === "auth/popup-blocked")
    return "El navegador bloqueó la ventana. Permítela y reintenta.";
  if (codigo === "auth/popup-closed-by-user" || codigo === "auth/cancelled-popup-request")
    return "";
  return "No se pudo vincular. Revisa tu conexión y reintenta.";
}

// Qué decirle a la persona después de conectar una cuenta de calendario.
export function avisoVinculo(res: "ok" | "ya" | "en_uso" | "sin_sesion" | "error"): string {
  if (res === "ok") return "Listo: también puedes entrar con esa cuenta.";
  if (res === "en_uso") return "Esa cuenta ya tiene su propio Nekal. Entra con ella o bórrala primero.";
  if (res === "sin_sesion") return "Entra a Nekal con tu cuenta para vincular esta cuenta.";
  if (res === "error") return "No se pudo vincular la cuenta. Puedes intentarlo otra vez desde Ajustes.";
  return "";
}
