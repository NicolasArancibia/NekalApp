// Aviso de sincronización: solo aparece cuando hay un problema (spec A, sección 5).
export type SyncInput = {
  error: string;
  hasConflict: boolean;
  cloudStatus: string;
  pendingChanges: number;
  // Qué cosa chocó entre dispositivos (para no confundirlo con un choque de horario).
  conflictLabel?: string;
  conflictCount?: number;
};
export type SyncBannerState = {
  tone: "danger" | "neutral";
  text: string;
  action?: {
    label: string;
    target: "retry" | "revisar" | "ajustes";
  };
};

export function syncBannerFor({
  error,
  hasConflict,
  cloudStatus,
  pendingChanges,
  conflictLabel,
  conflictCount = 1,
}: SyncInput): SyncBannerState | null {
  // SyncEngine fija error y estado a la vez al perder conexión: el estado
  // describe mejor la situación, así que va primero.
  if (cloudStatus.startsWith("Sin conexión"))
    return {
      tone: "neutral",
      text: pendingChanges
        ? `Sin conexión · ${pendingChanges} ${pendingChanges === 1 ? "cambio guardado" : "cambios guardados"} en este dispositivo`
        : "Sin conexión",
    };
  if (cloudStatus === "Cambios sin guardar")
    return {
      tone: "danger",
      text: "Cambios sin guardar. Exporta un respaldo.",
      action: { label: "Ajustes", target: "ajustes" },
    };
  if (error)
    return {
      tone: "danger",
      text: "No se pudo guardar.",
      action: { label: "Reintentar", target: "retry" },
    };
  if (hasConflict)
    return {
      tone: "danger",
      text:
        conflictCount > 1
          ? `${conflictCount} cosas se cambiaron distinto en dos dispositivos.`
          : conflictLabel
            ? `«${conflictLabel}» se cambió distinto en dos dispositivos.`
            : "Hay cambios en conflicto.",
      action: { label: "Revisar", target: "revisar" },
    };
  return null;
}
