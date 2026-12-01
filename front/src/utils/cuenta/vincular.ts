import {
  AuthCredential,
  GoogleAuthProvider,
  OAuthProvider,
  User,
  linkWithCredential,
  onAuthStateChanged,
} from "firebase/auth";
import { auth } from "../firebase";

// Vincula la cuenta de Google u Outlook que se acaba de conectar como otra forma
// de entrar a la cuenta de Nekal abierta. No crea cuentas nuevas.
export type ProveedorCuenta = "google" | "microsoft";
export type ResultadoVinculo = "ok" | "ya" | "en_uso" | "sin_sesion" | "error";

function usuarioListo(): Promise<User | null> {
  if (!auth) return Promise.resolve(null);
  return new Promise((resolver) => {
    const salir = onAuthStateChanged(auth!, (u) => {
      salir();
      resolver(u);
    });
  });
}

export async function vincularConVuelta(
  proveedor: ProveedorCuenta,
  idToken: string,
): Promise<ResultadoVinculo> {
  const user = await usuarioListo();
  if (!user) return "sin_sesion";
  const forma = proveedor === "google" ? "google.com" : "microsoft.com";
  if (user.providerData.some((p) => p.providerId === forma)) return "ya";
  const cred: AuthCredential =
    proveedor === "google"
      ? GoogleAuthProvider.credential(idToken)
      : new OAuthProvider("microsoft.com").credential({ idToken });
  try {
    await linkWithCredential(user, cred);
    return "ok";
  } catch (e) {
    const code = (e as { code?: string }).code ?? "";
    if (code === "auth/credential-already-in-use") return "en_uso";
    if (code === "auth/provider-already-linked") return "ya";
    return "error";
  }
}
