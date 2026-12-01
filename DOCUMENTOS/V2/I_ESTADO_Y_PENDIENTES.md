# V2/I · Estado y pendientes (30/11/2026)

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
5. En la cuenta principal de beta apareció «Hay cambios en conflicto. Revisar»; no se investigó.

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

## 5. Para cerrar cualquier corrida
Recorrer `RECORDAR_ACTUALIZAR.md` y anotar en el registro de la corrida qué se actualizó (o «no aplica»).
