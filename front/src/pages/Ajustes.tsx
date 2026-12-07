import React, { useEffect, useState } from "react";
import { Platform, Share, View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import {
  GoogleAuthProvider,
  OAuthProvider,
  linkWithPopup,
  signOut,
} from "firebase/auth";
import { useApp } from "../utils/AppContext";
import { auth } from "../utils/firebase";
import { AppData, localDay, restoreItem } from "../utils/model";
import { readBackup } from "../utils/storage";
import { requestReminders } from "../utils/notifications";
import { space } from "../styles/theme";
import {
  Button,
  Card,
  Disclosure,
  Field,
  Sheet,
  SelectorHora,
  Toggle,
  Txt,
} from "../components/ui/base";
import { SeccionCuentas } from "../components/ui/conexiones";
import HojaPlanes from "../components/ui/planes/HojaPlanes";
import HojaTerminos from "../components/ui/legal/HojaTerminos";
import { useEspacioPrefs } from "../components/ui/espacio/useEspacioPrefs";
import { CLAVE_INTRO } from "../utils/introEspacio";
import { textoVersion } from "../utils/version";
import { pedirTutorial } from "../components/ui/tutorial";
import {
  FORMAS,
  avisoVincular,
  formasPorVincular,
} from "../utils/cuenta/formas";

type Where = "neka" | "jornada" | "backup" | "json" | "trash";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ gap: space.sm }}>
      <Txt variant="headline">{title}</Txt>
      <Card>{children}</Card>
    </View>
  );
}

// Ajustes en un panel; las ventanas internas de V1 pasaron a desplegables para
// no anidar paneles. Por eso «Conectar mi cuenta» y «Revisar cambios en
// conflicto» cierran Ajustes y abren su hoja desde el Perfil (spec E §7.1).
export default function Ajustes({
  visible,
  onClose,
  onConectar,
  onRevisar,
}: {
  visible: boolean;
  onClose: () => void;
  onConectar: () => void;
  onRevisar: () => void;
}) {
  const {
    data,
    change,
    error,
    retry,
    clearError,
    hasRecovery,
    replaceData,
    restorePrevious,
    user,
    storageStatus,
    cloud,
    cloudBusy,
    cloudStatus,
    exitGuest,
    pendingChanges,
    conflict,
  } = useApp();
  const [cuentaError, setCuentaError] = useState("");
  const [formasNota, setFormasNota] = useState(""),
    [, setFormasVer] = useState(0);
  // Vincula otra forma de entrar a la misma cuenta (no crea una nueva).
  const vincularForma = async (
    proveedor: GoogleAuthProvider | OAuthProvider,
  ) => {
    if (!auth?.currentUser) return;
    setFormasNota("");
    try {
      await linkWithPopup(auth.currentUser, proveedor);
      setFormasVer((v) => v + 1);
      setFormasNota("Listo: ahora también puedes entrar con esa forma.");
    } catch (e) {
      setFormasNota(avisoVincular((e as { code?: string }).code ?? ""));
    }
  };
  const [planes, setPlanes] = useState(false);
  const [terminos, setTerminos] = useState(false);
  const espacio = useEspacioPrefs();
  const navigation = useNavigation();
  const [json, setJson] = useState(""),
    [showJson, setShowJson] = useState(false),
    [confirmRecovery, setConfirmRecovery] = useState(false);
  const [notice, setNotice] = useState<{ at: Where; text: string } | null>(
      null,
    ),
    [imported, setImported] = useState<AppData | null>(null),
    [busy, setBusy] = useState(false);
  const [dayStart, setDayStart] = useState(String(data.preferences.dayStart)),
    [dayEnd, setDayEnd] = useState(String(data.preferences.dayEnd)),
    [quietStart, setQuietStart] = useState(String(data.preferences.quietStart)),
    [quietEnd, setQuietEnd] = useState(String(data.preferences.quietEnd));
  const trashed = data.items.filter((i) => i.deletedAt);
  const say = (at: Where, text: string) => setNotice({ at, text });
  // El mensaje aparece junto a la acción que lo produjo.
  const note = (at: Where) =>
    notice?.at === at ? (
      <Txt tone="primary" weight={600} accessibilityRole="alert">
        {notice.text}
      </Txt>
    ) : null;
  // Tras importar o recuperar, los campos muestran los horarios nuevos.
  const p = data.preferences;
  useEffect(() => {
    setDayStart(String(p.dayStart));
    setDayEnd(String(p.dayEnd));
    setQuietStart(String(p.quietStart));
    setQuietEnd(String(p.quietEnd));
  }, [p.dayStart, p.dayEnd, p.quietStart, p.quietEnd]);
  const pref = (patch: Partial<AppData["preferences"]>) =>
    change((d) => ({ ...d, preferences: { ...d.preferences, ...patch } }));
  const exportBackup = async () => {
    try {
      const text = JSON.stringify(data, null, 2),
        name = `nekal-${localDay()}.json`;
      if (Platform.OS === "web") {
        const url = URL.createObjectURL(
          new Blob([text], { type: "application/json" }),
        );
        const link = document.createElement("a");
        link.href = url;
        link.download = name;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const path = FileSystem.cacheDirectory + name;
        await FileSystem.writeAsStringAsync(path, text);
        await Share.share({ url: path });
      }
      say("backup", "Respaldo listo. Guárdalo en un lugar privado.");
    } catch {
      say("backup", "No se pudo exportar el respaldo. Inténtalo de nuevo.");
    }
  };
  const importBackup = async () => {
    try {
      setBusy(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const a = result.assets[0];
      if ((a.size ?? 0) > 10000000)
        throw new Error("El respaldo supera 10 MB.");
      const text =
        Platform.OS === "web"
          ? await (await fetch(a.uri)).text()
          : await FileSystem.readAsStringAsync(a.uri);
      setImported(readBackup(text));
      say("backup", "Revisa el respaldo antes de reemplazar tus datos.");
    } catch (e) {
      say("backup", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet
      visible={visible}
      title="Ajustes"
      onClose={() => {
        setImported(null);
        setNotice(null);
        onClose();
      }}
    >
      {!!error && (
        <Card>
          <Txt tone="danger">{error}</Txt>
          <Button
            title="Reintentar guardado"
            onPress={() => {
              clearError();
              retry();
            }}
          />
        </Card>
      )}
      <Section title="Cuenta">
        <Txt weight={600}>
          {user ? (user.email ?? "Cuenta") : "Modo invitado"}
        </Txt>
        <Txt variant="callout" tone="secondary">
          {user
            ? `${cloudStatus} · ${pendingChanges} ${pendingChanges === 1 ? "cambio pendiente" : "cambios pendientes"}`
            : "Tus datos quedan solo en este dispositivo."}
        </Txt>
        {!!storageStatus && (
          <Txt variant="caption" tone="secondary">
            {storageStatus}
          </Txt>
        )}
        {user ? (
          <>
            <Button
              title="Reintentar conexión"
              variant="secondary"
              onPress={() => void cloud()}
            />
            {!!conflict && (
              <Button
                title="Revisar cambios en conflicto"
                onPress={onRevisar}
              />
            )}
            <Button
              title="Cerrar sesión"
              variant="plain"
              disabled={cloudBusy}
              onPress={() => {
                if (auth)
                  void signOut(auth).catch(() =>
                    setCuentaError(
                      "No se pudo cerrar la sesión. Revisa tu conexión y reintenta.",
                    ),
                  );
              }}
            />
          </>
        ) : (
          <>
            <Button
              title="Conectar mi cuenta"
              variant="secondary"
              onPress={onConectar}
            />
            <Button
              title="Volver al inicio"
              variant="plain"
              onPress={exitGuest}
            />
          </>
        )}
        {!!cuentaError && (
          <Txt tone="danger" accessibilityRole="alert">
            {cuentaError}
          </Txt>
        )}
      </Section>
      {!!user && Platform.OS === "web" && (
        <Section title="Formas de entrar">
          {FORMAS.map((f) => (
            <Txt key={f.id} variant="callout">
              {`${f.nombre}: ${(auth?.currentUser?.providerData ?? []).some((p) => p.providerId === f.id) ? "sí" : "no"}`}
            </Txt>
          ))}
          <Txt variant="callout" tone="secondary">
            Vincula otra forma y entrará a esta misma cuenta.
          </Txt>
          {formasPorVincular(
            (auth?.currentUser?.providerData ?? []).map((p) => p.providerId),
          ).map((f) => (
            <Button
              key={f.id}
              title={`Vincular ${f.nombre}`}
              variant="secondary"
              onPress={() =>
                void vincularForma(
                  f.id === "google.com"
                    ? new GoogleAuthProvider()
                    : new OAuthProvider("microsoft.com"),
                )
              }
            />
          ))}
          {!!formasNota && (
            <Txt variant="callout" tone="secondary" accessibilityRole="alert">
              {formasNota}
            </Txt>
          )}
        </Section>
      )}
      <Section title="Cuentas conectadas">
        <SeccionCuentas />
      </Section>
      <Section title="Plan">
        <Txt variant="headline">Plan Pro · activo en esta cuenta</Txt>
        <Txt variant="callout" tone="secondary">
          Por ahora todas las cuentas tienen todo incluido.
        </Txt>
        <Button
          title="Suscribirme"
          variant="secondary"
          onPress={() => setPlanes(true)}
        />
      </Section>
      <Section title="Neka">
        <Toggle
          label="Avisos suaves"
          value={data.preferences.softAlerts}
          onChange={(softAlerts) => pref({ softAlerts })}
          detail="Avisos de choques dentro de la app, sin sonido."
        />
        <Toggle
          label="Recordatorios del teléfono"
          value={data.preferences.notifications}
          onChange={async (enabled) => {
            try {
              if (enabled) await requestReminders();
              pref({ notifications: enabled });
              say(
                "neka",
                enabled
                  ? "Recordatorios activados, 10 minutos antes."
                  : "Recordatorios desactivados.",
              );
            } catch (e) {
              say("neka", (e as Error).message);
            }
          }}
          detail={
            Platform.OS === "web"
              ? "En iPhone funcionan al instalar Nekal en tu pantalla de inicio (iOS 16.4 o más nuevo)."
              : "10 minutos antes, respetando las horas de silencio."
          }
        />
        <Txt variant="caption" tone="secondary">
          Neka siempre te pregunta antes de mover algo.
        </Txt>
        {note("neka")}
      </Section>
      <Section title="Jornada">
        <Toggle
          label="Horas de silencio"
          value={data.preferences.quiet}
          onChange={(quiet) => pref({ quiet })}
        />
        <View style={{ flexDirection: "row", gap: space.lg }}>
          <View style={{ flex: 1 }}>
            <SelectorHora
              label="Silencio desde"
              value={quietStart}
              onChange={setQuietStart}
            />
          </View>
          <View style={{ flex: 1 }}>
            <SelectorHora
              label="Silencio hasta"
              value={quietEnd}
              onChange={setQuietEnd}
            />
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: space.lg }}>
          <View style={{ flex: 1 }}>
            <SelectorHora
              label="Jornada desde"
              value={dayStart}
              onChange={setDayStart}
            />
          </View>
          <View style={{ flex: 1 }}>
            <SelectorHora
              label="Jornada hasta"
              value={dayEnd}
              onChange={setDayEnd}
            />
          </View>
        </View>
        <Txt variant="caption" tone="secondary">
          Neka solo propone horarios dentro de tu jornada.
        </Txt>
        <Button
          title="Guardar horarios"
          variant="secondary"
          onPress={() => {
            const values = [dayStart, dayEnd, quietStart, quietEnd].map(Number);
            if (
              [dayStart, dayEnd, quietStart, quietEnd].some((v) => !v.trim()) ||
              values.some((v) => !Number.isInteger(v) || v < 0 || v > 23) ||
              values[0] >= values[1] ||
              values[2] === values[3]
            ) {
              say(
                "jornada",
                "El inicio de la jornada va antes del fin, y el silencio no puede empezar y terminar a la misma hora.",
              );
              return;
            }
            pref({
              dayStart: values[0],
              dayEnd: values[1],
              quietStart: values[2],
              quietEnd: values[3],
            });
            say("jornada", "Horarios guardados.");
          }}
        />
        {note("jornada")}
      </Section>
      <Section title="Espacio">
        <Button
          title={`Centro del Espacio: ${espacio.centro === "agujero" ? "agujero negro" : "esfera"}`}
          variant="secondary"
          onPress={() =>
            espacio.setCentro(
              espacio.centro === "agujero" ? "esfera" : "agujero",
            )
          }
        />
      </Section>
      <Section title="Ayuda">
        <Button
          title="Ver la guía del Espacio"
          variant="secondary"
          onPress={() => {
            // Se vuelve a mostrar la próxima vez que entres al Espacio.
            AsyncStorage.removeItem(CLAVE_INTRO).catch(() => {});
            onClose();
            navigation.navigate("EspacioTrabajo" as never);
          }}
        />
        <Button
          title="Ver tutorial"
          variant="secondary"
          onPress={() => {
            onClose();
            pedirTutorial();
          }}
        />
        <Disclosure title="¿Qué es el polvo estelar?">
          <Txt>
            El polvo estelar es tu puntaje. Cada cosa con fecha, tuya o de tus
            calendarios, suma 3 cuando llega su día: el centro del Espacio se la
            come. No hay que hacer nada. Cada día suma como máximo 30 (10
            cosas), así llenar la agenda no sube de nivel por sí solo. El polvo
            sube tu nivel y desbloquea logros.
          </Txt>
        </Disclosure>
      </Section>
      <Section title="Legal">
        <Button
          title="Términos y privacidad"
          variant="secondary"
          onPress={() => setTerminos(true)}
        />
        <Disclosure title="Privacidad">
          <Txt>
            Tú revisas y aceptas cada cambio que propone Neka. Para entenderte,
            Neka manda a Gemini de Google tu mensaje y tus cosas desde ayer
            hasta dentro de 14 días, sin adjuntos ni el contenido de tus notas;
            tus audios se transcriben y no se guardan.
          </Txt>
          <Txt>
            Si conectas Gmail u Outlook, Neka lee solo el remitente, el asunto y
            las primeras líneas de los correos de los últimos 7 días, en tu
            dispositivo. Los correos no se guardan y los permisos de Google y
            Microsoft quedan solo en este dispositivo.
          </Txt>
          <Txt>
            En el plan gratis de Gemini, Google puede usar esos mensajes para
            mejorar sus modelos. Sin internet, Neka usa sus reglas de siempre en
            tu dispositivo.
          </Txt>
          <Txt>
            Como invitado, tus datos quedan en este navegador o teléfono. Con
            una cuenta, se sincronizan con Firebase y solo tú puedes leerlos.
          </Txt>
          <Txt variant="caption" tone="secondary">
            Texto completo y contacto en «Términos y privacidad».
          </Txt>
        </Disclosure>
      </Section>
      <Section title="Avanzado">
        <Disclosure title="Respaldar o importar">
          <Txt tone="secondary">
            El respaldo incluye ítems, adjuntos, perfil, preferencias, chat y
            polvo estelar. Importar reemplaza tus datos actuales, pero antes
            guardamos una copia que puedes recuperar.
          </Txt>
          <Button
            title="Exportar respaldo JSON"
            onPress={() => void exportBackup()}
          />
          <Button
            title="Ver JSON para copiar o pegar"
            variant="secondary"
            onPress={() => {
              setJson(JSON.stringify(data, null, 2));
              setShowJson(!showJson);
            }}
          />
          {showJson && (
            <>
              <Field
                label="Respaldo JSON"
                value={json}
                onChange={setJson}
                multiline
              />
              <Button
                title="Validar JSON pegado"
                variant="secondary"
                onPress={() => {
                  try {
                    setImported(readBackup(json));
                    say("json", "Respaldo válido. Revísalo abajo.");
                  } catch (e) {
                    say("json", (e as Error).message);
                  }
                }}
              />
              {note("json")}
            </>
          )}
          {hasRecovery && (
            <>
              <Button
                title="Recuperar datos anteriores"
                variant="secondary"
                disabled={busy}
                onPress={() => setConfirmRecovery(true)}
              />
              {confirmRecovery && (
                <>
                  <Txt>
                    Vuelves a la copia anterior a la última importación. Lo que
                    tienes ahora queda guardado como nueva copia.
                  </Txt>
                  <Button
                    title="Confirmar recuperación"
                    disabled={busy}
                    onPress={async () => {
                      try {
                        setBusy(true);
                        await restorePrevious();
                        setConfirmRecovery(false);
                        setImported(null);
                        say("backup", "Datos anteriores recuperados.");
                      } catch (e) {
                        say("backup", (e as Error).message);
                      } finally {
                        setBusy(false);
                      }
                    }}
                  />
                </>
              )}
            </>
          )}
          <Button
            title={busy ? "Leyendo…" : "Elegir respaldo para importar"}
            variant="secondary"
            disabled={busy}
            onPress={() => void importBackup()}
          />
          {imported && (
            <Card variant="featured">
              <Txt variant="headline">Respaldo válido</Txt>
              <Txt>
                {imported.items.length} ítems · {imported.workspaces.length}{" "}
                espacios · {imported.profile.name || "Sin nombre"}
              </Txt>
              <Txt variant="caption" tone="secondary">
                Podrás deshacerlo con «Recuperar datos anteriores».
              </Txt>
              <Button
                title="Importar con copia de recuperación"
                variant="danger"
                disabled={busy}
                onPress={async () => {
                  try {
                    setBusy(true);
                    await replaceData({
                      ...imported,
                      preferences: {
                        ...imported.preferences,
                        notifications: false,
                      },
                    });
                    setImported(null);
                    say(
                      "backup",
                      "Respaldo importado. Vuelve a activar los recordatorios en este dispositivo.",
                    );
                  } catch (e) {
                    say("backup", (e as Error).message);
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            </Card>
          )}
          {note("backup")}
        </Disclosure>
        <Disclosure title={`Papelera (${trashed.length})`}>
          {!trashed.length && (
            <Txt tone="secondary">La papelera está vacía.</Txt>
          )}
          {trashed.map((i) => (
            <View
              key={i.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: space.md,
              }}
            >
              <Txt numberOfLines={1} style={{ flex: 1 }}>
                {i.title}
              </Txt>
              <Button
                title="Restaurar"
                variant="secondary"
                small
                onPress={() => {
                  try {
                    change((d) => restoreItem(d, i.id));
                    say("trash", `«${i.title}» restaurado.`);
                  } catch (e) {
                    say("trash", (e as Error).message);
                  }
                }}
              />
            </View>
          ))}
          {note("trash")}
        </Disclosure>
        <Txt variant="caption" tone="secondary">
          Si borras los datos del navegador o desinstalas la app, solo te quedan
          tu respaldo o tu cuenta.
        </Txt>
      </Section>
      <Txt variant="caption" tone="secondary" style={{ textAlign: "center" }}>
        {textoVersion()}
      </Txt>
      <HojaPlanes visible={planes} onClose={() => setPlanes(false)} />
      <HojaTerminos visible={terminos} onClose={() => setTerminos(false)} />
    </Sheet>
  );
}
