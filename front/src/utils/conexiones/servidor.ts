// Único archivo de la app que habla con el servidor de renovación (V2/N).
// La red se inyecta: así se prueba sin tocar el hosting.
import type { Proveedor } from "./tipos";

export type Pase = { token: string; vence: number; scopes: string[] };
export type RespuestaPase = Pase | "reconectar" | "sin_llave";

type Red = (
  url: string,
  init: { method: string; headers: Record<string, string>; body?: string },
) => Promise<{ status: number; json: () => Promise<any> }>;

export type Servidor = {
  activo: boolean;
  pedirConexion: (
    token: string,
    o: { proveedor: Proveedor; loginHint?: string; origen: "beta" | "www" },
  ) => Promise<string>;
  pedirPase: (
    token: string,
    o: { proveedor: Proveedor; correo: string },
  ) => Promise<RespuestaPase>;
  pedirDesconexion: (
    token: string,
    o: { proveedor: Proveedor; correo: string },
  ) => Promise<void>;
  // Enlace de calendario de Canvas (secreto: solo se manda; nunca vuelve al navegador).
  guardarCanvas: (token: string, url: string) => Promise<"ok" | "enlace">;
  leerCanvas: (token: string) => Promise<string | null>;
  borrarCanvas: (token: string) => Promise<void>;
};

const JSON_HEADERS = { "Content-Type": "application/json" };

export function crearServidor({ base, red }: { base: string; red: Red }): Servidor {
  const autorizado = (token: string) => ({
    ...JSON_HEADERS,
    Authorization: `Bearer ${token}`,
  });

  return {
    activo: !!base,

    async pedirConexion(token, o) {
      const r = await red(`${base}/conectar`, {
        method: "POST",
        headers: autorizado(token),
        body: JSON.stringify(o),
      });
      const j = await r.json().catch(() => ({}));
      if (r.status !== 200 || typeof j.url !== "string") throw new Error(j.motivo ?? "red");
      return j.url;
    },

    async pedirPase(token, o) {
      const r = await red(`${base}/pase`, {
        method: "POST",
        headers: autorizado(token),
        body: JSON.stringify(o),
      });
      if (r.status === 409) return "reconectar";
      if (r.status === 404) return "sin_llave";
      if (r.status !== 200) throw new Error("red");
      const j = await r.json();
      return { token: String(j.token), vence: Number(j.vence), scopes: j.scopes ?? [] };
    },

    async guardarCanvas(token, url) {
      const r = await red(`${base}/canvas`, {
        method: "POST",
        headers: autorizado(token),
        body: JSON.stringify({ url }),
      });
      if (r.status === 400) return "enlace";
      if (r.status !== 200) throw new Error("red");
      return "ok";
    },

    async leerCanvas(token) {
      const r = await red(`${base}/canvas`, { method: "GET", headers: autorizado(token) });
      if (r.status === 404) return null;
      if (r.status !== 200) throw new Error("red");
      const j = await r.json();
      return typeof j.ics === "string" ? j.ics : null;
    },

    async borrarCanvas(token) {
      const r = await red(`${base}/canvas`, { method: "DELETE", headers: autorizado(token) });
      if (r.status !== 200) throw new Error("red");
    },

    async pedirDesconexion(token, o) {
      const r = await red(`${base}/cuenta`, {
        method: "DELETE",
        headers: autorizado(token),
        body: JSON.stringify(o),
      });
      if (r.status !== 200) throw new Error("red");
    },
  };
}
