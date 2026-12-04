# N · Conexión permanente de Google y Outlook (spec, 3/12/2026)

Estado: **construido el 4/12/2026**; registro en `N_REGISTRO_IMPLEMENTACION.md`.

## 1. Qué se quiere

Que Google y Outlook queden conectados sin tocar «Actualizar» ni volver a vincular. Hoy el pase de Google dura 1 hora y el de Outlook, como máximo, 24 horas (una app que vive solo en el navegador no puede más). Con un servidor que guarde la llave de larga duración, Google no vence (salvo 6 meses sin uso, cambio de contraseña o permiso quitado) y Outlook dura 90 días y se renueva cada vez que se usa.

Para quién: 1 a 5 personas a la vez (la autora y quien pruebe). No se diseña para más.

## 2. Qué NO cambia

- La app sigue hablando directo con Google y Microsoft para leer y escribir calendario y correo. Todo `eventos.ts`, `espejo.ts`, `sincronizar.ts`, `correo*.ts`, `bandeja.ts` queda igual.
- Firestore y `firestore.rules` no se tocan. `settings/conexiones` sigue guardando solo `cuentas`, `ofrecido` y `destinos`.
- «Entrar con Google/Outlook» (`utils/cuenta/`) sigue como está.
- El pase corto de 1 hora sigue viviendo solo en el dispositivo. Lo único nuevo es que **la llave larga vive cifrada en el servidor**.

## 2b. Dónde vive el servidor

Una app Node 20 en el cPanel del Hosting Plus (Setup Node.js App), **sin crear dominios ni subdominios nuevos** (la cuenta ya tiene sus 5). Se monta en `https://beta.nekal.cl/api`. La carpeta de la app queda fuera de `public_html`, en su propia carpeta en el home. No se toca nada de los demás sitios de la cuenta.

Para `www.nekal.cl` no se crea otra app: la web de `www` llama al mismo servidor en `https://beta.nekal.cl/api` (con CORS permitido solo para beta y www). Así pasar a `www` no toca su `.htaccess`. Se decide al momento de subir a `www`.

## 3. El servidor (carpeta `servidor/` del repo)

Node 20 sin Express; una sola dependencia: `jose` (verificar el token de Firebase).

| Ruta | Qué hace |
|---|---|
| `POST /api/conectar` | Recibe el token de Firebase y el proveedor. Devuelve la dirección de Google o Microsoft a la que mandar a la persona, con un `state` firmado (uid, proveedor, origen, vence en 10 min). |
| `GET /api/google/vuelta`, `GET /api/microsoft/vuelta` | Valida el `state`, cambia el código por la llave larga, la guarda cifrada y devuelve a la persona a beta o www con `#conexion=ok` (sin ningún pase en la dirección). |
| `POST /api/pase` | Con el token de Firebase y el correo, entrega un pase de 1 hora (`token`, `vence`, `scopes`). Si la llave murió, responde `reconectar`. |
| `DELETE /api/cuenta` | Desconectar: revoca en Google o Microsoft y borra la llave. |

Reglas del servidor:
- Identifica a la persona verificando el token de Firebase (`iss` y `aud` del proyecto `nekal-973b2`) con las llaves públicas de Google. No necesita cuenta de servicio ni plan Blaze.
- Cada persona solo ve sus propias llaves (el uid sale del token, nunca del pedido).
- CORS solo para `https://beta.nekal.cl` y `https://www.nekal.cl`.
- Microsoft entrega una llave nueva en cada uso: las renovaciones de una misma cuenta van de a una (cola por uid+cuenta) y se guarda el pase vigente en memoria hasta 5 min antes de vencer.
- Nunca se escribe en el log una llave, un pase ni un código.

## 4. Dónde y cómo se guardan las llaves

- Un archivo por persona (`<uid>.json`) en una carpeta de datos fuera de `public_html`, cifrado con AES-256-GCM. Escritura atómica.
- La clave de cifrado (32 bytes) y los secretos de cliente de Google y Microsoft van como **variables de entorno de la app Node en el cPanel**. No van en git, ni en `.env.local`, ni en la web.
- Variables públicas nuevas de la app: solo `EXPO_PUBLIC_API_URL` (`https://beta.nekal.cl/api`). Sin ella la app funciona como hoy (sirve también para volver atrás).

## 5. Cambios en la app (`front/`)

- Archivo nuevo `utils/conexiones/servidor.ts`: único que habla con `/api`. Puro con la red inyectada, probado con una red falsa.
- `google.ts` y `microsoft.ts`: si hay `EXPO_PUBLIC_API_URL`, conectar pide la dirección al servidor y `paseGoogle`/`paseMicrosoft` piden el pase a `/api/pase`.
- `ConexionesContext.tsx`: con servidor, se elimina la renovación silenciosa por redirección y el estado «actualizar» pasa a ser «reconectar» solo cuando el servidor lo pide.
- Ajustes: «Actualizar» deja de verse con servidor.
- Microsoft: la parte de entrar con MSAL queda; conectar el calendario y el correo pasa por el servidor.

## 6. Consolas (con tu sí, de a un clic)

- **cPanel:** crear la app Node (versión 20, modo Production, raíz fuera de `public_html`, URL `beta.nekal.cl` + ruta `api`) y las variables de entorno.
- **Google Cloud:** agregar la redirección `https://beta.nekal.cl/api/google/vuelta` al cliente web que ya existe. Comprobar que la app esté en «Público» (el registro I2 dice que sí; en «Prueba» la llave muere a los 7 días).
- **Entra:** agregar plataforma «Web» con `https://beta.nekal.cl/api/microsoft/vuelta` y crear un secreto de cliente (vence en máximo 24 meses).

## 7. Hallazgo sobre el hosting (hay que resolver)

`hosting/.htaccess` redirige a `index.html` toda ruta que no sea archivo ni carpeta, y `hosting/subir.py` **sube ese `.htaccess` encima del de beta en cada subida**. Al crear la app Node, el cPanel agrega un bloque de configuración al `.htaccess` de beta. Dos consecuencias a verificar al montar:
1. Que `/api` llegue al servidor y no a `index.html`.
2. Que `subir.py` no borre el bloque del cPanel: debe conservarlo (leer el `.htaccess` remoto y mantener ese bloque) o dejar de reescribir el archivo cuando ya tenga el bloque.

Es lo primero que se prueba, antes de escribir el resto, con un `/api/salud` de un solo mensaje.

## 8. Pruebas

- Con `node:test` o el runner propio, sin red real: cifrado y descifrado, `state` firmado y vencido, verificación del token de Firebase con llaves de prueba, cola por cuenta, renovación de Microsoft que rota la llave, rutas con proveedores falsos.
- La app: `servidor.ts` con red falsa; el contexto sin servidor sigue igual.
- `npm test`, `npm run typecheck` y `build:web` antes de dar nada por terminado.
- A mano en beta: conectar Google y Outlook, cerrar, esperar más de 1 hora (Google) y confirmar que sigue «activa» sin toque; simular el vencimiento del pase de Outlook y confirmar la renovación; desconectar y comprobar que revoca. **El «dura 90 días» de Outlook no se puede comprobar hoy: solo se ve usándola.**

## 9. Riesgos y decisiones

- Las llaves de Gmail y Outlook de las personas quedan cifradas en un hosting compartido. Si alguien entra al hosting podría sacar la clave y las llaves. Es razonable para 5 personas y la tesis, pero hay que decirlo en términos y privacidad.
- La app Node se duerme sin uso: la primera llamada puede tardar unos segundos.
- Si se cae el servidor, la conexión no se renueva, pero lo ya cargado y el resto de la app siguen funcionando.
- Producción (`www`) quedaría dependiendo de `beta.nekal.cl/api`. Si más adelante molesta, se monta una segunda app en `www`.

## 10. Al cerrar

Actualizar `I_TERMINOS_Y_PRIVACIDAD.md` y `legal.ts` (regenerar `privacidad.html`), `CLAUDE.md` (la línea de Conexiones: «los pases viven en el dispositivo» ya no es todo), `I2_REGISTRO_HOSTING.md` §9, `I_ESTADO_Y_PENDIENTES.md`, `RECORDAR_ACTUALIZAR.md` y `SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md` si cambia algún texto de pantalla. Subir a `www` solo si se pide.

## 11. Fuera de esta spec

Sincronizar el calendario con la app cerrada (el servidor tendría que escribir en Firestore). El servidor MCP remoto.
