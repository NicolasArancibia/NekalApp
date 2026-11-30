# V2/I4 · Registro de la implementación de la galaxia del Espacio

30 de noviembre de 2026. Rama `espacio-galaxia-app`, creada desde `main` (que ya trae las maquetas I4 mezcladas por cherry-pick). Maqueta de referencia: `DOCUMENTOS/V2/I4_MAQUETA/10-mas-particulas.html`. Traspaso previo: `DOCUMENTOS/V2/I4_MAQUETA/HANDOFF_PARA_CHAT_PRINCIPAL.md`.

## Qué quedó hecho

**Círculo** (`components/ui/espacio/TiempoVista.tsx`)
- Anillos morados (`color.mapEdge`), sin cuñas por mesa. Los nombres de mesa del sector quedan ocultos con `MESAS_ACTIVAS` (flag, no se borró nada).
- Origen con letra en el punto: **G** Google, **O** Outlook/Microsoft, **N** Nekal. El punto rojo marca lo urgente y el fondo oscuro lo de hoy.
- Rótulos arriba, en columna: HOY, MAÑANA, la banda (ESTA SEMANA / EN 2 SEMANAS / MÁS ADELANTE) y SIN FECHA. El acomodo deja un pasillo libre de 24° arriba (`utils/acomodo/tiempo.ts` → `acomodoTiempo(..., pasillo)`; sin pasillo se comporta igual que antes).
- Leyenda **Google · Outlook · Nekal** junto a «N cosas» (`pages/EspacioTrabajo.tsx`).

**Centro** (`components/ui/espacio/CentroTiempo.tsx`)
- Agujero negro (por defecto) con brillo, disco con degradado, segundo arco, reflejo y polvo; o esfera de puntos. Sin el «Hoy lun 30».
- Se elige en la intro y en **Ajustes** («Centro del Espacio»); se guarda en el dispositivo (`utils/prefsEspacio.ts`, `useEspacioPrefs`). El Espacio lo vuelve a leer al entrar.

**Partículas y easter egg** (`utils/acomodo/particulas.ts`, `components/ui/espacio/ParticulasCentro.tsx`)
- Cada 0,8 a 2,4 s entra un puntito desde fuera del mapa y cae en espiral al centro, hasta 9 a la vez. Muy rara vez (cada 50 a 100 s; el primero entre 40 y 80 s) entra Neka en su cohete (`front/assets/Img/Neka_Cohete.webp`).
- Son decorativas: no cambian ningún dato ni reciben toques. Con «Reducir movimiento» no hay nada, y tampoco mientras se muestra la intro.
- En desarrollo, `nekalHuevo()` en la consola lanza el cohete al momento.

**Intro del Espacio** (`utils/introEspacio.ts`, `components/ui/espacio/IntroEspacio.tsx`)
- Cuatro pasos: elige tu centro, el centro es hoy, más lejos es más adelante, cada letra es de dónde viene. En cada paso baja de intensidad lo que no se explica.
- Sale una sola vez por dispositivo (`nekal:espacio:intro`), cuando la pestaña está a la vista y no hay otra hoja ni el tutorial abiertos. Mientras se ve, cuenta como hoja abierta: el modal de logro espera.
- «Saltar» y «Entendido» la dan por vista. Se vuelve a ver desde Ajustes → «Ver la guía del Espacio» (aparece la próxima vez que entres al Espacio).

**Pruebas**: `tests/acomodo.cjs` (pasillo libre, acomodo sin pasillo igual, preferencias), `tests/particulas.cjs`, `tests/introEspacio.cjs`. Dos pruebas viejas de `leerPrefs` (`tests/vistas.cjs`) cambiaron solo para incluir el campo `centro`.

## Decisiones que hay que confirmar

1. **Letras o logos.** El traspaso (decisión 5) dice logos de Google y Microsoft, pero la maqueta 10 usa letras G/O/N en sus colores. Se implementó la maqueta. Los logos necesitan revisar las guías de marca de cada empresa.
2. **Colores de origen** nuevos en el tema: `#1F7A52` (Google) y `#B4531F` (Outlook), tomados de la maqueta.
3. **El paso 5 de la intro** («llega su día y se lo come, y ganas polvo estelar») no se incluyó: sería decir algo que la app todavía no hace.

## Pendiente de esta etapa (no hecho)

- **Polvo estelar**: la pastilla con el contador arriba a la derecha, el «+3» que vuela, el «ting» y que el centro se coma lo que llega a su día. No es solo visual: necesita guardar cuánto polvo hay y qué ya se «comió» (nuevo estado en la nube, o solo en el dispositivo), y depende de rehacer el puntaje y los logros, que quedó fuera de esta etapa. Hay que decidir dónde se guarda antes de hacerlo.
- **La esfera girando** (hoy está estática) y la estela de las partículas.
- El **paso 5 de la intro**, cuando exista el polvo.

## Qué revisar antes de dar por cerrada la etapa

- Abrir el Espacio con datos reales en el iPhone (Expo Go): el centro usa `Path` con rotación y degradados, y las partículas usan reanimated con `mixBlendMode`.
- Probar con muchas cosas (más de 6 en un anillo): las burbujas «+N» siguen funcionando.
- Recorrer `DOCUMENTOS/V2/RECORDAR_ACTUALIZAR.md`: el paso `espacio` del tutorial general (`utils/tutorial.ts`) sigue genérico a propósito; la mega maqueta no se toca hasta el cierre.

## Verificación

- `npm test`: 436 pasan, 0 fallan. `npm run typecheck` limpio. `npm --prefix front run build:web` OK.
- En el navegador (375×812): círculo con las dos opciones de centro, leyenda, rótulos, letras de origen, partículas, cohete (con `nekalHuevo()`), intro de cuatro pasos con atenuado, y que no vuelve a salir tras «Entendido». Se vio y se corrigió: el botón «+» tapaba el «Siguiente» de la intro.
- Sin probar en el iPhone.

## Ajustes del 30/11 (rama `claude/espacio-ajustes`, maqueta 11)

Hecho: selector con zoom y escala progresiva, cinturón de «sin fecha», transiciones, centro animado, burbujas «+N» sobre su anillo, arrastrar-fecha apagado con flag, logos en vez de letras, la guía del Espacio dentro del tutorial, círculo visible con el Espacio vacío, barra de pestañas sin cortar el nombre y cohete sin fondo. Detalle en `SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md`.

Verificado: `npm test` (460), `npm run typecheck` y `npm --prefix front run build:web`; en el navegador (localhost, invitado): Hoy, Semana, Todo, el cinturón, los logos y el paso del tutorial a la guía. Sin probar en el iPhone.

Pendiente o por decidir:
- **Marca de los logos:** revisar las guías de Google y Microsoft antes de publicar.
- **Textos del tutorial sobre puntos y «hecho»** (pasos Resumen y Perfil): siguen con el puntaje viejo; van con el polvo estelar y los logros rehechos, fuera de esta etapa.
- **Polvo estelar** y que el centro se coma lo que llega a su día: sigue pendiente (ver arriba).
- **Revisar en el iPhone:** cinturón girando, transiciones y la barra de abajo.
- **Mezcla a `main`:** la rama parte de `espacio-galaxia-app`; mezclarla ahí o a `main` lo decide el chat principal.
- **Mega maqueta:** no se tocó; se actualiza al cierre.
