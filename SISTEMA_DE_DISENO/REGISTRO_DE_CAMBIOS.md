# Registro de cambios de diseño

Lo más nuevo arriba. Cada entrada: qué cambió, por qué y dónde. Las anteriores al 14/11 las reconstruí desde la línea de tiempo de la mega maqueta, el manifiesto de `H_MAQUETA` y los registros de cada fase; los detalles finos están en `DOCUMENTOS/V2/*_REGISTRO_IMPLEMENTACION.md`.

## 4/12/2026 · N: textos del aviso y la hoja de conflictos
- **Aviso** («Hay cambios en conflicto» → nombre de la cosa): «"Cumpleaños Papá" se cambió distinto en dos dispositivos.», o «3 cosas se cambiaron distinto en dos dispositivos.» si son varias. El botón «Revisar» abre la hoja directa (antes solo llevaba a Perfil). `components/ui/base/SyncBanner.tsx`, `utils/syncBanner.ts`.
- **Hoja «Cambios en conflicto»** (`pages/Perfil.tsx`): el texto de explicación dice que no es un choque de horarios de la agenda; las diferencias muestran el área de la mesa («Área», «Sin área») cuando cambia.
- Sin colores ni tamaños nuevos.

## 3/12/2026 · K: Resumen con logo de Nekal y Agenda que parte en hoy
- **Resumen:** las tareas propias de «Hoy» muestran el logo de Nekal (cabeza de Neka, 20 px) en vez del círculo, igual que en Calendario; «Lo siguiente» lo muestra a 24 px en su cuadro de 42 (antes, el ícono del tipo). Desde el 3/12 también las notas e ideas: **todo lo tuyo lleva el logo de Nekal** y lo de Google y Outlook el suyo; ya no queda punto de color ni ícono de tipo en Resumen y Calendario (nadie completa a mano: casi todo llega de los calendarios o lo crea Neka).
- **Agenda:** parte en hoy. Lo pendiente de ayer y anteayer sale con el botón «Ver días anteriores» (`variant="plain"`, `small`), que pasa a «Ocultar días anteriores». El botón solo aparece si hay algo de esos días. `agenda(..., anteriores)` en `utils/agenda.ts`.

## 2/12/2026 · K: Ajustes reordenado
- **Grupos:** Cuenta, Formas de entrar, Cuentas conectadas, Plan, Neka, Jornada, Espacio, Ayuda (guía del Espacio, tutorial, «¿Qué es el polvo estelar?»), Legal (Términos y privacidad, Privacidad) y Avanzado (respaldo y papelera, cada uno plegado). Al final, el número de versión en `caption` centrado (`utils/version.ts`).
- **Selector de hora** (`components/ui/base/SelectorHora.tsx`): − / + con la hora en `headline` y botones de `size.minTouch`, `primarySoft` con ícono `remove` / `add`; reemplaza los cuatro campos numéricos de la jornada y el silencio (0 a 23, sin teclear). Sin colores ni tamaños nuevos.
- «Conecta tus cuentas»: una línea nueva avisa que esa cuenta también sirve para entrar a Nekal.

## 2/12/2026 · J: logo de Nekal en las tareas de Calendario y Agenda
- **Tareas propias sin círculo de hecho**: en Calendario (Mes/Agenda) cada tarea tuya muestra el logo de Nekal (cabeza de Neka, 20 px) en lugar del círculo para completar; `ListRow` da prioridad al `logo` sobre el círculo. Para completar o reabrir, se toca la fila y se marca desde el editor. Desde el 3/12 las notas e ideas también llevan el logo de Nekal; lo de Google y Outlook sigue con el suyo.
- Motivo: el círculo se leía como algo por apretar y casi nadie lo usa; las cosas se crean y se completan de forma automática o desde la vista visual.

## 2/12/2026 · J: pulido de los cinco pedidos
- **Logo de origen en lugar del ícono de calendario**: `ListRow` recibe `logo` (Google u Outlook) y dibuja `LogoOrigen` a 20 px; lo que no es tuyo no tiene círculo de hecho. Lo mismo en «Lo siguiente» (logo a 24 px en un cuadro de 42). Helper `logoDeItem` en `utils/espacio.ts`.
- **Barra de pestañas**: `viewport-fit=cover` en `index.html`; la barra ya reserva el área del indicador de inicio. Sin cambios de color ni tamaño.
- **Guía, paso 5**: los puntos de hoy se corren al centro, de a uno (700 ms y luego 380 ms cada uno), se achican y se desvanecen; sube un «+N» de polvo sobre el centro. Con «Reducir movimiento» no hay animación.
- **Tus días**: el mapa de calor pasa a medir polvo (tonos 0, 1–2, 3–4, 5–7 y 8+ cosas); leyenda «Menos» / «Más». El heatmap de cada mesa sigue igual.
- Editor de cosas: sin «Cuenta para mi puntaje» ni dificultad (oculto con `PUNTAJE_POR_HECHO`).

## 1/12/2026 · J: polvo estelar
- **Pastilla del polvo** (`componentes/espacio/PolvoPastilla.tsx`) arriba a la derecha del Espacio: ícono `planet-outline` + total, «+N» que sube y rebote de resorte (`motion.snappy`) cuando el centro se come algo; al tocarla, una tarjeta explica qué es. Respeta «Reducir movimiento». Sin colores ni tamaños nuevos.
- Textos: «pts» pasa a «de polvo» en Resumen, Perfil (tarjeta de nivel) y perfil de amigos; el editor de ítems ya no estima puntos; la guía del Espacio suma el paso «Llega su día y se lo come».
- Logros: 21, con íconos `planet-outline` y `link-outline`. Detalle y decisiones en `DOCUMENTOS/V2/J_REGISTRO_IMPLEMENTACION.md`.

## 30/11/2026 · I2: inicio de sesión y beta
- `Field`: las contraseñas tienen un ojo para mostrarlas (`eye-outline` / `eye-off-outline`, área táctil `size.minTouch`); el borde pasó al contenedor.
- Login (solo web): botones secundarios «Entrar con Google» y «Entrar con Outlook».
- Ajustes: sección «Formas de entrar» (lista y botones «Vincular»).
- Beta instalada: ícono propio (Neka en cohete + «BETA», `hosting/beta/`) y nombre «Nekal beta».
- Páginas públicas de condiciones y privacidad (HTML simple, claro y oscuro).

## 30/11/2026 · I4: ajustes del Espacio (rama `claude/espacio-ajustes`, sin mezclar a main)
- Maqueta aprobada: `DOCUMENTOS/V2/I4_MAQUETA/11-selector-y-sin-fecha.html`.
- **Selector de tiempo con zoom:** en «Hoy» el anillo de hoy crece y se apagan mañana y la banda; en «Todo» la banda es progresiva (14 días = 60 %, hasta 180). Anillos, rótulos y puntos se deslizan al cambiar de ventana (450 ms; directo con «Reducir movimiento»). Lógica en `acomodo/tiempo.ts` (`radiosPara(lado, ventana)`, `anillosVisibles`, `escalaBanda`, `diasEnBanda`), con pruebas en `tests/selector.cjs`.
- **«Sin fecha»:** cinturón de asteroides que gira (una vuelta cada 2 min 30 s); lo sin fecha orbita con él. Queda quieto al elegir algo, durante la guía y con «Reducir movimiento» (`AnillosTiempo.tsx`).
- **Arrastrar para cambiar la fecha: apagado** con `ARRASTRAR_FECHA_ACTIVO = false` (`vistasActivas.ts`). Mantener quieto para elegir varias cosas sigue.
- **Centro animado:** el polvo cae en espiral y la esfera gira (`acomodo/centro.ts`, `CentroTiempo.tsx`).
- **Burbuja «+N»:** va sobre su anillo y cada anillo usa su capacidad (antes 6 por sector y la burbuja caía cerca de HOY).
- **Logos de origen** en vez de letras: Google (G de colores, CC0), Outlook (`mdi:microsoft-outlook`, Apache 2.0) y Nekal (cabeza de Neka). Colores nuevos en `theme.ts`: `marcaGoogleAzul/Verde/Amarillo/Rojo` y `marcaOutlook`. **Revisar las guías de marca de Google y Microsoft antes de publicar.**
- **Tutorial:** al apretar «Siguiente» en el paso «Tu Espacio» se abre la guía del Espacio (eliges tu centro) y después el tutorial sigue (`utils/guiaEspacio.ts`). Mientras la guía no se ha visto, el Espacio vacío muestra el círculo en vez de «crea tu primera cosa». Texto del paso: «Todo lo que viene, de tus cuentas y de Nekal, en un solo círculo. El centro es hoy.»
- **Barra de pestañas:** el nombre de la activa queda dentro de la barra (antes iba 16 px más abajo y se cortaba).
- Cohete: sin «multiplicar», porque la imagen nueva es transparente (`Neka_Cohete.webp`).

## 30/11/2026 · I4: galaxia del Espacio, primera parte (rama `espacio-galaxia-app`, sin commit final)
- Maqueta aprobada: `DOCUMENTOS/V2/I4_MAQUETA/10-mas-particulas.html` (la 07 fue la primera aprobada). Se implementa la 10.
- Anillos en morado (`color.mapEdge`), sin cuñas por mesa. Los nombres de mesa del sector quedan ocultos con `MESAS_ACTIVAS`.
- Origen con letra en el punto: **G** Google, **O** Outlook, **N** Nekal. Colores nuevos en `theme.ts`: `color.origenGoogle` (`#1F7A52`) y `color.origenOutlook` (`#B4531F`), tomados de la maqueta. El traspaso decía logos: queda **pendiente la decisión de marca** (ver `DOCUMENTOS/V2/I4_REGISTRO_IMPLEMENTACION.md`).
- Rótulos de anillos arriba, en columna, con un pasillo libre de 24° (`acomodoTiempo(..., pasillo)`).
- Centro elegible: agujero negro (por defecto) o esfera de puntos. Se elige con el botón del encabezado y se guarda en el dispositivo (`nekal:espacio`).
- Leyenda Google · Outlook · Nekal junto al conteo, rótulo HOY, centro con brillo, disco y polvo, sin «Hoy lun 30». El centro se elige también en Ajustes.
- Partículas que entran al centro y, muy rara vez, Neka en cohete (`ParticulasCentro`); sin movimiento con «Reducir movimiento».
- Intro de cuatro pasos la primera vez en el Espacio (`IntroEspacio`): tarjeta abajo, lo que no se explica baja a 15 % de opacidad, y elige el centro. Se repite desde Ajustes → «Ver la guía del Espacio».
- Pendiente: polvo estelar (contador, «ting», que el centro se coma lo que llega a su día), esfera girando y el paso 5 de la intro. Ver `DOCUMENTOS/V2/I4_REGISTRO_IMPLEMENTACION.md`.

## 29/11/2026 · Tutorial de primer uso (sin commit, por revisar)
- Construido el tutorial de la maqueta `H_MAQUETA/04` (parte B): bienvenida con Neka (pose 3), seis pasos que iluminan una zona con un agujero y anillo (Resumen, Calendario, Espacio, IA y Perfil en la barra inferior; Ajustes en el engranaje del Perfil) y «Todo listo» (pose 1) con «Crear mi primera cosa» / «Ir al Resumen». Burbuja con Neka pose 15, puntos de avance, «Saltar» y «Siguiente»/«Terminar»; el agujero viaja con `motion.gentle`.
- Tokens nuevos en `theme.ts`: `color.spotlight` (oscuro de la maqueta, 0.66), `color.spotlightRing` (= `heat[2]`) y `shadow.spotlight` (sombra de 2000 px que hace el agujero). Componentes en `componentes/tutorial/`.
- Diferencias con la maqueta, a pedido: los pasos son Resumen, Calendario, Espacio, IA, Perfil y Ajustes (la maqueta tenía Neka, tu día, Calendario, Espacio, Chat y Perfil) y se ilumina sobre todo la pestaña, no el contenido. Desde Ajustes → «Ver tutorial» parte directo en el paso 1. El texto del Espacio es genérico porque esa pestaña se rediseñará.

## 29/11/2026 · I1: Nekal más simple (sin commit, por revisar)
- «Nuevo» ofrece solo Tarea, Evento, Entrega y Nota (nombres en español: `etiquetaTipo`); Grupo, Rutina y Mesa quedan ocultos con `MESAS_ACTIVAS = false`. Lo pasado ya no cuenta como atrasado ni aparece en el círculo (`ATRASADAS_ACTIVAS = false`); sigue en el calendario en su día.
- Editor con selectores de fecha reales (`CampoFecha`) y «Más opciones» plegado. Hoja de conflictos en palabras, sin JSON. Barra de pestañas (`base/TabBar`): solo íconos; la activa se pone morada, sube un poco y muestra su nombre (sin pastilla ni guatita). Sección «Plan» en Ajustes, solo visible. Detalle en `DOCUMENTOS/V2/I1_REGISTRO_IMPLEMENTACION.md`.

## 19/11/2026 · H5 construido: correo con Neka (pestaña IA)
- La pestaña Chat pasa a llamarse **IA** (ícono `sparkles-outline`, etiqueta «IA: chat y correo») con `Segmentos` Chat | Correo; el chat no cambia. Ya está en el código (aprobado en maqueta el 13/11).
- Componentes nuevos en `front/src/components/ui/correo/` (maqueta 05 D1–D3): `FilaCorreo` (logo de la cuenta, remitente en 800 si no está leído, asunto, por qué está ahí en `primary` o el extracto, punto `primary` de no leído y botón `small` con la acción), `BandejaCorreo` (tarjeta de encabezado con «De N correos de esta semana, M son para ti» y botón de actualizar, avisos por cuenta, «Lo importante», «N correos más» plegable y una línea de privacidad) y `CorreoAbierto` (una sola hoja con el correo en texto plano y la respuesta: indicación para Neka, borrador editable, Enviar / Cancelar y «Nada se envía hasta que tocas Enviar.»).
- Si Neka no puede ordenar, el encabezado dice «Tienes N correos de esta semana.» y debajo «Neka no pudo ordenar tu correo; te muestro todo lo principal.» (cambio tras la prueba real del 19/11).
- Tamaños solo con tokens (`space.*`, `radius.pill`); sin colores sueltos.

## 17/11/2026 · H4 construido: calendario en espejo con Google y Outlook
- Lo de Google/Outlook se ve en Agenda, Mes y Resumen con el ícono de línea `calendar-clear-outline` en vez del círculo de hecho (no son tareas tuyas: no se marcan), y el origen como texto al final del detalle («Google», «Outlook», «en Google y Outlook»). Los de día completo dicen «Todo el día» y no muestran hora.
- `ListRow` gana la prop opcional `icono` (Ionicons de línea, reemplaza al círculo).
- Nuevo `AvisoOrigen` arriba del editor (maqueta 05 C2): una línea por cuenta con `LogoCuenta` chico («De Google · correo» / «Copiado en Outlook · correo») y si los cambios vuelven afuera o es solo lectura.
- Ajustes → «Lo que creas en Nekal va a»: chips que se marcan y desmarcan (Google, Outlook, ambas) más «No copiar»; pedido del usuario tras la prueba real del 16/11. Si algo falla con una cuenta, aparece debajo un texto `danger` en tamaño `caption` con el motivo.
- Diferencia con la maqueta (ver `CONTRADICCIONES_Y_CAMBIOS.md` §2): el origen en las filas es texto, sin logo.

## 16/11/2026 · H3 construido: conectar Google y Outlook
- Componentes nuevos en `front/src/components/ui/conexiones/`: `LogoCuenta` (ficha blanca con el logo de Google o Microsoft), `FilaCuenta` (proveedor, correo y estado con punto de color), `HojaConectar` (modal centrado con Neka, maqueta 05 A1/A2 y el caso de error) y `SeccionCuentas` (Ajustes → «Cuentas conectadas», maqueta 05 B1/B2).
- Dos diferencias con la maqueta, con razón (ver `CONTRADICCIONES_Y_CAMBIOS.md` §2): «Cuentas conectadas» es una sección dentro del panel de Ajustes y el detalle de una cuenta se despliega en la misma fila, no en otra pantalla ni otra hoja; y el estado «Toca para actualizar» usa un punto `warning` + texto secundario, porque `warningSoft` / `warningInk` todavía no están en `theme.ts`.
- La web es instalable: `front/public/manifest.json`, `index.html` con las etiquetas de Apple e íconos `icono-192.png` / `icono-512.png` (Neka pose 5 sobre `#F2F0FA`).
- La pestaña «IA» (Chat | Correo) todavía no está en el código: llega en H5.

## 14/11/2026 · Mega maqueta v2 (suma lo de H3)
- Nuevo archivo `DOCUMENTOS/V2/MEGA_MAQUETA/mega-maqueta-v2.html` (copia en `SISTEMA_DE_DISENO/maquetas/MEGA_MAQUETA/`). **La original `mega-maqueta.html` (2/11) no se tocó.**
- Suma la sección «Conexiones con Google y Outlook» con los cuadros aprobados de `H_MAQUETA/05` (conectar cuentas, cuentas conectadas, calendario en espejo, correo con Neka) y el tutorial guiado de `H_MAQUETA/04` como propuesta sin aprobar; lo decidido el 12 y 13/11; el color ámbar nuevo propuesto; nodos nuevos en el mapa; filas H3 a H6 en el estado; glosario; y la línea de tiempo hasta el 14/11. Se quita «Outlook Calendar» de las ideas para después, porque ya está en H3.
- Se genera con `.superpowers/maquetas/mega_v2.py` (copia en `generar-v2.py`). Revisada en el navegador: los 17 teléfonos de la sección nueva se cargan con sus imágenes y el foco iluminado del tutorial se ve bien.
- Cambio de diseño que viene en esa maqueta: la pestaña **Chat pasa a llamarse «IA»** (ícono de destellos) con **Chat | Correo**. Aprobado en maqueta el 13/11, aún no en el código.
- Pendiente: las 17 fichas de pantallas y el flujo «Calendario» no se tocaron; cuando se construya H3 a H5 hay que actualizarlas.

## 14/11/2026 · Decisiones sobre C1, C2 y C3
- **C1:** el espacio General de las cuentas nuevas parte con `#7546EC` (antes `#7847EB`), en `front/src/utils/model.ts:176`. Las cuentas existentes no se migran. Razón: era un resto de la V1 sin registro y no coincidía con el violeta de la marca.
- **C2:** sin cambios. Queda dormida hasta que se reactive el Plano.
- **C3:** resuelto: el color identifica la mesa; el significado lo da el área.

## 14/11/2026 · Se crea `SISTEMA_DE_DISENO/`
- Se junta en una carpeta: tokens, 22 componentes base y los de Espacio, Neka, Progreso y Amigos, pantallas, 18 poses de Neka, imágenes de referencia, todas las maquetas (A–H y la mega) y los docs de diseño viejos.
- Se escribe `DISENO.md` (documento maestro actualizado) y `CONTRADICCIONES_Y_CAMBIOS.md`.
- **Hallazgos para decidir:** C1 (color de General `#7847EB` ≠ violeta `#7546EC`), C2 (letra mínima 11 px frente a las fichas del Plano), C3 (significado del color de mesa).
- **Hallazgo de pendientes:** la mega maqueta no incluye aún lo de H3 (conexiones, espejo, correo, tutorial) ni los tokens `warningSoft` / `warningInk`.
- Se publica la página tipo Design System (privada, en claude.ai) con portada, tokens, 12 componentes con vista previa y las 18 poses de Neka; sus fuentes quedan en `pagina-design-system/`.
- Se agrega un puntero en `CLAUDE.md` para que toda sesión nueva sepa que esta carpeta existe.
- No se tocó código ni se borró ningún original. `npm test` (338 pruebas) y `npm run typecheck` pasan.

## 13/11/2026 · H3: maqueta 05 aprobada (conexiones, espejo y correo)
- Se aprueban: conectar Google y Outlook al primer uso, Cuentas conectadas, calendario en espejo (con ícono de origen), correo abierto y responder con Neka.
- Correo «solo lo importante» (05 D1) queda en propuesta v2.
- Reemplaza a la maqueta 04 A (solo Google). La 04 B (tutorial guiado) sigue sin aprobar.
- Nuevos colores en la maqueta: `#FFF4DF`, `#8A5A00` (aviso ámbar); aún no están en `theme.ts`.
- Docs: `H3_CONEXIONES.md`, `H3_GUIA_TRAMITES.md`, `H3_PLAN_IMPLEMENTACION.md`. Maquetas: `H_MAQUETA/04-…` y `05-…`.

## 2/11/2026 · H2: vistas simples y atrasadas (aprobado y construido)
- El **Espacio** queda solo con el círculo del tiempo (burbujas «+N»). Mesas 3D retirada del acceso.
- El **Calendario** muestra Mes · Agenda con el nuevo `Segmentos`. El Plano queda **apagado** con el flag `PLANO_ACTIVO = false` (no se veía bien en iPhone). Nada se borró.
- Nueva regla **Atrasada** (pendiente, con fecha, más de 2 días vencida; derivada, no se guarda). Nueva hoja `HojaAtrasadas` y la situación `pregunta` de Neka (Reprogramar / Ya la hice / Soltarla).
- Maquetas `H_MAQUETA/02` y `03`.

## 1/11/2026 · H1: Neka estable
- El plan explica por qué mueve cada cosa, avisa choques sin bloquear, muestra «La agenda cambió» + «Pedir de nuevo» y propone mañana lo que no cabe hoy. El fallo de IA no se guarda en el historial.
- Maqueta `H_MAQUETA/01`.

## 25–26/10/2026 · E (gamificación) y F (amigos)
- Nivel con curva, racha, rating por mesa con área, 25 logros, heatmap «Tus días», modal `LogroNuevo` (Neka pose 5). Nuevos tokens `heat` y `medallaApagada`.
- Amigos con código de 6 caracteres; `Contador` en el botón de personas. Probado en iPhone el 26/10.
- Maquetas `E_MAQUETA/` y `F_MAQUETA/`.

## 19–25/10/2026 · D: Neka con IA
- Chat, audio y voz; plan dibujado en el día (`HojaPlan`, `TarjetaPlan`, `DiaPlan`). Maquetas `D_MAQUETA/`.

## 17–18/10/2026 · B: Espacio
- Tiempo (órbitas), Mesas (3D) y Plano; tokens `mapDot`, `mapEdge`, `cable`, `vidrio`, `vidrioBorde`, `sombraPiso` y los 4 colores de mesa. Maquetas `B_MAQUETA/` (01–07).

## 16/10/2026 · A: sistema de diseño
- Dirección **B v3** (violeta, lavanda, Plus Jakarta Sans), `theme.ts`, componentes base, `TabBar` solo con íconos, `Sheet` desde abajo, sin barra superior. Maqueta `A_MAQUETA/resumen-b-v3.html`.

## 15/10/2026 · Roadmap V2 aprobado
- Problemas de partida: demasiada información por pantalla, textos genéricos, se veía plana, no se sentía app de iPhone; 12 tamaños de letra y ~40 colores sueltos.
