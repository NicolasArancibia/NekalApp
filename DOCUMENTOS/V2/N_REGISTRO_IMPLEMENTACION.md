# N · Registro de implementación (4/12/2026)

Rama: `conexion-permanente`. Spec: `N_CONEXION_PERMANENTE.md`. Plan: `N_PLAN_IMPLEMENTACION.md`.
Pruebas: `npm test` 525/525; `npm run typecheck` limpio. Build web y subida a `beta.nekal.cl` (no `www`).

## Qué quedó hecho

### Conexión permanente (plan, tareas 1–9)
Un servidor Node en el cPanel (`beta.nekal.cl/api`) guarda la llave larga de Google y Outlook, cifrada por persona en un archivo fuera de la web. La app sigue hablando directo con Google y Microsoft; el servidor solo renueva el acceso.

| Tarea | Commit | Qué |
|---|---|---|
| 1 | `2e2e126` | Cifrado de llaves y estado firmado |
| 2 | `a5b0220` | Verificar el token de Firebase con `jose` |
| 3 | `4f6e4d6`, `64845cf` | Almacén cifrado por persona (varias cuentas por persona) |
| 4 | `86a1db0` | Proveedores Google y Microsoft con red inyectada |
| 5 | `0a7cbf3` | Rutas `/api` y arranque |
| 6 | `9ccd28c` | Arranca también cuando lo carga `lsnode` del cPanel |
| 7 | `e0d94d9` | Cliente del servidor en la app (`servidor.ts`) |
| 8 | `d86cf73` | Google y Microsoft usan el servidor cuando está |
| 9 | `00413ff` | El contexto usa el servidor y no renueva por redirección |

Tareas 10 (consolas de Google y Entra) y 11 (prueba viva en beta) se hicieron con la autora, paso a paso. La autora confirmó que las conexiones funcionan y que la sesión abre directo.

Lo que NO cambió (según el spec): `eventos.ts`, `espejo.ts`, `sincronizar.ts`, `correo*.ts`, `bandeja.ts`, Firestore y `firestore.rules`, y «Entrar con Google/Outlook».

### Correo con importancia (V2/N, fuera del plan)
- `f3b745c`: el correo carga al abrir la app y lo importante sale de reglas fijas (universidad, personas; tiendas y avisos no).
- `f90929c`: botón «¿Qué es importante para ti?» (personas, mi universidad, mis proyectos, esconder promociones, todo lo de una cuenta). Se guarda por dispositivo.

### Conflictos y logros entre dispositivos (V2/N, fuera del plan)
La causa de los «Hay cambios en conflicto» que volvían: dos dispositivos copiaban el mismo ítem a Outlook a la vez y cada uno guardaba su propio enlace al calendario (`origen`/`copias`). Eso chocaba y dejaba «Cambia algo interno» en la hoja. Además, el mismo logro visto en dos dispositivos también chocaba, así que el «visto» no llegaba a la nube y el logro volvía a aparecer.
- `8b6d9bc`: «Revisar» abre la hoja de resolver directo.
- `38d93db`: el aviso dice qué cosa chocó entre dispositivos; la hoja muestra el área.
- `916ead4`: los enlaces de calendario se unen por cuenta (no chocan); la copia sobrante en el calendario «Nekal» se borra en la pasada; un mismo logro visto queda con la primera fecha; el logro se marca visto al aparecer.
- `432d993`: Neka recibe los choques ya calculados (los mismos de la Agenda). Antes solo veía horas de inicio y decía «no hay choques».

## Decisiones tomadas (con su costo si están mal)
- **Un enlace de calendario no es un conflicto** (`916ead4`). Si dos dispositivos cambian el mismo enlace, gana el de la nube. Costo si está mal: un enlace viejo podría quedar en lugar del nuevo; no se pierde contenido.
- **Logro visto: queda la primera fecha.** Costo: la fecha que muestra el logro puede ser la del otro dispositivo, unos minutos antes.
- **Copia sobrante en el calendario «Nekal» se borra allá.** Costo: si la copia era de verdad y no un duplicado, hay que volver a crearla desde Nekal.
- **Texto legal:** la privacidad ahora dice que una llave de renovación cifrada vive en el servidor, y que se borra al desconectar. Costo: si el texto no coincide con lo que hace el servidor, es un error legal; por eso queda como borrador sin revisión legal.

## Verificado en vivo (beta, cuenta de la autora, 4/12)
- El aviso de conflicto dice «"Cumpleaños Papá" se cambió distinto…» y «Conservar mis cambios» lo resolvió.
- Los dos duplicados de «Cumpleaños Papá» (Outlook) se mandaron a la papelera; el evento sobrante se borra en la pasada.
- Neka ve el choque del sábado (Maratón de series / Paseo en bici), propuso moverlo y se aceptó. Quedó sin choques.
- Choque de prueba creado en Nekal: se copió a Outlook y Google, Neka lo movió, y se mandó a la papelera.

## Lo que NO se verificó
- Logros nuevos apareciendo en vivo (no se provocó uno). Solo está probado con pruebas automáticas.
- La app en el iPhone con esta versión.
- La web `www` (no se subió, a propósito).

## Pendientes
- Recargar Nekal en el iPhone y repetir: conflicto, logros y choques.
- Probar un logro nuevo de punta a punta.
- Subir a `www` solo cuando la autora lo pida (su `.htaccess` no se toca).
- Dos cosas de seguridad que son de la autora: desactivar el secreto de Google que termina en `y64v`, y rotar las claves que aparecieron en una captura del cPanel.
- El `.htaccess` de beta perdió el bloque de registro de PHP; revisar.
- Términos y privacidad: sin revisión legal.
