# I4 · Traspaso al chat principal (renovación del Espacio)

Estado al 30/11/2026. La sesión que hizo esto terminó con la maqueta aprobada. **No hay cambios en la app.** Cuando el autor lo pida, el chat principal implementa a partir de esto.

## Qué está listo

- Maquetas 01 a 09 en `DOCUMENTOS/V2/I4_MAQUETA/` (ninguna se borra). La aprobada es la **07**.
- La **09** es la maqueta con la imagen real de Neka en cohete (la que se hizo con Gemini). La **08** es lo mismo con un dibujo provisorio.
- Imagen del cohete: `front/assets/Img/Neka_Cohete.webp` (en la rama) y `SISTEMA_DE_DISENO/assets/neka-poses/Neka_Cohete.webp` (ya copiada en el checkout principal, sin commit).
- `RESUMEN_PROGRESO.md` en esta carpeta: lista de lo hecho y decidido.

## Cómo traerlo a `main` (importante)

La rama `claude/espacio-galaxia-d8c3e5` parte de un commit viejo (`ead8a66`) que **no comparte historia con `main`**. **No hacer `git merge` de esa rama:** respecto de `main` le faltan cientos de archivos y un merge podría borrar el trabajo V2. Traer solo las rutas necesarias:

```powershell
git checkout claude/espacio-galaxia-d8c3e5 -- DOCUMENTOS/V2/I4_MAQUETA front/assets/Img/Neka_Cohete.webp
```

La carpeta `.impeccable/config.json` de la rama es solo una excepción del chequeo de diseño (fuente Plus Jakarta Sans); no hace falta traerla.

## Decisiones del autor (para implementar)

1. **Círculo del tiempo con centro propio.** Se parte del círculo actual (`TiempoVista.tsx`, `acomodo/tiempo.ts`, `espacio.ts`): mismos anillos, anillos y líneas en morado (`mapEdge`), sin cuñas de mesa.
2. **Centro: se conservan los dos** (agujero negro con disco, y esfera de puntos que gira). El usuario elige en el **tutorial** y lo puede cambiar en **Ajustes**. Se guarda con las preferencias del Espacio (`useEspacioPrefs`).
3. **Rótulos de anillos arriba, en columna, con pasillo libre** donde ningún punto cae: `SIN FECHA`, `ESTA SEMANA` (o `EN 2 SEMANAS` / `MÁS ADELANTE`), `MAÑANA`, `HOY`. Maqueta 07.
4. **Sin líneas entre puntos.**
5. **Origen con logo, no con letra ni color de mesa:** el ícono de Google (la G), el de Outlook y el de Nekal, dentro del punto y en la leyenda. Revisar las guías de marca de Google y Microsoft antes de usarlos. Los colores verde/naranjo de mesa no se usan para el origen.
6. **El punto rojo = urgente**, y la etiqueta al tocar dice «urgente». El ícono de tipo (calendario, bandera…) va en la etiqueta, no en el punto.
7. **Polvo estelar:** se gana cuando el centro se come lo que llega a su día. Cada cosa que se come suma su polvo con un «ting» (sale un «+3» y una chispa viaja al contador de arriba). Tocar el polvo explica qué es. Sin «completado».
8. **Partículas** que entran al centro de vez en cuando desde fuera del mapa (decorativas) y **easter egg** muy raro de Neka en cohete que se tira al centro. Sin movimiento con «Reducir movimiento»; no aparecen durante la intro.
9. **Logros rehechos y textos de puntos:** fuera de esta etapa.

## Intro y tutorial (pensados para que se entienda a la primera)

La pregunta de investigación pide que el estudiante pueda **comprender** (ver qué viene, qué choca y qué importa). La intro del Espacio va con un concepto por paso y resalta lo que explica:

1. **Elige tu centro** — «Solo cambia cómo se ve. Lo puedes cambiar después en Ajustes.» (agujero negro / esfera)
2. **El centro es hoy** — «Mientras más cerca del centro, más pronto lo tienes que hacer.»
3. **Más lejos, más adelante** — «Cada anillo es un tramo de tiempo: mañana, esta semana, más adelante. El círculo punteado es lo que no tiene fecha.»
4. **Cada logo es de dónde viene** — «Google, Outlook o Nekal. Un punto rojo es urgente. Toca uno para ver qué es.»
5. **Llega su día y se lo come** — «Cuando llega el día de algo, el agujero se lo come y ganas polvo estelar.»

Tiene «Saltar», sale una sola vez la primera vez que se entra al Espacio y se puede repetir desde el tutorial de Ajustes.

**Paso del tutorial general** (`front/src/utils/tutorial.ts`, id `espacio`, hoy genérico a propósito):
- título: `Tu Espacio`
- texto: `Todo lo que viene, de tus cuentas y de Nekal, en un solo círculo. El centro es hoy.`

Nota: la cercanía al centro es por **fecha**, no por importancia. Si se quiere que lo importante también se acerque, cambia la lógica del acomodo y se decide aparte.

## Qué revisar al implementar (`DOCUMENTOS/V2/RECORDAR_ACTUALIZAR.md`)

- Tutorial: el paso `espacio` y la intro.
- Puntaje y textos de puntos (cuando cambien los logros).
- `SISTEMA_DE_DISENO/`: anotar en `REGISTRO_DE_CAMBIOS.md`; el cambio de color de origen por logos; el fondo del centro (`#241D38` sale de `ink`, no es color nuevo).
- **Mega maqueta: no tocar por ahora.** Se actualiza al cierre, cuando todo esté listo.
- Verificar: `npm test`, `npm run typecheck`, `npm --prefix front run build:web`. Nada de `npm run deploy`. Git solo local.
- Lógica pura nueva (acomodo con pasillo de rótulos, reparto del polvo) con pruebas en `utils`; ocultar con flags, no borrar (centro actual, atrasadas, mesas siguen apagadas).

## Pendiente del autor

- Pruebas con personas chilenas: las hace el autor cuando esté todo listo.
- Revisar la maqueta 09 abriéndola a mano en el navegador (la pestaña del asistente no logró abrirla); hay que mandarla junto con la carpeta `img/`.
