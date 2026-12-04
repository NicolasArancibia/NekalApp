// Explica un conflicto de sincronización en español claro: solo los campos
// que difieren y que le importan a una persona. Puro, sin red ni React.
export type Linea = { campo: string; local: string; remoto: string };
type Registro = Record<string, unknown> | undefined | null;

const DIAS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];
const MESES = [
  "ene",
  "feb",
  "mar",
  "abr",
  "may",
  "jun",
  "jul",
  "ago",
  "sep",
  "oct",
  "nov",
  "dic",
];

const dos = (n: number) => String(n).padStart(2, "0");

function fecha(valor: unknown, conHora: boolean): string {
  const texto = String(valor ?? "");
  if (!texto) return "Sin definir";
  const solo = /^\d{4}-\d{2}-\d{2}$/.test(texto);
  const d = solo ? new Date(`${texto}T00:00:00`) : new Date(texto);
  if (Number.isNaN(d.getTime())) return texto;
  const dia = `${DIAS[d.getDay()]} ${d.getDate()} ${MESES[d.getMonth()]}`;
  return conHora && !solo
    ? `${dia}, ${dos(d.getHours())}:${dos(d.getMinutes())}`
    : dia;
}

const texto = (v: unknown) =>
  String(v ?? "").trim() ? String(v).trim() : "Vacío";

const CAMPOS: { clave: string; campo: string; ver: (v: unknown) => string }[] =
  [
    { clave: "title", campo: "Título", ver: texto },
    { clave: "name", campo: "Nombre", ver: texto },
    { clave: "description", campo: "Descripción", ver: texto },
    { clave: "scheduledAt", campo: "Fecha y hora", ver: (v) => fecha(v, true) },
    {
      clave: "startDate",
      campo: "Fecha de inicio",
      ver: (v) => fecha(v, false),
    },
    { clave: "dueAt", campo: "Fecha límite", ver: (v) => fecha(v, true) },
    {
      clave: "duration",
      campo: "Duración",
      ver: (v) =>
        Number.isFinite(Number(v)) && v !== "" ? `${v} min` : "Sin definir",
    },
    { clave: "status", campo: "Estado", ver: texto },
    { clave: "priority", campo: "Prioridad", ver: texto },
    { clave: "location", campo: "Lugar", ver: texto },
    {
      clave: "area",
      campo: "Área",
      ver: (v) => (String(v ?? "").trim() ? String(v) : "Sin área"),
    },
  ];

export function diferencias(local: Registro, remoto: Registro): Linea[] {
  if (!local && !remoto) return [];
  if (!local || !remoto) {
    const existe = (local ?? remoto) as Record<string, unknown>;
    const titulo = texto(existe.title ?? existe.name);
    const detalle = `Existe: ${titulo}`;
    return [
      {
        campo: "Elemento",
        local: local ? detalle : "Eliminado",
        remoto: remoto ? detalle : "Eliminado",
      },
    ];
  }
  const lineas: Linea[] = [];
  for (const { clave, campo, ver } of CAMPOS) {
    if (!(clave in local) && !(clave in remoto)) continue;
    const a = ver(local[clave]);
    const b = ver(remoto[clave]);
    if (a !== b) lineas.push({ campo, local: a, remoto: b });
  }
  return lineas;
}
