// El Plano (spec B §3.3) está guardado pero fuera de la app por ahora: no se
// veía bien en el iPhone (2 nov 2026). Para volver a mostrarlo basta con poner
// esto en `true`; ni el código ni los datos se tocaron.
export const PLANO_ACTIVO = false;

// V2/I (29 nov 2026): Nekal se simplifica a juntar, entender y reajustar.
// Mesas, grupos, rutinas y metas siguen en el código y en los datos, pero no se
// ofrecen: ponerlo en `true` los vuelve a mostrar en «Nuevo», el editor, el
// calendario y el perfil.
export const MESAS_ACTIVAS = false;

// Como en un calendario normal: lo que ya pasó, pasó. Apagado, no existen las
// «atrasadas» (ni la lista, ni la pregunta de Neka, ni el contador) y lo pasado
// sale del círculo, pero sigue en el calendario en su día.
export const ATRASADAS_ACTIVAS = false;

// I4 (30 nov 2026): mantener y arrastrar un punto para cambiarle la fecha queda
// apagado: la escala del círculo cambia con la ventana y Nekal es para entender
// lo que viene, no para editarlo ahí. El código sigue; ponerlo en `true` lo
// vuelve a activar (mantener quieto para elegir varias cosas sigue funcionando).
export const ARRASTRAR_FECHA_ACTIVO = false;

// V2/J (1 dic 2026): el puntaje es el polvo estelar que gana cada cosa al llegar
// su día (`utils/progreso/polvo.ts`). Marcar algo como hecho ya no da puntos.
// El código del puntaje por hecho sigue; ponerlo en `true` lo devuelve.
export const PUNTAJE_POR_HECHO = false;
