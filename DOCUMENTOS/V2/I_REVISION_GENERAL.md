# V2/I · Revisión general antes del cierre

29 de noviembre de 2026. Revisión hecha con la app corriendo en local (modo invitado, datos de ejemplo, tamaño iPhone), el código de `main` (61e6339) y la investigación nueva de `PREPARACION_PRESENTACION_FINAL/06_INVESTIGACION_NEKAL/`. **No se cambió código.** Este documento junta lo que pidió el autor (audio del 28 y 29/11) y lo que encontró Claude, para decidir qué entra en cada corrida.

> Contexto que manda: la entrega de tesis es ~10 de diciembre (quedan ~11 días). Todo lo que sigue se ordena con esa fecha en mente.

---

## 0. La idea nueva, en una línea

Nekal **junta lo que el estudiante ya tiene** (correo y calendarios) y lo **muestra en el tiempo** para que sepa qué viene y qué importa, con Neka para **reajustar** cuando algo cambia. Se pueden crear cosas simples en la app, pero no es su centro.

Las tres acciones de la pregunta de investigación sirven como filtro para decidir qué se queda:

| Momento | Qué hace el estudiante | Dónde vive en Nekal |
|---|---|---|
| **Reunir** | Traer correo y calendarios a un solo lugar | Conexiones, Correo (IA), Resumen |
| **Comprender** | Ver qué viene, qué choca y qué importa | Calendario, Espacio (círculo del tiempo) |
| **Reajustar** | Mover, aceptar o soltar con control | Neka (plan que se aprueba), atrasadas |

Lo que no sirve a ninguno de los tres momentos se oculta (con un flag, sin borrar código, igual que el Plano): **mesas, grupos, rutinas, metas, amigos**.

---

## 1. Lo que pidió el autor

| # | Pedido | Estado hoy | Propuesta |
|---|---|---|---|
| 1 | «Revisar» conflictos siempre manda a la cuenta y no se entiende | La hoja muestra el **JSON crudo** de las dos versiones (`Perfil.tsx:292`) | Diferencias en lenguaje claro («Este teléfono: 15:00 · La nube: 16:00»). Además, buscar por qué aparecen tantos conflictos (ver §3.1) |
| 2 | Mejorar la estética del Espacio (galaxia) | Círculo por mesas; en el iPhone se cortan y se pisan las etiquetas | Galaxia con agujero negro al centro (ver §4). **Primero una maqueta con las imágenes del autor** |
| 3 | El círculo dice «General» pero ya no hay grupos | Los sectores son mesas (General, Casa, Trabajo…) | Los sectores pasan a ser **de dónde viene cada cosa**: cada calendario conectado (UDD, Personal, Outlook) más «Nekal». Así no hace falta crear mesas |
| 4 | Crear ítem tiene demasiado | «Nuevo» ofrece 11 opciones (8 tipos + Grupo, Rutina, Mesa), algunas en inglés (*Meeting, Deadline, Goal*). El editor pide inicio, horario, límite, duración, estado, prioridad, subtareas, lugar y espacio | «Nuevo» con 3 opciones: **Tarea, Evento, Entrega**. Editor corto: título + cuándo (con selector de fecha real) + «Más detalles» plegado |
| 5 | Sin rutinas, grupos ni mesas | Siguen en Nuevo, Calendario (chips), Perfil («Tus mesas») y logros | Ocultar en toda la interfaz con un flag (`vistasActivas.ts`) |
| 6 | Dominio propio (nekal.cl) para no reconectar cuentas | La app que usas es el canal de prueba `conexiones`, que **vence el 19/12**. La web normal sigue en una versión antigua | Publicar en la web normal y enlazar el dominio. Agregar el dominio en Google (orígenes y redirección), Microsoft (SPA) y reCAPTCHA. Ver ojo en §3.2 |
| 7 | Servidor MCP para que Claude (y otras IA) usen Nekal | No existe | Para la tesis: un **MCP local** (corre en el computador y entra con tu cuenta Nekal) que lee y propone cambios. Un MCP remoto necesita servidor y plan Blaze. Ver §5 |
| 8 | Conectar LinkedIn y otras apps | — | Proyección (lámina), no se implementa |
| 9 | Puntaje sin «completado» | Todo el puntaje sale de marcar cosas como hechas | Puntos por **lo que estudia la tesis**: reunir, ubicar en el tiempo y reajustar (ver §4.2) |
| 10 | Amigos no sirven | Funcionan, pero no tienen relación con la idea nueva | **Ocultar** (flag) y dejarlos como proyección («compañeros de ramo que comparten fechas») |
| 11 | Plan gratis y plan pago | — | Solo como **modelo de negocio en la presentación**. Si se quiere mostrar, una pantalla «Tu plan» de maqueta. Cobrar de verdad no cabe en 11 días |
| 12 | Términos y condiciones | Ajustes dice «Antes de publicarla hay que definir contacto y condiciones de privacidad» | **Sí hacen falta** (ver §3.3) |
| 13 | Perfil y Ajustes con algo bueno | Perfil = nivel, logros y «Tus mesas». Ajustes = herramientas de desarrollo (JSON) mezcladas con lo normal | Ver §2.4 |
| 14 | Tutorial al crear la cuenta (conectar → recorrido con la app oscurecida) + botón «Ver tutorial» | **No está implementado.** Solo existe la maqueta `H_MAQUETA/04-primer-uso-conectar-y-tutorial.html`, que ya quedó vieja (habla de marcar cosas, mesas, 6 pasos sin Correo) | Actualizar la maqueta a la idea simple, después implementar + botón en Ajustes |

---

## 2. Lo que encontré recorriendo la app

### 2.1 Cosas que no calzan con la idea nueva

- **Bienvenida:** «Organiza tu día. Neka te avisa si algo choca.» no dice lo nuevo. Propuesta: *«Tu correo y tus calendarios, juntos y en el tiempo.»*
- **Resumen no junta nada del correo.** Es el momento «reunir» y hoy solo muestra tareas. Propuesta: una tarjeta «Del correo» con lo que Neka marcó como «pide algo» o «trae fecha», con «Pasar al calendario» a un toque. Es el puente más claro entre la pregunta de investigación y la app.
- **Sugerencias del chat** («Voy atrasado», «¿Qué tengo hoy?», «Arregla los choques») son todas de calendario. Falta una de correo: «¿Qué me pidieron esta semana?».
- **Calendario:** los chips de filtro son mesas (General, Trabajo, Universidad…), y «Filtros» queda plegado abajo, lejos de lo que filtra. Con la idea nueva, el filtro sería por calendario de origen.
- **Perfil:** «Tus mesas · cómo vas en cada una» y logros como «Primera mesa», «Primera rutina» y «Primera meta» ya no tienen sentido.
- **Ajustes → «¿Cómo se calculan los puntos?»** describe dependencias, metas e hitos: hay que reescribirlo con el puntaje nuevo.
- **Ajustes → Privacidad** habla de «tus mesas y grupos» y **no menciona el correo**, que es lo más delicado que lee la app.
- **Recordatorios:** «Actívalos desde Expo Go en tu iPhone» ya no aplica: la app ahora se instala desde la web. En el iPhone, una web instalada sí puede mandar avisos (iOS 16.4 o más nuevo).

### 2.2 Usabilidad

- **Fechas escritas a mano** («AAAA-MM-DD HH:mm») en el editor. Es lo que más frena a un usuario nuevo. En la web basta con `input type="date"` y `type="time"`, que en el iPhone abren el selector nativo.
- **Barra de pestañas sin nombres:** son solo íconos, y el del Espacio parece una rama de git. En una app nueva conviene poner el nombre debajo del ícono, como en iOS.
- **Espacio en pantalla de iPhone:** «SIN FECHA» se pisa con «Universidad», «MAÑANA» con un ícono, y «Trabajo» queda cortado en el borde («abajo»). Los íconos de cada cosa son muy chicos para distinguirlos.
- **Al entrar se juntan dos cosas:** la pregunta de Neka sobre una atrasada y el modal de logros aparecen al mismo tiempo. La mascota del modal también queda encima de la tarjeta de Neka.
- **«32 atrasadas»** aparece apenas entras. Con la idea nueva, conviene mostrar solo las importantes y dejar el número total en la lista.

### 2.3 Errores técnicos (por verificar)

- **Consola:** `Unexpected text node: . A text node cannot be a child of a <View>` (4 veces). En la web no rompe nada, pero en una app nativa cierra la pantalla. Hay un «.» suelto dentro de un `View`. No lo ubiqué todavía.
- **Correo como invitado con cuentas de ejemplo:** se queda en «Neka está leyendo tu correo…» sin terminar. Puede ser solo un efecto de los datos de ejemplo (`nekalConexiones`). Hay que confirmarlo con una cuenta real.

### 2.4 Perfil y Ajustes: qué falta

**Perfil** (lo que muestras):
- Nombre editable (ya está) y foto o color.
- La galaxia en pequeño (cuántas estrellas ya absorbió) en vez de «Tus mesas».
- Cuentas conectadas como chips (Gmail, Outlook) para que se vea que todo está junto.

**Ajustes** (ordenado por lo que busca un usuario):
1. Cuenta: correo, cerrar sesión, **borrar mi cuenta** (no existe y lo exige la ley, ver §3.3).
2. Cuentas conectadas (ya está).
3. Neka y avisos.
4. Jornada: con selectores de hora en vez de números del 0 al 23.
5. Ayuda: **Ver el tutorial otra vez**, ¿Cómo se calculan los puntos?, Contacto.
6. Legal: Términos, Privacidad.
7. **Avanzado** (plegado): respaldo JSON, papelera, conflictos.
8. Versión con número y fecha («Nekal 2.1 · 29 nov»), para saber qué versión tienes instalada.

---

## 3. Riesgos que conviene saber antes de seguir

### 3.1 Por qué hay tantos conflictos (hipótesis, no comprobada)

`ConexionesContext` sincroniza Google y Outlook **en cada dispositivo**: al cargar, cada 5 minutos y al volver a la app. Si tienes Nekal abierta en el computador y en el iPhone, los dos escriben los mismos eventos espejo en Firestore casi al mismo tiempo, y el segundo choca con el primero. La causa del conflicto no son tus cambios: son **dos copias del espejo trabajando a la vez**.

Arreglo probable: para cosas que vienen de afuera (`esExterno`), gana siempre la versión más nueva sin preguntar, porque la fuente es Google u Outlook. Solo se pregunta cuando chocan cambios hechos a mano. Esto se confirma con `superpowers:systematic-debugging` antes de tocar nada.

### 3.2 El dominio no arregla todo

Con Google, Nekal usa el flujo sin servidor: el pase **dura 1 hora** y se renueva en silencio mientras la sesión de Google siga abierta en el navegador. El dominio fijo arregla **tener que volver a registrar direcciones** cada vez que cambia el canal. **No** evita que Google pida entrar de nuevo de vez en cuando.

Además, mientras la app esté «en prueba» en Google Cloud, solo pueden entrar **hasta 100 usuarios agregados a mano**. `gmail.modify` es un permiso restringido: abrirla al público exige verificación de Google más una auditoría de seguridad externa (de pago). Para la tesis basta el modo de prueba, agregando a cada estudiante que pruebe.

### 3.3 Términos y privacidad: sí hacen falta

- Google exige una **política de privacidad publicada en el mismo dominio** para el permiso de correo, incluso para pasar de 100 usuarios más adelante.
- En Chile, la **Ley 21.719 de protección de datos** empieza a regir alrededor del **1 de diciembre de 2026**. Hay que confirmar la fecha exacta. Pide informar qué datos se tratan y permitir borrarlos.
- Mínimo: páginas `/privacidad` y `/terminos` en el dominio, una casilla «Acepto» al crear la cuenta y «Borrar mi cuenta» en Ajustes. No reemplaza a un abogado; para una tesis es suficiente si se dice así.

---

## 4. Espacio como galaxia y puntaje nuevo (idea para maquetar)

### 4.1 La vista

- **Centro: agujero negro = ahora.** Las cosas son estrellas que **caen hacia el centro** a medida que se acerca su fecha. Lo de hoy está en el borde del agujero; lo de la semana, más afuera.
- **Brillo = importancia**: una entrega brilla más que un almuerzo. **Color = de dónde viene** (cada calendario conectado y Nekal).
- **Al pasar su hora**, la estrella cruza el horizonte con una animación corta y **suma** (ver 4.2). Así el tiempo se ve pasar sin marcar «completado».
- **Choques**: dos estrellas que se rozan con un halo rojo. Tocarlas abre «Arreglar con Neka».
- Fondo de cielo oscuro (es la única pantalla oscura, para separarla del resto). Hay que cuidar el contraste.

Las imágenes de referencia del autor van en `DOCUMENTOS/V2/I_MAQUETA/referencias/`, y con ellas se hace la maqueta antes de programar.

### 4.2 El puntaje

Se premia lo que la tesis estudia, no solo marcar cosas:

| Acción | Momento | Puntos (a calibrar) |
|---|---|---|
| Pasar un correo al calendario o a una tarea | Reunir | +10 |
| Darle fecha a algo que no tenía | Comprender | +5 |
| Resolver un choque o una atrasada (reprogramar, soltar, ya la hice) | Reajustar | +10 |
| Un compromiso llega a su hora (el agujero lo absorbe) | — | +2, automático |
| Marcar una tarea propia como hecha (se mantiene para tareas de Nekal) | — | como hoy |

Racha = días en que abriste Nekal y no quedaron choques sin mirar. Los logros se recortan a los que calzan (rachas, nivel, primer correo pasado al calendario, primer choque resuelto, primer audio, primer plan aceptado).

---

## 5. MCP: qué es posible

| Opción | Cómo funciona | Costo | Para la tesis |
|---|---|---|---|
| **MCP local** | Un programa pequeño en el computador; entras con tu cuenta Nekal y Claude Desktop lo usa para leer tu semana y proponer cambios | Gratis | **Recomendado**: alcanza para la demo y la prueba nº 4 de la bitácora |
| MCP remoto | Servidor en Cloud Run o Functions con OAuth propio; sirve para Claude web, ChatGPT o Grok | Plan Blaze (tarjeta) + 2 o 3 días más | Proyección |

En ambos casos, el MCP solo ve **lo que está en Firestore** (tus cosas en Nekal y los eventos espejo). **No ve el correo**, porque los pases de Google y Microsoft viven solo en el dispositivo. Eso es bueno para la privacidad y se puede contar así en la tesis.

---

## 6. Sobre la reformulación (aportes)

La pregunta está bien: es simple, se puede evaluar y calza con la app. Para hacerla más fuerte:

1. **Nombrar las fuentes.** «Información dispersa» queda abstracto. Propuesta: *«…información dispersa entre correos institucionales y calendarios…»*. Así se sabe qué se observa.
2. **Usar los tres momentos como estructura de la memoria**: Reunir → Comprender → Reajustar. Cada capítulo de diseño responde a uno, y explica por qué se sacaron mesas y amigos: no servían a ninguno. Es un argumento de diseño, no una falta de tiempo.
3. **Nombrar la vista**: «vista de proximidad temporal» (la galaxia) en vez de «espacio circular». Así se dice qué permite comprender.
4. **El puntaje como retroalimentación**, no como motivación: «hace visible el trabajo de planificar». La bitácora ya advierte que no se puede afirmar que mejora hábitos.
5. **Evaluación que cabe en 11 días**: 5 a 8 estudiantes, las 3 tareas de la bitácora (correo → compromiso, ver qué importa, reajustar tras un atraso), tiempo y errores por tarea, y el cuestionario SUS al final. Con eso el resumen ya puede decir algo medido.
6. **El modelo de negocio** (gratis / plan con correo y MCP) cabe como una lámina, sin implementarlo.

---

## 7. Orden propuesto (corridas)

| Corrida | Qué entra | Por qué en este orden |
|---|---|---|
| **1 · Simple y estable** | Conflictos (causa + hoja legible) · ocultar mesas, grupos, rutinas, metas y amigos · «Nuevo» con 3 opciones · selectores de fecha · textos viejos (bienvenida, privacidad, puntos, avisos) · nombres en la barra de pestañas · el «.» suelto | Sin esto la app no se puede mostrar a estudiantes |
| **2 · Dominio y legal** | Publicar en la web normal + nekal.cl · registrar el dominio en Google, Microsoft y reCAPTCHA · `/privacidad` y `/terminos` · «Acepto» al crear la cuenta · borrar cuenta · número de versión | Es la dirección que no cambia más, y lo que pide Google |
| **3 · Primer uso** | Maqueta actualizada → conectar → tutorial con la app oscurecida → «Ver tutorial» en Ajustes · Ajustes reordenado | Las pruebas con estudiantes parten aquí |
| **4 · Galaxia y puntaje** | Maqueta con las imágenes del autor → vista nueva + puntaje por reunir, comprender y reajustar | Es lo más visual y lo que más se luce en la presentación, pero necesita maqueta aprobada |
| **5 · MCP local** | Leer la semana y proponer cambios desde Claude Desktop | Si sobra tiempo; si no, queda como proyección bien explicada |
| Fuera | Cobro real, LinkedIn y otras apps, amigos con la U | Proyección en la presentación |

Las corridas 1 y 2 tocan archivos distintos y pueden ir en paralelo. La 3 y la 4 necesitan que apruebes una maqueta antes de programar.

## 8. Decisiones que quedan para el autor

1. ¿El dominio es **nekal.cl**? ¿Dónde está registrado (para los registros DNS)?
2. Las tareas creadas en Nekal: ¿se mantiene el círculo para marcarlas hechas, o todo pasa a «llega su hora»? (La propuesta mantiene el check solo para tareas propias.)
3. Amigos: ¿ocultar (propuesta) o dejar?
4. Imágenes de referencia de la galaxia: guardarlas en `DOCUMENTOS/V2/I_MAQUETA/referencias/`.
5. ¿Hay prueba con estudiantes antes del 10/12? Si la hay, define cuándo tiene que estar lista la corrida 3.
