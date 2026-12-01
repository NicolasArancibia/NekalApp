import { useEffect, useRef, useState } from "react";
import {
  AccessibilityInfo,
  Image,
  Modal,
  View,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import {
  color,
  heat,
  motion,
  radius,
  shadow,
  size,
  space,
} from "../../../styles/theme";
import { useApp } from "../../../utils/AppContext";
import { useConexiones } from "../../../utils/ConexionesContext";
import { esperandoNube } from "../../../utils/conexiones/estado";
import { abrirHoja, useHojasAbiertas } from "../../../utils/hojasAbiertas";
import { pedirGuiaEspacio } from "../../../utils/guiaEspacio";
import { haptic } from "../../../utils/haptics";
import { Item, newItem } from "../../../utils/model";
import {
  PASOS,
  PestanaTutorial,
  VISTO,
  claveVisto,
  esUltimo,
  inicio,
  leerVisto,
  mostrarTutorial,
  pasoEn,
  siguiente,
  terminado,
} from "../../../utils/tutorial";
import { Button, PressableScale, Txt, nekaImage } from "../base";
import ItemEditor from "../ItemEditor";
import { Rect, medirObjetivo, usePedidosTutorial } from "./registro";

const MARGEN = 6; // aire entre lo iluminado y el borde del agujero
const NEKA_ARRIBA = 58; // cuánto sobresale Neka sobre la burbuja
// En el iPhone un Modal no aparece mientras otro se va: medio segundo de margen.
const ESPERA_MODAL = 500;
const ESPERA_PESTANA = 350; // la pestaña nueva ya está dibujada

// Tarjeta centrada con Neka arriba (bienvenida y «Todo listo», maqueta H/04 B0 y B7).
function Tarjeta({
  pose,
  titulo,
  texto,
  children,
}: {
  pose: 1 | 3;
  titulo: string;
  texto: string;
  children: React.ReactNode;
}) {
  return (
    <View
      accessibilityViewIsModal
      style={{
        backgroundColor: color.surface,
        borderRadius: radius.lg,
        paddingTop: 64,
        paddingHorizontal: space.xl,
        paddingBottom: space.md,
        gap: space.md,
        boxShadow: shadow.raised,
      }}
    >
      <Image
        aria-hidden
        source={nekaImage(pose)}
        resizeMode="contain"
        style={{
          position: "absolute",
          top: -56,
          alignSelf: "center",
          width: 104,
          height: 118,
        }}
      />
      <Txt variant="title" align="center">
        {titulo}
      </Txt>
      <Txt variant="callout" tone="secondary" align="center">
        {texto}
      </Txt>
      {children}
    </View>
  );
}

// Tutorial de primer uso (maqueta H/04, parte B): después de «Conecta tus
// cuentas», la app se oscurece y se ilumina una pestaña a la vez. Una vez por
// cuenta (ver utils/tutorial.ts); se repite desde Ajustes → «Ver tutorial».
export default function Tutorial({
  irA,
}: {
  irA: (p: PestanaTutorial) => void;
}) {
  const { data, user, cloudStatus } = useApp();
  const c = useConexiones();
  const hojas = useHojasAbiertas();
  const pedidos = usePedidosTutorial();
  const reducido = useReducedMotion();
  const ventana = useWindowDimensions();
  const clave = claveVisto(user?.uid ?? null);

  const [visto, setVisto] = useState<boolean | null>(null);
  const [seOfrecieron, setSeOfrecieron] = useState(false);
  const [momento, setMomento] = useState<number | null>(null);
  const [pedido, setPedido] = useState(false);
  const [rect, setRect] = useState<Rect | null>(null);
  const [crear, setCrear] = useState<Item | null>(null);
  // Mientras la guía del Espacio habla, el tutorial se hace a un lado.
  const [cediendo, setCediendo] = useState(false);
  const atendidos = useRef(pedidos);

  useEffect(() => {
    AsyncStorage.getItem(clave)
      .then((raw) => setVisto(leerVisto(raw)))
      .catch(() => setVisto(false));
  }, [clave]);
  useEffect(() => {
    if (c.ofrecer) setSeOfrecieron(true);
  }, [c.ofrecer]);
  useEffect(() => {
    if (pedidos === atendidos.current) return;
    atendidos.current = pedidos;
    setPedido(true);
  }, [pedidos]);

  const abierto = momento !== null;
  const auto = mostrarTutorial({
    visto: visto !== false,
    cargado: visto !== null,
    esperandoNube: esperandoNube(cloudStatus),
    conexionesDisponibles: c.disponible,
    seOfrecieronConexiones: seOfrecieron,
    ofrecerConexiones: c.ofrecer,
    hojas,
  });
  // Empieza cuando no queda ninguna hoja (Ajustes, «Conecta tus cuentas», el logro).
  useEffect(() => {
    if (abierto || hojas > 0 || (!auto && !pedido)) return;
    const t = setTimeout(() => {
      if (pedido) {
        setPedido(false);
        setMomento(inicio("ajustes"));
        return;
      }
      setVisto(true);
      AsyncStorage.setItem(clave, VISTO).catch(() => {});
      setMomento(inicio("primeraVez"));
    }, ESPERA_MODAL);
    return () => clearTimeout(t);
  }, [abierto, hojas, auto, pedido, clave]);
  // Mientras se ve, cuenta como hoja abierta: el modal de logro espera.
  useEffect(() => (abierto ? abrirHoja() : undefined), [abierto]);

  const paso = momento === null ? null : pasoEn(momento);
  // Cambia de pestaña, espera a que se dibuje y mide lo que se ilumina.
  useEffect(() => {
    if (!paso) return setRect(null);
    irA(paso.pestana);
    let vigente = true;
    const t = setTimeout(() => {
      medirObjetivo(paso.objetivo).then((r) => {
        if (vigente) setRect(r);
      });
    }, ESPERA_PESTANA);
    AccessibilityInfo.announceForAccessibility(`${paso.titulo}. ${paso.texto}`);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [paso?.id, ventana.width, ventana.height]);

  // El agujero viaja con un resorte suave de una zona a la otra.
  const x = useSharedValue(0),
    y = useSharedValue(0),
    w = useSharedValue(0),
    h = useSharedValue(0),
    luz = useSharedValue(0),
    burbuja = useSharedValue(0);
  const primero = useRef(true);
  useEffect(() => {
    if (!rect) {
      primero.current = true;
      luz.value = 0;
      burbuja.value = 0;
      return;
    }
    // Con margen, pero sin salirse de la pantalla (el anillo se vería cortado).
    const borde = 3;
    const x0 = Math.max(rect.x - MARGEN, borde),
      y0 = Math.max(rect.y - MARGEN, borde),
      x1 = Math.min(rect.x + rect.w + MARGEN, ventana.width - borde),
      y1 = Math.min(rect.y + rect.h + MARGEN, ventana.height - borde);
    const a = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    const mover = (v: typeof x, n: number) => {
      v.value = reducido || primero.current ? n : withSpring(n, motion.gentle);
    };
    mover(x, a.x);
    mover(y, a.y);
    mover(w, a.w);
    mover(h, a.h);
    primero.current = false;
    luz.value = reducido ? 1 : withSpring(1, motion.gentle);
    burbuja.value = 0;
    burbuja.value = reducido ? 1 : withSpring(1, motion.gentle);
  }, [rect, reducido, ventana.width, ventana.height]);
  const agujero = useAnimatedStyle(() => ({
    left: x.value,
    top: y.value,
    width: w.value,
    height: h.value,
    opacity: luz.value,
  }));
  const entra = useAnimatedStyle(() => ({
    opacity: burbuja.value,
    transform: [{ translateY: 12 * (1 - burbuja.value) }],
  }));

  const cerrar = () => setMomento(null);
  const avanzar = () => {
    haptic.selection();
    if (paso?.id === "espacio") {
      // La guía del Espacio sigue desde ahí; al terminar, el tutorial continúa.
      setCediendo(true);
      pedirGuiaEspacio(() => {
        setCediendo(false);
        setMomento((m) => (m === null ? m : siguiente(m)));
      });
      return;
    }
    setMomento((m) => (m === null ? m : siguiente(m)));
  };
  const nombre = data.profile.name.trim().split(" ")[0];

  let contenido: React.ReactNode = null;
  if (momento !== null && !paso) {
    // Bienvenida o «Todo listo»: todo oscuro y una tarjeta al centro.
    contenido = (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          padding: space.xl,
          backgroundColor: color.spotlight,
        }}
      >
        {terminado(momento) ? (
          <Tarjeta
            pose={1}
            titulo="Todo listo"
            texto="Ya sabes dónde está cada cosa. Lo mejor para empezar: crear tu primera tarea."
          >
            <Button
              title="Crear mi primera cosa"
              onPress={() => {
                cerrar();
                irA("Resumen");
                setTimeout(() => setCrear(newItem()), ESPERA_MODAL);
              }}
            />
            <Button
              title="Ir al Resumen"
              variant="secondary"
              onPress={() => {
                cerrar();
                irA("Resumen");
              }}
            />
          </Tarjeta>
        ) : (
          <Tarjeta
            pose={3}
            titulo={nombre ? `¡Hola, ${nombre}!` : "¡Hola!"}
            texto="Te muestro Nekal en 1 minuto: dónde está cada cosa y para qué sirve."
          >
            <Button title="Hacer el tutorial" onPress={avanzar} />
            <Button title="Saltar" variant="plain" onPress={cerrar} />
            <Txt variant="caption" tone="secondary" align="center">
              {PASOS.length} pasos · lo puedes ver otra vez desde Ajustes
            </Txt>
          </Tarjeta>
        )}
      </View>
    );
  } else if (paso && momento !== null) {
    // Burbuja arriba de lo iluminado si está en la mitad de abajo (las
    // pestañas); si no, debajo, con espacio para Neka.
    const arriba = !rect || rect.y + rect.h / 2 > ventana.height / 2;
    const lugar = rect
      ? arriba
        ? { bottom: ventana.height - rect.y + MARGEN + space.lg }
        : { top: rect.y + rect.h + MARGEN + space.lg + NEKA_ARRIBA }
      : { bottom: size.tabBar + space.lg };
    contenido = (
      <View style={{ flex: 1 }}>
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              borderRadius: radius.md,
              borderWidth: 3,
              borderColor: color.spotlightRing,
              boxShadow: shadow.spotlight,
            },
            agujero,
          ]}
        />
        <Animated.View
          accessibilityViewIsModal
          style={[
            {
              position: "absolute",
              left: space.md,
              right: space.md,
              maxWidth: 480,
              alignSelf: "center",
              backgroundColor: color.surface,
              borderRadius: radius.md,
              padding: space.lg,
              paddingBottom: space.md,
              gap: space.sm,
              boxShadow: shadow.raised,
            },
            lugar,
            entra,
          ]}
        >
          <Image
            aria-hidden
            source={nekaImage(15)}
            resizeMode="contain"
            style={{
              position: "absolute",
              right: space.sm,
              top: -NEKA_ARRIBA,
              width: 72,
              height: 82,
            }}
          />
          <View style={{ paddingRight: 62 }}>
            <Txt variant="headline" weight={800}>
              {paso.titulo}
            </Txt>
          </View>
          <Txt variant="callout" tone="secondary">
            {paso.texto}
          </Txt>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: space.sm,
              marginTop: space.xs,
            }}
          >
            <View
              accessibilityLabel={`Paso ${momento + 1} de ${PASOS.length}`}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 5,
              }}
            >
              {PASOS.map((p, i) => (
                <View
                  key={p.id}
                  style={{
                    width: i === momento ? 18 : 6,
                    height: 6,
                    borderRadius: radius.pill,
                    backgroundColor: i === momento ? color.primary : heat[1],
                  }}
                />
              ))}
            </View>
            <PressableScale
              accessibilityLabel="Saltar el tutorial"
              onPress={cerrar}
              style={{
                minHeight: size.minTouch,
                paddingHorizontal: space.sm,
                justifyContent: "center",
              }}
            >
              <Txt variant="callout" weight={700} tone="secondary">
                Saltar
              </Txt>
            </PressableScale>
            <PressableScale
              accessibilityLabel={esUltimo(momento) ? "Terminar" : "Siguiente"}
              onPress={avanzar}
              style={{
                minHeight: size.minTouch,
                paddingHorizontal: space.lg,
                borderRadius: radius.pill,
                backgroundColor: color.primary,
                flexDirection: "row",
                alignItems: "center",
                gap: space.xs,
              }}
            >
              <Txt variant="callout" weight={700} tone="onPrimary">
                {esUltimo(momento) ? "Terminar" : "Siguiente"}
              </Txt>
              <Ionicons
                name="arrow-forward-outline"
                size={16}
                color={color.onPrimary}
              />
            </PressableScale>
          </View>
        </Animated.View>
      </View>
    );
  }

  return (
    <>
      {momento !== null && !cediendo && (
        <Modal
          transparent
          visible
          animationType="fade"
          statusBarTranslucent
          onRequestClose={cerrar}
        >
          {contenido}
        </Modal>
      )}
      {crear && (
        <ItemEditor
          key={crear.id}
          item={crear}
          onClose={() => setCrear(null)}
        />
      )}
    </>
  );
}
