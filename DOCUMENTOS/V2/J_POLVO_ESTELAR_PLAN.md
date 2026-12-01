# Polvo estelar · Plan de implementación

> **Para quien lo ejecute:** usar `superpowers:executing-plans` (en esta sesión) o `superpowers:subagent-driven-development`. Los pasos llevan casillas (`- [ ]`). Pruebas primero (`superpowers:test-driven-development`).

**Meta:** que el puntaje sea polvo estelar: 3 por cada cosa con fecha cuando llega su día, sin hacer nada, con niveles, racha y logros calculados sobre ese polvo.

**Arquitectura:** una regla pura nueva (`utils/progreso/polvo.ts`) que decide qué cosas deben pagar polvo y las anota en el registro `rewards` que ya existe (misma tabla, misma sincronización, sin cambiar las reglas de Firestore). Un hook la dispara al abrir la app, al cambiar el día o al llegar datos nuevos. Las pantallas leen el total de polvo en lugar de los puntos por «hecho».

**Tecnología:** TypeScript, runner de pruebas propio (`npm test`), React Native Web. Sin librerías nuevas.

**Especificación:** `DOCUMENTOS/V2/J_POLVO_ESTELAR_SPEC.md` (aprobada el 1/12/2026).

## Restricciones globales

- **No cambiar `back/firestore.rules`.** La lista `logroIds()` solo acepta estos 25 ids: `racha-3`, `racha-7`, `racha-14`, `racha-30`, `racha-60`, `racha-100`, `semana-perfecta`, `listas-10`, `listas-50`, `listas-100`, `listas-250`, `listas-500`, `listas-1000`, `nivel-5`, `nivel-10`, `nivel-15`, `nivel-20`, `primera-cosa`, `primera-mesa`, `primera-rutina`, `primera-meta`, `primer-dia-100`, `primer-audio`, `primer-plan`, `primer-amigo`. El catálogo nuevo **solo puede usar ids de esta lista**.
- Polvo por cosa: `POLVO_POR_COSA = 3`. Niveles: `puntosParaNivel(n) = 30 · n · (n − 1)`.
- Empezar de cero: el polvo cuenta desde `INICIO_POLVO = "2026-12-02"`; los puntos viejos no suman.
- Sin colores ni tamaños sueltos (`tests/styles.cjs`); texto con `Txt`; íconos Ionicons.
- No borrar código de puntaje viejo: se deja sin usar, detrás de `PUNTAJE_POR_HECHO = false`.
- Git solo local. No `npm run deploy`. Sin cambios en reglas de Firestore sin permiso.
- Español de Chile, sin la palabra «completado» en textos nuevos.

## Foco de revisión (lo que la especificación no dice y puede fallar)

1. **Eventos de día completo** (feriados, viajes): **no dan polvo** (`origen.diaCompleto`). Decisión por defecto, para que un feriado no sume.
2. **Medianoche y zona horaria:** el «día» es el día local (`localDay`), no UTC. Una cosa de las 23:50 llega ese mismo día.
3. **Dos dispositivos pagando a la vez:** misma clave `${id}:polvo` y mismo valor; al sincronizar no se duplica ni aparece conflicto.
4. **Importar eventos pasados** (espejo de calendarios): una cosa creada **después** de su día no paga (el polvo es por lo que llega a su día mientras la tienes).
5. **Antes de la primera sincronización con la nube:** no pagar mientras `esperandoNube(estadoNube)`; un dispositivo nuevo tiene datos locales vacíos o viejos.

Cada línea tiene su prueba en la tarea que la posee.

---

### Tarea 1: Dejar de pagar por «hecho»

**Archivos:**
- Modificar: `front/src/utils/vistasActivas.ts`, `front/src/utils/model.ts` (`saveItem`)
- Prueba: `front/tests/polvo.cjs` (nuevo, ver tarea 2), `front/tests/run.cjs`

**Interfaces:**
- Produce: `PUNTAJE_POR_HECHO: boolean` (= `false`) en `vistasActivas.ts`; `saveItem(data, draft, now?, pagarPorHecho = PUNTAJE_POR_HECHO): AppData`.

- [ ] **Paso 1: Prueba que falla.** En `tests/polvo.cjs`: `saveItem: completar una cosa no paga con pagarPorHecho=false` (completar una tarea con `saveItem(d, {...t, status:"completado"}, now, false)` deja `d.rewards` igual) y `saveItem: con pagarPorHecho=true paga como antes` (la misma llamada con `true` agrega una recompensa de `pointsFor`).
- [ ] **Paso 2:** correr `npm test`; falla (cuarto parámetro inexistente).
- [ ] **Paso 3:** agregar el cuarto parámetro y devolver `{ ...data, items }` sin tocar `rewards` cuando es `false`. Agregar `PUNTAJE_POR_HECHO = false` con su comentario.
- [ ] **Paso 4:** en `tests/run.cjs`, después de compilar, reescribir `.test-build/vistasActivas.js` con `PUNTAJE_POR_HECHO = true`, igual que se hace con `ATRASADAS_ACTIVAS`, para que las pruebas viejas de puntaje sigan ejercitando esa lógica. Esperado: todas pasan.
- [ ] **Paso 5:** commit `Polvo: el puntaje por hecho queda apagado con un flag`.

### Tarea 2: La regla del polvo

**Archivos:**
- Crear: `front/src/utils/progreso/polvo.ts`
- Prueba: `front/tests/polvo.cjs` (registrar en `run.cjs`: compilar `src/utils/progreso/polvo.ts` y `require("./polvo.cjs")`)

**Interfaces:**
- Consume: `AppData`, `Item`, `activeItems`, `passive`, `localDay` de `model.ts`; `fechaDe`, `diasHasta` de `espacio.ts`.
- Produce, en `polvo.ts`:
  - `POLVO_POR_COSA = 3`, `INICIO_POLVO = "2026-12-02"`, `RAZON_POLVO = "Polvo estelar"`.
  - `pendientesDePolvo(d: AppData, now: number): Item[]` — cosas que deben pagar hoy.
  - `ganarPolvo(d: AppData, now: number): AppData` — agrega una recompensa `{ key: \`${id}:polvo\`, itemId: id, points: 3, at: ISO de now, reason: RAZON_POLVO }` por cada pendiente; devuelve el **mismo objeto** `d` si no hay ninguna.
  - `totalPolvo(d: AppData): number` — suma de recompensas cuya `key` termina en `:polvo`.

Una cosa paga si: no está borrada ni es pasiva (nota o idea); tiene fecha (`scheduledAt` o `dueAt`); `origen?.diaCompleto` no es `true`; su día local ya llegó (`diasHasta(fecha, now) <= 0`); su día local es `>= INICIO_POLVO` **y** `>=` el día local de `createdAt`; y no tiene ya su recompensa `:polvo`.

- [ ] **Paso 1: Pruebas que fallan** (cada una con fechas fijas locales):
  - `polvo: una cosa con fecha que llegó paga 3, una sola vez` (llamar `ganarPolvo` dos veces: `totalPolvo` = 3).
  - `polvo: sin fecha, nota e idea no pagan`.
  - `polvo: un evento externo paga 3` (`origen.creadoEn = "fuera"`); `polvo: un evento de día completo no paga` (foco 1).
  - `polvo: marcar hecho no cambia nada` (mismo total con `status` pendiente o completado).
  - `polvo: una cosa creada después de su día no paga` (foco 4) y `polvo: antes de INICIO_POLVO no paga`.
  - `polvo: el día es el día local` (cosa a las 23:50 de hoy paga hoy; la de las 00:10 de mañana no) (foco 2).
  - `polvo: si se borra antes de llegar no paga; si se borra después, el polvo se queda`.
  - `polvo: cambiar la fecha después de pagar no paga otra vez`.
  - `polvo: ganarPolvo devuelve el mismo objeto si no hay nada nuevo`.
  - `polvo: dos dispositivos que pagan lo mismo no chocan` (foco 3): `mergeOperation` de `syncModel` con el registro `rewards/<id>` de cada lado da `conflicts` vacío y un solo `:polvo`.
- [ ] **Paso 2:** correr `npm test`; fallan (módulo inexistente).
- [ ] **Paso 3:** implementar las tres funciones y las constantes en `polvo.ts`.
- [ ] **Paso 4:** `npm test`; pasan.
- [ ] **Paso 5:** commit `Polvo: regla pura de polvo estelar con pruebas`.

### Tarea 3: Niveles con K = 30

**Archivos:**
- Modificar: `front/src/utils/progreso/nivel.ts`; `front/tests/progreso.cjs` (pruebas de nivel)

**Interfaces:**
- Produce: `puntosParaNivel(n) = 30 * n * (n - 1)`; `nivelDe(puntos)` con la estimación inicial `Math.floor((1 + Math.sqrt(1 + puntos / 7.5)) / 2)` (se mantiene la corrección con la curva exacta).

- [ ] **Paso 1:** actualizar en `tests/progreso.cjs` los valores esperados: nivel 2 = 60, nivel 3 = 180, nivel 5 = 600, nivel 10 = 2.700; `nivelDe(59).nivel = 1`, `nivelDe(60).nivel = 2`; `avance` entre niveles. Correr: fallan.
- [ ] **Paso 2:** cambiar `50` por `30` y `12.5` por `7.5` en `nivel.ts` (con el comentario del spec V2/J).
- [ ] **Paso 3:** `npm test`; pasan. Commit `Polvo: niveles con K = 30`.

### Tarea 4: Racha, polvo de la semana y logros

**Archivos:**
- Modificar: `front/src/utils/progreso/polvo.ts` (racha y semana), `front/src/utils/progreso/logros.ts`
- Prueba: `front/tests/polvo.cjs`, `front/tests/progreso.cjs`

**Interfaces:**
- Consume: `Rachas` (`{ racha, record, hoySuma }`) de `dias.ts`.
- Produce, en `polvo.ts`: `rachaDePolvo(d: AppData, now: number): Rachas` (días locales seguidos con al menos una recompensa `:polvo` cuyo `at` cae ese día; hoy sin polvo no corta la racha, igual que en `rachas`); `polvoSemana(d: AppData, now: number): number` (polvo desde el lunes local).
- Produce, en `logros.ts`: `Hechos` pasa a `{ record, cosasComidas, cuentas, puntos, nivel, audio, plan, amigos }`; `hechosDe(d, now, amigos): Hechos` usa `rachaDePolvo`, `cosasComidas` = recompensas `:polvo`, `cuentas = d.conexiones.cuentas.length`, `puntos = totalPolvo(d)`.

Catálogo nuevo (20 ids, todos de la lista permitida):
- `racha-3…100` («Racha de N días»: «El centro se comió algo N días seguidos.»).
- `listas-10…1000` → «El centro se comió N cosas» (`cosasComidas >= n`).
- `nivel-5…20` (sin cambios de texto).
- `primera-cosa` → «Primera cosa que se comió el centro» (`cosasComidas >= 1`).
- `primera-mesa` → «Primera cuenta conectada» (`cuentas >= 1`; ícono `link-outline`).
- `primer-audio`, `primer-plan`, `primer-amigo` (sin cambios).
- **Salen del catálogo:** `semana-perfecta`, `primera-rutina`, `primera-meta`, `primer-dia-100`.

- [ ] **Paso 1: Pruebas que fallan:** `polvo: la racha cuenta días seguidos con polvo y hoy sin polvo no la corta`; `polvo: el record guarda la mejor racha`; `polvo: polvoSemana suma desde el lunes`; `logros: el catálogo tiene 20 ids y todos están en la lista permitida` (copiar la lista de las restricciones al test); `logros: cada logro se cumple con su condición` (racha, cosas comidas 10, nivel 5, primera cuenta); `logros: un logro viejo ya visto con id fuera del catálogo no rompe el perfil ni la cola` (`paraPerfil`, `siguiente`, `desbloqueados` con `d.logros` que incluye `primera-meta`). Retirar de `progreso.cjs` las pruebas de lo que sale (semana perfecta, día al 100 %, mesas, rutinas, metas).
- [ ] **Paso 2:** correr; fallan.
- [ ] **Paso 3:** implementar `rachaDePolvo`, `polvoSemana`, el tipo `Hechos`, `hechosDe`, `cumple`, `avance` y el catálogo. Mantener `LOGRO_IDS` derivado del catálogo.
- [ ] **Paso 4:** `npm test` y `npm run typecheck`; los errores de tipos de pantallas que leen `Hechos` se arreglan en la tarea 5.
- [ ] **Paso 5:** commit `Polvo: racha, semana y catálogo de logros nuevo`.

### Tarea 5: Pantallas y tarjeta de amigos leen el polvo

**Archivos:**
- Modificar: `front/src/utils/useProgreso.ts`, `front/src/utils/amigos/tarjeta.ts`, y lo que el typecheck marque de `pages/Perfil.tsx`, `pages/Resumen.tsx`, `components/ui/progreso/*`, `components/ui/amigos/PerfilAmigo.tsx`, `components/ui/espacio/FichaPlano.tsx`
- Prueba: `front/tests/amigos.cjs` (tarjeta)

**Interfaces:**
- Consume: `totalPolvo`, `polvoSemana`, `rachaDePolvo`.
- Produce: `Progreso.puntos = totalPolvo(data)`, `Progreso.rachas = rachaDePolvo(data, now)`, `Progreso.puntosSemana = polvoSemana(data, now)`; la tarjeta pública usa `totalPolvo(d)` para `puntos`.

- [ ] **Paso 1:** en `tests/amigos.cjs`, prueba `tarjeta: los puntos son el polvo, no los puntos viejos` (datos con una recompensa vieja de 50 y una `:polvo` de 3 dan `puntos = 3`). Correr: falla.
- [ ] **Paso 2:** cambiar `useProgreso` y `tarjeta.ts`; arreglar los errores de tipos de pantallas. El heatmap «Tus días» (`semanas12`, `historial`) **no cambia**.
- [ ] **Paso 3:** `npm test` y `npm run typecheck` limpios. Commit `Polvo: pantallas y tarjeta de amigos usan el polvo`.

### Tarea 6: Disparar el polvo y mostrarlo

**Archivos:**
- Crear: `front/src/utils/usePolvo.ts`, `front/src/components/ui/espacio/PolvoPastilla.tsx`
- Modificar: `front/src/navigation/TabNavigator.tsx` (montar el hook), `front/src/pages/EspacioTrabajo.tsx` (pastilla en `ScreenHeader right`)
- Prueba: `front/tests/polvo.cjs` (la condición pura)

**Interfaces:**
- Produce, en `polvo.ts`: `puedeGanarPolvo(estadoNube: string, ready: boolean): boolean` = `ready && !esperandoNube(estadoNube)` (foco 5).
- Produce: `usePolvo(): void` — cuando `puedeGanarPolvo` y `pendientesDePolvo(data, now).length > 0`, llama `change((d) => ganarPolvo(d, Date.now()))`. Se vuelve a evaluar al cambiar `hoy` (de `useNow`), `data.items` y el estado de la nube.
- Produce: `PolvoPastilla({ polvo: number, onPress: () => void })`: pastilla con ícono `planet-outline`, el número, y un «+N» que sube y se desvanece cuando `polvo` aumenta (respeta `useReducedMotion`). Al tocarla, texto «Polvo estelar: se gana cuando el centro se come lo que llega a su día».

- [ ] **Paso 1: Prueba que falla:** `polvo: no se paga mientras se espera a la nube` (`puedeGanarPolvo("Conectando", true)` y `("Sincronizando", true)` son `false`; `("Al día", true)` es `true`; `ready=false` es `false`).
- [ ] **Paso 2:** implementar `puedeGanarPolvo`, `usePolvo`, `PolvoPastilla`; montar y mostrar. Usar solo tokens del tema.
- [ ] **Paso 3:** verificar en el navegador (`nekal-web`, invitado, `nekalConexiones("eventos")`): aparece la pastilla con el total; una cosa de hoy suma 3 una sola vez y al recargar no suma otra vez; sin errores en consola.
- [ ] **Paso 4:** commit `Polvo: se gana al llegar el día y se ve en el Espacio`.

### Tarea 7: Textos, guía y documentación

**Archivos:**
- Modificar: `front/src/pages/Resumen.tsx`, `front/src/pages/Perfil.tsx`, `front/src/pages/Ajustes.tsx`, `front/src/utils/tutorial.ts` (pasos Resumen y Perfil), `front/src/utils/introEspacio.ts`
- Pruebas: `front/tests/introEspacio.cjs`, `front/tests/tutorial.cjs`
- Docs: `DOCUMENTOS/V2/RECORDAR_ACTUALIZAR.md`, `DOCUMENTOS/V2/I4_REGISTRO_IMPLEMENTACION.md`, `DOCUMENTOS/V2/I_ESTADO_Y_PENDIENTES.md`, `SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md`

- [ ] **Paso 1:** `PASOS_INTRO` suma el quinto paso `id: "polvo"`, título «Llega su día y se lo come», texto «Cuando llega el día de algo, el centro se lo come y ganas polvo estelar.», `foco: ["todo"]`. En `tests/introEspacio.cjs` quitar `polvo` del filtro de palabras prohibidas y agregar `intro del Espacio: el último paso explica el polvo`. En `tests/tutorial.cjs`, ajustar lo que verifique los textos de Resumen y Perfil. Correr: falla.
- [ ] **Paso 2:** cambiar textos: Resumen y Perfil dicen «polvo» en lugar de «pts»; Ajustes → «¿Qué es el polvo estelar?» con la explicación de la especificación; tutorial Resumen («Cada cosa que llega a su día suma polvo estelar») y Perfil («Tu polvo sube tu nivel y desbloquea logros»); sin «completado».
- [ ] **Paso 3:** actualizar los registros: qué cambió, la regla de logros reusando ids, el pendiente de revisar en iPhone, y marcar el tutorial, Ajustes y la guía como al día en `RECORDAR_ACTUALIZAR.md`. Marcar `J_POLVO_ESTELAR_SPEC.md` como implementada.
- [ ] **Paso 4:** `npm test`, `npm run typecheck` y `npm --prefix front run build:web` limpios.
- [ ] **Paso 5:** commit `Polvo: textos, guía y registros al día`.

---

## Revisión final del plan

- **Cobertura de la especificación:** reglas (tarea 2), niveles (3), logros y racha (4), pantallas y amigos (5), pastilla y ting (6), textos y ayuda (7), historial de cero (`INICIO_POLVO` y `totalPolvo` por clave), sin cambio de reglas de Firestore (restricción global).
- **Tipos consistentes:** `Hechos` se define en la tarea 4 y se consume en la 5; `Rachas` viene de `dias.ts`; `totalPolvo` y `ganarPolvo` solo viven en `polvo.ts`.
- **Fuera de este plan:** el heatmap «Tus días» y «Hoy: N de M listo» no cambian; la chispa que vuela al centro y un sonido del «ting» quedan como mejora opcional.
