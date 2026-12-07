import React, { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import Svg from "react-native-svg";
import { color, motion, radius, shadow, space } from "../../../styles/theme";
import { useApp } from "../../../utils/AppContext";
import {
  acomodoTiempo,
  agruparNodos,
  anillosVisibles,
  capacidadAnillos,
  Burbuja,
  diaDesdeRadio,
  NodoTiempo,
  Radios,
} from "../../../utils/acomodo/tiempo";
import { tonosDe } from "../../../utils/colores";
import {
  conexiones,
  fechaDe,
  moverAFecha,
  Ventana,
} from "../../../utils/espacio";
import { Destino } from "../../../utils/estructura";
import { haptic } from "../../../utils/haptics";
import { Item, localDay, saveItem, Workspace } from "../../../utils/model";
import { PressableScale, Txt } from "../base";
import { POLVO_POR_COSA, TOPE_POLVO_DIA } from "../../../utils/progreso/polvo";
import { posicionPastilla } from "../../../utils/pastillaPolvo";
import { Centro } from "../../../utils/prefsEspacio";
import { atenuado, Foco, PasoIntro } from "../../../utils/introEspacio";
import CentroTiempo from "./CentroTiempo";
import LogoOrigen from "./LogoOrigen";
import ParticulasCentro from "./ParticulasCentro";
import AvisoBorde from "./AvisoBorde";
import CapaConexiones from "./CapaConexiones";
import HojaCosas from "./HojaCosas";
import AnillosTiempo from "./AnillosTiempo";
import EtiquetaAnillo from "./EtiquetaAnillo";
import {
  ARRASTRAR_FECHA_ACTIVO,
  MESAS_ACTIVAS,
  PLANO_ACTIVO,
} from "../../../utils/vistasActivas";

const VENTANAS: Ventana[] = ["hoy", "semana", "2semanas", "todo"];
const BANDA: Record<Ventana, string> = {
  hoy: "ESTA SEMANA",
  semana: "ESTA SEMANA",
  "2semanas": "EN 2 SEMANAS",
  todo: "MÁS ADELANTE",
};
const HORA = 9;
// Grados libres arriba, a las 12, para los rótulos de los anillos (I4, maqueta 10).
const PASILLO = 24;
const rad = (g: number) => (g * Math.PI) / 180;
const enCirculo = (c: number, r: number, grados: number) => ({
  x: c + r * Math.sin(rad(grados)),
  y: c - r * Math.cos(rad(grados)),
});
// Ángulo en grados, 0 = arriba, sentido horario.
const anguloDe = (dx: number, dy: number) =>
  ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;

const diaCorto = (dia: string) => {
  if (!dia) return "Sin fecha";
  const [y, m, n] = dia.split("-").map(Number);
  return new Date(y, m - 1, n).toLocaleDateString("es-CL", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

// Un punto de Tiempo: tocar abre, mantener quieto elige varias y mantener y
// mover cambia la fecha (encaja por día).
function Punto({
  n,
  item,
  mesa,
  seleccionada,
  enSeleccion,
  onTocar,
  onElegir,
  onMover,
  onSoltar,
  c,
  giro,
  comerEn,
}: {
  n: NodoTiempo;
  item: Item;
  mesa: Workspace | undefined;
  seleccionada: boolean;
  enSeleccion: boolean;
  onTocar: (id: string) => void;
  onElegir: (id: string) => void;
  onMover: (id: string, x: number, y: number) => void;
  onSoltar: (id: string, x: number, y: number, movio: boolean) => void;
  // Centro del círculo y, solo para lo sin fecha, el giro del cinturón.
  c: number;
  giro?: SharedValue<number>;
  // Guía, paso del polvo: el centro se lo come a este retraso (ms).
  comerEn?: number;
}) {
  const reducido = useReducedMotion();
  const tx = useSharedValue(0),
    ty = useSharedValue(0),
    activo = useSharedValue(0),
    eligio = useSharedValue(0),
    come = useSharedValue(0);
  // Se corre hacia el centro con una curva p³ y se achica (V2/I, paso «polvo»).
  useEffect(() => {
    if (comerEn === undefined || reducido) {
      come.value = 0;
      return;
    }
    come.value = withDelay(
      comerEn,
      withTiming(1, { duration: 900, easing: Easing.in(Easing.cubic) }),
    );
  }, [comerEn, reducido]);
  const { id } = item;
  const { x, y } = n;
  // Al cambiar de ventana el punto se desliza a su nuevo lugar; al aparecer, se
  // enciende (I4, maqueta 11). Con «Reducir movimiento» no hay deslizamiento.
  const ox = useSharedValue(0),
    oy = useSharedValue(0),
    aparece = useSharedValue(reducido ? 1 : 0);
  const previo = useRef({ x, y });
  useEffect(() => {
    const dx = previo.current.x - x,
      dy = previo.current.y - y;
    previo.current = { x, y };
    if (reducido || (!dx && !dy)) return;
    ox.value = dx;
    oy.value = dy;
    const mover = { duration: 450, easing: Easing.out(Easing.cubic) };
    ox.value = withTiming(0, mover);
    oy.value = withTiming(0, mover);
  }, [x, y]);
  useEffect(() => {
    aparece.value = reducido ? 1 : withTiming(1, { duration: 450 });
  }, []);
  const pan = Gesture.Pan()
    .activateAfterLongPress(250)
    .onStart(() => {
      activo.value = 1;
    })
    .onUpdate((e) => {
      tx.value = e.translationX;
      ty.value = e.translationY;
      if (!eligio.value)
        scheduleOnRN(onMover, id, x + e.translationX, y + e.translationY);
    })
    .onEnd((e) => {
      scheduleOnRN(
        onSoltar,
        id,
        x + e.translationX,
        y + e.translationY,
        !eligio.value && Math.hypot(e.translationX, e.translationY) > 6,
      );
    })
    .onFinalize(() => {
      tx.value = reducido ? 0 : withSpring(0, motion.snappy);
      ty.value = reducido ? 0 : withSpring(0, motion.snappy);
      activo.value = 0;
      eligio.value = 0;
    });
  const larga = Gesture.LongPress()
    .minDuration(500)
    .maxDistance(6)
    .onStart(() => {
      eligio.value = 1;
      scheduleOnRN(onElegir, id);
    });
  const tap = Gesture.Tap()
    .maxDuration(300)
    .onEnd((_e, ok) => {
      if (ok) scheduleOnRN(onTocar, id);
    });
  const dx0 = x - c,
    dy0 = y - c;
  const estilo = useAnimatedStyle(() => {
    // Lo sin fecha orbita con el cinturón: se gira alrededor del centro.
    let ex = 0,
      ey = 0;
    if (giro) {
      const a = (giro.value * Math.PI) / 180,
        ca = Math.cos(a),
        sa = Math.sin(a);
      ex = dx0 * ca - dy0 * sa - dx0;
      ey = dx0 * sa + dy0 * ca - dy0;
    }
    return {
      opacity: aparece.value * (1 - come.value),
      zIndex: activo.value ? 10 : 1,
      transform: [
        { translateX: tx.value + ox.value + ex - dx0 * come.value },
        { translateY: ty.value + oy.value + ey - dy0 * come.value },
        { scale: (activo.value ? 1.3 : 1) * (1 - 0.8 * come.value) },
      ],
    };
  });
  // De dónde viene: el logo de Google, de Outlook o de Nekal (I4).
  const proveedor = item.origen?.proveedor;
  const origen =
    proveedor === "google"
      ? color.origenGoogle
      : proveedor === "microsoft"
        ? color.origenOutlook
        : color.primary;
  const logo =
    proveedor === "google"
      ? "google"
      : proveedor === "microsoft"
        ? "outlook"
        : "nekal";
  const hoy = n.estado === "hoy";
  const hecho = n.estado === "hecho";
  const hueco = n.estado === "hueco";
  const fecha = fechaDe(item);
  return (
    <GestureDetector
      gesture={
        ARRASTRAR_FECHA_ACTIVO
          ? Gesture.Exclusive(Gesture.Simultaneous(pan, larga), tap)
          : Gesture.Exclusive(larga, tap)
      }
    >
      <Animated.View
        accessible
        accessibilityRole="button"
        accessibilityLabel={`${item.title}${item.priority === "urgente" && !hecho ? ", urgente" : ""}, ${fecha ? diaCorto(localDay(new Date(fecha))) : "sin fecha"}, ${mesa?.name ?? ""}`}
        accessibilityHint={
          enSeleccion
            ? "Toca para elegir"
            : ARRASTRAR_FECHA_ACTIVO
              ? "Toca para abrir; mantén y mueve para cambiar la fecha"
              : MESAS_ACTIVAS
                ? "Toca para abrir; mantén para elegir varias"
                : "Toca para abrir; mantén para ver la descripción"
        }
        accessibilityActions={[
          {
            name: "longpress",
            label: MESAS_ACTIVAS ? "Elegir varias" : "Ver descripción",
          },
        ]}
        onAccessibilityAction={() => onElegir(id)}
        onAccessibilityTap={() => onTocar(id)}
        style={[
          {
            position: "absolute",
            left: x - 22,
            top: y - 22,
            width: 44,
            height: 44,
            alignItems: "center",
            justifyContent: "center",
          },
          estilo,
        ]}
      >
        <View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: hecho
              ? color.line
              : hoy
                ? color.ink
                : color.surface,
            borderWidth: seleccionada ? 2 : 1.4,
            borderStyle: n.estado === "bloqueado" || hueco ? "dashed" : "solid",
            borderColor: seleccionada
              ? color.primary
              : hecho
                ? color.lineStrong
                : origen,
            outlineColor: color.primarySoft,
            outlineWidth: seleccionada ? 4 : 0,
            opacity: n.estado === "tenue" ? 0.3 : 1,
          }}
        >
          {hecho ? (
            <Ionicons name="checkmark" size={10} color={color.inkDone} />
          ) : (
            <LogoOrigen origen={logo} size={11} claro={hoy} />
          )}
        </View>
        {/* Urgente: un rombo con borde, no solo un punto rojo (se distingue
            también por la forma, sin depender del color). */}
        {item.priority === "urgente" && !hecho && (
          <View
            style={{
              position: "absolute",
              top: 9,
              right: 9,
              width: 8,
              height: 8,
              borderRadius: 1,
              transform: [{ rotate: "45deg" }],
              backgroundColor: color.danger,
              borderWidth: 1.5,
              borderColor: color.surface,
            }}
          />
        )}
      </Animated.View>
    </GestureDetector>
  );
}

// La burbuja «+N» del círculo (spec H2 §4): lo que no cabe a la vista.
function BurbujaMas({
  b,
  mesa,
  onPress,
}: {
  b: Burbuja;
  mesa: Workspace | undefined;
  onPress: () => void;
}) {
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${b.ids.length} cosas más en ${mesa?.name ?? "esta mesa"}. Ver la lista`}
      style={{
        position: "absolute",
        left: b.x - 14,
        top: b.y - 14,
        width: 28,
        height: 28,
        borderRadius: radius.pill,
        borderWidth: 2,
        borderColor: color.surface,
        backgroundColor: tonosDe(mesa?.color).base,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Txt variant="caption" weight={800} tone="onPrimary">
        +{b.ids.length}
      </Txt>
    </PressableScale>
  );
}

// El nombre de la cosa marcada, sobre su punto: se toca de nuevo para abrirla.
function EtiquetaPunto({
  n,
  item,
  mesa,
  lado,
}: {
  n: NodoTiempo;
  item: Item;
  mesa: Workspace | undefined;
  lado: number;
}) {
  const ancho = 150;
  const arriba = n.y > 56;
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: Math.min(Math.max(0, n.x - ancho / 2), lado - ancho),
        top: arriba ? n.y - 50 : n.y + 16,
        width: ancho,
        paddingHorizontal: space.md,
        paddingVertical: space.xs + 2,
        borderRadius: radius.sm,
        backgroundColor: color.surface,
        boxShadow: shadow.card,
      }}
    >
      <Txt variant="caption" weight={700} numberOfLines={1}>
        {item.title}
      </Txt>
      <Txt variant="caption" tone="secondary" numberOfLines={1}>
        {fechaDe(item)
          ? diaCorto(localDay(new Date(fechaDe(item))))
          : "Sin fecha"}
        {mesa ? ` · ${mesa.name}` : ""}
      </Txt>
    </View>
  );
}

// Vista Tiempo (spec B §3.1): hoy al centro, un anillo por tramo y una porción
// por mesa. La distancia al centro es la fecha.
// Guía, paso del polvo: cuánto espera (ms) antes de que el centro empiece a comer.
const ARRANQUE_COMER = 250;
// Guía, paso del polvo: cada cosa que se come lanza su «+3» hacia la pastilla.
function MasPolvo({
  texto,
  c,
  retraso,
  dx,
  dy,
}: {
  texto: string;
  c: number;
  retraso: number;
  // Destino de respaldo, si no se puede medir la pastilla del polvo (arriba a la derecha).
  dx: number;
  dy: number;
}) {
  const p = useSharedValue(0);
  const caja = useRef<View>(null);
  const meta = useSharedValue({ x: dx, y: dy });
  useEffect(() => {
    // Mide dónde está este «+3» y dónde la pastilla, y vuela de uno al otro.
    // Se mide antes de que empiece a moverse (todavía sin desplazamiento).
    let vivo = true;
    posicionPastilla().then((pastilla) => {
      if (!vivo || !pastilla || !caja.current) return;
      caja.current.measureInWindow((x, y, w, h) => {
        if (!vivo || !(w || h)) return;
        meta.value = {
          x: pastilla.x + pastilla.w / 2 - (x + w / 2),
          y: pastilla.y + pastilla.h / 2 - (y + h / 2),
        };
      });
    });
    return () => {
      vivo = false;
    };
  }, []);
  useEffect(() => {
    p.value = withDelay(
      retraso,
      withTiming(1, { duration: 900, easing: Easing.inOut(Easing.cubic) }),
    );
    return () => cancelAnimation(p);
  }, [retraso]);
  const estilo = useAnimatedStyle(() => ({
    opacity:
      p.value < 0.1 ? p.value * 10 : p.value > 0.85 ? (1 - p.value) / 0.15 : 1,
    transform: [
      { translateX: meta.value.x * p.value },
      { translateY: meta.value.y * p.value },
      { scale: 1 - 0.4 * p.value },
    ],
  }));
  return (
    <Animated.View
      ref={caja}
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: c - 50,
          top: c - 30,
          width: 100,
          alignItems: "center",
        },
        estilo,
      ]}
    >
      <Txt variant="headline" weight={800} tone="primary">
        {texto}
      </Txt>
    </Animated.View>
  );
}

export default function TiempoVista({
  ventana,
  centro,
  quieto = false,
  paso = null,
  now,
  seleccion,
  marcada,
  onAbrir,
  onSeleccion,
  onMarcar,
  onCrear,
  onVentana,
  onEditarMesa,
  onEntrar,
  onAviso,
  onCuenta,
}: {
  ventana: Ventana;
  centro: Centro;
  // Sin decoración que se mueva (mientras se muestra la intro).
  quieto?: boolean;
  // El paso de la intro que se está mostrando: baja de intensidad lo demás.
  paso?: PasoIntro | null;
  now: number;
  seleccion: string[];
  marcada: string;
  onAbrir: (i: Item) => void;
  onSeleccion: (ids: string[]) => void;
  onMarcar: (id: string) => void;
  onCrear: (d: Destino & { dia?: string }) => void;
  onVentana: (v: Ventana) => void;
  onEditarMesa: (w: Workspace) => void;
  onEntrar: (d: Destino) => void;
  onAviso: (texto: string) => void;
  onCuenta?: (n: number) => void; // cuántas cosas dibuja el círculo
}) {
  const { data, change } = useApp();
  const [caja, setCaja] = useState({ w: 0, h: 0 });
  const [cambio, setCambio] = useState<{ de: string; a: string } | null>(null);
  const ultimo = useRef("");
  const [lista, setLista] = useState<string[] | null>(null);
  const lado = Math.min(caja.w, caja.h);
  const c = lado / 2;
  // El cinturón de «sin fecha» da una vuelta cada 2 minutos y medio. Se detiene
  // mientras eliges algo, durante la intro y con «Reducir movimiento».
  const reducidoVista = useReducedMotion();
  const giro = useSharedValue(0);
  const detenido =
    !!quieto || reducidoVista || !!marcada || seleccion.length > 0;
  useEffect(() => {
    if (detenido) {
      cancelAnimation(giro);
      return;
    }
    giro.value = withRepeat(
      withTiming(giro.value + 360, { duration: 150000, easing: Easing.linear }),
      -1,
      false,
    );
  }, [detenido]);
  const r = useMemo(
    () => (lado ? acomodoTiempo(data, ventana, now, lado, PASILLO) : null),
    [data, ventana, now, lado],
  );
  const porId = new Map(data.items.map((i) => [i.id, i]));
  const mesas = new Map(data.workspaces.map((w) => [w.id, w]));
  const enSeleccion = seleccion.length > 0;
  const nodos = new Map((r?.nodos ?? []).map((n) => [n.id, n]));
  // Lo que no cabe en una fila del anillo se junta en una burbuja «+N» sobre ese
  // mismo anillo (I4: antes eran 6 por sector y la burbuja caía cerca del centro).
  const { puntos, burbujas } = useMemo(
    () =>
      r
        ? agruparNodos(r.nodos, capacidadAnillos(r.radios, PASILLO), c)
        : agruparNodos([]),
    [r, c],
  );
  useEffect(() => {
    onCuenta?.(r ? r.nodos.length : 0);
  }, [r]);

  const diaEn = (x: number, y: number, rs: Radios) =>
    diaDesdeRadio(Math.hypot(x - c, y - c), rs, ventana, now);
  const diaDe = (i: Item) => (fechaDe(i) ? localDay(new Date(fechaDe(i))) : "");

  const tocar = (id: string) => {
    const i = porId.get(id);
    if (!i) return;
    haptic.selection();
    if (enSeleccion)
      onSeleccion(
        seleccion.includes(id)
          ? seleccion.filter((x) => x !== id)
          : [...seleccion, id],
      );
    // El primer toque marca la cosa (su nombre y sus flechas); el segundo la abre.
    else if (marcada === id) onAbrir(i);
    else onMarcar(id);
  };
  const elegir = (id: string) => {
    haptic.light();
    // Sin mesas (V2/I) la selección solo servía para juntar, sacar o mover:
    // mantener apretado abre la descripción de la cosa.
    if (!MESAS_ACTIVAS) {
      const i = porId.get(id);
      if (i) onAbrir(i);
      return;
    }
    if (!seleccion.includes(id)) onSeleccion([...seleccion, id]);
  };
  const mover = (id: string, x: number, y: number) => {
    const i = porId.get(id);
    if (!i || !r) return;
    const dia = diaEn(x, y, r.radios);
    if (dia === ultimo.current) return;
    ultimo.current = dia;
    haptic.selection();
    setCambio({ de: diaCorto(diaDe(i)), a: diaCorto(dia) });
  };
  const soltar = (id: string, x: number, y: number, movio: boolean) => {
    ultimo.current = "";
    setCambio(null);
    const i = porId.get(id);
    if (!movio || !i || !r) return;
    const dia = diaEn(x, y, r.radios);
    if (dia === diaDe(i)) return;
    try {
      change((d) => {
        const actual = d.items.find((o) => o.id === id)!;
        return saveItem(d, moverAFecha(actual, dia, HORA));
      });
      haptic.success();
    } catch (e) {
      onAviso((e as Error).message);
    }
  };
  // Tocar el fondo: dentro del círculo crea en esa mesa y ese día.
  const fondo = (x: number, y: number) => {
    if (!r) return;
    if (marcada) return onMarcar("");
    if (enSeleccion) return;
    const dist = Math.hypot(x - c, y - c);
    if (dist > c) return;
    const ang = anguloDe(x - c, y - c);
    const s =
      r.sectores.find((q) => ang >= q.desde && ang < q.hasta) ?? r.sectores[0];
    onCrear({
      workspaceId: s.workspaceId,
      groupId: "",
      dia: diaEn(x, y, r.radios),
    });
  };
  const gestoFondo = Gesture.Simultaneous(
    Gesture.Tap()
      .runOnJS(true)
      .onEnd((e, ok) => ok && fondo(e.x, e.y)),
    // Abrir los dedos acorta el tiempo elegido; juntarlos lo alarga.
    Gesture.Pinch()
      .runOnJS(true)
      .onEnd((e) => {
        const k = VENTANAS.indexOf(ventana);
        const sig = e.scale > 1.2 ? k - 1 : e.scale < 0.8 ? k + 1 : k;
        if (sig !== k && VENTANAS[sig]) {
          haptic.selection();
          onVentana(VENTANAS[sig]);
        }
      }),
  );

  // Conexiones de lo marcado: flechas a lo que se ve; aviso por mesa para el resto.
  const flechas: {
    desde: { x: number; y: number };
    hasta: { x: number; y: number };
  }[] = [];
  const fuera = new Map<string, { n: number; a: Destino }>();
  const m = marcada ? nodos.get(marcada) : undefined;
  if (marcada && porId.has(marcada)) {
    const cx = conexiones(data, marcada);
    const corto = (
      a: { x: number; y: number },
      b: { x: number; y: number },
    ) => {
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      return {
        x: a.x + ((b.x - a.x) * 11) / d,
        y: a.y + ((b.y - a.y) * 11) / d,
      };
    };
    for (const [otra, entra] of [
      ...cx.requisitos.map((i) => [i, true] as const),
      ...cx.dependientes.map((i) => [i, false] as const),
    ]) {
      const p = nodos.get(otra.id);
      if (m && p) {
        const [a, b] = entra ? [p, m] : [m, p];
        flechas.push({ desde: corto(a, b), hasta: corto(b, a) });
      } else {
        const x = fuera.get(otra.workspaceId);
        fuera.set(otra.workspaceId, {
          n: (x?.n ?? 0) + 1,
          a: x?.a ?? { workspaceId: otra.workspaceId, groupId: otra.groupId },
        });
      }
    }
  }

  // Durante la intro, lo que el paso no explica baja de intensidad.
  const op = (parte: Foco) => (atenuado(paso, parte) ? 0.15 : 1);
  // Guía, paso del polvo: lo de hoy se lo come el centro, uno tras otro.
  const comiendoHoy = paso?.id === "polvo" && !reducidoVista;
  const hoyOrden = new Map(
    puntos.filter((p) => p.estado === "hoy").map((p, k) => [p.id, k]),
  );
  return (
    <View
      style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
      onLayout={(e) =>
        setCaja({
          w: e.nativeEvent.layout.width,
          h: e.nativeEvent.layout.height - 72,
        })
      }
    >
      {r && (
        <View style={{ width: lado, height: lado, marginBottom: 72 }}>
          <GestureDetector gesture={gestoFondo}>
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: lado,
                height: lado,
              }}
            >
              <Svg width={lado} height={lado}>
                <AnillosTiempo
                  c={c}
                  radios={r.radios}
                  visibles={anillosVisibles(ventana)}
                  op={op}
                  giro={giro}
                />
                <CentroTiempo
                  c={c}
                  r={r.radios.centro}
                  rHoy={r.radios.hoy}
                  tipo={centro}
                  opacidad={op("centro")}
                />
              </Svg>
            </View>
          </GestureDetector>
          <ParticulasCentro
            c={c}
            lado={lado}
            centro={r.radios.centro}
            activo={!quieto}
          />
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: lado,
              height: lado,
            }}
          >
            <EtiquetaAnillo
              texto="HOY"
              radio={r.radios.hoy}
              c={c}
              opacidad={op("hoy")}
            />
            <EtiquetaAnillo
              texto="MAÑANA"
              radio={r.radios.manana}
              c={c}
              visible={anillosVisibles(ventana).manana}
              opacidad={op("manana")}
            />
            <EtiquetaAnillo
              texto={BANDA[ventana]}
              radio={(r.radios.ventanaDesde + r.radios.ventanaHasta) / 2}
              c={c}
              visible={anillosVisibles(ventana).ventana}
              opacidad={op("vent")}
            />
            <EtiquetaAnillo
              texto="SIN FECHA"
              radio={r.radios.sinFecha}
              c={c}
              opacidad={op("sf")}
            />
          </View>
          {r.sectores.map((s) => {
            const w = mesas.get(s.workspaceId);
            // Sin mesas a la vista (MESAS_ACTIVAS) no hay nombres de sector (I4/10).
            if (!w || !MESAS_ACTIVAS) return null;
            const p = enCirculo(c, c - 14, (s.desde + s.hasta) / 2);
            return (
              <GestureDetector
                key={s.workspaceId}
                gesture={Gesture.LongPress()
                  .minDuration(500)
                  .runOnJS(true)
                  .onStart(() => {
                    haptic.selection();
                    onEditarMesa(w);
                  })}
              >
                <View
                  accessible
                  accessibilityRole="button"
                  accessibilityLabel={`${w.name}: mantén para editar la mesa`}
                  style={{
                    position: "absolute",
                    left: Math.min(Math.max(0, p.x - 50), lado - 100),
                    top: Math.min(Math.max(0, p.y - 12), lado - 24),
                    width: 100,
                    height: 24,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Txt
                    variant="callout"
                    weight={800}
                    numberOfLines={1}
                    style={{ color: tonosDe(w.color).base }}
                  >
                    {w.name}
                  </Txt>
                </View>
              </GestureDetector>
            );
          })}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: lado,
              height: lado,
            }}
          >
            <CapaConexiones flechas={flechas} />
          </View>
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: lado,
              height: lado,
              opacity: op("pts"),
            }}
          >
            {puntos.map((n) => {
              const i = porId.get(n.id);
              return i ? (
                <Punto
                  key={n.id}
                  n={n}
                  item={i}
                  mesa={mesas.get(n.workspaceId)}
                  seleccionada={seleccion.includes(n.id) || marcada === n.id}
                  enSeleccion={enSeleccion}
                  onTocar={tocar}
                  onElegir={elegir}
                  onMover={mover}
                  onSoltar={soltar}
                  c={c}
                  giro={n.anillo === "sinFecha" ? giro : undefined}
                  comerEn={
                    comiendoHoy && n.estado === "hoy"
                      ? ARRANQUE_COMER + 380 * (hoyOrden.get(n.id) ?? 0)
                      : undefined
                  }
                />
              ) : null;
            })}
            {comiendoHoy &&
              [...hoyOrden.entries()]
                .filter(([, k]) => k < TOPE_POLVO_DIA)
                .map(([id, k]) => (
                  <MasPolvo
                    key={`polvo-${id}`}
                    texto={`+${POLVO_POR_COSA}`}
                    c={c}
                    retraso={ARRANQUE_COMER + 380 * k + 800}
                    dx={Math.max(60, caja.w / 2 - 70)}
                    dy={-(c + 70)}
                  />
                ))}
            {burbujas.map((b) => (
              <BurbujaMas
                key={`${b.workspaceId}|${b.anillo}`}
                b={b}
                mesa={mesas.get(b.workspaceId)}
                onPress={() => setLista(b.ids)}
              />
            ))}
          </View>
          {marcada && nodos.get(marcada) && porId.get(marcada) && (
            <EtiquetaPunto
              n={nodos.get(marcada)!}
              item={porId.get(marcada)!}
              mesa={mesas.get(nodos.get(marcada)!.workspaceId)}
              lado={lado}
            />
          )}
        </View>
      )}
      {cambio && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: space.sm,
            alignSelf: "center",
            paddingHorizontal: space.md,
            paddingVertical: space.xs,
            borderRadius: radius.pill,
            backgroundColor: color.ink,
          }}
        >
          <Txt variant="callout" weight={700} tone="onPrimary">
            {cambio.de} → {cambio.a}
          </Txt>
        </View>
      )}
      {PLANO_ACTIVO && fuera.size > 0 && (
        <View
          style={{
            position: "absolute",
            top: space.sm,
            right: space.screen,
            gap: space.sm,
            alignItems: "flex-end",
          }}
        >
          {[...fuera].map(([wid, { n, a }]) => {
            const w = mesas.get(wid);
            return (
              <AvisoBorde
                key={wid}
                texto={`${n} en ${w?.name ?? "otra mesa"}`}
                tonoHex={tonosDe(w?.color).base}
                onPress={() => onEntrar(a)}
              />
            );
          })}
        </View>
      )}
      {lista && (
        <HojaCosas
          titulo={`${lista.length} cosas`}
          items={lista.map((id) => porId.get(id)).filter((x): x is Item => !!x)}
          onAbrir={(it) => {
            setLista(null);
            onMarcar(it.id);
            onAbrir(it);
          }}
          onCerrar={() => setLista(null)}
        />
      )}
    </View>
  );
}
