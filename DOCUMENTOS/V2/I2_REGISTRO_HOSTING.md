# I2 · Registro de hosting, dominios e inicio de sesión (29 y 30/11/2026)

## 1. Estado al cerrar

| Qué | Estado |
|---|---|
| `https://www.nekal.cl` y `https://nekal.cl` | Publicadas y probadas por la persona (entrar con Google y con Outlook) |
| `https://beta.nekal.cl` | Publicada; tiene lo más nuevo (vincular al conectar) |
| `nekal-973b2.web.app` | No se tocó |
| Google | App «En producción», sin verificar, tope de 100 usuarios |
| Firebase Authentication | Correo, Google y Microsoft habilitados |
| Subida de cambios | `python hosting/subir.py beta` / `www` |

**Ojo: lo publicado no es `main`.** El 30/11 a las 06:46 otra sesión pasó esta carpeta a la rama `espacio-galaxia-app`. Las subidas con `subir.py` compilaron esa carpeta, así que `www` y `beta` incluyen el Espacio nuevo (I4: galaxia, partículas, intro). Los commits de este registro también quedaron en esa rama. Falta juntar con `main`.

**`www` va una versión atrás de `beta`:** no tiene la vinculación automática al conectar un calendario (sección 7).

## 2. En espera (no hacer sin que la persona lo pida)

1. **Aprobación de la UDD.** Microsoft pide aprobación del administrador para que Nekal use calendario y correo con la cuenta `@udd.cl`. La persona mandó la solicitud el 30/11 desde la pantalla de Microsoft. Cuando le aprueben: probar «Cuentas conectadas → Outlook» en beta.
2. **Conexión permanente de Google y Outlook.** Se dejó para después de la tesis (sección 9).
3. **Blaze.** No se instaló; hoy no hace falta. Revisar solo si Neka deja de responder por el cupo gratis.

## 3. Pendiente técnico

- **Probar la vinculación al conectar** (sección 7) en beta, con Google y con Outlook. No se probó de punta a punta. Si sirve: `python hosting/subir.py www --sin-build` (solo si `front/dist` sigue siendo la compilación probada).
- Mostrar en pantalla el resultado de esa vinculación (`avisoVinculo` existe en `utils/cuenta/formas.ts` y nadie lo usa).
- La renovación silenciosa de Google también intenta vincular: quien tenga cuenta con correo podría ganar Google como forma de entrar sin tocar nada. Decidir si debe preguntar antes.
- No se sabe si Firebase acepta la prueba de identidad de Outlook que entrega la librería de conexión (MSAL). Si no, falla en silencio.
- Privacidad y tutorial no explican que conectar una cuenta puede convertirla en forma de entrar.
- La galaxia debería verse aunque no haya nada creado (cuenta nueva). Es del Espacio.
- En la cuenta principal (beta) apareció «Hay cambios en conflicto. Revisar»; no se tocó.
- `https://nekal.cl` no redirige a `www`: son direcciones separadas para el navegador. Compartir siempre `https://www.nekal.cl`.
- `www.nekal.cl/beta` también responde (la carpeta de beta está dentro de la web).
- En los dominios autorizados de Google hay uno de `supabase.co` que no es de Nekal; no se tocó.
- Contarle al titular del hosting que existe la cuenta FTP nueva.
- El texto legal sigue marcado como borrador, sin revisión legal.

## 4. Vencimientos

| Qué | Cuándo | Qué pasa |
|---|---|---|
| Clave secreta de Microsoft (Entra → Certificados y secretos) | A los 24 meses si se eligió ese plazo; confirmar la fecha en Entra | «Entrar con Outlook» deja de funcionar hasta crear otra y pegarla en Firebase |
| Certificado de `nekal.cl` | 28/02/2027 | AutoSSL lo renueva solo |
| Tope de Google | 100 personas en toda la vida del proyecto | No se reinicia |

## 5. Pasos, en orden

### Publicar `www`
1. NIC Chile: servidores de nombre de `nekal.cl` → `dns1`, `dns2`, `dns3.hostingplus.cl`. El primer guardado falló por una cuarta fila con `nekal.cl`; se vació.
2. cPanel (`eagle.hostingplus.cl:2083`): zip de la web a `public_html/nekal.cl`. El primer zip dio error 403 (permisos `0600`); se rehízo con `0644`. El zip quedó en la papelera.
3. `.htaccess`: reglas de la app, redirección `http` → `https` y el bloque PHP que ya había.
4. Certificado: ya emitido por AutoSSL.
5. Dominios `nekal.cl` y `www.nekal.cl` registrados en Firebase, Google, reCAPTCHA y Microsoft.
6. La persona probó: entrar, Neka, Google, Outlook e instalar en el celular.

### Beta y comando de subida
7. cPanel → Dominios: `beta.nekal.cl` con raíz `public_html/nekal.cl/beta`.
8. cPanel → Cuentas FTP: `nekal-subida@nekal.cl`, limitada a `public_html/nekal.cl`. La persona escribió la contraseña; está solo en `.env.hosting` (fuera de git). El certificado válido es el de `eagle.hostingplus.cl`.
9. `hosting/subir.py`: compila, revisa que no haya claves de desarrollo, sube por FTPS y nunca borra.
10. Beta con ícono propio (Neka en cohete + «BETA») y nombre «Nekal beta». El iPhone seguía mostrando el anterior: usa la etiqueta `apple-mobile-web-app-title` y el ícono estaba guardado una semana. Ahora se cambian las etiquetas y la dirección del ícono lleva una huella. Todo en memoria: `front/dist` y `www` no cambian.
11. `.htaccess`: `Cache-Control: no-cache` para `index.html` y `manifest.json`, así la versión nueva llega al abrir. La sesión queda guardada hasta cerrar sesión.

### Entrar con Google y con Outlook
12. Botón «Entrar con Google» (ventana emergente, no redirección: en `nekal.cl` la redirección falla en varios navegadores). Google habilitado en Firebase.
13. Ojo para ver la contraseña; aviso «si entraste con Google, usa Entrar con Google».
14. Al entrar con Google, Firebase quitó la contraseña de la cuenta (correo sin verificar). «Recuperar contraseña» la devolvió y quedaron ambas.
15. Botón «Entrar con Outlook». En Entra: dirección «Web» de Firebase; la persona creó la clave secreta y la pegó en Firebase. La app admite cuentas de cualquier organización y personales.
16. La primera entrada con Outlook creó una cuenta aparte y vacía (`@udd.cl`).
17. Ajustes → «Formas de entrar» con «Vincular Google / Outlook».
18. Con permiso, se borró en Firebase la cuenta vacía de la UDD (no se puede deshacer).
19. Se vinculó Outlook (UDD) a la cuenta principal, que quedó con Google, Microsoft y correo. Entrar con Outlook lleva a esa cuenta. Firebase permite **un** Google y **un** Microsoft por cuenta.

### Google «En producción»
20. `terminos.html` y `privacidad.html` públicas, generadas desde `front/src/utils/legal.ts`.
21. Google Auth Platform → marca: página principal y esas dos direcciones. `nekal.cl` ya estaba autorizado.
22. Público → «Publicar app». Quien conecte Google ve «app no verificada» (Configuración avanzada → Ir a Nekal). Se puede volver a «Prueba».
23. Texto legal completado: responsable, contacto y las formas de entrar. Prueba `legal.cjs` actualizada.
24. Subido a `www`.

## 6. Dónde quedó registrado cada dominio

| Lugar | Qué tiene |
|---|---|
| NIC Chile | `nekal.cl` → DNS de Hostingplus |
| Firebase → Authentication → Dominios autorizados | `nekal.cl`, `www.nekal.cl`, `beta.nekal.cl`, `www.beta.nekal.cl` |
| Google Auth Platform → cliente «Nekal web» → orígenes **y** redirecciones | los cuatro, con `https://` |
| Google Auth Platform → marca | página principal, privacidad, condiciones; dominio `nekal.cl` |
| Microsoft Entra → app «Nekal» → página única | los cuatro, con `https://` |
| Microsoft Entra → Web | `https://nekal-973b2.firebaseapp.com/__/auth/handler` |
| Fraud Defense → clave «Nekal web» `6LeqJAwu…` | `nekal.cl` (cubre los subdominios) |

`www.beta.nekal.cl` quedó registrado pero no existe como sitio.

## 7. Vincular al conectar (solo en beta)

Al volver de conectar Google u Outlook, si la persona está dentro de su cuenta y todavía no tiene esa forma de entrar, se vincula (`utils/cuenta/vincular.ts`, llamado desde `ConexionesContext`).
- Google ahora pide `response_type=token id_token` con `nonce`. Google acepta la petición; la vinculación completa no se probó.
- Si la cuenta ya tiene su propio Nekal, o ya hay otra del mismo tipo, no hace nada. Las demás cuentas sirven solo para calendario y correo.
- Como invitado no vincula.

## 8. Links

- Web: https://www.nekal.cl · Beta: https://beta.nekal.cl
- Condiciones: https://www.nekal.cl/terminos.html · Privacidad: https://www.nekal.cl/privacidad.html
- Firebase: https://console.firebase.google.com/project/nekal-973b2/authentication
- Google Auth Platform: https://console.cloud.google.com/auth/overview?project=nekal-973b2
- reCAPTCHA: https://console.cloud.google.com/security/recaptcha/keys?project=nekal-973b2
- Entra: https://entra.microsoft.com → Registros de aplicaciones → Nekal
- cPanel: https://eagle.hostingplus.cl:2083 · NIC: https://clientes.nic.cl

## 9. Conexión permanente (para cuando se retome)

Hoy: el permiso de Google dura 1 hora y se renueva solo mientras haya sesión de Google en el navegador; el de Outlook, como máximo 24 horas. Con un servidor que guarde las llaves, Google no vence (salvo 6 meses sin uso, cambio de contraseña o permiso quitado) y Outlook dura 90 días renovables. Pide un programa en PHP en el hosting, llaves cifradas, dos claves secretas y actualizar la privacidad. Riesgo: las llaves del correo de la gente quedarían en un hosting compartido con otros sitios.

## 10. Subir cambios

```powershell
python hosting/subir.py beta
```

Probar en beta y pasar lo mismo:

```powershell
python hosting/subir.py www --sin-build
```

`--probar` muestra qué se subiría sin conectarse. El comando compila lo que haya en la carpeta, incluidos cambios sin commitear y la rama que esté puesta. Si se cambia `legal.ts`, hay que regenerar las dos páginas de `front/public/`.

## 11. Capturas

166 del navegador y 9 de la persona, con índice, en `DOCUMENTOS/V2/I2_CAPTURAS/INDICE.md`. **Solo en este computador, fuera de git** (muestran correos, otros dominios y contactos). La carpeta está en OneDrive.
