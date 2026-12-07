# V2/I · Estado y pendientes (actualizado el 2/12/2026)

## Dónde vamos el 2/12: ≈ 90 %

**Es una estimación mía, no una medida.** El núcleo funcional está completo y publicado en beta: Resumen, Calendario, Espacio con su guía y el polvo estelar, Neka y el correo, Perfil con niveles y logros, conexiones con Google y Outlook, entrar con Google, tutorial y términos. Lo que falta son pulidos, cierres y pruebas. Bitácora completa: [L_BITACORA_29NOV_2DIC.md](L_BITACORA_29NOV_2DIC.md).

**Traspaso para otro chat: [M_TRASPASO_2DIC.md](M_TRASPASO_2DIC.md).** Beta se subió el 2/12 con los cinco pedidos (`1f6d8d4`); `www` no.

**Ramas:** `main` = `espacio-galaxia-app` (último commit de código `1f6d8d4`). Nada sin unir. Beta (`beta.nekal.cl`) tiene este build. 498 pruebas pasan.

### Cierre del 2/12 (tarde, tras las pruebas del autor en beta)
- Guía desde Ajustes lleva al Espacio; animación del paso 5 más rápida y un «+3» por cosa hacia la pastilla.
- Tareas propias del Calendario con el logo de Nekal (sin círculo); los eventos propios nunca quedan atrasados.
- Ajustes reordenado con selector de hora y número de versión; términos y «Conecta tus cuentas» al día.
- Logros con id nuevo (`comidas-N`, `primera-cuenta`) y reglas de Firestore publicadas. «Borrar mi cuenta» sigue en pausa; `www` no se tocó. 499 pruebas pasan.

### Los cinco pedidos del 2/12: hechos en `main`, sin probar en el iPhone del autor

Pruebas: 498 pasan, typecheck y build web limpios. No se pudo probar en el navegador en `127.0.0.1`: el navegador integrado no abrió esa dirección, así que queda la prueba manual.

1. **Logos de origen** en Calendario, Agenda y Resumen en lugar del ícono de calendario, para lo que viene de Google u Outlook (lo tuyo conserva su círculo de hecho); también en «Lo siguiente».
2. **Subir la barra de pestañas** en iPhone: choca con el gesto de cerrar la app.
3. **Mantener apretado un punto del Espacio** abre la **descripción de esa tarea** (hoy abre el menú de juntar en rutina, sacar del grupo o mover de mesa, que ya no sirve).
4. **Animación del paso 5 de la guía:** el centro se come lo que llega hoy y sale el «+3» y el puntaje.
5. **Gamificación, pulido** (el autor confía en mi criterio): «Tus días» medido en polvo, el texto de Neka («Sumaste N puntos»), los controles del editor que ya no hacen nada y los logros con nombre cambiado.

### En pausa por pedido del autor

- **«Borrar mi cuenta»: no hacer nada hasta hablarlo.** El autor no lo entiende bien y teme que signifique que su aplicación deje de funcionar. Explicarle con calma qué borra y qué no antes de proponer nada.

### Lo que queda del cierre (ver `K_CIERRE_DE_LA_APP.md`)

- Ajustes reordenado, selector de hora y número de versión.
- Textos y documentos al día: términos (vinculación), paso «Conecta tus cuentas» del tutorial, mega maqueta.
- Probar en el iPhone y con estudiantes (lo hace el autor); publicar en `www` solo cuando el autor lo pida; MCP local si sobra tiempo.

---

## Actualización del 7/12 (léela primero)

- **Lista de 11 puntos** (corrida P, `P_REGISTRO_AJUSTES_ENCUESTA.md`): hecha. Canvas avisos cuentan como universidad; gris de contraste; rombo urgente; tope de polvo (10 cosas/día); racha por días abiertos con escudo semanal; «Deshacer» en planes de Neka; vista «Libre». Sin cambio: atrasadas (en Google/Outlook nadie marca hecho) y borrar cuenta («todavía no»).
- **Canvas por enlace de calendario:** subido y probado. Servidor en cPanel (`nekal-api`, reiniciado); beta compilada con la dirección de la API. Probado con la cuenta de la autora: guardar, leer y ver el evento en la agenda como «Canvas». Solo lectura, cifrado en el servidor, quitable.
- **Pendiente de Canvas y del diseño:** mega maqueta v4 (pantalla de Canvas y birrete); `SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md` (tiene cambios de otra sesión).
- **Pendiente técnico:** `front/.env.local` sin `EXPO_PUBLIC_API_URL`. `www` no se tocó.
- **Del usuario:** Gemini a cuota paga y cambiar las claves expuestas.

## Actualización del 1/12 (léela primero; lo de abajo es del 30/11)

**Ramas.** `claude/espacio-ajustes` ya está unida en `espacio-galaxia-app` (commit `0034880`) y el cohete sin fondo quedó en `b4ff278`. `main` sigue en `69a06fb`: **falta mezclar `espacio-galaxia-app` en `main`**. La maqueta 11 quedó fuera del commit (el escáner de secretos la marcó por una fuente de íconos incrustada) y vive solo en `claude/espacio-ajustes`. Beta (`beta.nekal.cl`) tiene el build de `b4ff278`; `www` va atrás.

**Verificado en el navegador (1/12, modo invitado, ancho de celular):** el tutorial de 6 pasos funciona de punta a punta, con el foco que se desliza con resorte (`motion.gentle`); en el paso «Tu Espacio» el «Siguiente» abre la **guía del Espacio** (4 pasos, con elección de centro), y al terminarla el tutorial sigue en el paso de IA, Perfil, Ajustes y «Todo listo». Diferencia chica con la maqueta: el atenuado de la guía cambia **de golpe**, sin la transición de 0,4 s de la maqueta. Los textos de Resumen y Perfil siguen con el puntaje viejo («suma puntos y sube tu nivel»).

**Documentación para la memoria:** `DOCUMENTOS/V2/I4_EVOLUCION_ESPACIO/` (8 capturas de las etapas del Espacio, línea de tiempo con commits y fechas, decisiones y cómo reconstruir cualquier versión).

### Qué falta para completar la app (las corridas de `I_REVISION_GENERAL.md` §7)

| Corrida | Estado | Lo que falta |
|---|---|---|
| 1 · Simple y estable | Casi | El aviso «.» de consola (no encontrado); causa de fondo de los conflictos (se arregló un caso) |
| 2 · Dominio y legal | Casi | **Borrar mi cuenta** (no existe; lo exige la ley); número de versión y fecha; términos: explicar que conectar una cuenta puede convertirla en forma de entrar; revisión legal |
| 3 · Primer uso | Casi | **Ajustes reordenado** (jornada con selectores de hora, «Avanzado» plegado, Ayuda, Legal); paso «Conecta tus cuentas» por la vinculación |
| 4 · Galaxia y puntaje | **Hecho** (1/12) | Polvo estelar, niveles y logros rehechos, pastilla y guía (`J_REGISTRO_IMPLEMENTACION.md`). Queda: probar en iPhone, la chispa y el sonido del «ting» (opcionales) y, en Perfil, la galaxia en pequeño en vez de «Tus mesas» |
| 5 · MCP local | No empezada | Que Claude Desktop lea la semana y proponga cambios; si no alcanza, queda como proyección |
| Fuera | — | Cobro real, LinkedIn, amigos con la U |

También falta, fuera de las corridas: probar en **iPhone**, la **prueba con estudiantes** (la hace el autor), actualizar la **mega maqueta**, y revisar las **marcas** de Google y Microsoft por los logos.

**En espera por pedido de la persona (1/12):** lo de la UDD y la conexión permanente. **No mencionarlo como pendiente cuando se pregunte qué falta**; ella avisa cuando haya novedades. Detalle en `I2_REGISTRO_HOSTING.md`.

Resumen de dónde está todo después de tres líneas de trabajo en paralelo: este chat (la fase I), la sesión de hosting (I2) y la sesión de renovación del Espacio (I4). Entrega de la tesis: ~10 de diciembre de 2026.

Lo que dicen las otras sesiones sobre sus pruebas (439 y 460 pruebas) lo reportaron ellas; **nadie ha probado todavía la rama unida**.

## 1. Ramas: dónde está cada cosa

| Rama | Último commit | Qué tiene | Está en `main` |
|---|---|---|---|
| `main` | `69a06fb` | Las maquetas del Espacio (por cherry-pick) y todo lo anterior | — |
| `espacio-galaxia-app` | `b22d7ad` | Lo de `main` + Espacio parte 1 y 2 (círculo, centro, partículas, intro) + **hosting e inicio de sesión (I2)** | No |
| `claude/espacio-ajustes` | `12823a4` | Sale de `espacio-galaxia-app` en `d12f52b` (**no** trae el hosting) + 9 commits del Espacio nuevo (ver 3) | No |
| `claude/espacio-galaxia-d8c3e5` | `2117989` | Solo las maquetas, en **otra historia**. **No mezclar** con `main`: ya se trajo lo útil por cherry-pick | No |

Las dos ramas vivas salen del mismo punto (`d12f52b`), una con el hosting y otra con el Espacio nuevo. Probé la unión sin tocar nada: **un solo choque, trivial** (`SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md`, las dos agregaron entradas arriba). El código no se pisa.

### Lo publicado no es `main`
`www.nekal.cl` y `beta.nekal.cl` se subieron con `hosting/subir.py`, que compila la carpeta con la rama que esté puesta. Hoy esa carpeta está en `espacio-galaxia-app`, así que **lo publicado ya trae el Espacio nuevo (parte 1 y 2), sin probar en el iPhone**. `www` va una versión atrás de `beta` (le falta vincular al conectar). Detalle en `I2_REGISTRO_HOSTING.md`.

## 2. Cómo juntarlo (recomendado: aquí, en este chat)

Es mejor juntarlo aquí y no en una de las sesiones, porque las dos terminaron, comparten archivos (`run.cjs`, los registros) y `subir.py` compila esta carpeta: el resultado final tiene que quedar aquí de todos modos.

1. Mezclar `claude/espacio-ajustes` en `espacio-galaxia-app`. Resolver el choque del registro dejando las dos entradas.
2. Correr `npm test`, `npm run typecheck` y `npm --prefix front run build:web` sobre la unión.
3. Mirar el Espacio en el navegador (Hoy, Semana, Todo, intro, Ajustes).
4. Mezclar `espacio-galaxia-app` en `main` (avanza sin choques: `main` ya está dentro).
5. Subir primero a `beta`; a `www` solo cuando se pida.

**Esperando:** la persona está probando y avisa. No se mezcla nada hasta entonces.

## 3. Qué hizo cada sesión

### Este chat
- **I1 (simple y estable):** sin mesas, grupos ni atrasadas (flags), «Nuevo» corto, hoja de conflictos legible, planes Gratis/Pro de muestra, barra de pestañas con nombre.
- **Tutorial** de primer uso y botón «Ver tutorial»; **términos y privacidad** (borrador); recordatorio de qué actualizar (`RECORDAR_ACTUALIZAR.md`).
- **Conflictos:** se arregló una causa (dos dispositivos que borran lo mismo al sincronizar el espejo).
- **Espacio parte 1 y 2** desde la maqueta 10: anillos, leyenda, centro elegible, partículas, cohete e intro.

### Hosting (I2, `b22d7ad`)
- `nekal.cl` y `www` publicados; `beta.nekal.cl` con ícono propio; comando `python hosting/subir.py beta|www` (FTPS).
- «Entrar con Google» y «Entrar con Outlook», «Formas de entrar» en Ajustes, vincular al conectar un calendario.
- Páginas públicas de términos y privacidad; Google «En producción» (sin verificar, tope de 100 usuarios).
- **En espera:** aprobación de la UDD para Outlook, conexión permanente, Blaze.

### Renovación del Espacio (I4, `claude/espacio-ajustes`)
- Selector de tiempo con zoom y escala progresiva; «sin fecha» como cinturón que gira; transiciones; centro animado; burbujas «+N» sobre su anillo.
- **Logos** de Google, Outlook y Nekal en lugar de las letras (esto reemplaza lo que dice `I4_REGISTRO_IMPLEMENTACION.md` en `espacio-galaxia-app`).
- La guía del Espacio pasa a ser parte del tutorial; el círculo se ve aunque no haya cosas; arrastrar fecha apagado con `ARRASTRAR_FECHA_ACTIVO = false`.

## 4. Pendientes

### Antes de mostrar la app a otras personas
1. **Probar en el iPhone** todo lo del Espacio (cinturón girando, transiciones, partículas, barra de abajo). Nada se ha visto fuera del navegador.
2. **Revisar las guías de marca** de Google y Microsoft antes de publicar los logos.
3. **Probar «vincular al conectar»** con Google y con Outlook (no se probó de punta a punta) y mostrar el resultado en pantalla (`avisoVinculo` existe y nadie lo usa).
4. **Decidir** si la renovación silenciosa de Google debe preguntar antes de vincular.
5. ~~En la cuenta principal de beta apareció «Hay cambios en conflicto. Revisar»~~ **Resuelto el 4/12 (V2/N):** eran enlaces de calendario que dos dispositivos escribían a la vez, y los logros vistos igual. Ver `N_REGISTRO_IMPLEMENTACION.md`. Falta confirmarlo en el iPhone.

### Decisiones de la persona
- **Polvo estelar:** dónde se guarda cuánto polvo hay y qué ya se «comió» (nube o solo el dispositivo) y cómo se rehace el puntaje. De ahí cuelgan: la pastilla del contador, el «ting», que el centro se coma lo que llega a su día, el paso 5 de la intro y los logros rehechos.
- Si la unión de ramas se hace ya o después de las pruebas en iPhone.
- Cuándo subir `www` (hoy va una versión atrás de `beta`).

### Textos y documentos que se quedan atrás (`RECORDAR_ACTUALIZAR.md`)
- **Términos y privacidad:** explicar que conectar una cuenta puede convertirla en forma de entrar. Siguen marcados como borrador, sin revisión legal; dudas legales abiertas en `I_TERMINOS_Y_PRIVACIDAD.md`.
- **Tutorial:** el paso «Conecta tus cuentas» por la vinculación; los pasos Resumen y Perfil siguen con el puntaje viejo.
- **Mega maqueta:** botones «Entrar con Google/Outlook», ojo de contraseña, «Formas de entrar», y todo el Espacio nuevo. No se toca hasta el cierre.

### Técnicos menores
- Aviso de consola `Unexpected text node: .` al cargar con una cuenta real: no es del círculo; no se encontró el origen. En iPhone podría romper una pantalla.
- La clave secreta de Microsoft vence (revisar fecha en Entra): si vence, «Entrar con Outlook» deja de andar.
- `https://nekal.cl` no redirige a `www`; compartir siempre `https://www.nekal.cl`.
- Carpetas sin commitear que no son de la app: `NeKal/` y `PREPARACION_PRESENTACION_FINAL/06_INVESTIGACION_NEKAL/`.

### Resuelto el 3/12
- Vincular con Google y Outlook, y el tutorial y el Espacio en el iPhone: la autora los probó y funcionan. Falta solo conectar las cuentas de la universidad (esperan la aprobación de Microsoft).
- `avisoVinculo` quitado; la renovación silenciosa de Google ya no vincula; los pases de Google vencidos se renuevan solos al abrir la app.

### Para después (anotado, no bloquea la app)
- **MCP remoto en el hosting.** El cPanel de `nekal.cl` ofrece «Setup Node.js App» (Node 20.20.2) y acceso SSH; se revisó el 3/12. Hoy no hay ninguna app Node creada. Si se hace: dirección propia (`mcp.nekal.cl`), login por usuario con los tokens de Firebase Auth, credencial de Firebase solo como variable de entorno del servidor, y revisar si Firestore necesita Blaze. Antes de eso, el MCP local (corrida 5) es lo que sirve para probar.
- En el cPanel, el primer dominio del desplegable es `comercialneo.cl`, no `nekal.cl`: elegir el correcto al crear cualquier app.

## 5. Para cerrar cualquier corrida
Recorrer `RECORDAR_ACTUALIZAR.md` y anotar en el registro de la corrida qué se actualizó (o «no aplica»).

## Para otro chat (3/12, la autora lo pasa aparte)
- Sesión que se mantiene iniciada y conexiones que se renuevan solas (Google y Outlook) usando el servidor Node del hosting (cPanel «Setup Node.js App», Node 20). Sin volver a vincular cada vez.
- Servidor MCP remoto, para el final.

- **Mega maqueta (cierre):** no tocar `mega-maqueta-v3.html`; duplicarla como `mega-maqueta-v4.html` y actualizar la copia.
- **Revisión legal de términos y privacidad:** queda como externa; el texto está completo y sigue marcado como borrador.
