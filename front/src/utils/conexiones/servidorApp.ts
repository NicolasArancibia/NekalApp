// La instancia que usa la app. Sin EXPO_PUBLIC_API_URL no hay servidor y todo sigue como hoy.
import { crearServidor } from "./servidor";

export const servidor = crearServidor({
  base: process.env.EXPO_PUBLIC_API_URL ?? "",
  red: (url, init) => fetch(url, init as RequestInit),
});
