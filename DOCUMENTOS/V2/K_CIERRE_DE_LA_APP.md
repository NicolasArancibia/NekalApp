# V2/K · Hoja de ruta para cerrar la app (1/12/2026)

Meta del autor: **dejar la app real y lista, no solo lo que se está haciendo ahora**, y subida. Lo que dependa de terceros queda en espera. Entrega de la tesis: ~10 de diciembre.

Los plazos son una **estimación**, no un compromiso: dependen de lo que salga al probar.

## Orden de trabajo

| # | Qué | Quién | Estado | Estimado |
|---|---|---|---|---|
| 1 | **Polvo estelar**: puntaje nuevo, niveles y logros rehechos, pastilla y ting | Claude | **Hecho el 1/12**: implementado y verificado (`J_REGISTRO_IMPLEMENTACION.md`); falta probar en iPhone | 1 y 2 de dic |
| 2 | **Borrar mi cuenta** (lo exige la ley 21.719 y Google): botón en Ajustes con confirmación que borra tus datos y tu cuenta | Claude | **En pausa por pedido del autor (2/12): hablarlo antes, no hacer nada.** Puede pedir un cambio en `firestore.rules`: se pide permiso antes | por hablar |
| 3 | **Ajustes reordenado**: grupos (Cuenta, Cuentas conectadas, Neka, Jornada, Ayuda, Legal, Avanzado plegado), selector de hora para la jornada y número de versión | Claude | **Hecho el 2/12** (grupos, selector de hora, versión) | 4 de dic |
| 4 | **Textos y documentos al día**: términos (conectar una cuenta puede ser una forma de entrar), paso «Conecta tus cuentas» del tutorial, mega maqueta, sistema de diseño | Claude | **Casi** (2/12): términos, «Conecta tus cuentas» y registros al día; falta redibujar la mega maqueta | 5 de dic |
| 5 | **Unir todo a `main` y dejarlo en beta** (corriendo pruebas, typecheck y build) | Claude, con OK del autor | La unión de ramas ya está hecha en `espacio-galaxia-app` | 6 de dic |
| 6 | **Probar en el iPhone** y con estudiantes | Autor | Sin empezar. Beta ya sirve para probar en el celular | 6 a 8 de dic |
| 7 | **Publicar en `www.nekal.cl`** | Claude, **solo cuando el autor lo pida** | `www` va una versión atrás de `beta` | 9 de dic |
| 8 | **MCP local** (que Claude Desktop lea la semana y proponga cambios) | Claude | Opcional: solo si sobra tiempo; si no, queda como proyección explicada | si sobra |

## Criterio de «listo» para cada punto

- Pruebas (`npm test`), `npm run typecheck` y `npm --prefix front run build:web` limpios.
- Visto en el navegador, con tamaño de celular.
- Registrado en `I4_REGISTRO_IMPLEMENTACION.md` (o el registro de su corrida) y revisado contra `RECORDAR_ACTUALIZAR.md`.
- Commit local con un mensaje claro.

## En espera por pedido del autor

La aprobación de la UDD, la conexión permanente de Google y Outlook, y Blaze no se tocan hasta que el autor avise. No se mencionan al listar pendientes.

## Fuera de la entrega (proyección en la presentación)

Cobro real de planes, LinkedIn y otras apps, amigos con la U, MCP remoto para cualquier persona.
