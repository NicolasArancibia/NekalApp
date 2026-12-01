# Evolución del Espacio · registro visual para la memoria

Cómo fue cambiando la pestaña **Espacio** (el círculo del tiempo) entre el 29 de noviembre y el 1 de diciembre de 2026, con una captura de cada etapa, el commit que la produjo y la decisión que la causó. Las capturas son del navegador de la app (modo con cuenta, datos de ejemplo), en ancho de celular o de escritorio según se indica.

> **Importante para citar:** la captura 01 es la **versión de partida**, pero no es la primera que existió. Ver el apartado «Qué no quedó fotografiado» al final.

## Línea de tiempo

| # | Etapa | Fecha (2026) | Commit | Captura |
|---|---|---|---|---|
| 01 | **Antes:** círculo lavanda con cuñas de mesa | 29/11 | `2568255` (I1) | [01](img/01-antes-commit-2568255.jpg) |
| 02 | Primera versión nueva: agujero negro y letras de origen | 30/11 06:51 | `0c3a101` | [02](img/02-primera-version-agujero-y-letras.jpg) |
| 03 | Centro elegible: la esfera de puntos | 30/11 06:51 | `0c3a101` | [03](img/03-centro-esfera.jpg) |
| 04 | Leyenda, rótulo HOY, brillo y polvo en el centro | 30/11 07:16 | `c0c6f93` | [04](img/04-leyenda-hoy-brillo-y-polvo.jpg) |
| 05 | Neka en cohete entra al centro (easter egg) | 30/11 07:32 | `d12f52b` | [05](img/05-cohete-de-neka.png) |
| 06 | Guía del Espacio, paso 1: elige tu centro | 30/11 07:32 | `d12f52b` | [06](img/06-intro-paso-1-elige-tu-centro.jpg) |
| 07 | Guía, paso 2: lo que no se explica baja de intensidad | 30/11 07:32 | `d12f52b` | [07](img/07-intro-paso-2-el-centro-es-hoy.jpg) |
| 08 | **Actual:** cinturón de «sin fecha», selector con zoom y logos | 30/11 20:22 a 01/12 01:09 | `0034880`, `b4ff278` | [08](img/08-actual-cinturon-y-logos.jpg) |

## Qué se veía y por qué cambió

### 01 · Antes (`2568255`)
Un círculo lavanda con el centro «Hoy» en morado, anillos blancos, rótulos en diagonal (`SIN FECHA`, `SEMANA`, `MAÑANA`), un rótulo de mesa («General») dentro del círculo y los puntos con el ícono del tipo de cosa (calendario, bandera…) y el color de su mesa.

**Lo que no funcionaba, en palabras del autor (29/11):** el círculo seguía diciendo «General» aunque ya no había grupos ni mesas a la vista; había demasiado detalle para un estudiante que solo quiere ver qué viene; y lo pasado seguía apareciendo en el centro («+25») en vez de pasar, como en Google Calendar.

### 02 · Primera versión nueva (`0c3a101`)
Se partió de la maqueta 10 (`DOCUMENTOS/V2/I4_MAQUETA/`). Anillos morados sin cuñas, rótulos arriba en columna, agujero negro al centro y cada punto con una **letra de origen** (G, O, N).
*Esta captura todavía muestra dos nombres de mesa («General» y «aaaa») sobre el círculo: un error que se corrigió en la etapa siguiente al revisarlo.*

### 03 · Centro elegible (`0c3a101`)
El autor quiso **conservar los dos centros**: el agujero negro (con disco) y una esfera de puntos. Se guarda la elección en el dispositivo.

### 04 · Más cerca de la maqueta (`c0c6f93`)
Al comparar con la maqueta, el autor notó que faltaban cosas. Se agregó la leyenda Google · Outlook · Nekal, el rótulo HOY, el brillo y el polvo alrededor del centro, y se quitó el «Hoy lun 30» del centro. El selector del centro pasó de un botón en el encabezado a **Ajustes** y a la guía.

### 05 · Neka en cohete (`d12f52b`)
Muy rara vez (cada 50 a 100 segundos) entra Neka en un cohete y el centro se la traga. Es decorativo. Junto con él entran partículas pequeñas cada pocos segundos. Con «Reducir movimiento» no aparece nada.

### 06 y 07 · Guía del Espacio (`d12f52b`)
Una tarjeta abajo explica el círculo un concepto por paso, la primera vez que se entra. En cada paso baja de intensidad lo que no se explica. Pasos: *elige tu centro, el centro es hoy, más lejos es más adelante, cada letra es de dónde viene*. El quinto paso de la maqueta (el polvo estelar) no se incluyó porque la app todavía no lo hace.

### 08 · Actual (`0034880`, `b4ff278`)
Trabajo de la sesión de renovación del Espacio sobre la maqueta 11:
- **«Sin fecha» como cinturón** de puntitos que gira, en lugar del anillo punteado.
- **Selector de tiempo con zoom**: en «Hoy» crece el anillo de hoy; en «Todo» la banda es progresiva.
- **Logos** de Google, Outlook y Nekal en lugar de letras.
- **Centro animado** (polvo en espiral, esfera que gira) y burbujas «+N» sobre su anillo.
- La guía del Espacio pasa a ser parte del tutorial general.
- El cohete usa la imagen sin fondo (`b4ff278`): antes se veía un recuadro blanco.

## Primera reacción (1/12/2026)

Con la versión actual publicada en `beta.nekal.cl`, el autor la mostró a una compañera. Le gustó a las dos, en especial los **logos de Google, Outlook y Nekal** (que reemplazaron a las letras). Es una reacción informal, no una prueba de usuario; las pruebas con estudiantes siguen pendientes.

## Las maquetas de apoyo

Once maquetas HTML, todas conservadas en `DOCUMENTOS/V2/I4_MAQUETA/` (ver su README): de la primera idea de una galaxia (01, **descartada por demasiado alejada de la app**) a la 11 (selector y «sin fecha»). La **07** fue la primera aprobada. Una excepción: la maqueta 11 no está en esta rama (la bloqueó el escáner de secretos por una fuente de íconos incrustada); vive en la rama `claude/espacio-ajustes`.

## Principios de diseño que guiaron el cambio

1. **Una sola idea por pantalla:** el tiempo. La distancia al centro es la fecha, no la importancia.
2. **Lo pasado, pasó.** Como en un calendario normal: no se acumula en el centro ni se llama «atrasado».
3. **Origen visible:** de dónde viene cada cosa (Google, Outlook, Nekal), no a qué mesa pertenece. Las mesas, grupos y rutinas se ocultaron con flags (el código sigue).
4. **Tranquilo y minimalista**, con la estética de la app (morado, lavanda, Plus Jakarta Sans). La galaxia de la primera idea se simplificó a un círculo con centro.
5. **Que se entienda a la primera:** guía de cuatro pasos y rótulos arriba, sin que ningún punto los tape.
6. **Respeto al movimiento:** nada se mueve con «Reducir movimiento» ni durante la guía.

## Qué no quedó fotografiado

- La captura 01 es del commit `2568255`, del **29/11**, cuando ya se habían ocultado mesas y atrasadas. El punto de partida real de este trabajo es `61e6339` («RESPALDO 24/11/2026»), que además mostraba el contador «N atrasadas» y los chips de mesa. **No existe captura de ese estado.** Se puede reconstruir con la receta de abajo.
- Faltan capturas de las etapas intermedias del 30/11 entre 07:32 y 20:22 (zoom, transiciones, centro animado): sus commits están en el historial.
- Todo es navegador de escritorio con tamaño de celular; **nada se ha visto en un iPhone**.

## Cómo reconstruir cualquier versión

Cada etapa está en el historial de git. Para ver la de un commit sin tocar tu trabajo:

```powershell
git worktree add --detach "C:\ruta\a\una\carpeta\nueva" <commit>
# enlazar node_modules y copiar front\.env.local (no se commitea), luego:
cd front ; npx expo start --web --port 8083
```

Al terminar, borrar primero los enlaces de `node_modules` (con `rmdir`, no `rd /s`) y después la carpeta, para no perder las dependencias. Commits útiles: `61e6339` (24/11, partida real), `2568255` (29/11), `0c3a101`, `c0c6f93`, `d12f52b`, `3c8e2a4` (30/11 noche, logos) y `0034880` (actual).
