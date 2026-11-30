import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import { color, motion, radius, size, space } from "../../../styles/theme";
import { haptic } from "../../../utils/haptics";
import PressableScale from "./PressableScale";
import { useNeka } from "../../../utils/NekaContext";
import { useAmigos } from "../../../utils/AmigosContext";
import Contador from "./Contador";
import Txt from "./Txt";
import { useBarraTutorial } from "../tutorial/registro";

const tabs: Record<
  string,
  { icon: keyof typeof Ionicons.glyphMap; label: string; corto: string }
> = {
  Resumen: { icon: "grid-outline", label: "Resumen", corto: "Resumen" },
  Calendario: {
    icon: "calendar-outline",
    label: "Calendario",
    corto: "Calendario",
  },
  EspacioTrabajo: {
    icon: "git-network-outline",
    label: "Espacio",
    corto: "Espacio",
  },
  Chat: { icon: "sparkles-outline", label: "IA: chat y correo", corto: "IA" },
  Perfil: { icon: "person-outline", label: "Perfil", corto: "Perfil" },
};

const SUBE = 3; // cuánto se levanta el ícono de la pestaña activa

// Solo la pestaña activa muestra su nombre: el ícono sube un poco y el nombre
// aparece debajo.
function TabIcon({
  name,
  label,
  active,
}: {
  name: keyof typeof Ionicons.glyphMap;
  label: string;
  active: boolean;
}) {
  const reduced = useReducedMotion();
  const to = (v: number) => (reduced ? v : withSpring(v, motion.snappy));
  const target = active ? 1 : 0;
  const icono = useAnimatedStyle(
    () => ({ transform: [{ translateY: to(-SUBE * target) }] }),
    [target, reduced],
  );
  const nombre = useAnimatedStyle(
    () => ({
      opacity: to(target),
      transform: [{ translateY: to(4 * (1 - target)) }],
    }),
    [target, reduced],
  );
  return (
    <View
      style={{ height: 52, alignItems: "center", justifyContent: "center" }}
    >
      <Animated.View style={icono}>
        <Ionicons
          name={name}
          size={size.tabIcon + 2}
          color={active ? color.primary : color.inkSecondary}
        />
      </Animated.View>
      <Animated.View
        pointerEvents="none"
        style={[{ position: "absolute", bottom: 0 }, nombre]}
      >
        <Txt variant="caption" tone="primary" weight={700} numberOfLines={1}>
          {label}
        </Txt>
      </Animated.View>
    </View>
  );
}

// Barra inferior a todo el ancho: íconos, y el nombre solo en la activa.
export default function TabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const neka = useNeka();
  const { solicitudes } = useAmigos();
  // El tutorial ilumina cada pestaña (components/ui/tutorial).
  const barra = useBarraTutorial(
    state.routes.map((r) => r.name),
    size.tabBar,
  );
  return (
    <View
      ref={barra}
      accessibilityRole="tablist"
      style={{
        flexDirection: "row",
        backgroundColor: color.surface,
        borderTopWidth: 1,
        borderTopColor: color.line,
        height: size.tabBar + insets.bottom,
        paddingBottom: insets.bottom,
      }}
    >
      {state.routes.map((route, index) => {
        const active = state.index === index;
        const tab = tabs[route.name] ?? {
          icon: "ellipse-outline",
          label: route.name,
          corto: route.name,
        };
        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!active && !event.defaultPrevented) {
            haptic.selection();
            navigation.navigate(route.name);
          }
        };
        // Mantener apretada la pestaña Neka graba desde cualquier pantalla (spec D §5.3).
        const esNeka = route.name === "Chat";
        // Las solicitudes de amistad se ven en la pestaña Perfil (spec F §6.4).
        const n = route.name === "Perfil" ? solicitudes : 0;
        return (
          <PressableScale
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={
              n
                ? `${tab.label}, ${n} ${n === 1 ? "solicitud" : "solicitudes"}`
                : tab.label
            }
            accessibilityHint={
              esNeka ? "Mantén apretado para hablarle a Neka" : undefined
            }
            onLongPress={
              esNeka ? () => void neka.empezarGrabar("rapido") : undefined
            }
            onPressOut={esNeka ? () => void neka.soltar() : undefined}
            accessibilityState={{ selected: active }}
            onPress={onPress}
            style={{
              flex: 1,
              minHeight: size.minTouch,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <View>
              <TabIcon name={tab.icon} label={tab.corto} active={active} />
              {n > 0 && (
                <Contador
                  n={n}
                  style={{ position: "absolute", top: -4, right: -10 }}
                />
              )}
            </View>
          </PressableScale>
        );
      })}
    </View>
  );
}
