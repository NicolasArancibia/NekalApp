# Bitácora del 29 de noviembre al 2 de diciembre de 2026

Registro cronológico de lo que se hizo, lo que el autor pidió o comentó y lo que se decidió, para la memoria de título. Las frases entre comillas son del autor (dichas por audio o escritas, resumidas); el resto es mío. Los commits están en el repositorio local.

## 29 de noviembre · simplificar la app (corrida I1)

**Lo que dijo el autor (resumen):** la app está casi terminada, pero el botón «Revisar» de los conflictos no explicaba nada; el círculo del Espacio todavía decía «General» aunque ya no había grupos; crear una cosa pedía demasiado; y la reformulación hecha con GPT simplifica el problema: ayudar a universitarios a juntar sus cosas (correo y calendarios) y entenderlas. Pidió ocultar mesas, grupos, rutinas y metas, conservar amigos, y que «lo pasado, pasó», como en Google Calendar.

**Decisiones:** ocultar con flags y no borrar código; «Nuevo» con cuatro opciones (Tarea, Evento, Entrega, Nota); hoja de conflictos en palabras; selectores de fecha reales; subtareas dentro de «Más opciones»; hoja de planes Gratis y Pro solo visual; barra de pestañas con solo íconos y el nombre en la activa (rechazó dos diseños: la pastilla lila y la «guatita»).

**Resultado:** commit `2568255`. Pruebas: 414.

## 29 y 30 de noviembre · tutorial, términos y conflictos

- Tutorial de primer uso de seis pasos y botón «Ver tutorial»; términos y privacidad como borrador (con dudas legales anotadas); recordatorio de qué actualizar cuando cambia la app (`RECORDAR_ACTUALIZAR.md`).
- Se encontró y arregló una causa de los conflictos: dos dispositivos que borran lo mismo al sincronizar el espejo de calendarios. Commit `6a59024`.

## 30 de noviembre · el Espacio nuevo

- **Sesión de renovación del Espacio:** 11 maquetas HTML, de una galaxia (descartada por demasiado lejana a la app) a un círculo con centro, selector de tiempo y «sin fecha». La 07 fue la primera aprobada. El autor eligió trabajar con la 10 y luego la 11.
- **Lo que comentó el autor al ver la primera versión en la app:** «es diferente a lo que estoy viendo en la aplicación… tiene más cosas». Faltaban la leyenda, el rótulo «HOY», el brillo del centro y quitar el «Hoy lun 30». Se hizo una segunda pasada que lo acercó a la maqueta.
- **Hecho:** anillos morados, centro elegible (agujero negro o esfera), partículas y el cohete de Neka, guía del Espacio de cuatro pasos, cinturón de «sin fecha», selector con zoom y logos de Google, Outlook y Nekal en lugar de letras.
- Commits `0c3a101`, `c0c6f93`, `d12f52b` y los de la rama `claude/espacio-ajustes`.
- **Hosting (sesión aparte):** `nekal.cl`, `www` y `beta.nekal.cl` en cPanel, entrar con Google y con Outlook, páginas públicas de términos y privacidad. La aprobación de la UDD quedó en espera.

## 1 de diciembre · juntar todo y el polvo estelar

- Se unieron las ramas (`0034880`), se corrigió el cohete sin fondo (`b4ff278`) y se subió a beta.
- **Comentario del autor:** lo que vio en beta le pareció «súper bien, súper bonita» y le gustó cómo salen los logos; se lo mostró a una compañera y también le gustó. Pidió documentar versiones anteriores del Espacio porque nunca les sacó fotos (`I4_EVOLUCION_ESPACIO/`).
- **Polvo estelar (corrida J).** Decisiones del autor: sí a todo lo propuesto: empezar de cero, niveles con K = 30, y que los eventos de Google y Outlook también den polvo. «Se las gana nomás, no hay restricción.» Cada cosa con fecha da 3 de polvo cuando llega su día.
- Implementación en siete tareas con pruebas primero y una revisión final por una instancia nueva, que encontró cuatro problemas reales (perfil de un amigo que podía botar la app, conflicto de sincronización, racha por día de pago, «Desde el día 1» leyendo puntos viejos). Todos se arreglaron. Commit `8b8c560`, `main` y beta al día. Pruebas: 491.
- Se anotó la UDD como «en espera»: no se menciona al listar pendientes hasta que el autor avise.

## 2 de diciembre · la próxima tanda

**Comentarios del autor:**
- Ya probó todo en su celular y le gusta mucho; pidió abrir de nuevo la maqueta para comparar. Solo ve una diferencia: **falta la animación del paso 5 del tutorial**, donde el centro se come las cosas y se ve el puntaje.
- En el **Calendario y la Agenda**, las cosas de Google y Outlook muestran un ícono de calendario: quiere el **logo de su origen** en su lugar. Preguntó si el círculo de las tareas de Nekal sigue (respuesta: sí, solo marca como hecha; ya no da puntos).
- En el **iPhone la barra de abajo choca con el gesto de cerrar la app**: hay que subirla.
- Al **mantener apretado un punto del Espacio** se abre el menú de juntar en rutina, sacar del grupo o mover a otra mesa, que ya no sirve: quiere que abra **la descripción de esa tarea**.
- Sobre la gamificación: «confío en ti»; revisar logros, puntaje y niveles para que funcionen mejor, manteniéndolo básico.
- **«Borrar mi cuenta»: no hacer nada todavía.** No lo entiende bien y teme que signifique que su aplicación deje de funcionar; lo quiere hablar después.

Estos cinco pedidos están anotados como lo siguiente en `I_ESTADO_Y_PENDIENTES.md`. Se empezó a escribir sus pruebas, pero el autor pidió pausar para anotar y resumir antes; esas pruebas a medio hacer se deshicieron y se rehacen al retomar.

## 2 de diciembre (tarde) · los cinco pedidos

Hechos en `main`, sin publicar en beta (el autor decide cuándo subir):
- **Logos de origen** en Calendario, Agenda, Resumen y «Lo siguiente»: Google u Outlook en lugar del ícono de calendario; lo tuyo conserva su círculo.
- **Barra de pestañas** en iPhone: `viewport-fit=cover`, para que la barra reserve el área del indicador de inicio.
- **Mantener apretado un punto** del Espacio abre la descripción de la cosa (con mesas apagadas ya no sale el menú de juntar, sacar o mover).
- **Paso 5 de la guía**: el centro se come lo de hoy, de a uno, y sube el «+N» de polvo.
- **Gamificación**: «Tus días» mide polvo, el texto de Neka dice «Ganaste N de polvo estelar» y el editor ya no muestra puntaje ni dificultad. Los logros con nombres nuevos ya estaban hechos el 1/12; queda pendiente la decisión del autor sobre los identificadores reutilizados.
- Pruebas: 498 pasan. Build web compila.

## Cifras

| | 29/11 (I1) | 2/12 |
|---|---|---|
| Pruebas | 414 | 491 |
| Logros | 25 | 21 |
| Fuentes de puntaje | completar cosas | polvo estelar |
| Ramas sin unir | 0 | 0 (`main` = `espacio-galaxia-app`) |
