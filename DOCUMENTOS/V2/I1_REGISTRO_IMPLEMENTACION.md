# V2/I1 · Registro de la corrida 1 (simple y estable)

29 de noviembre de 2026. Sin commit: los cambios están en el árbol de trabajo para que el autor los revise. Lista maestra y orden de corridas en [I_REVISION_GENERAL.md](I_REVISION_GENERAL.md).

Reglas del autor que mandan (audio del 29/11): **ocultar, no borrar** (el código de mesas, grupos y rutinas sigue); **amigos se quedan**; lo que ya pasó, pasó, como en un calendario normal; dominio y hosting quedan para después; la galaxia y el puntaje van después de revisar esto.

## Dos flags nuevos en `front/src/utils/vistasActivas.ts`

| Flag | Valor | Qué apaga |
|---|---|---|
| `MESAS_ACTIVAS` | `false` | Mesas, grupos, rutinas y metas en «Nuevo», el editor, los chips del Calendario y «Tus mesas» del Perfil |
| `ATRASADAS_ACTIVAS` | `false` | La lista y el contador de atrasadas, la pregunta de Neka y que lo pasado cuente en el círculo |

Poner cualquiera en `true` lo devuelve tal como estaba.

## Lo que cambió

1. **Lo pasado, pasó.** `espacio.ts` → `enVentana`: una cosa de un día anterior ya no entra al círculo (antes las de ayer y anteayer se amontonaban en el centro). `atrasadas()` y `siguientePregunta()` devuelven vacío, así que desaparecen «N atrasadas» (Resumen, Calendario, Espacio), la pregunta «¿Qué hago con ella?» y el texto de Neka. En el **Calendario sigue en su día**, y las cosas de Google y Outlook no cambian.
2. **«Nuevo» simple.** Ofrece **Tarea, Evento, Entrega y Nota**. Sin Grupo, Rutina ni Mesa, sin el chip «General» ni la explicación de «lo que viene relleno». Nombres en español en `utils/etiquetaTipo.ts` (Meeting→Reunión, Deadline→Entrega, Goal→Meta); lo guardado no cambia.
3. **Conflictos legibles.** La hoja «Cambios en conflicto» deja de mostrar JSON: explica en palabras, por campo, «Este dispositivo» contra «La nube» (`utils/conflictoLegible.ts`, con pruebas). La causa de fondo (dos dispositivos sincronizando el espejo a la vez) **no se tocó todavía**.
4. **Editor de ítems.** Fecha de inicio, horario y fecha límite usan el selector real del navegador (`base/CampoFecha.tsx`; en el iPhone abre el selector nativo). La sección de mesa, grupo y dependencias se oculta; «Detalles» y «Estado y prioridad» pasan a «Más opciones».
5. **Calendario.** Sin chips de mesa y sin el nombre de la mesa en cada fila; los filtros de tipo usan los nombres en español.
6. **Perfil.** «Tus mesas» oculto.
7. **Textos y barra de pestañas, Bienvenida y Ajustes** (hechos por un subagente; ver abajo lo que reportó).

## Ajustes tras la primera revisión del autor (29/11, noche)

- **Barra de pestañas:** vuelve a ser la de siempre (solo íconos). La pestaña activa se pone morada, sube un poco y muestra su nombre debajo, con animación spring (`base/TabBar.tsx`). Sin pastilla y sin «guatita» (el autor rechazó las dos). Se borró la copia `navegacion/BarraInferior.tsx`. Aprobada por el autor.
- **Tipos en el editor:** se dejan los chips (Nota, Idea, Evento…) como una etiqueta del ítem; no se cambió nada.
- **Subtareas** pasan a «Más opciones». Fecha de inicio, horario, fecha límite y duración se quedan en «Cuándo», todas opcionales salvo la fecha de inicio (hoy por defecto), porque Neka las necesita para mover cosas.
- **Plan:** «Suscribirme» abre una hoja con dos tarjetas, Gratis y Pro (`components/ui/planes/HojaPlanes.tsx`). Solo visual; Pro aparece activo en toda cuenta. Precio y contenido son de ejemplo.
- Quedan para después: puntaje y logros (se rehacen juntos).

## Pruebas

`npm test`: 414 pasan, 0 fallan. `npm run typecheck` limpio. Las pruebas viejas de «atrasadas» siguen ejercitando esa lógica con el flag encendido solo dentro del runner (`tests/run.cjs`); `tests/pasado.cjs` prueba el comportamiento nuevo (apagado).

Visto en el navegador, tamaño iPhone, modo invitado con datos de ejemplo: Resumen sin pregunta de atrasadas, Espacio sin «N atrasadas», pestañas con nombre, «Nuevo» con 4 opciones, selectores de fecha reales.

## Pendiente o por mirar

- **Falta la prueba en el iPhone.** El selector de fecha en nativo (Expo Go) mantiene el campo de texto de antes.
- **Los sectores del círculo siguen siendo mesas** («General», «Casa»…). Se rehacen con la galaxia (corrida 4: ramas por Google, Outlook, Nekal).
- **Logros** «Primera mesa», «Primera rutina» y «Primera meta» siguen en el catálogo (25) y en el contador del Perfil. No se tocaron para no mover el progreso ya ganado; se resuelve con el puntaje nuevo.
- Al abrir «Tarea» desde «Nuevo» en el Espacio, el fondo mostró el Calendario. Hay que revisar si el toque atraviesa la hoja y cambia de pestaña.
- **Aviso «.» de la consola** (`Unexpected text node: .`): **no es del círculo**. Revisado el 29/11:
  - Aparece al cargar la app con la cuenta real, pero no en modo invitado.
  - Cuando la app ya cargó, no queda ningún «.» suelto en el árbol de React, así que es un instante de la carga y depende de los datos de la cuenta.
  - En la web no rompe nada. En nativo podría hacer caer la pantalla, así que hay que buscarlo antes de probar en el iPhone. La forma de hacerlo es registrar `console.error` antes de que cargue la app.
- Los ítems antiguos con tipo Visita o Meeting siguen existiendo y se ven como «Reunión».
- Dominio, hosting y MCP: corridas 3 y 5.

## Causa de los conflictos (29/11)

Se encontró una causa y quedó demostrada con una prueba:

- El espejo de calendarios corre en cada dispositivo. Si dos dispositivos sincronizan a la vez, los dos mandan a la papelera el mismo ítem (repetido, o borrado en Google u Outlook). Cada uno usa su propia hora en `deletedAt`.
- La mezcla (`syncModel.ts` → `mergeOperation`) tomaba eso como «cambiaste lo mismo en dos lugares» y abría la hoja de conflictos.
- **Arreglo:** si los dos lados borran algo que antes no estaba borrado, es la misma decisión. Queda la hora más antigua y no hay conflicto.
- Si un lado borra y el otro cambia otra cosa, por ejemplo el título, sigue siendo conflicto, como corresponde.
- La prueba está en `tests/sync.cjs` («same deletion twice»).

Puede haber otras causas. Si vuelve a aparecer la hoja de conflictos, anota qué ítem era.
