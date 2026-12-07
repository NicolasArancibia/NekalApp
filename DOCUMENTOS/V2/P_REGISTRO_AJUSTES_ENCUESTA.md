# Corrida P · ajustes después de la encuesta (7/12/2026)

Una lista de 11 puntos salida de revisar la app y la encuesta. Se hicieron 7, 2 quedaron fuera por decisión y 2 son tareas del usuario.

## Hecho

| Punto | Qué cambió | Commit |
|---|---|---|
| Avisos de Canvas | Gmail ya traía la pestaña Actualizaciones; el problema era que `notifications@instructure.com` caía como ruido por ser automático. Ahora `instructure.com` cuenta como de tu universidad (`conexiones/importancia.ts`). | 52dbdec |
| Gris sobre lavanda | `inkSecondary` pasa de `#6F6683` (4,49) a `#6B6280` (4,76 sobre `primarySoft`). La prueba de contraste suma ese par. | 32ec7e9 |
| Punto urgente | En el Espacio el urgente es un rombo rojo con borde, no solo un color; el lector de pantalla dice «urgente». | 32ec7e9 |
| Tope de polvo | Máximo 10 cosas (30 de polvo) por día. Lo que pasa del tope igual se lo come el centro, con 0. Textos en Ajustes y en el editor. | 7b74ccf, ee76ae7 |
| Racha | Estilo Duolingo: cuenta los días que abres Nekal (`progreso/visitas.ts`), con un escudo por semana (lunes a domingo). Los días con polvo antes del 7/12 siguen contando, así nadie pierde su racha ni sus logros. | 750c860 |
| Deshacer un plan de Neka | La tarjeta de un plan aceptado muestra «Deshacer» mientras nadie haya cambiado esas cosas después. Vale en la misma sesión y solo en el chat. No deshace espacios creados por el plan. | d0d05af |
| Tiempo libre | Calendario → «Libre»: los huecos de tu jornada en los próximos 7 días (30 min o más), con la misma idea de «ocupado» que usa Neka. Tocar un hueco abre «Crear ítem» con esa hora (`utils/libre.ts`). | f5b545a |

Pruebas: 543 pasan. Typecheck y build web limpios. Probado en el navegador en modo invitado (capturas en `P_CAPTURAS/`).

## No se hizo (decisión)

- **Atrasadas en el círculo:** sin cambio. En Google Calendar y Outlook nadie marca las cosas como hechas, así que no tiene sentido exigirlo en Nekal.
- **Borrar la cuenta:** todavía no.
- **Canvas por enlace de calendario:** queda como proyección para la presentación. Necesitaría pasar el enlace por `servidor/` (CORS) y actualizar la privacidad.

## Tareas del usuario

- Pasar Gemini a cuota pagada (en la gratis, Google usa lo que recibe para mejorar sus modelos, y Neka le manda fragmentos de correo).
- Cambiar las claves pendientes: el secreto viejo de Google y las que se vieron en la captura del panel del hosting.

## Recordar actualizar

- Tutorial: **no aplica** (ningún paso habla de la racha ni del urgente).
- Términos y privacidad: **actualizados** (`legal.ts`, `public/privacidad.html`, `I_TERMINOS_Y_PRIVACIDAD.md`): se guardan los días que abres Nekal, para la racha.
- Planes: **no aplica**.
- Mega maqueta: **pendiente** la vista «Libre», el rombo urgente y «Deshacer».
- Sistema de diseño: **pendiente** anotar el gris nuevo y el rombo. `REGISTRO_DE_CAMBIOS.md` tiene cambios sin guardar de otra sesión; se anota cuando esos se guarden, para no mezclarlos.

## Canvas por enlace de calendario (7/12/2026, continuación)

| Parte | Qué hace | Commit |
|---|---|---|
| Lector del `.ics` | Convierte el calendario de Canvas a eventos de solo lectura (UTC, zona horaria, día completo, líneas partidas, cancelados). `utils/conexiones/canvas.ts`. | 574950e |
| Servidor | `POST/GET/DELETE /api/canvas`: el enlace se valida (https, `instructure.com`, `/feeds/calendars/…ics`), se guarda cifrado por persona y nunca vuelve al navegador. No sigue redirecciones. `servidor/canvas.js`. | 574950e |
| Pantalla | Ajustes → Cuentas conectadas → Canvas: pegar, guardar y quitar el enlace (solo con sesión y servidor). `BloqueCanvas.tsx`. | abb7471 |
| Calendario | Los eventos de Canvas se suman solo para mostrarlos (`useCanvas.ts`, `canvasItems.ts`), con logo propio (birrete dibujado aquí, no la marca de Canvas). No se guardan ni cuentan para el espejo de Google. | 50acd8f |

Pruebas: front 553 pasan, servidor 43 pasan; typecheck y build web limpios. Calendario en modo invitado: sin errores (los eventos de Canvas solo aparecen con sesión).

Pendiente:
- **Subir el servidor al cPanel** (`servidor/`). Sin eso, la pantalla de Canvas da «No se pudo guardar». No se ha subido beta con esta parte por eso.
- Ver en el navegador con sesión real: el bloque de Canvas y el birrete del calendario (no probado visualmente).
- Tutorial: no cambió ningún paso. Mega maqueta: pendiente la pantalla de Canvas y su logo.
- Los eventos de Canvas sí cuentan en Tiempo libre (son horas ocupadas), aunque no en progreso ni en los choques de Neka.

Privacidad: actualizada en `legal.ts`, `public/privacidad.html` e `I_TERMINOS_Y_PRIVACIDAD.md` (la frase sobre el enlace de Canvas).

## Subida de Canvas (7/12/2026)

- **Servidor (cPanel, `nekal-api`):** subido `servidor-canvas.zip` con el Administrador de archivos, descomprimido en la carpeta de la app y reiniciada `beta.nekal.cl/api`. Comprobado desde fuera: `/api/salud` ok; `/api/canvas` responde 401 sin sesión (antes 404).
- **Beta:** compilada con `EXPO_PUBLIC_API_URL=https://beta.nekal.cl/api` (en la línea de comando, no en `.env.local`) y subida con `subir.py beta`. El paquete servido contiene la dirección de la API.
- **Pendiente:** probar de punta a punta con una cuenta real (sin hacerlo en modo invitado, según las reglas de prueba). `front/.env.local` sigue sin la dirección de la API: hay que agregarla para las próximas compilaciones.
- **Efecto en beta:** con la dirección de la API, Google y Outlook también usan el servidor (así estaba previsto en V2/N).

## Cierre (7/12/2026)

**Estado:** la lista de 11 puntos está hecha salvo lo decidido (atrasadas sin cambio, borrar cuenta «todavía no»). Canvas está subido y probado de punta a punta en beta.

- **Prueba real (7/12):** con la cuenta de la autora en beta se guardó el enlace (el campo se vació y dijo «Listo»). Un evento de prueba creado en el calendario de Canvas («Prueba Nekal 1», jue 10/12 15:00) aparece en la agenda de Nekal como «Canvas». El evento sigue en Canvas; se decidió dejarlo.
- **Servidor:** en vivo en `beta.nekal.cl/api`; `/api/canvas` responde 401 sin sesión.
- **Lo que queda:**
  - Mega maqueta v4: la pantalla de Canvas (Ajustes) y el birrete del calendario. Se regenera con `generar-v4.py` tras capturar en modo invitado, no a mano.
  - Sistema de diseño: anotar el gris nuevo, el rombo urgente, la vista «Libre» y el bloque de Canvas en `REGISTRO_DE_CAMBIOS.md` (ese archivo tenía cambios de otra sesión; no se mezcló).
  - `front/.env.local` no tiene `EXPO_PUBLIC_API_URL`: la compilación de beta se hizo en la línea de comando. Agregarla antes de la próxima.
  - Canvas en `www`: no se subió; `www` sigue con la versión anterior.
  - Canvas no cuenta en progreso ni en los choques de Neka (sí en Tiempo libre).
