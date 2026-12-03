# V2/J · Registro de la implementación del polvo estelar

1 de diciembre de 2026. Rama `espacio-galaxia-app`. Especificación: [J_POLVO_ESTELAR_SPEC.md](J_POLVO_ESTELAR_SPEC.md). Plan: [J_POLVO_ESTELAR_PLAN.md](J_POLVO_ESTELAR_PLAN.md).

## Qué quedó hecho

- **Regla** (`utils/progreso/polvo.ts`): cada cosa con fecha da **3 de polvo** cuando llega su día; una sola vez por cosa (clave `<id>:polvo` en `rewards`). No pagan las cosas sin fecha, notas, ideas, eventos de día completo (feriados), lo creado después de su día ni lo anterior al **2 de diciembre de 2026** (`INICIO_POLVO`). Marcar como hecho ya no da puntos (flag `PUNTAJE_POR_HECHO = false` en `vistasActivas.ts`; el código viejo sigue).
- **Niveles:** llegar al nivel `n` cuesta `30 · n · (n − 1)` de polvo.
- **Racha** y **polvo de la semana** salen del polvo (`rachaDePolvo`, `polvoSemana`).
- **Logros: 21** (el plan decía 20 por un error de cuenta). Salen «semana perfecta», «primera rutina», «primera meta» y «primer día al 100 %»; «primera mesa» pasa a ser «primera cuenta conectada»; «N cosas listas» pasa a «el centro se comió N cosas». Se reusaron los ids de siempre porque `back/firestore.rules` solo aceptaba esos 25 (cambiado el 2/12, ver el final).
- **Disparo** (`utils/usePolvo.ts`, montado en `TabNavigator`): paga al cargar, al volver a la app, cada minuto y cuando cambian los datos; espera la primera sincronización con la nube (`puedeGanarPolvo`).
- **Espacio:** pastilla del polvo arriba a la derecha (`PolvoPastilla`) con «+N» y rebote cuando sube, y una explicación al tocarla. La guía del Espacio tiene un quinto paso sobre el polvo.
- **Tarjeta de amigos, Perfil, Resumen y editor:** hablan de polvo; la tarjeta pública usa el polvo.

## Decisiones tomadas durante la implementación

1. 21 logros y no 20 (error de cuenta del plan).
2. Las listas de logros usan `IDS_VIGENTES` (derivadas del catálogo), no `LOGRO_IDS` de `model.ts`: un id viejo ya visto que salió del catálogo se ignora y no rompe el perfil.
3. Se quitaron de `tests/progreso.cjs` las pruebas de lo que sale (semana perfecta, desmarcar) y una aserción del récord por completar.
4. El editor de ítems ya no muestra «N pts estimados» ni el bonus a tiempo.
5. Verificado en `127.0.0.1` (invitado) y no en `localhost`, porque `localhost` tenía la sesión real del autor.

## Pendiente o por mirar

- **Probar en iPhone.**
- **La chispa que vuela al centro** y un sonido del «ting» no se hicieron (opcionales en el plan). Hoy: rebote de la pastilla y «+N».
- **«Tus días» y «Hoy: N de M listo»** siguen midiendo lo completado, no el polvo.
- **Mega maqueta** sin actualizar.
- Perfil: la galaxia en pequeño en lugar de «Tus mesas».
- **Fechas de prueba:** el polvo cuenta desde el 2/12/2026; antes de esa fecha nada paga.

## Verificación

- `npm test`: 486 pasan. `npm run typecheck` limpio. `npm --prefix front run build:web` OK.
- Navegador (375×812, invitado, reloj adelantado un día): el centro se comió una cosa, la pastilla subió a 3, salió el logro «Primera cosa que se comió el centro», y al recargar no se pagó dos veces.

## Revisión final (1/12/2026)

Una instancia nueva revisó toda la rama (de `9d1f21f` a `b1fb908`) y encontró cinco problemas que se arreglaron con pruebas primero (491 pruebas pasan):

1. **Crítico: el perfil de un amigo podía botar la app.** Una tarjeta publicada con una versión anterior puede traer logros que ya no existen (`semana-perfecta`, `primera-rutina`, `primera-meta`, `primer-dia-100`). Ahora `logrosVigentes` los filtra y el contador usa `TOTAL_LOGROS` (21), no 25.
2. **Conflicto «Revisión necesaria» entre polvo y puntos por hecho.** Pasaba si otro dispositivo usaba la versión vieja (por ejemplo `www`) o con `PUNTAJE_POR_HECHO = true`. En `syncModel.ts` el polvo ahora se une por clave y los presupuestos solo chocan si hay dos distintos.
3. **La racha y el polvo de la semana dependían del día en que se abría la app.** El premio ahora lleva la fecha de la cosa.
4. **«Desde el día 1» leía los puntos viejos.** Ahora cuenta solo el polvo y dice «el centro se comió N cosas».

### Decisión del autor (no se cambió)

- **Los logros ya vistos con ids reusados ahora dicen otra cosa.** Quien vio «Primera mesa» (por crear una mesa) ve «Primera cuenta conectada»; quien vio «100 cosas listas» ve «El centro se comió 100 cosas»; quien vio un nivel con la curva vieja lo conserva. Se reusaron los ids porque Firestore solo acepta los 25 de siempre. Si molesta, la salida es cambiar `firestore.rules` (con permiso) o aceptar que las cuentas de prueba vean eso.

### Menores que quedan (no se arreglaron)

- El interruptor «Cuenta para mi puntaje» y la dificultad del editor de eventos ya no hacen nada.
- Neka todavía dice «Sumaste N puntos» (`neka.ts`).
- «Tus días» y la fila de mesa siguen hablando de lo completado.
- Con `PUNTAJE_POR_HECHO = false` ya no se crean recompensas por completar: lo sin fecha completado deja de contar en el calor de «Tus días» y en las áreas de la tarjeta.
- Si la primera sincronización falla (sin conexión), se paga con los datos del dispositivo.
- Con más de 200 cosas por pagar de una vez no se paga nada (límite de 400 documentos); es improbable.
- Una cosa con `createdAt` vacío nunca paga.
- La pastilla puede mostrar un «+N» grande si la nube reemplaza los datos.
- Sin los logros de polvo acumulado (30, 100, 300, 1.000) de la especificación §6, ni el «ting».

## 2/12/2026 · Eventos propios nunca quedan atrasados
- `espacio.ts` → `esEvento` (Evento, Visita, Meeting); `estaAtrasada` los excluye, igual que a lo de afuera. Tareas y entregas siguen igual. Pedido del autor tras comparar con Google/Outlook: un evento pasa y ya, no hay nada que completar. Prueba en `tests/vistas.cjs`.

## 2/12/2026 · Logros con id nuevo (decisión resuelta)
- `listas-N` pasa a `comidas-N` (10, 50, 100, 250, 500, 1000) y `primera-mesa` a `primera-cuenta`: quien ya había visto un logro con el significado viejo no lo hereda; lo gana de nuevo por lo que hace ahora.
- `back/firestore.rules` → `logroIds()` **suma** los siete ids nuevos y **conserva** los viejos (lo ya guardado y `www`, que va una versión atrás, siguen escribiendo con ellos). `LOGRO_IDS` en `model.ts` igual (32 en total; el catálogo usa 21). Reglas **publicadas el 2/12** con `firebase deploy --only firestore:rules` (permiso del autor); probadas antes en el emulador.
- Las tarjetas de amigos de versiones anteriores traen ids viejos: `logrosVigentes` los filtra, igual que antes.

## 3/12/2026 · Agenda parte en hoy
- `agenda()` suma el parámetro `anteriores` (por defecto `false`): sin él no sale nada de antes de hoy. Con él, vuelven ayer y anteayer pendientes, como antes. Lo atrasado (más de 2 días) y lo hecho de otro día siguen fuera. Pedido del autor al ver «martes 1» al principio. Prueba en `tests/vistas.cjs`.

## 3/12/2026 · Conexiones: renovación sola y vínculo solo al conectar
- `ConexionesContext.tsx`: una renovación silenciosa de Google ya no vincula la cuenta como forma de entrar; solo lo hace conectar a propósito. Además, al abrir la app, si el pase de una cuenta de Google venció, se renueva solo (una vez cada 30 min por cuenta, guardado en `sessionStorage`; no corre si la página acaba de volver de Google o Microsoft). Sin servidor no hay renovación por detrás: es lo más cerca posible.
- Se quitó `avisoVinculo` (nadie lo usaba) y su prueba. La privacidad dice «polvo estelar» en vez de «puntos» (`legal.ts`, `privacidad.html`, `I_TERMINOS_Y_PRIVACIDAD.md`).
- Sin probar en el navegador con una cuenta real de Google que haya vencido.
