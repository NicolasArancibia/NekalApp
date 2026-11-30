# V2/I4 · Registro de la implementación de la galaxia del Espacio (primera parte)

30 de noviembre de 2026. Rama `espacio-galaxia-app`, creada desde `main` (que ya trae las maquetas I4 mezcladas por cherry-pick). Maqueta de referencia: `DOCUMENTOS/V2/I4_MAQUETA/10-mas-particulas.html`. Traspaso previo: `DOCUMENTOS/V2/I4_MAQUETA/HANDOFF_PARA_CHAT_PRINCIPAL.md`.

## Qué quedó hecho

- **Anillos morados** (`color.mapEdge`), sin cuñas por mesa. Los nombres de mesa del sector quedan ocultos con `MESAS_ACTIVAS` (flag, no se borró nada).
- **Origen con letra**: G (Google), O (Outlook/Microsoft), N (Nekal). Hoy el punto sigue marcando lo urgente con el punto rojo y lo de hoy con fondo oscuro.
- **Rótulos arriba, en columna**: SIN FECHA, la banda (SEMANA / 2 SEMANAS / MÁS ADELANTE) y MAÑANA. El acomodo deja un pasillo libre de 24° arriba (`utils/acomodo/tiempo.ts` → `acomodoTiempo(..., pasillo)`; sin pasillo se comporta igual que antes).
- **Centro elegible**: agujero negro (por defecto, con su disco) o esfera de puntos. Se elige en **Ajustes** («Centro del Espacio») y se guarda en el dispositivo (`utils/prefsEspacio.ts`, `useEspacioPrefs`); el Espacio lo vuelve a leer al entrar. Cuando exista la intro, también se elegirá ahí.
- **Segunda pasada (misma etapa)**, tras comparar con la maqueta: leyenda **Google · Outlook · Nekal** junto a «N cosas»; rótulo **HOY** y «ESTA SEMANA» / «EN 2 SEMANAS»; se quitó el «Hoy lun 30» del centro; el centro ahora tiene **brillo**, **disco con degradado**, segundo arco, reflejo y **polvo** alrededor (estático). Se quitó el botón de centro del encabezado, que no estaba en la maqueta.
- Pruebas nuevas: pasillo libre, acomodo sin pasillo igual que antes, preferencias del centro (`tests/acomodo.cjs`). Dos pruebas viejas de `leerPrefs` (`tests/vistas.cjs`) cambiaron solo para incluir el campo `centro`.

## Decisiones que hay que confirmar

1. **Letras o logos.** El traspaso (`HANDOFF_PARA_CHAT_PRINCIPAL.md`, decisión 5) dice logos de Google y Microsoft, pero la maqueta 10 usa letras G/O/N en sus colores. Se implementó la maqueta. Los logos necesitan revisar las guías de marca de Google y Microsoft antes de usarlos.
2. **Colores de origen** nuevos en el tema: `#1F7A52` (Google) y `#B4531F` (Outlook), tomados de la maqueta.
3. **La esfera no gira todavía**: se ve estática.

## Pendiente de esta etapa (no hecho)

- **El contador de polvo estelar** (la pastilla arriba a la derecha) y todo lo que sigue. **Polvo estelar**: el contador, la animación del «+3» y el punto que vuela al contador, y que el centro se coma lo que llega a su día. Depende del puntaje, que se rehace después (puntaje y logros fuera de esta etapa).
- **Partículas** que entran al centro y el **easter egg** de Neka en cohete (la imagen ya está en `front/assets/Img/Neka_Cohete.webp`).
- **Intro de cinco pasos** la primera vez que se entra al Espacio, con el centro elegible dentro de la intro, y el paso del tutorial general (`utils/tutorial.ts`, id `espacio`).
- **Esfera girando** y el sonido del «ting» (si se decide).

## Qué revisar antes de dar por cerrada la etapa

- Abrir el Espacio con datos reales en el iPhone (Expo Go): el centro de agujero negro usa `Path` con rotación.
- Probar con muchas cosas (más de 6 en un anillo): las burbujas «+N» siguen funcionando.
- Recorrer `DOCUMENTOS/V2/RECORDAR_ACTUALIZAR.md`: el tutorial (paso `espacio`) y la mega maqueta (no tocar hasta el cierre).

## Verificación de esta etapa

- `npm test`: 426 pasan, 0 fallan.
- `npm run typecheck` limpio.
- `npm --prefix front run build:web` OK.
- En el navegador (modo con cuenta, 375×812): círculo con agujero negro, rótulos arriba, letras G/O/N, esfera al cambiar el centro, sin nombres de mesa. Se vio y se corrigió: el nombre de mesa «General» y el «Hoy» del centro en esfera.
