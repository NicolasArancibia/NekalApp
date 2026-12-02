# M · Traspaso del 2/12/2026 (para el próximo chat)

Lee esto primero. Es el resumen de todo lo hecho entre el 29/11 y el 2/12, lo que falta, lo que el autor pidió o comentó, y mis notas. Detalle día por día: [L_BITACORA_29NOV_2DIC.md](L_BITACORA_29NOV_2DIC.md). Estado y pendientes: [I_ESTADO_Y_PENDIENTES.md](I_ESTADO_Y_PENDIENTES.md). Hoja de ruta de cierre: [K_CIERRE_DE_LA_APP.md](K_CIERRE_DE_LA_APP.md).

## 1. Qué es Nekal

Tesis de título (entrega ≈ 10/12/2026). Ayuda a universitarios a **reunir** su correo y sus calendarios, **comprender** lo que tienen y **reajustar** el plan. Stack: Expo 57, React Native Web, Firebase. App web instalable en `nekal.cl`, `www.nekal.cl` y `beta.nekal.cl`. Estado estimado: **≈ 90 %** (estimación mía, no una medida).

## 2. Dónde está todo (2/12, noche)

- Rama `main` (= `espacio-galaxia-app`), último commit de código `1f6d8d4`. Nada sin unir. Git solo local.
- **Beta (`beta.nekal.cl`) tiene este build** (subido el 2/12, responde 200). **`www` NO**: solo sube cuando el autor lo pida.
- 498 pruebas pasan (`npm test`), typecheck y build web limpios.
- Archivos sin seguimiento que NO son de este trabajo y no se commitean sin preguntar: `NeKal/`, `PREPARACION_PRESENTACION_FINAL/06_INVESTIGACION_NEKAL/`, `SISTEMA_DE_DISENO/assets/neka-poses/Neka_Cohete.webp`, `DOCUMENTOS/V2/I4_MAQUETA/11-selector-y-sin-fecha.html` (esta última la bloquea el escáner de secretos por una fuente en base64; no saltarse el escáner).

## 3. Lo que se hizo (resumen)

1. **Simplificación (I1, 29/11):** Nuevo con cuatro opciones (Tarea, Evento, Entrega, Nota), mesas, grupos, rutinas y metas ocultos con flags (no se borró código), hoja de conflictos en palabras, barra de pestañas solo con íconos.
2. **Tutorial, términos y privacidad** (borrador, con dudas legales anotadas) y `RECORDAR_ACTUALIZAR.md`.
3. **Espacio nuevo (30/11–1/12):** círculo del tiempo con centro elegible (agujero negro o esfera), anillos, partículas, cohete de Neka, cinturón de «sin fecha», selector con zoom y logos de Google, Outlook y Nekal, guía de cinco pasos. Maquetas en `I4_MAQUETA/`, evolución con capturas en `I4_EVOLUCION_ESPACIO/`.
4. **Hosting (sesión aparte):** `nekal.cl`, `www` y `beta` en cPanel, entrar con Google y Outlook, páginas públicas de términos y privacidad.
5. **Polvo estelar (corrida J, 1/12):** el puntaje ya no sale de marcar «hecho»; cada cosa **con fecha** da **3 de polvo cuando llega su día** (también lo de Google y Outlook, salvo eventos de todo el día). Empieza de cero el 2/12/2026. Niveles `30·n·(n−1)`. 21 logros reconstruidos. Spec, plan y registro: `J_POLVO_ESTELAR_SPEC.md`, `J_POLVO_ESTELAR_PLAN.md`, `J_REGISTRO_IMPLEMENTACION.md`.
6. **Los cinco pedidos del 2/12** (`1f6d8d4`): logos de origen en Calendario/Agenda/Resumen/«Lo siguiente»; barra de pestañas con `viewport-fit=cover`; mantener apretado un punto abre la descripción; animación del paso 5 de la guía (el centro se come lo de hoy y sube «+N»); «Tus días» medido en polvo, texto de Neka «Ganaste N de polvo estelar», editor sin puntaje ni dificultad.

## 4. Lo que falta

**Para probar (lo hace el autor, en el iPhone):** barra de abajo sobre el indicador de inicio; mantener apretado un punto; paso 5 de la guía (con y sin cosas hoy); logos en Calendario, Agenda y Resumen; «Tus días» con polvo. **Yo no pude probarlo en navegador** (el navegador integrado no abrió `127.0.0.1`; `localhost` tiene la sesión real del autor).

**Cierre de la app (ver K_CIERRE_DE_LA_APP.md):**
- Ajustes reordenado, selector de hora y número de versión.
- Textos y documentos al día: términos (vinculación de cuentas), paso «Conecta tus cuentas» del tutorial, mega maqueta (pendiente: pastilla de polvo, logros nuevos, «de polvo» en vez de «pts», logos de origen).
- Pruebas físicas en iPhone y con estudiantes.
- Publicar en `www` solo cuando el autor lo pida.
- MCP local, si sobra tiempo.

**Decisión pendiente del autor:** los logros que ya vio con ids reutilizados ahora muestran otros significados. Cambiarlo exige tocar `firestore.rules` (solo con su permiso).

**En pausa por pedido del autor:** **«Borrar mi cuenta»**. No implementarlo ni proponerlo hasta que él lo converse. No lo entiende y teme que signifique que su aplicación deje de funcionar. Cuando lo retome, explicarle con calma qué borra (los datos de Nekal de esa cuenta y el inicio de sesión) y qué no (Google, Outlook, calendarios, correo), y que su cuenta de prueba no se toca salvo que él lo pida. La ley lo exige, así que habrá que hacerlo antes de entregar.

**Hosting:** hay un trámite en espera (`I2_REGISTRO_HOSTING.md`). No listarlo como pendiente ni preguntarlo hasta que el autor avise.

## 5. Mis notas y deudas menores

- Editor: quedan campos viejos (`countsForScore`, `difficulty`) ocultos tras `PUNTAJE_POR_HECHO`; el código sigue.
- Las cosas completadas **sin fecha** ya no cuentan en el mapa de calor ni en el rating por mesa.
- Si el primer sincronizado falla, el polvo podría pagarse con datos locales.
- Más de 200 cosas pendientes nunca pagan; un `createdAt` vacío nunca paga.
- Tras reemplazar datos desde la nube, la pastilla puede mostrar un «+N» grande.
- Ideas sin hacer: logros por polvo acumulado, un sonido corto («ting») al comer, probar el paso 5 de la guía con 0 cosas hoy (hoy no muestra nada).
- La animación del paso 5 agrega «+N» total (cosas de hoy × 3), no un «+3» por cosa.

## 6. Cosas del autor que conviene recordar

- Le gustó mucho el Espacio nuevo en su celular y lo mostró a una compañera. Compara siempre contra las maquetas: lo que difiere, lo nota.
- Quiere documentar todo para su memoria de título: guardar capturas de cada versión antes de cambiar algo grande.
- Quiere **commits locales a medida que algo queda listo** y beta al día; `www` solo si lo pide.
- Habla por audio: aclarar la interpretación antes de actuar si algo es ambiguo.
- «Confío en ti» en gamificación: puede decidir lo básico sin preguntarle cada detalle.
- Dijo «no hagáis nada de borrar mi cuenta» (ver sección 4).

## 7. Reglas que no se pueden romper

- `npm run deploy` solo si lo piden. `python hosting/subir.py www` solo si lo piden. Beta sí, cuando el autor lo pida (comando: `python hosting/subir.py beta`; construye lo que haya en la carpeta, con la rama puesta; en Git Bash es `python`).
- Nunca commitear `front/.env.local`, `.env.development.local` ni `.env.hosting`. Nunca escribir sus contraseñas.
- Cambios en `firestore.rules` solo con permiso. No usar `npm audit fix --force`.
- No saltarse el escáner de secretos. No sobrescribir `DOCUMENTOS/V0`, `V1` ni `IDEAS_ESPACIODETRABAJO`.
- Ocultar con flags, no borrar código. Todo cambio de diseño va a `SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md`.
- Al cerrar una corrida, revisar `RECORDAR_ACTUALIZAR.md`.
- Los mensajes de commit terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Verificar en el navegador con `http://127.0.0.1:8081` en modo invitado, nunca en `localhost` (tiene la cuenta real del autor y Firebase real).

## 8. Trampas conocidas (Windows)

- Los archivos mezclan finales de línea CRLF y LF: los reemplazos de texto deben tolerar ambos.
- Rutas de Git Bash (`/tmp`) y de Node no coinciden: usar `cygpath -m`.
- Un formateador reescribe archivos tras editarlos: releer antes de volver a editar la misma zona.
- El runner de pruebas (`front/tests/run.cjs`) enciende `ATRASADAS_ACTIVAS` y `PUNTAJE_POR_HECHO` al compilar, para que las pruebas viejas sigan ejerciendo esa lógica. Las pruebas nuevas se registran con un `require("./x.cjs")`.
- No hay `python3`; usar `python`.

## 9. Mapa rápido del código tocado el 2/12

- `front/src/utils/espacio.ts` → `logoDeItem`.
- `front/src/components/ui/base/ListRow.tsx` → prop `logo`.
- `front/src/components/ui/espacio/TiempoVista.tsx` → `comerEn`, `MasPolvo`, pulsación larga.
- `front/src/utils/progreso/dias.ts` → `historialPolvo`, `semanas12Polvo`, `textoDiaPolvo`.
- `front/src/components/ui/progreso/Heatmap.tsx` (genérico) y `TusDias.tsx`.
- `front/src/utils/neka.ts` → `polvoHoy`.
- Pruebas nuevas: `front/tests/origen.cjs`, `front/tests/diasPolvo.cjs`.
