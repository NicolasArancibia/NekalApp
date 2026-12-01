# V2/J · Registro de la implementación del polvo estelar

1 de diciembre de 2026. Rama `espacio-galaxia-app`. Especificación: [J_POLVO_ESTELAR_SPEC.md](J_POLVO_ESTELAR_SPEC.md). Plan: [J_POLVO_ESTELAR_PLAN.md](J_POLVO_ESTELAR_PLAN.md).

## Qué quedó hecho

- **Regla** (`utils/progreso/polvo.ts`): cada cosa con fecha da **3 de polvo** cuando llega su día; una sola vez por cosa (clave `<id>:polvo` en `rewards`). No pagan las cosas sin fecha, notas, ideas, eventos de día completo (feriados), lo creado después de su día ni lo anterior al **2 de diciembre de 2026** (`INICIO_POLVO`). Marcar como hecho ya no da puntos (flag `PUNTAJE_POR_HECHO = false` en `vistasActivas.ts`; el código viejo sigue).
- **Niveles:** llegar al nivel `n` cuesta `30 · n · (n − 1)` de polvo.
- **Racha** y **polvo de la semana** salen del polvo (`rachaDePolvo`, `polvoSemana`).
- **Logros: 21** (el plan decía 20 por un error de cuenta). Salen «semana perfecta», «primera rutina», «primera meta» y «primer día al 100 %»; «primera mesa» pasa a ser «primera cuenta conectada»; «N cosas listas» pasa a «el centro se comió N cosas». Se reusan los ids de siempre porque `back/firestore.rules` solo acepta esos 25.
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
