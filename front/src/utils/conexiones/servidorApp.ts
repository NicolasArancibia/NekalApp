// La instancia que usa la app y lo que comparten Google y Microsoft cuando hay servidor (V2/N).
// Sin EXPO_PUBLIC_API_URL no hay servidor y todo sigue como hoy.
import { auth } from "../firebase";
import { crearServidor } from "./servidor";
import type { Pase } from "./servidor";
import { crearCachePases } from "./pasesServidor";
import type { Proveedor } from "./tipos";

export const servidor = crearServidor({
  base: process.env.EXPO_PUBLIC_API_URL ?? "",
  red: (url, init) => fetch(url, init as RequestInit),
});

const cache = crearCachePases();
const clave = (proveedor: Proveedor, correo: string) => `${proveedor}:${correo}`;

// Token de la sesión de Nekal (null si no hay sesión).
async function tokenSesion(): Promise<string | null> {
  const u = auth?.currentUser;
  return u ? u.getIdToken() : null;
}

// Hacia qué web volver después de conectar: la de producción o la beta.
function origenPublicado(): "beta" | "www" {
  if (typeof window !== "undefined" && window.location.hostname === "www.nekal.cl")
    return "www";
  return "beta";
}

export async function conectarPorServidor(proveedor: Proveedor, loginHint?: string): Promise<void> {
  const token = await tokenSesion();
  if (!token) return;
  const url = await servidor.pedirConexion(token, { proveedor, loginHint, origen: origenPublicado() });
  window.location.assign(url);
}

// Lee la vuelta del servidor (#conexion=…). Quita el hash para que no quede en el historial.
export function leerVueltaServidor(
  proveedor: Proveedor,
):
  | { ok: true; correo: string; nombre: string }
  | { ok: false; motivo: string }
  | null {
  if (typeof window === "undefined") return null;
  const q = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const conexion = q.get("conexion");
  if (!conexion || q.get("proveedor") !== proveedor) return null;
  history.replaceState(null, "", window.location.pathname + window.location.search);
  if (conexion !== "ok") return { ok: false, motivo: q.get("motivo") ?? "red" };
  const correo = q.get("correo");
  if (!correo) return { ok: false, motivo: "red" };
  return { ok: true, correo, nombre: q.get("nombre") || correo };
}

// Pide un pase nuevo al servidor y lo guarda en memoria. Nunca toca el disco.
export async function renovarPase(
  proveedor: Proveedor,
  correo: string,
): Promise<"ok" | "reconectar" | "sin_llave" | "red"> {
  const token = await tokenSesion();
  if (!token) return "red";
  try {
    const r = await servidor.pedirPase(token, { proveedor, correo });
    if (typeof r === "string") return r;
    cache.set(clave(proveedor, correo), r);
    return "ok";
  } catch {
    return "red";
  }
}

// Pase que todavía sirve, o null si falta renovarlo.
export function paseCacheado(proveedor: Proveedor, correo: string): Pase | null {
  return cache.get(clave(proveedor, correo));
}

export async function desconectarServidor(proveedor: Proveedor, correo: string): Promise<void> {
  cache.borrar(clave(proveedor, correo));
  const token = await tokenSesion();
  if (!token) return;
  try {
    await servidor.pedirDesconexion(token, { proveedor, correo });
  } catch {
    // Si el servidor no responde, la llave queda hasta la próxima vez; la app ya la olvidó.
  }
}

// Traduce el motivo del servidor al error que ya entiende la pantalla.
export function errorDeVuelta(motivo: string): "cancelado" | "state" | "red" {
  if (motivo === "cancelado") return "cancelado";
  if (motivo === "state" || motivo === "reusado") return "state";
  return "red";
}

// Enlace de calendario de Canvas (V2/H6): se guarda cifrado en el servidor.
export async function guardarEnlaceCanvas(url: string): Promise<"ok" | "enlace" | "sesion" | "red"> {
  const token = await tokenSesion();
  if (!token) return "sesion";
  try {
    return await servidor.guardarCanvas(token, url);
  } catch {
    return "red";
  }
}

// Lee el calendario de Canvas (texto .ics) o null si no hay enlace o no se pudo leer.
export async function leerIcsCanvas(): Promise<string | null> {
  if (!servidor.activo) return null;
  const token = await tokenSesion();
  if (!token) return null;
  try {
    return await servidor.leerCanvas(token);
  } catch {
    return null;
  }
}

export async function quitarEnlaceCanvas(): Promise<boolean> {
  const token = await tokenSesion();
  if (!token) return false;
  try {
    await servidor.borrarCanvas(token);
    return true;
  } catch {
    return false;
  }
}
