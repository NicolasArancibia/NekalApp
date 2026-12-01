import React, { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { useIsFocused, useNavigation } from "@react-navigation/native";
import type { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import type { TabParamList } from "../navigation/TabNavigator";
import {
  EmptyState,
  PressableScale,
  ScreenHeader,
  Txt,
} from "../components/ui/base";
import {
  BarraSeleccion,
  FormMesa,
  HojaCosa,
  MenuCrear,
  SelectorTiempo,
  useEspacioPrefs,
} from "../components/ui/espacio";
import HojaAtrasadas from "../components/ui/espacio/HojaAtrasadas";
import IntroEspacio from "../components/ui/espacio/IntroEspacio";
import PolvoPastilla from "../components/ui/espacio/PolvoPastilla";
import TiempoVista from "../components/ui/espacio/TiempoVista";
import LogoOrigen from "../components/ui/espacio/LogoOrigen";
import { color, radius, shadow, size, space } from "../styles/theme";
import { useApp } from "../utils/AppContext";
import { atrasadas } from "../utils/espacio";
import { totalPolvo } from "../utils/progreso/polvo";
import { Destino, GENERAL } from "../utils/estructura";
import { abrirHoja, useHojasAbiertas } from "../utils/hojasAbiertas";
import {
  CLAVE_INTRO,
  mostrarIntro,
  PASOS_INTRO,
  siguienteIntro,
} from "../utils/introEspacio";
import { activeItems, Item, Workspace } from "../utils/model";
import {
  terminarGuiaEspacio,
  useGuiaEspacioPedida,
} from "../utils/guiaEspacio";

// El Espacio (spec H2 §4): una sola vista, el círculo del tiempo. El Plano
// vive ahora en el Calendario; «Ver dónde está» lo abre ahí.
export default function EspacioTrabajo() {
  const { data } = useApp();
  const prefs = useEspacioPrefs();
  const navigation = useNavigation<BottomTabNavigationProp<TabParamList>>();
  // El centro se elige en Ajustes: al volver al Espacio se lee de nuevo.
  const { recargar } = prefs;
  useEffect(
    () => navigation.addListener("focus", () => void recargar()),
    [navigation, recargar],
  );
  const [seleccion, setSeleccion] = useState<string[]>([]);
  const [abierta, setAbierta] = useState<Item | null>(null);
  const [marcada, setMarcada] = useState("");
  const [crear, setCrear] = useState<(Destino & { dia?: string }) | null>(null);
  const [editarMesa, setEditarMesa] = useState<Workspace | null>(null);
  const [aviso, setAviso] = useState("");
  const [cuenta, setCuenta] = useState(0);
  const [verAtrasadas, setVerAtrasadas] = useState(false);
  const now = useMemo(() => Date.now(), [data]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(""), 4000);
    return () => clearTimeout(t);
  }, [aviso]);

  const vacia =
    !activeItems(data).length &&
    !data.groups.length &&
    data.workspaces.length === 1;
  const atrasadasN = atrasadas(data, now).length;
  const polvo = useMemo(() => totalPolvo(data), [data]);
  const verPlano = (destino: Destino, marcadaId?: string) =>
    navigation.navigate("Calendario", {
      modo: "plano",
      destino,
      marcada: marcadaId,
    });

  // La guía de la primera vez (I4/10): una vez por dispositivo, cuando la
  // pestaña está a la vista y no hay otra hoja ni el tutorial abiertos.
  const hojas = useHojasAbiertas();
  const enfocada = useIsFocused();
  const [introVista, setIntroVista] = useState<boolean | null>(null);
  const [paso, setPaso] = useState<number | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(CLAVE_INTRO)
      .then((v) => setIntroVista(!mostrarIntro(v)))
      .catch(() => setIntroVista(true));
  }, [enfocada]);
  // El tutorial general puede pedir la guía al llegar al paso «Tu Espacio»: sale
  // de inmediato, aunque no haya cosas todavía (el círculo se ve igual).
  const pedida = useGuiaEspacioPedida();
  useEffect(() => {
    if (pedida && paso === null && enfocada && prefs.listo) {
      setPaso(0);
      return;
    }
    if (
      introVista === false &&
      paso === null &&
      enfocada &&
      hojas === 0 &&
      prefs.listo
    )
      setPaso(0);
  }, [pedida, introVista, paso, enfocada, hojas, prefs.listo]);
  // Mientras se ve, cuenta como hoja abierta: el modal de logro espera.
  const enIntro = paso !== null;
  useEffect(() => (enIntro ? abrirHoja() : undefined), [enIntro]);
  const cerrarIntro = () => {
    setPaso(null);
    setIntroVista(true);
    AsyncStorage.setItem(CLAVE_INTRO, "1").catch(() => {});
    terminarGuiaEspacio();
  };
  // Con el Espacio vacío se ve el círculo hasta que la guía se haya visto; después,
  // la invitación a crear la primera cosa.
  const mostrarVacia = vacia && introVista === true && paso === null && !pedida;

  if (!prefs.listo)
    return <View style={{ flex: 1, backgroundColor: color.background }} />;
  return (
    <View style={{ flex: 1, backgroundColor: color.background }}>
      <View
        style={{
          paddingHorizontal: space.screen,
          paddingTop: space.screen,
          gap: space.sm,
        }}
      >
        {/* Por encima del selector: la explicación del polvo se abre hacia abajo. */}
        <View style={{ zIndex: 20 }}>
          <ScreenHeader
            title="Espacio"
            right={<PolvoPastilla polvo={polvo} />}
          />
        </View>
        <SelectorTiempo ventana={prefs.ventana} onCambio={prefs.setVentana} />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: space.sm,
          }}
        >
          <Txt variant="caption" tone="secondary">
            {cuenta} {cuenta === 1 ? "cosa" : "cosas"}
          </Txt>
          <View
            accessible
            accessibilityLabel="Origen de cada cosa: Google, Outlook o Nekal"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: space.sm,
            }}
          >
            {(
              [
                ["google", "Google", color.origenGoogle],
                ["outlook", "Outlook", color.origenOutlook],
                ["nekal", "Nekal", color.primary],
              ] as const
            ).map(([logo, nombre, tono]) => (
              <View
                key={nombre}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: space.xs,
                }}
              >
                <View
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    borderWidth: 1.4,
                    borderColor: tono,
                    backgroundColor: color.surface,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <LogoOrigen origen={logo} size={10} />
                </View>
                <Txt variant="caption" weight={700} tone="secondary">
                  {nombre}
                </Txt>
              </View>
            ))}
          </View>
          {atrasadasN > 0 && (
            <PressableScale
              onPress={() => setVerAtrasadas(true)}
              accessibilityRole="button"
              accessibilityLabel={`${atrasadasN} atrasadas. Ver la lista`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: space.xs,
                minHeight: 32,
                paddingHorizontal: space.md,
                borderRadius: radius.pill,
                backgroundColor: color.line,
              }}
            >
              <Ionicons
                name="time-outline"
                size={14}
                color={color.inkSecondary}
              />
              <Txt variant="caption" weight={700} tone="secondary">
                {atrasadasN} atrasadas
              </Txt>
              <Ionicons
                name="chevron-forward-outline"
                size={14}
                color={color.inkSecondary}
              />
            </PressableScale>
          )}
        </View>
      </View>

      <View style={{ flex: 1, marginTop: space.sm }}>
        {mostrarVacia ? (
          <EmptyState
            pose={3}
            text="Crea tu primera cosa: una tarea, una nota o una mesa para ordenar lo tuyo."
            action={{
              label: "Crear",
              onPress: () => setCrear({ workspaceId: GENERAL, groupId: "" }),
            }}
          />
        ) : (
          <TiempoVista
            ventana={prefs.ventana}
            centro={prefs.centro}
            quieto={enIntro}
            paso={paso === null ? null : PASOS_INTRO[paso]}
            now={now}
            seleccion={seleccion}
            marcada={marcada}
            onAbrir={setAbierta}
            onSeleccion={setSeleccion}
            onMarcar={setMarcada}
            onCrear={setCrear}
            onVentana={prefs.setVentana}
            onEditarMesa={setEditarMesa}
            onEntrar={(d) => verPlano(d)}
            onAviso={setAviso}
            onCuenta={setCuenta}
          />
        )}
      </View>

      {paso !== null && (
        <IntroEspacio
          paso={PASOS_INTRO[paso]}
          indice={paso}
          centro={prefs.centro}
          onCentro={prefs.setCentro}
          onSiguiente={() => {
            const sig = siguienteIntro(paso);
            if (sig === null) cerrarIntro();
            else setPaso(sig);
          }}
          onSaltar={cerrarIntro}
        />
      )}

      {!!aviso && (
        <View
          accessibilityLiveRegion="polite"
          style={{
            position: "absolute",
            left: space.screen,
            right: space.screen,
            bottom: seleccion.length ? 150 : 88,
            padding: space.md,
            borderRadius: radius.sm,
            backgroundColor: color.surface,
            boxShadow: shadow.card,
          }}
        >
          <Txt variant="callout">{aviso}</Txt>
        </View>
      )}
      {seleccion.length > 0 ? (
        <View
          style={{
            position: "absolute",
            left: space.screen,
            right: space.screen,
            bottom: space.lg,
          }}
        >
          <BarraSeleccion ids={seleccion} onListo={() => setSeleccion([])} />
        </View>
      ) : (
        !mostrarVacia && (
          <PressableScale
            onPress={() => setCrear({ workspaceId: GENERAL, groupId: "" })}
            accessibilityRole="button"
            accessibilityLabel="Crear"
            style={{
              position: "absolute",
              right: space.screen,
              bottom: space.lg,
              width: 56,
              height: 56,
              borderRadius: radius.pill,
              backgroundColor: color.primary,
              alignItems: "center",
              justifyContent: "center",
              boxShadow: shadow.raised,
            }}
          >
            <Ionicons name="add" size={size.icon + 6} color={color.onPrimary} />
          </PressableScale>
        )
      )}

      {verAtrasadas && (
        <HojaAtrasadas onCerrar={() => setVerAtrasadas(false)} />
      )}
      {abierta && (
        <HojaCosa
          item={abierta}
          onClose={() => setAbierta(null)}
          onVerDonde={(i) =>
            verPlano({ workspaceId: i.workspaceId, groupId: i.groupId }, i.id)
          }
        />
      )}
      {crear && (
        <MenuCrear visible destino={crear} onClose={() => setCrear(null)} />
      )}
      {editarMesa && (
        <FormMesa
          visible
          inicial={editarMesa}
          onClose={() => setEditarMesa(null)}
        />
      )}
    </View>
  );
}
