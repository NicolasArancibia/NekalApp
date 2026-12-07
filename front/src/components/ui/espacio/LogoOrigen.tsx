import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import { color } from "../../../styles/theme";

// Los logos de origen del Espacio (I4): de dónde viene cada cosa.
// - Google: la «G» de colores (colección «logos» de gilbarbara, CC0 1.0).
// - Outlook: el ícono `mdi:microsoft-outlook` (Pictogrammers, Apache 2.0).
// - Nekal: la cabeza de Neka, dibujada aquí.
// Con `claro` (sobre un fondo oscuro) Outlook y Nekal van en blanco.
// Antes de publicar, revisar las guías de marca de Google y Microsoft.
// Canvas: un birrete dibujado aquí (no es la marca de Canvas; ver el aviso de marca arriba).
export type OrigenLogo = "google" | "outlook" | "canvas" | "nekal";

const OUTLOOK =
  "M8.56 12.03q0 .38-.06.73q-.11.34-.3.62q-.2.27-.49.43q-.3.16-.71.16q-.42 0-.71-.17t-.48-.45t-.27-.63q-.09-.35-.09-.72q0-.36.09-.72q.08-.35.27-.63t.5-.45q.3-.17.72-.17q.43 0 .72.17q.3.18.48.46q.18.29.27.64q.06.36.06.73M22 12v7.81q0 .39-.27.69q-.28.25-.67.25H7.94q-.39 0-.67-.25q-.27-.3-.27-.69V17H2.83q-.33 0-.59-.24Q2 16.5 2 16.17V7.83q0-.33.24-.59Q2.5 7 2.83 7h5.42V4.13q0-.37.25-.63q.26-.25.63-.25h10.74q.37 0 .63.25q.25.26.25.63v6.91l1.04.6h.01q.08.06.14.16q.06.09.06.2m-5-6.87v2.5h2.5v-2.5M17 8.88v2.5h2.5v-2.5M17 12.63v1.52l2.54-1.52m-6.91-7.5v2.5h3.12v-2.5m-3.12 3.75v2.5h3.12v-2.5m-3.12 3.75v1.69l2.01 1.24l1.11-.66v-2.27M9.5 5.13V7h1.77q.06 0 .11.04V5.12M7 15.32q.73 0 1.32-.26q.58-.26.99-.71q.4-.45.6-1.07q.21-.62.22-1.34q0-.69-.21-1.29q-.2-.59-.6-1.03q-.39-.44-.95-.69q-.57-.25-1.29-.25q-.77 0-1.37.25q-.59.25-1 .7q-.41.46-.62 1.08q-.21.63-.21 1.37q0 .7.21 1.3q.22.59.62 1.02t.97.68q.58.24 1.32.24m1.25 4.18h10.32L12 15.4v.77q0 .33-.24.59q-.26.24-.59.24H8.25m12.5 2.39v-6.03l-4.92 2.95Z";

export default function LogoOrigen({
  origen,
  size,
  claro = false,
}: {
  origen: OrigenLogo;
  size: number;
  claro?: boolean;
}) {
  if (origen === "google")
    return (
      <Svg width={size} height={size} viewBox="0 0 256 262">
        <Path
          fill={color.marcaGoogleAzul}
          d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
        />
        <Path
          fill={color.marcaGoogleVerde}
          d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
        />
        <Path
          fill={color.marcaGoogleAmarillo}
          d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"
        />
        <Path
          fill={color.marcaGoogleRojo}
          d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
        />
      </Svg>
    );
  if (origen === "outlook")
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path fill={claro ? color.onPrimary : color.marcaOutlook} d={OUTLOOK} />
      </Svg>
    );
  if (origen === "canvas")
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          fill={claro ? color.onPrimary : color.primary}
          d="M12 4 1.5 9.2 12 14.4l8.5-4.25V16h1.5V9.2zM5.5 12.6V16.8c0 1.9 2.9 3.4 6.5 3.4s6.5-1.5 6.5-3.4v-4.2L12 15.9z"
        />
      </Svg>
    );
  // Nekal: la cabeza de Neka (antena, cabeza y visor con dos ojos).
  const tono = claro ? color.onPrimary : color.primary;
  const visor = claro ? color.ink : color.surface;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 5.2V2.8"
        stroke={tono}
        strokeWidth={1.7}
        strokeLinecap="round"
      />
      <Circle cx={12} cy={2.6} r={1.5} fill={tono} />
      <Rect x={2.5} y={5.5} width={19} height={16} rx={7} fill={tono} />
      <Rect x={5.5} y={9} width={13} height={9} rx={4} fill={visor} />
      <Circle cx={9.4} cy={13.5} r={1.5} fill={tono} />
      <Circle cx={14.6} cy={13.5} r={1.5} fill={tono} />
    </Svg>
  );
}
