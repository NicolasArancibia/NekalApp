# Nekal · Roadmap completo del proyecto (mirada hacia atrás)

Escrito el 6 de diciembre de 2026. **No es una lista de cosas por hacer.** Es el mapa de todo lo que se hizo desde el anteproyecto hasta hoy: en qué orden, qué cambió de rumbo y por qué. Sirve para ver el proceso completo, para la memoria de título y para que cualquier persona (o chat) entienda cómo se llegó hasta aquí.

> **Cómo está armado.** Cada dato sale de un documento o de un commit del repositorio. Donde no hay evidencia (por ejemplo, las fechas del anteproyecto y de la V1, que son anteriores al historial de git) lo digo. Las cifras de pruebas son las que anotó cada registro en su momento. Las estimaciones, como «≈ 90 %», son mías y están marcadas como tales.

## Contenido

1. [El proyecto en una página](#1-el-proyecto-en-una-página)
2. [Las cifras](#2-las-cifras)
3. [Línea de tiempo completa](#3-línea-de-tiempo-completa)
4. [El recorrido, fase por fase](#4-el-recorrido-fase-por-fase)
5. [Cómo cambió el roadmap](#5-cómo-cambió-el-roadmap)
6. [Cinco ideas que cambiaron varias veces](#6-cinco-ideas-que-cambiaron-varias-veces)
7. [Lo que se apagó o se dejó de lado](#7-lo-que-se-apagó-o-se-dejó-de-lado)
8. [Decisiones y comentarios del autor](#8-decisiones-y-comentarios-del-autor)
9. [Dónde está cada cosa](#9-dónde-está-cada-cosa)
10. [Estado hoy y lo que sigue](#10-estado-hoy-y-lo-que-sigue)
11. [Anexo: commits por día](#11-anexo-commits-por-día)

---

## 1. El proyecto en una página

**Nekal** es una app de organización personal (Resumen, Calendario, Espacio, Chat con Neka y Perfil). Es un proyecto de título: la entrega es hacia el **10 de diciembre de 2026**.

**Qué problema resuelve.** Según el relato del proyecto, la gente reorganiza su planificación todo el tiempo porque los planes cambian, y las herramientas no ayudan con eso: hay que mover tareas y tiempos a mano. En la encuesta exploratoria propia (n = 48), el 85,4 % cambia su planificación al menos una vez por semana y el 72,9 % aceptaría que una herramienta intervenga para ayudar, manteniendo la decisión final.

**Cómo cambió la idea.** Hasta noviembre, Nekal era un planificador completo con mesas, grupos, rutinas y metas. El 29 de noviembre la idea se simplificó en tres verbos: **reunir** (traer correo y calendarios a un solo lugar), **comprender** (ver qué viene, qué choca y qué importa) y **reajustar** (mover, aceptar o soltar con control, con Neka). Lo que no servía a esos tres verbos se ocultó.

**Con qué está hecho.** Expo 57, React Native 0.86, React 19 y TypeScript; Firebase (cuentas, base de datos, IA y verificación de la app); un servidor Node en el hosting para mantener Google y Outlook conectados; Gemini Flash-Lite para Neka. Funciona en la web (instalable) y en el iPhone.

**Dónde está publicado.** `beta.nekal.cl` tiene la versión más nueva. `nekal.cl` y `www.nekal.cl` se publicaron el 30/11. La V1 original sigue en `nekal-973b2.web.app`.

**Qué hay hoy (resumen).**

| Parte | Qué hace |
|---|---|
| Resumen | Tu día, lo siguiente, «Tus días» (polvo estelar), logos de origen, Neka según el momento |
| Calendario | Mes y Agenda; Google, Outlook y lo propio juntos; choques marcados con «Choca» |
| Espacio | Un círculo del tiempo con centro elegible (agujero negro o esfera), anillos, cohete de Neka, cinturón de «sin fecha», selector con zoom y guía de cinco pasos |
| Neka | IA que lee tu agenda, propone cambios que tú confirmas, se habla por texto, audio y voz, y ve los choques ya calculados |
| Correo | Gmail y Outlook juntos; Neka deja aparte lo que no es para ti, ayuda a responder y a pasar fechas al calendario |
| Perfil | Nivel, logros, amigos |
| Conexiones | Google y Outlook se mantienen conectados (servidor de renovación); el calendario es un espejo en ambos sentidos |
| Otra IA (MCP) | Un enlace personal para que Claude u otra IA vea y cambie tu agenda, con «Deshacer» |

---

## 2. Las cifras

### Qué tan grande fue

| Medida | Valor |
|---|---|
| Commits en el repositorio (todas las ramas) | **248**, del 24/08/2026 al 4/12/2026 (la corrida O del 5–6/12 aún no está commiteada) |
| Días con commits | 21 |
| Días con más trabajo | 30/11 (32 commits), 15/10 (21), 20 el 25/10 y 2/11 |
| Corridas con nombre | A, B, D, E, F, H1–H5, I1, I2, I4, J, K, L, M, N, O |
| Documentos de fase en `DOCUMENTOS/V2/` | más de 60 archivos (specs, planes, registros, maquetas) |
| Duración desde la aprobación del roadmap | 15/10 → 6/12: **52 días** |

### Cuántas pruebas automáticas había (el espejo de cuánto se construyó)

| Fecha | Etapa | Pruebas |
|---|---|---|
| Antes del 15/10 | V1 entregada | 28 |
| 26/10 | E, gamificación (en ese momento) | 243 |
| 1/11 | H, diagnóstico | 261 |
| 1/11 | H1 | 296 |
| 2/11 | H2 | 338 |
| 16/11 | H3 | 349 |
| 17/11 | H4 | 388 |
| 19/11 | H5 | 406 |
| 29/11 | I1 | 414 |
| 30/11 | I4 y hosting (según sus propias sesiones) | 439 y 460 |
| 1/12 | J, polvo estelar | 491 |
| 2/12 | Los cinco pedidos y el cierre K | 498 y 499 |
| 4/12 | N, conexión permanente y conflictos | 525 |
| 6/12 | O, otra IA conectada (app) | 538 (más 75 del servidor) |

De 28 a 538 en siete semanas. Cada etapa terminó con las pruebas, el chequeo de tipos y el build en verde antes de mezclarse.

### Los logros y el puntaje

| Fecha | Logros | De dónde sale el puntaje |
|---|---|---|
| V1 | — | Puntos por completar; 1 nivel cada 100 |
| 26/10 (E) | 24 | Puntos con bonus por hacerlo a tiempo; niveles con curva |
| 26/10 (F) | 25 (suma «Primer amigo») | Igual |
| 1/12 (J) | 21 reconstruidos | **Polvo estelar**: 3 por cada cosa con fecha cuando llega su día; niveles `30·n·(n−1)` |
| 2/12 (K) | ids nuevos `comidas-N` y `primera-cuenta` | Igual |

---

## 3. Línea de tiempo completa

Las fechas anteriores al 15/10 vienen de los documentos, no de git (el repositorio parte con el respaldo de la V1).

| Fecha | Qué pasó |
|---|---|
| Mitad de 2026 | **Anteproyecto.** Define el problema (planificación y reorganización), el marco teórico y la encuesta exploratoria |
| Antes de octubre | **V0**: el PDF de explicación y seis prototipos de pantallas. Después, **V1** hecha con Codex: cinco pantallas, ocho tipos de ítem, Neka local sin IA, 28 pruebas, Firebase |
| 24/08 | Primer commit del repositorio (vacío) |
| 1/10 | Se verifica que la sincronización con Firebase de la V1 funciona y está publicada (`SINCRONIZACION.md`) |
| **15/10** | Respaldo de la V1; migración de Codex a Claude Code; **roadmap V2 aprobado**; **A** completa en un día (12 tareas) |
| 16/10 | A probada en el iPhone y mezclada |
| 17–18/10 | **B**: Espacio con Tiempo, Mesas (Skia, falso 3D) y Plano; rutinas. Mezclada el 18/10 |
| 19–25/10 | **D**: Neka con IA (Gemini, App Check, audio y voz, plan dibujado). Prueba en iPhone el 19/10; mezclada el 25/10 |
| 25–26/10 | **E**: gamificación (puntaje, niveles, logros, «Tus días»). Mezclada el 26/10 |
| 26/10 | **F**: amigos (código de 6 caracteres, perfil en corto). Mezclada y probada en el iPhone el mismo día |
| 1/11 | **H**: diagnóstico del estado real. **H1**: Neka estable (choques, saltos explicados). Mezclada |
| 2/11 | App Check con reCAPTCHA Enterprise. **H2**: vistas simples (Espacio solo círculo, Agenda, atrasadas, Neka pregunta). El Plano queda apagado |
| 3–13/11 | Sin commits. Se prepara la presentación (base, láminas, video) el 13–14/11 |
| 14–16/11 | **H3**: conectar Google y Outlook. Mezclada el 16/11 |
| 16–17/11 | **H4**: calendario en espejo con Google y Outlook. Mezclada el 17/11 |
| 17–19/11 | **H5**: correo con Neka. Mezclada el 19/11 |
| 24/11 | Respaldo del 24/11 (rama `respaldo-2026-11-24` en el repositorio viejo) |
| **29/11** | **Giro del proyecto.** Revisión general e **I1**: app simple (reunir, comprender, reajustar) |
| 29–30/11 | Tutorial, términos y privacidad. **I2**: hosting en `nekal.cl`, `www` y `beta`; entrar con Google y Outlook |
| 30/11 | **I4**: el Espacio nuevo (círculo con centro, galaxia, cohete, selector, logos). 32 commits en un día |
| 1/12 | Se juntan las ramas. **J**: polvo estelar. Primera reacción positiva en beta |
| 2/12 | Cinco pedidos (logos de origen, barra del iPhone, mantener apretado, paso 5 de la guía, «Tus días»). **K**: Ajustes reordenado. Se anota la bitácora y el traspaso |
| 3/12 | Todo lo propio con el logo de Nekal; la Agenda parte en hoy. Empieza el servidor de renovación |
| **4/12** | **N**: conexión permanente de Google y Outlook. Correo con importancia. Conflictos entre dispositivos arreglados de raíz. Neka ve los choques. Documentación. Todo subido a GitHub |
| 5/12 | La maqueta y el spec de **O**: otra IA conectada (MCP). Revisión: sincronizar desde la app |
| 5–6/12 | **O** implementada y probada de punta a punta en beta |
| 6/12 | Puesta al día y reorden de `SISTEMA_DE_DISENO/`; este documento |

---

## 4. El recorrido, fase por fase

### Fase 0 · Antes del roadmap: anteproyecto, V0 y V1

- **Anteproyecto (mitad de año).** Plantea el problema de la asimetría de planificación: los cambios de la vida diaria obligan a reorganizar a mano. Apoyo teórico: carga cognitiva, autorregulación, gestión personal de información, mente extendida y gamificación. Encuesta exploratoria propia (n = 48). Estado del arte: Notion y otras herramientas que registran pero no detectan ni negocian choques.
- **V0.** Un PDF de explicación (`DOCUMENTOS/V0/INFo_APP.pdf`) y seis prototipos. Dieron el estilo violeta, a Neka y la navegación de cinco secciones.
- **V1** (`DOCUMENTOS/V1/`). Construida con Codex: ocho tipos de ítem (Nota, Idea, Tarea, Evento, Visita, Meeting, Deadline, Goal), espacios, dependencias, rutinas, Calendario mensual, Resumen con puntos y niveles (100 puntos por nivel), y una Neka local que reconoce frases como «crear tarea: …» y detecta choques con un buscador de huecos de 15 minutos. Sin IA externa. 28 pruebas. Firebase para cuentas y nube; publicada en `nekal-973b2.web.app`.
- **15/10.** Se respalda la V1 completa y se reorganiza la documentación (`V0`, `V1`, `V2`). Se migra el trabajo de Codex a Claude Code. Se escribe `CLAUDE.md` y se aprueba el roadmap V2.

### Fase 1 · A: sistema de diseño (15–16/10)

- **Qué.** Refinar el estilo violeta con jerarquía tipográfica, espaciados, componentes y micro-interacciones: tokens del tema (Plus Jakarta Sans), componentes base (texto, botones, tarjetas, chips, campos), barra inferior solo con íconos, Resumen nuevo, Calendario, Chat, Perfil y Ajustes, editor de ítems.
- **Cómo.** 12 tareas en un solo día, cada una un commit (A1 a A12), con una prueba que impide colores y tamaños sueltos fuera del tema.
- **Resultado.** Probada en el iPhone el 16/10 y mezclada. Es la base visual de todo lo demás.
- **Documentos.** `A_SISTEMA_DE_DISENO.md`, `A_PLAN_IMPLEMENTACION.md`.

### Fase 2 · B: el Espacio (17–18/10)

- **Qué.** El espacio «General» como raíz con mesas secundarias; grupos anidables; rutinas como grupos que se repiten. Tres vistas de los mismos datos: **Tiempo** (órbitas 2D), **Mesas** (falso 3D dibujado con Skia) y **Plano** (2D). Datos de ejemplo de dos semanas para la cuenta de prueba.
- **Decisiones.** La prueba 3D con Skia se hizo primero y se aprobó en el iPhone el 17/10. Elegir la dirección visual salió de la investigación `IDEAS_ESPACIODETRABAJO`.
- **Resultado.** 13 tareas; mezclada el 18/10, con reglas publicadas, probada en el iPhone («funciona todo perfecto») y cuatro arreglos de rutinas tras la revisión final.
- **Después.** Las Mesas 3D se retiraron del acceso el 2/11 y las mesas completas se ocultaron el 29/11 (ver §7). El código sigue.
- **Documentos.** `B_ESPACIO.md`, `B_SISTEMA_VISUAL.md`, `B_NOTAS_BRAINSTORMING.md`, `B_PLAN_IMPLEMENTACION.md`, `B_REGISTRO_IMPLEMENTACION.md`, `B_MAQUETA/`.

### Fase 3 · D: Neka con IA (19–25/10)

- **Qué.** Un solo agente dentro del Chat, que entiende el calendario, detecta conflictos y **propone cambios que la persona confirma**. Se adelantó (el roadmap original la ponía en las semanas 3–4).
- **Cómo.** Gemini Flash-Lite por Firebase AI Logic (gratis; el modelo Flash daba solo 20 consultas al día), App Check, audio y voz (`expo-audio`, `expo-speech`), plan dibujado en el día y acceso rápido desde cualquier pantalla. Todo con pruebas y un «cerebro falso».
- **Resultado.** Prueba en el iPhone el 19/10 aprobada (texto, audio y voz); mezclada el 25/10.
- **Documentos.** `D_NEKA_IA.md`, `D_PLAN_IMPLEMENTACION.md`, `D_REGISTRO_IMPLEMENTACION.md`, `D_MAQUETA/`.

### Fase 4 · E: gamificación (25–26/10)

- **Qué.** Puntaje con bonus por hacer a tiempo, niveles con curva, rating por mesa con área, «Tus días» (heatmap), racha («la mitad de tu día»), «Desde el día 1», 24 logros y un modal de logro animado.
- **Decisiones.** El Perfil es lo que muestras (nivel, logros, mesas); el Resumen es tu día a día.
- **Resultado.** Mezclada el 26/10; reglas publicadas y probadas con la cuenta de prueba.
- **Documentos.** `E_GAMIFICACION.md`, `E_PLAN_IMPLEMENTACION.md`, `E_REGISTRO_IMPLEMENTACION.md`, `E_MAQUETA/`.

### Fase 5 · F: amigos (26/10)

- **Qué.** Código de amigo de 6 caracteres con solicitud que el otro acepta; sección Amigos en el Perfil; perfil en corto del amigo (nivel, logros conseguidos y áreas, nunca nombres de mesas); logro «Primer amigo» (25 logros).
- **Resultado.** Reglas probadas en el emulador, auditadas y publicadas; prueba real con dos cuentas y en el iPhone, aprobada el 26/10, el mismo día de la mezcla.
- **Documentos.** `F_AMIGOS.md`, `F_REGISTRO_IMPLEMENTACION.md`, `F_MAQUETA/`.

### Fase 6 · H: estabilización y conexiones (1/11–19/11)

Es la fase más larga en cantidad de piezas. Nace de un diagnóstico del estado real del código (`H_DIAGNOSTICO_Y_PLAN.md`) que clasificó cada punto como OK, VER, PARCIAL o FALTA.

| Pieza | Fechas | Qué hizo |
|---|---|---|
| **H1** Neka estable | 1/11 | `choquesDelPlan` compara la agenda antes y después de un plan; Neka explica el salto y ofrece alternativa si no cabe; los fallos de IA ya no quedan en el historial; la hoja del plan avisa choques y deja «Pedir de nuevo». También un segundo cerebro de desarrollo con clave de Google AI Studio |
| App Check | 2/11 | reCAPTCHA Enterprise para la web publicada |
| **H2** Vistas simples | 2/11 | Regla de «atrasada» derivada (sin guardar nada); Espacio solo con el círculo; Calendario con Mes y Agenda; hoja Atrasadas; Neka pregunta por una cosa importante atrasada a la vez. El Plano se apagó con un flag |
| **H3** Conectar cuentas | 14–16/11 | Google y Outlook: pase de Google por redirección, Microsoft con MSAL v4; hoja «Conecta tus cuentas», Ajustes → Cuentas conectadas, web instalable. Probada con cuentas reales en computador y iPhone |
| **H4** Espejo del calendario | 16–17/11 | Crear, mover, editar y borrar se reflejan en ambos lados, también lo que mueve Neka; lo creado en Nekal va a Google, Outlook, ambas o ninguna. Cada ítem guarda un enlace por cuenta |
| **H5** Correo con Neka | 17–19/11 | Pestaña IA con Chat y Correo; Gmail y Outlook juntos; Neka clasifica leyendo solo remitente, asunto y primeras líneas; borradores, respuesta en el mismo hilo, tarea o evento desde un correo. Los correos nunca se guardan |

La Fase H **absorbió** al subproyecto C (importar Google Calendar) del roadmap original, y lo superó: pasó de «solo importar» a un espejo en dos sentidos.

### Fase 7 · La presentación (13–14/11 y en adelante)

- Una sesión armó la base y lanzó tres en paralelo: láminas, presentación y video. Son plantillas para partir, no la versión final.
- Decisiones: dos láminas verticales de 50 × 105 cm; presentación en HTML de 1920 × 1080 y máximo 30 minutos; video de 1:40 a 2:00; todo con el estilo de la app. El contenido sale de un único `RELATO.md`; lo que falta va marcado **FALTA** y lo interpretado, **REVISAR**.
- Después: una guía de la memoria y una **encuesta final** de 14 preguntas en Google Forms (4/12), todavía como borrador sin publicar.
- Carpeta: `PREPARACION_PRESENTACION_FINAL/`.

### Fase 8 · I: el giro y la simplificación (29/11–2/12)

Es el cambio de rumbo más grande del proyecto.

- **29/11, revisión general.** Se revisó la app entera con la mirada nueva: Nekal **reúne** lo que el estudiante ya tiene (correo y calendarios), lo **muestra en el tiempo** y ayuda a **reajustar**. Se hizo una lista de 12 pedidos del autor y se convirtió cada uno en una propuesta (`I_REVISION_GENERAL.md`).
- **I1, app simple y estable.** «Nuevo» pasa de 11 opciones a cuatro (Tarea, Evento, Entrega, Nota); mesas, grupos, rutinas y metas se ocultan con flags; la hoja de conflictos deja de mostrar JSON y habla en palabras; selectores de fecha reales; planes Gratis y Pro solo como pantalla de muestra; barra de pestañas con solo íconos y el nombre en la activa (se rechazaron dos diseños: la pastilla lila y la «guatita»).
- **Tutorial, términos y privacidad** (borrador con dudas legales anotadas) y la lista `RECORDAR_ACTUALIZAR.md`.
- **I2, hosting** (sesión aparte, 29–30/11): `nekal.cl`, `www` y `beta.nekal.cl` en el hosting; «Entrar con Google» y «Entrar con Outlook»; «Formas de entrar» en Ajustes; páginas públicas de términos y privacidad; comando `python hosting/subir.py beta|www`.
- **I4, el Espacio nuevo** (30/11–1/12). Once maquetas HTML: de una galaxia (descartada por lejana a la app) a un círculo con centro. La 07 fue la primera aprobada; se trabajó con la 10 y la 11. Resultado: anillos morados, centro elegible (agujero negro o esfera), partículas, cohete de Neka, cinturón de «sin fecha», selector con zoom, burbujas «+N», logos de Google, Outlook y Nekal, y una guía de cuatro pasos (después cinco). El autor notó diferencias con la maqueta («tiene más cosas») y hubo una segunda pasada que lo acercó.
- **Documentación de la evolución** del Espacio con 8 capturas de cada etapa (`I4_EVOLUCION_ESPACIO/`), porque nunca se habían sacado fotos de las versiones anteriores.

### Fase 9 · J: polvo estelar (1/12)

- **Qué.** El puntaje deja de salir de marcar «hecho». Cada cosa **con fecha** da **3 de polvo cuando llega su día**, incluidas las de Google y Outlook (salvo eventos de todo el día). Empieza de cero el 2/12/2026. Niveles `30·n·(n−1)`. 21 logros reconstruidos. El centro del Espacio «se come» lo que llega a su día y sube el «+N» a una pastilla.
- **Decisión del autor.** «Se las gana nomás, no hay restricción.»
- **Cómo.** Siete tareas con pruebas primero; una revisión final por una instancia nueva encontró **cuatro problemas reales** (un perfil de amigo que podía botar la app, un conflicto de sincronización, la racha por día de pago, «Desde el día 1» leyendo puntos viejos). Los cuatro se arreglaron.
- **Documentos.** `J_POLVO_ESTELAR_SPEC.md`, `J_POLVO_ESTELAR_PLAN.md`, `J_REGISTRO_IMPLEMENTACION.md`.

### Fase 10 · K: el cierre de la app (2–3/12)

- **Los cinco pedidos del 2/12** tras probar en el celular: logos de origen en Calendario, Agenda y Resumen; subir la barra de pestañas (chocaba con el gesto del iPhone); mantener apretado un punto abre su descripción; animación del paso 5 de la guía; «Tus días» en polvo y el texto de Neka («Ganaste N de polvo estelar»).
- **Ajustes reordenado:** Cuenta, Formas de entrar, Cuentas conectadas, Plan, Neka, Jornada (con selector de hora), Espacio, Ayuda, Legal y Avanzado plegado; número de versión.
- **Todo lo propio** (tareas, eventos, notas, ideas) muestra el logo de Nekal; la Agenda parte en hoy.
- **Hoja de ruta de cierre** (`K_CIERRE_DE_LA_APP.md`) y **traspaso para otro chat** (`M_TRASPASO_2DIC.md`), con la bitácora día por día (`L_BITACORA_29NOV_2DIC.md`).

### Fase 11 · N: conexión permanente (3–4/12)

- **El problema.** Los pases cortos de Google y Outlook vencían y obligaban a volver a conectar.
- **La solución.** Un servidor Node en el hosting (`beta.nekal.cl/api`) guarda la **llave larga**, cifrada por persona y fuera de Firestore. La app sigue hablando directo con Google y Microsoft; el servidor solo renueva el acceso.
- **Cómo.** Nueve tareas con pruebas (cifrado, verificación del token de Firebase, almacén por persona, proveedores, rutas, arranque en el cPanel, cliente y contexto). Las consolas de Google y Entra y la prueba viva se hicieron paso a paso con el autor; el autor confirmó que las conexiones funcionan y que la sesión abre directo.
- **Además, fuera del plan:**
  - Correo con importancia: carga al abrir y lo importante sale de reglas (universidad, personas), con un botón «¿Qué es importante para ti?».
  - **Conflictos entre dispositivos arreglados de raíz.** El aviso «Hay cambios en conflicto» volvía porque dos dispositivos copiaban el mismo ítem a Outlook a la vez y cada uno guardaba su propio enlace. Ahora los enlaces se unen por cuenta, la copia sobrante se borra y un mismo logro visto en dos dispositivos ya no choca (por eso los logros reaparecían).
  - «Revisar» abre directo la hoja de resolver y el aviso dice **qué cosa** chocó.
  - Neka recibe los choques ya calculados, los mismos que la Agenda marca. Antes solo veía horas de inicio y decía «no hay choques».
- **Documentación.** Términos y privacidad actualizados (la llave de renovación, qué lee Neka), registro nuevo (`N_REGISTRO_IMPLEMENTACION.md`) y todo subido a GitHub (`NekalApp`).
- **Una conversación importante.** El autor corrigió dos veces mi respuesta «no puedo acceder»: me señaló su Chrome con Nekal abierto y yo lo usé para probar y resolver el conflicto real en vivo.

### Fase 12 · O: otra IA conectada, MCP (5–6/12)

- **Qué.** En Ajustes, «Conectar con otra IA»: un enlace personal para que Claude (u otra IA con MCP) vea la agenda, cree, cambie y marque como hecho. No se puede borrar de verdad (como mucho, papelera).
- **Decisiones.** Nekal **expone** el servidor y la IA entra a Nekal (no al revés). La clave larga se muestra una sola vez y el servidor guarda solo su huella. Los cambios de la IA llegan a la agenda al tiro con «Lo último que hizo» y **Deshacer**.
- **Revisión del 5/12.** El servidor **no** entra a Firestore ni tiene credencial de Firebase. La app le sube una copia mínima de la agenda (solo cosas propias: id, título, fecha, hecha, tipo) y recoge los cambios pendientes. Consecuencia clara: si cierras la app, los cambios de la IA esperan hasta que la abras.
- **Resultado.** Probada de punta a punta en `beta.nekal.cl`: clave creada, lectura de la agenda, tarea creada por la IA, aplicada por la app y quitada con Deshacer. 538 pruebas de la app y 75 del servidor.
- **Estado.** En la rama `v2/o-mcp` y sin commitear en este repositorio; la mega maqueta aún no incluye esta pantalla. Documentos: `O_MCP_SPEC.md`, `O_PLAN_IMPLEMENTACION.md`, `O_REGISTRO_IMPLEMENTACION.md`, `O_MAQUETA/`.

---

## 5. Cómo cambió el roadmap

El roadmap aprobado el 15/10 tenía siete subproyectos (A–G) para llegar a la entrega. Así quedó cada uno:

| Subproyecto | Plan original | Lo que realmente pasó |
|---|---|---|
| **A** Sistema de diseño | Semanas 1–2 (16–29/10) | Hecho en **un día** (15/10), probado el 16/10 |
| **B** Espacio | Semanas 1–3 (17/10–7/11) | Hecho el 17–18/10. Pero **la mayor parte se reemplazó o apagó** después (Mesas 3D retirada el 2/11; Plano apagado; mesas y grupos ocultos el 29/11) |
| **C** Google Calendar | Semanas 3–4 | **Absorbida por H** y superada: de «importar» a un espejo en dos sentidos con Google y Outlook |
| **D** Neka con IA | Semanas 3–4 | **Adelantada** al 19–25/10 |
| **E** Gamificación | Semana 5 | **Adelantada** al 25–26/10; el puntaje se **rehízo por completo** el 1/12 (polvo estelar) |
| **F** Amigos | Semanas 6–7 | **Adelantada** al 26/10, el mismo día que E |
| **G** Espacios compartidos | Semanas 6–7 | **Decidido el 1/11: queda aparte** y no se hizo |
| **H** (no existía) | — | Nació el 1/11 de un diagnóstico del código; fue la fase más larga (H1–H5) |
| **I, J, K, L, M, N, O** (no existían) | — | Nacieron del giro del 29/11, del polvo estelar, del cierre y de lo que el autor fue pidiendo al probar |

**Qué muestra esto.** El plan original suponía siete semanas para seis subproyectos. En la práctica A, B, D, E y F se terminaron en las primeras dos semanas (15–26/10); el resto del tiempo se fue en estabilizar, conectar con el mundo real y, sobre todo, en **repensar la idea** (29/11).

### Lo que el roadmap original dejaba para «después de la tesis» y qué pasó

| Idea | Estado hoy |
|---|---|
| Outlook Calendar | **Hecho** en H3 y H4 (con Google) |
| Servidor para calendario (Cloud Functions, plan Blaze) | **Descartado como camino.** Se usó conexión directa desde la app y luego un servidor Node en el hosting (N) |
| IA conectada (WhatsApp, objeto físico) | Cambió: la conexión de IA que se hizo es el MCP (O) |
| Resumen diario con puntos de fricción | Parcial: Neka según el momento en el Resumen |
| Sugerencias proactivas de reordenamiento | Parcial: Neka pregunta por lo importante atrasado (H2) |
| Logros por patrones reales | Parcial: racha y logros del polvo estelar |
| Widget del iPhone para hablar con Neka | No empezado |
| MCP | **Hecho** (O). Antes se pensaba como MCP local si sobraba tiempo |

---

## 6. Cinco ideas que cambiaron varias veces

### El puntaje

1. **V1:** puntos al completar; un nivel cada 100 puntos.
2. **E (26/10):** bonus por hacerlo a tiempo, dificultad para lo que no tiene fecha, niveles con curva.
3. **I (29/11):** el autor pide puntaje «sin completado»; la revisión propone medir lo que estudia la tesis (reunir, ubicar en el tiempo y reajustar).
4. **J (1/12):** **polvo estelar**: se gana cuando **llega el día** de la cosa, no al marcarla.
5. **K (2/12):** todo se mide en polvo («Tus días», texto de Neka, editor sin puntaje ni dificultad).

### El Espacio

1. **V1:** mapa de nodos y red de dependencias.
2. **B (17–18/10):** tres vistas: Tiempo, Mesas (falso 3D) y Plano.
3. **H2 (2/11):** solo el círculo del tiempo; el Plano pasa al Calendario y se apaga.
4. **I4 (30/11):** una galaxia, descartada por lejana a la app; un **círculo con centro** que se come las cosas del día.
5. **I4 + J (1–2/12):** centro elegible, cohete de Neka, «sin fecha» como cinturón, selector con zoom, guía de cinco pasos.

### Las conexiones

1. **V1:** nada.
2. **H3 (14–16/11):** Google y Outlook por redirección; el pase vive en el dispositivo y vence.
3. **H4–H5 (16–19/11):** espejo del calendario y correo.
4. **I2 (30/11):** entrar con Google y con Outlook; vincular al conectar.
5. **N (4/12):** servidor de renovación; se mantienen conectadas sin volver a vincular.
6. **O (5–6/12):** el camino inverso: otra IA entra a Nekal.

### Neka

1. **V1:** reconoce frases fijas, sin IA.
2. **D (19–25/10):** IA real que propone y la persona confirma.
3. **H1 (1/11):** no propone cosas que choquen; explica el salto.
4. **H2 (2/11):** pregunta por lo importante atrasado.
5. **H5 (17–19/11):** ayuda con el correo.
6. **N (4/12):** ve los choques ya calculados.

### Los conflictos de sincronización

1. **I1 (29/11):** la hoja mostraba JSON crudo; se reemplaza por palabras.
2. **30/11:** se arregla un caso (dos dispositivos borrando lo mismo en el espejo).
3. **J (1/12):** la revisión final encuentra otro (perfil de amigo y sincronización).
4. **N (4/12):** causa de fondo: enlaces de calendario escritos a la vez por dos dispositivos y logros vistos en dos dispositivos. Comprobado en vivo con la cuenta real del autor.

---

## 7. Lo que se apagó o se dejó de lado

Regla del proyecto: **se oculta con una bandera, no se borra el código.** Todo esto se puede volver a encender.

| Qué | Cuándo se apagó | Cómo |
|---|---|---|
| Mesas 3D (Skia) | 2/11 (H2) | Retirada del acceso |
| El Plano | 2/11 (H2) | `PLANO_ACTIVO = false`; no se veía bien en el iPhone |
| Atrasadas | 29/11 (I1) | `ATRASADAS_ACTIVAS`; criterio del autor: «lo pasado, pasó», como en Google Calendar |
| Mesas, grupos, rutinas y metas | 29/11 (I1) | Banderas en `vistasActivas.ts` |
| Puntaje por marcar hecho | 1/12 (J) | `PUNTAJE_POR_HECHO` apagado |
| Arrastrar fecha en el selector del Espacio | 30/11 (I4) | `ARRASTRAR_FECHA_ACTIVO = false` |
| Amigos | **No se apagó**: la revisión lo proponía, pero el autor pidió conservarlo | — |
| Espacios compartidos (G) | 1/11 | Quedó fuera del alcance |
| Cobro real de planes | 29/11 | La hoja de planes (Gratis y Pro) es solo visual |
| LinkedIn y otras apps | 29/11 | Proyección para la presentación |
| La galaxia (primera versión del Espacio nuevo) | 30/11 | Descartada por demasiado lejana a la app |

---

## 8. Decisiones y comentarios del autor

Frases resumidas de los audios y mensajes (están completas en `L_BITACORA_29NOV_2DIC.md`).

- **29/11.** La app está casi terminada, pero «Revisar» en los conflictos no explicaba nada; el círculo del Espacio decía «General» aunque ya no había grupos; crear una cosa pedía demasiado. Pidió ocultar mesas, grupos, rutinas y metas y conservar amigos.
- **30/11.** Sobre la primera versión del Espacio: «es diferente a lo que estoy viendo en la aplicación… tiene más cosas». Compara siempre con la maqueta.
- **1/12.** La versión de beta le pareció «súper bien, súper bonita»; se la mostró a una compañera y también le gustó. Sobre el polvo estelar: «se las gana nomás, no hay restricción». Pidió fotos de las versiones anteriores del Espacio para la memoria.
- **2/12.** Probó todo en el celular y le gusta mucho; solo faltaba la animación del paso 5 de la guía. Pidió los cinco ajustes. En gamificación: «confío en ti».
- **4/12.** Cuando dije que no podía acceder a su cuenta, me indicó su Chrome abierto con Nekal. Pidió probar todo: resolver todos los conflictos, crear uno nuevo y revisarlo, y asegurar que los logros se guarden siempre bien (reaparecían al reabrir la app).
- **5/12.** «Podemos poner una nueva pill/ventana en las opciones que sea MCP»: dio origen a la corrida O.

**Forma de trabajar acordada.** Habla por audio, así que se aclara la interpretación antes de actuar si algo es ambiguo. Se decide viendo maquetas antes de construir. Commits locales a medida que algo queda listo y beta al día. Documentar todo para la memoria de título y guardar capturas antes de un cambio grande.

---

## 9. Dónde está cada cosa

| Qué buscas | Dónde |
|---|---|
| El roadmap original (15/10) | `DOCUMENTOS/V2/ROADMAP.md` |
| Estado y pendientes al día | `DOCUMENTOS/V2/I_ESTADO_Y_PENDIENTES.md` |
| Bitácora del 29/11 al 2/12 | `DOCUMENTOS/V2/L_BITACORA_29NOV_2DIC.md` |
| Traspaso para otro chat | `DOCUMENTOS/V2/M_TRASPASO_2DIC.md` |
| Hoja de ruta de cierre | `DOCUMENTOS/V2/K_CIERRE_DE_LA_APP.md` |
| La idea nueva y sus 12 pedidos | `DOCUMENTOS/V2/I_REVISION_GENERAL.md` |
| Specs, planes y registros por fase | `DOCUMENTOS/V2/` (A_, B_, D_, E_, F_, H1_–H5_, I1_, I2_, I4_, J_, N_, O_) |
| Conexión permanente (servidor) | `DOCUMENTOS/V2/N_*` y la carpeta `servidor/` |
| Otra IA (MCP) | `DOCUMENTOS/V2/O_*` |
| Hosting y dominios | `DOCUMENTOS/V2/I2_REGISTRO_HOSTING.md` |
| Términos y privacidad | `DOCUMENTOS/V2/I_TERMINOS_Y_PRIVACIDAD.md` y `front/src/utils/legal.ts` |
| Qué revisar al cerrar una corrida | `DOCUMENTOS/V2/RECORDAR_ACTUALIZAR.md` |
| Todas las pantallas en un solo HTML | `DOCUMENTOS/V2/MEGA_MAQUETA/` (la v3 aún no tiene J, K, N ni O) |
| Maquetas por fase | `DOCUMENTOS/V2/*_MAQUETA/` |
| Cómo evolucionó el Espacio (capturas) | `DOCUMENTOS/V2/I4_EVOLUCION_ESPACIO/` |
| Sistema de diseño completo | `SISTEMA_DE_DISENO/` (cambios en `REGISTRO_DE_CAMBIOS.md`) |
| Presentación, láminas, video, memoria y encuesta | `PREPARACION_PRESENTACION_FINAL/` |
| La V0 y la V1 originales | `DOCUMENTOS/V0/` y `DOCUMENTOS/V1/` (históricos, no se sobrescriben) |
| El código | `front/` (app), `servidor/` (renovación y MCP), `back/` (reglas de Firebase), `hosting/` (subida) |
| Respaldo en GitHub | https://github.com/NicolasArancibia/NekalApp (rama `conexion-permanente`) |

---

## 10. Estado hoy y lo que sigue

**Hoy (6/12/2026):**

- El núcleo funcional está completo y probado en beta: Resumen, Calendario, Espacio con su guía y el polvo estelar, Neka y el correo, Perfil con niveles y logros, conexiones permanentes con Google y Outlook, tutorial, términos y la conexión con otra IA.
- El autor ya probó en el iPhone el tutorial, el Espacio y la vinculación; funcionan.
- Todo el trabajo hasta el 4/12 está commiteado y subido a GitHub. La corrida O (MCP) está probada en beta pero aún sin commitear en este repositorio.
- Entrega estimada: ~10 de diciembre.

**Lo que queda por hacer** (sin orden de importancia):

- Probar en el iPhone la última versión: conflicto, logros y choques tras las correcciones del 4/12.
- Probar un logro nuevo de punta a punta; solo está probado con pruebas automáticas.
- Actualizar la mega maqueta (v4) con el polvo estelar, los logros nuevos, los logos de origen, Ajustes reordenado, el aviso de conflicto con nombre y la pantalla de otra IA.
- Juntar la rama de O con la principal.
- Revisión legal externa de términos y privacidad (el texto está completo pero sigue como borrador).
- Prueba con estudiantes y publicación de la encuesta final (las hace el autor).
- Del lado de seguridad, del autor: desactivar el secreto de Google viejo que termina en `y64v` y rotar las claves que aparecieron en una captura del cPanel.
- Menores: el `.htaccess` de beta perdió el bloque de registro de PHP; el aviso de consola `Unexpected text node: .` con cuenta real; revisar las guías de marca de Google y Microsoft por los logos.

**Fuera de la entrega (proyección en la presentación):** cobro real de planes, LinkedIn y otras apps, amigos con la universidad, MCP abierto a cualquier persona, espacios compartidos con amigos.

---

## 11. Anexo: commits por día

| Fecha | Commits | Qué se hizo |
|---|---|---|
| 24/08 | 1 | Primer commit |
| 15/10 | 21 | Respaldo V1, roadmap, **A** completa |
| 16/10 | 2 | A probada y mezclada |
| 17/10 | 14 | **B**: spec, plan, prueba 3D, datos, estructura, acomodos |
| 18/10 | 8 | B: vistas, rutinas, cierre y mezcla |
| 19/10 | 14 | **D**: spec, Gemini, contexto, herramientas, chat |
| 25/10 | 20 | D mezclada; **E**: brainstorming, spec, plan, puntaje, logros |
| 26/10 | 16 | E mezclada; **F** completa y mezclada |
| 1/11 | 12 | **H** diagnóstico y **H1** |
| 2/11 | 20 | App Check; **H2** completa y mezclada |
| 14/11 | 11 | Presentación; **H3** |
| 16/11 | 16 | H3 mezclada; **H4** |
| 17/11 | 11 | H4 mezclada; **H5** |
| 19/11 | 4 | H5 mezclada |
| 24/11 | 1 | Respaldo |
| 29/11 | 1 | **I1** |
| 30/11 | 32 | Tutorial, términos, **I4** (Espacio nuevo), **I2** (hosting) |
| 1/12 | 16 | Unión de ramas; **J** polvo estelar; documentación |
| 2/12 | 8 | Los cinco pedidos; **K** cierre; traspaso |
| 3/12 | 6 | Logo de Nekal en todo; servidor, tareas 1–3 |
| 4/12 | 14 | **N**: servidor, app, correo, conflictos, Neka, documentación |

Los recuentos incluyen commits repetidos entre ramas (por ejemplo, las maquetas del Espacio se trajeron con cherry-pick), por eso algunos días suman más de lo que se hizo en la práctica.

---

*Documento hecho a partir de `DOCUMENTOS/V2/` (roadmap, registros, bitácora, traspasos, estado), `DOCUMENTOS/V1/`, `PREPARACION_PRESENTACION_FINAL/` y el historial de git (248 commits). Si algo no coincide con lo que recuerdas, avísame: las fechas del anteproyecto y la V1 son las que menos evidencia tienen.*
