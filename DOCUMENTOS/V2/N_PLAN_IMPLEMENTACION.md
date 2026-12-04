# Conexión permanente de Google y Outlook · Plan de implementación

> **Para quien ejecute:** seguir el plan tarea por tarea. Los pasos usan casillas (`- [ ]`) para ir marcando. Cada paso de cPanel, Google Cloud o Entra necesita un sí explícito de la autora antes de hacerse.

**Objetivo:** que Google y Outlook queden conectados sin tocar «Actualizar», con un servidor Node en `beta.nekal.cl/api` que guarda la llave larga cifrada y entrega pases cortos.

**Arquitectura:** una app Node 20 (sin Express, una sola dependencia `jose`) dentro de la cuenta de Hostingplus, montada en `beta.nekal.cl/api`. La app sigue hablando directo con Google y Microsoft; solo el pase sale del servidor. Si no hay `EXPO_PUBLIC_API_URL`, todo funciona como hoy.

**Tecnología:** Node 20 (`node:test`, `node:crypto`, `fetch`), `jose` para verificar el token de Firebase; React Native + TypeScript en `front/`.

**Spec:** [N_CONEXION_PERMANENTE.md](N_CONEXION_PERMANENTE.md)

## Restricciones globales

- No commitear `front/.env.local`, `front/.env.development.local` ni `.env.hosting`. Ni la clave de cifrado ni los secretos de cliente van en git.
- No subir a `www` sin que lo pida la autora. `subir.py www` queda fuera de este plan.
- `firestore.rules` no cambia. Si alguna tarea lo necesita, parar y preguntar.
- No tocar «Borrar mi cuenta».
- Ningún subdominio ni dominio nuevo en el cPanel: la cuenta ya tiene sus 5 entradas.
- Los archivos de otros cambios sin commitear del repo (`I_ESTADO_Y_PENDIENTES.md`, `legal.ts`, etc.) no se tocan ni se incluyen en los commits de este plan. Cada commit lista sus archivos a mano.
- Commits con la línea `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Cada tarea cierra con `npm test` verde (`front`) y, si toca el servidor, con `node --test servidor/` verde.

## Mapa de archivos

Servidor (carpeta nueva en la raíz, `servidor/`):
- `servidor/index.js` — arranque: lee variables, arma rutas. Solo cableado.
- `servidor/cifrado.js` — cifrar y descifrar llaves (AES-256-GCM). Puro.
- `servidor/estado.js` — firmar y verificar el `state` (HMAC, vence en 10 min). Puro.
- `servidor/firebase.js` — verificar token de Firebase (`iss`, `aud`, firma). Recibe las llaves por inyección.
- `servidor/almacen.js` — un archivo `<uid>.json` cifrado por persona, escritura atómica. Recibe la carpeta por inyección.
- `servidor/proveedores.js` — Google y Microsoft: armar URL, cambiar código por llave, sacar pase, revocar. Red inyectada.
- `servidor/rutas.js` — las 5 rutas (`/api/salud`, `/api/conectar`, `/api/google/vuelta`, `/api/microsoft/vuelta`, `/api/pase`, `/api/cuenta`). Recibe todas sus dependencias.
- `servidor/package.json` — `"type": "commonjs"`, `engines.node >= 20`, dependencia `jose`.
- `servidor/test/*.test.js` — pruebas con `node:test`.

App (`front/src/utils/conexiones/`):
- `servidor.ts` — único archivo de la app que habla con `/api`. Recibe `fetch` por inyección.
- `google.ts`, `microsoft.ts` — cambian solo el origen del pase cuando hay servidor.
- `front/src/utils/ConexionesContext.tsx` — con servidor, no hay renovación silenciosa por redirección.
- `front/tests/conexiones.cjs` — se amplía con casos de `servidor.ts`.

Hosting:
- `hosting/subir.py` — preservar el bloque que agrega el cPanel al `.htaccess` de beta.
- `hosting/beta/` — sin cambios.

## Tarea 1: Cifrado y estado (servidor, puro)

**Archivos:** crear `servidor/cifrado.js`, `servidor/estado.js`, `servidor/test/cifrado.test.js`, `servidor/test/estado.test.js`, `servidor/package.json`.

**Interfaces:**
- Produce: `cifrar(texto: string, clave: Buffer) -> string` (formato `v1.<iv>.<cifrado>.<tag>` en base64url), `descifrar(sobre: string, clave: Buffer) -> string` (lanza si el tag no coincide), `firmarEstado(datos: object, secreto: Buffer, ahora: number) -> string`, `verificarEstado(estado: string, secreto: Buffer, ahora: number) -> object | null` (null si firma mala o vencido).

- [ ] **Paso 1: pruebas que fallan.** `cifrado.test.js`: cifrar y descifrar devuelve el texto original; dos cifrados del mismo texto son distintos; un sobre alterado lanza error; una clave de 31 bytes lanza error. `estado.test.js`: un estado firmado se verifica dentro de 10 min; a los 10 min y 1 ms devuelve `null`; un estado con un byte cambiado devuelve `null`; un estado firmado con otro secreto devuelve `null`.
- [ ] **Paso 2: correr y ver que fallan.** `node --test servidor/test/`. Esperado: fallan por módulo inexistente.
- [ ] **Paso 3: implementar** `cifrado.js` y `estado.js` con `node:crypto`. Sin dependencias.
- [ ] **Paso 4: correr y ver que pasan.** Esperado: todas las pruebas pasan.
- [ ] **Paso 5: commit** con esos 5 archivos.

## Tarea 2: Verificar el token de Firebase (servidor, sin red real)

**Archivos:** crear `servidor/firebase.js`, `servidor/test/firebase.test.js`.

**Interfaces:**
- Consume: nada de la tarea 1.
- Produce: `verificarFirebase(token: string, opciones: { proyecto: string, llaves: (kid) => KeyLike, ahora: number }) -> Promise<{ uid: string, correo: string }>`. Lanza `Error("token")` si no pasa.

- [ ] **Paso 1: pruebas que fallan.** Con llaves de prueba generadas en el test: token válido da `uid` y `correo`; `aud` distinto a `nekal-973b2` falla; `iss` distinto falla; token vencido falla; firma de otra llave falla; `sub` vacío falla.
- [ ] **Paso 2: correr y ver que fallan.**
- [ ] **Paso 3: implementar** con `jose` (`jwtVerify`), usando como llaves las públicas de Google que se pasan por inyección. En producción la función que baja las llaves (`https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com`) se cachea según su cabecera `max-age`.
- [ ] **Paso 4: correr y ver que pasan.**
- [ ] **Paso 5: commit.**

## Tarea 3: Almacén cifrado por persona (servidor)

**Archivos:** crear `servidor/almacen.js`, `servidor/test/almacen.test.js`.

**Interfaces:**
- Consume: `cifrar`, `descifrar` (tarea 1).
- Produce: `crearAlmacen({ carpeta, clave: Buffer })` con `leer(uid) -> Llave | null`, `guardar(uid, llave) -> Promise<void>`, `borrar(uid)`, donde `Llave = { proveedor: "google" | "microsoft", correo: string, secreto: string, cuenta?: string, actualizado: number }`.

- [ ] **Paso 1: pruebas que fallan.** Guardar y leer devuelve la misma llave; el archivo en disco no contiene el `secreto` en texto; un uid con `/` o `..` se rechaza; escribir dos veces deja solo la última versión y no un archivo a medias (escritura a `.tmp` y `rename`); borrar elimina el archivo.
- [ ] **Paso 2: correr y ver que fallan.**
- [ ] **Paso 3: implementar.** Nombre de archivo = uid validado con `^[A-Za-z0-9_-]{6,128}$`.
- [ ] **Paso 4: correr y ver que pasan.**
- [ ] **Paso 5: commit.**

## Tarea 4: Proveedores con red inyectada (servidor)

**Archivos:** crear `servidor/proveedores.js`, `servidor/test/proveedores.test.js`.

**Interfaces:**
- Consume: nada de tareas anteriores.
- Produce:
  - `urlInicio(proveedor, { clientId, redirectUri, state, loginHint? }) -> string`. Google pide `access_type=offline` y `prompt=select_account consent`; Microsoft pide `response_type=code` y `scope` = `User.Read Calendars.ReadWrite Mail.ReadWrite Mail.Send offline_access`.
  - `canjearCodigo(proveedor, { codigo, redirectUri, red }) -> Promise<{ llave: Llave, correo, nombre }>`.
  - `pase(llave, { red, ahora }) -> Promise<{ token, vence, scopes } | "reconectar">`. Google: refresh token → access token (1 h). Microsoft: refresh token → access token nuevo, guarda el refresh token que Microsoft devuelva (rotación), y devuelve la llave actualizada para que el almacén la guarde.
  - `revocar(llave, { red }) -> Promise<void>` (nunca lanza: si falla, igual se borra la llave local).
- Red inyectada: `red.post(url, cuerpo) -> Promise<{ status, json }>`.

- [ ] **Paso 1: pruebas que fallan.** Con una red falsa: `urlInicio` de Google incluye `access_type=offline` y `prompt=consent`; `canjearCodigo` de Google guarda el `refresh_token` y no el `access_token`; `pase` de Google con `invalid_grant` devuelve `"reconectar"`; `pase` de Microsoft con rotación devuelve la llave con el refresh token nuevo; `revocar` que falla no lanza.
- [ ] **Paso 2: correr y ver que fallan.**
- [ ] **Paso 3: implementar** con las URLs oficiales (`oauth2.googleapis.com/token`, `oauth2.googleapis.com/revoke`, `login.microsoftonline.com/common/oauth2/v2.0/token`). El cliente de Microsoft se autentica con el secreto (`client_secret`).
- [ ] **Paso 4: correr y ver que pasan.**
- [ ] **Paso 5: commit.**

## Tarea 5: Rutas del servidor y arranque (servidor)

**Archivos:** crear `servidor/rutas.js`, `servidor/index.js`, `servidor/test/rutas.test.js`.

**Interfaces:**
- Consume: todo lo anterior.
- Produce: `crearRutas({ firebase, almacen, proveedores, estadoSecreto, origenes, ahora, redirectUri }) -> (req, res) => Promise<void>`.
- Rutas:
  - `GET /api/salud` → `200 {ok:true}`. Sin token. Es la primera ruta que se prueba en beta.
  - `POST /api/conectar` (token Firebase en `Authorization`, cuerpo `{proveedor, loginHint?, origen}`) → `200 {url}`.
  - `GET /api/{google|microsoft}/vuelta?code&state` → guarda la llave y responde `302` a `https://beta.nekal.cl/#conexion=ok&proveedor=…` (o `www` según el `state`). Errores: `#conexion=error&motivo=…`.
  - `POST /api/pase` (token Firebase, cuerpo `{correo, proveedor}`) → `200 {token, vence, scopes}` o `409 {motivo:"reconectar"}` o `404` si no hay llave.
  - `DELETE /api/cuenta` (token Firebase, cuerpo `{correo, proveedor}`) → `200` tras revocar y borrar.
- CORS: solo `https://beta.nekal.cl` y `https://www.nekal.cl`; cualquier otro origen no recibe encabezados.
- Cada respuesta tiene `Cache-Control: no-store`.

- [ ] **Paso 1: pruebas que fallan.** Con dependencias falsas: sin token → `401`; token de otra persona no ve llaves ajenas (el uid sale del token, no del cuerpo); `state` reusado → `#conexion=error`; `/api/pase` sin llave → `404`; la respuesta nunca contiene `refresh_token` ni `secreto`; origen no permitido no recibe `Access-Control-Allow-Origin`.
- [ ] **Paso 2: correr y ver que fallan.**
- [ ] **Paso 3: implementar** `rutas.js` y `index.js`. `index.js` lee `NEKAL_CLAVE_CIFRADO` (64 hex), `NEKAL_SECRETO_ESTADO`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `NEKAL_CARPETA_DATOS` y falla con un mensaje claro si falta alguna. El arranque se hace con el `app.js`/`server.js` que pida el cPanel (ver tarea 6).
- [ ] **Paso 4: correr y ver que pasan.**
- [ ] **Paso 5: commit.**

## Tarea 6: Primera prueba viva en beta (cPanel)

Esta tarea es la que decide si el resto sigue. Cada paso de cPanel se hace con un sí de la autora.

**Archivos:** `hosting/subir.py` (ver paso 4), y la carpeta `servidor/` subida a la cuenta.

- [ ] **Paso 1: revisar que la cuenta sigue igual.** Leer la lista de dominios y `Setup Node.js App` (solo lectura). Esperado: 5 entradas de dominio y ninguna app Node.
- [ ] **Paso 2: cerrar el formulario abierto de `api.nekal.cl`** sin enviar. (Pregunta explícita de la autora.)
- [ ] **Paso 3: crear la app Node** (con sí de la autora): Node 20.20.2, modo Production, raíz de la aplicación fuera de `public_html` (por ejemplo `nekal-api`), URL `beta.nekal.cl` con la ruta `/api`, archivo de inicio `index.js`. Agregar las variables de entorno de la tarea 5 con valores generados en el computador, nunca escritos en el chat. Instalar paquetes desde el cPanel.
- [ ] **Paso 4: revisar el `.htaccess` de beta** y corregir `subir.py` para que, al subir, conserve el bloque `# BEGIN … / # END` de la app Node y el de cPanel. Probar con `python hosting/subir.py beta --probar` antes de subir nada.
- [ ] **Paso 5: subir `servidor/` a la carpeta de la app** (con sí de la autora; FTP o Administrador de archivos, sin tocar `public_html`). Reiniciar la app desde el cPanel.
- [ ] **Paso 6: probar** `https://beta.nekal.cl/api/salud` → debe responder `{"ok":true}`. Si responde la página de la app web, parar: el `.htaccess` está interceptando `/api` y hay que corregir la regla antes de seguir.
- [ ] **Paso 7: commit** de `hosting/subir.py` y del arranque.

## Tarea 7: Cliente del servidor en la app (`servidor.ts`)

**Archivos:** crear `front/src/utils/conexiones/servidor.ts`; ampliar `front/tests/conexiones.cjs`.

**Interfaces:**
- Consume: nada del servidor en runtime; solo la forma de sus respuestas (tarea 5).
- Produce: `servidorActivo(): boolean` (true si `EXPO_PUBLIC_API_URL` existe); `pedirConexion(token, {proveedor, loginHint?, origen}, red?) -> Promise<string>` (devuelve la URL); `pedirPase(token, {proveedor, correo}, red?) -> Promise<{token, vence, scopes} | "reconectar" | "sin_llave">`; `pedirDesconexion(token, {proveedor, correo}, red?) -> Promise<void>`. Por defecto `red = fetch`.

- [ ] **Paso 1: pruebas que fallan** (en `conexiones.cjs`, con red falsa): `pedirPase` manda el token en `Authorization`, nunca en la URL; `409` devuelve `"reconectar"`; `404` devuelve `"sin_llave"`; error de red lanza un error con mensaje corto; `servidorActivo` es falso sin variable.
- [ ] **Paso 2: correr y ver que fallan** con `npm test` (desde `front/`).
- [ ] **Paso 3: implementar.** Sin tipos nuevos fuera de este archivo.
- [ ] **Paso 4: correr y ver que pasan.** `npm test` y `npm run typecheck`.
- [ ] **Paso 5: commit.**

## Tarea 8: Google y Microsoft usan el servidor cuando está

**Archivos:** modificar `front/src/utils/conexiones/google.ts` y `microsoft.ts`.

**Interfaces:**
- Consume: `servidor.ts` (tarea 7).
- Produce: sin cambios de firma para `ConexionesContext`: `iniciarGoogle`, `paseGoogle`, `iniciarMicrosoft`, `paseMicrosoft` siguen igual; con servidor, `iniciarX` pide la URL al servidor y redirige; `paseX` pide el pase al servidor (y guarda el resultado en el dispositivo como hoy, con la misma clave).

- [ ] **Paso 1: pruebas que fallan** en `conexiones.cjs`: con servidor activo, `paseGoogle` no usa la clave de sesión antigua sino lo que devuelve el servidor (función pura que recibe el resultado, probada sin red).
- [ ] **Paso 2: correr y ver que fallan.**
- [ ] **Paso 3: implementar.** Sin servidor, el código de hoy queda igual (camino de vuelta).
- [ ] **Paso 4: correr y ver que pasan.** `npm test`, `npm run typecheck`, `npm --prefix front run build:web`.
- [ ] **Paso 5: commit.**

## Tarea 9: Contexto sin renovación por redirección

**Archivos:** modificar `front/src/utils/ConexionesContext.tsx`; ampliar `front/tests/conexiones.cjs` si hace falta una función pura nueva (`estadoConServidor` en `estado.ts`).

**Interfaces:**
- Consume: `servidor.ts` y los pases de la tarea 8.
- Produce: con servidor, la renovación al abrir (líneas del bloque «Los pases de Google duran una hora…») no se usa; `estado` pasa a «actualizar» solo si el servidor responde `reconectar`; «Actualizar» en Ajustes queda oculto con servidor.

- [ ] **Paso 1: pruebas que fallan:** con servidor, una cuenta con pase vencido no entra en «actualizar» por el reloj; `reconectar` sí.
- [ ] **Paso 2: correr y ver que fallan.**
- [ ] **Paso 3: implementar** el cambio mínimo en el contexto y en Ajustes.
- [ ] **Paso 4: correr y ver que pasan**, más `npm test`, `typecheck` y `build:web`.
- [ ] **Paso 5: commit.**

## Tarea 10: Consolas (Google y Entra), de a un clic, con sí

**Archivos:** ninguno en el repo; cambios en las consolas de la autora.

- [ ] **Paso 1: Google Cloud.** Agregar `https://beta.nekal.cl/api/google/vuelta` en las redirecciones del cliente web (proyecto `nekal-973b2`). Confirmar que la app esté en «Público».
- [ ] **Paso 2: Entra.** Agregar la plataforma «Web» con `https://beta.nekal.cl/api/microsoft/vuelta`. Crear el secreto de cliente y anotar su fecha de vencimiento (máximo 24 meses). El valor del secreto va directo a las variables del cPanel; nunca al chat ni a un archivo.
- [ ] **Paso 3: Variables del cPanel** de la app: `GOOGLE_CLIENT_SECRET`, `MICROSOFT_CLIENT_SECRET` y el resto de la tarea 5. Reiniciar.

## Tarea 11: Prueba de punta a punta en beta

- [ ] **Paso 1:** subir la app web a beta con `python hosting/subir.py beta` (con sí de la autora) y verificar que `subir.py` no borró el bloque del cPanel (`--probar` antes).
- [ ] **Paso 2:** en `beta.nekal.cl`, conectar Google y luego Outlook. Esperado: vuelve con «conectada» y sin errores.
- [ ] **Paso 3:** cerrar la app, esperar más de 1 hora y abrirla de nuevo sin tocar nada. Esperado: sigue «activa» y los eventos se actualizan.
- [ ] **Paso 4:** desconectar Outlook. Esperado: la llave se borra en el servidor (`/api/pase` devuelve `404`).
- [ ] **Paso 5:** reconectar y repetir el paso 3 con Outlook al menos una vez. El plazo de 90 días no se puede probar hoy: se anota como pendiente.
- [ ] **Paso 6:** registrar en `DOCUMENTOS/V2/N_REGISTRO_IMPLEMENTACION.md` qué se probó, cuándo y qué quedó pendiente, con capturas en `I2_CAPTURAS` si la autora lo pide.

## Tarea 12: Documentación al cerrar

- [ ] **Paso 1:** actualizar `I_TERMINOS_Y_PRIVACIDAD.md`, `legal.ts` y regenerar `front/public/privacidad.html` y `terminos.html` (la prueba `legal.cjs` debe pasar).
- [ ] **Paso 2:** actualizar `CLAUDE.md` (la línea de Conexiones: ya no todos los pases viven solo en el dispositivo), `I2_REGISTRO_HOSTING.md` §9, `I_ESTADO_Y_PENDIENTES.md` y `RECORDAR_ACTUALIZAR.md`.
- [ ] **Paso 3:** `SISTEMA_DE_DISENO/REGISTRO_DE_CAMBIOS.md` solo si cambió algún texto de pantalla.
- [ ] **Paso 4:** commit de documentación. Nada se sube a `www`.

## Revisión de enfoque

Casos que las pruebas de arriba no cubren y que más probablemente rompen algo para quien use la app. Cada uno tiene su prueba en la tarea que lo posee.

1. **Dos renovaciones de Outlook a la vez** (abrir dos pestañas): la segunda usa un refresh token ya rotado y Microsoft lo rechaza. Prueba en la tarea 4 (cola por cuenta; la segunda espera y reusa el pase vigente).
2. **Estado de vuelta reusado** (volver atrás en el navegador y recargar la página de vuelta): no debe conectar dos veces ni romper la sesión. Prueba en la tarea 5.
3. **Permiso quitado desde la cuenta de Google**: `invalid_grant` debe pasar a «reconectar», no a error silencioso. Prueba en la tarea 4.
4. **Servidor caído o dormido**: la app sigue mostrando lo último y reintenta sin pantalla de error. Prueba en la tarea 7.
5. **Token de Firebase vencido** (la sesión de Nekal dura más que el token): el servidor responde `401` y la app pide volver a entrar, sin perder datos locales. Prueba en la tarea 2 y en la tarea 7.

## Ejecución

Cuando se apruebe, el orden es 1 → 5 (servidor en local, sin cPanel), después 6 (primera prueba viva), 7 → 9 (app), 10 (consolas), 11 (punta a punta) y 12 (documentación). La tarea 6 se detiene si `/api/salud` no responde: no se sigue sin resolverla.
