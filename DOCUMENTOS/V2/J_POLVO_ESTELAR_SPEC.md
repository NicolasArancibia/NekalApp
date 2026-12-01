# V2/J · Polvo estelar: puntaje nuevo, niveles y logros (especificación)

Estado: **aprobada por el autor el 1/12/2026 e implementada el mismo día** (ver `J_REGISTRO_IMPLEMENTACION.md`; el catálogo quedó en 21 logros) («sí a todo»). Decisiones: empezar de cero (opción A, sección 5), **K = 30** (sección 4) y seguir con la implementación. Reemplaza el puntaje de V2/E (`utils/progreso/`, `pointsFor` en `model.ts`).

## 1. Qué problema resuelve

El puntaje actual premia **marcar cosas como hechas**, con dificultad, prioridad y bonus a tiempo. Eso es complejo, castiga a quien no marca, y no refleja lo que el autor quiere: que el puntaje sea de cada persona, según cuántas cosas tenga y haga, sin topes ni restricciones.

## 2. Idea

Cada cosa con fecha que **llega a su día** le da polvo estelar al centro del Espacio. Se gana sola, sin hacer nada. El centro «se la come» y suena el «ting» (el polvo del centro es el mismo que se ve en el círculo).

## 3. Reglas (propuestas)

| Regla | Valor propuesto | Por qué |
|---|---|---|
| Cuánto da una cosa | **3 polvo**, fijo | Simple y sin trampa: no depende de dificultad ni prioridad |
| Cuándo | El día que llega su fecha (`scheduledAt` o `dueAt`), aunque la app se abra después | «Llega su día y se lo come» (maqueta 10) |
| Cosas sin fecha | 0 | No llegan a ningún día |
| Notas e ideas | 0 | No aparecen en el círculo (ya es así) |
| Eventos de Google y Outlook | **Sí, 3** (decisión del autor, 1/12) | Cuentan como cosas de su día |
| Marcar como hecho | No da polvo; el check queda como marca personal | Para no premiar dos veces lo mismo |
| Cosas atrasadas | Dan polvo el día que llegaron, igual que las demás | Sin castigos ni topes |
| Repetidos (espejo) | Una cosa = un solo polvo, aunque esté en dos calendarios | Evita contar dos veces |

**Idempotencia:** cada cosa guarda su polvo una sola vez (clave `item:<id>:polvo`), igual que hoy con las recompensas (`rewards`). Así no se duplica al sincronizar ni al reabrir.

## 4. Niveles

Curva con el mismo estilo que hoy: llegar al nivel `n` cuesta `K · n · (n − 1)` polvo.

- Propuesta: **K = 30**. Nivel 2 = 60 polvo (20 cosas), nivel 5 = 600 (≈ 67 cosas), nivel 10 = 2.700 (≈ 900 cosas).
- `nivelDe` y `puntosParaNivel` se quedan igual en forma; solo cambia K. Las pruebas de `progreso.cjs` se ajustan.

## 5. Historial de puntos actuales (decisión pendiente)

Hoy hay puntos ganados con las reglas viejas. Opciones:

- **A (propuesta):** empezar de cero el 2 de diciembre. Los puntos viejos quedan en el registro (`rewards`) pero no cuentan para el nivel nuevo.
- **B:** convertirlos: `puntos viejos ÷ 3` = polvo inicial. Conserva el avance, pero mezcla dos reglas.

## 6. Logros (rehechos)

Se quitan: «Primera mesa», «Primera rutina», «Primera meta», «Primer día al 100 %», «Cosas listas» y «Semana perfecta» (dependen de completar y de mesas/rutinas/metas).

Se agregan o cambian (familia «polvo» y «constancia»):
- **Polvo:** 30, 100, 300, 1.000 de polvo acumulado.
- **Niveles:** 5, 10, 15, 20 (se mantienen).
- **Días seguidos:** racha de días en los que el centro se comió algo (3, 7, 14, 30, 60, 100). Reemplaza la racha de «días cumplidos».
- **Primeras veces:** primera cosa que se comió el centro; primera conexión de calendario (Google u Outlook); primer audio a Neka; primer plan de Neka aceptado (se mantienen los que no dependen de mesas).

Los logros ya conseguidos se conservan (`logros` guarda ids vistos).

## 7. Dónde cambia el código

| Parte | Cambio | Archivos (aprox.) |
|---|---|---|
| Regla de polvo | `pointsFor` → 3 si la cosa tiene fecha y llegó su día; idempotente por cosa | `utils/model.ts` |
| Recompensas | Misma tabla `rewards`, motivo nuevo «Polvo estelar» | `utils/model.ts` |
| Nivel | Misma forma, K = 30 | `utils/progreso/nivel.ts` |
| Logros | Catálogo nuevo; ids viejos mapeados a «visto» | `utils/progreso/logros.ts` |
| Espacio | Contador de polvo arriba (la pastilla), «ting» y +3 al llegar cada día | `components/ui/espacio/TiempoVista.tsx`, `CentroTiempo.tsx`, `pages/EspacioTrabajo.tsx` |
| Resumen y Perfil | Textos y niveles con polvo; sin «completadas» | `pages/Resumen.tsx`, `pages/Perfil.tsx` |
| Amigos | La tarjeta muestra nivel y polvo; sin cambios en reglas de Firestore | `utils/amigos/tarjeta.ts` |
| Textos de ayuda | «¿Cómo se calculan los puntos?» y tutorial (Resumen y Perfil) | `pages/Ajustes.tsx`, `utils/tutorial.ts` |

**Firestore:** no cambian las reglas. `rewards` ya existe; solo cambia el motivo. Si el autor elige la opción B, la conversión se hace una vez y queda marcada.

## 8. Qué NO se toca

- Los flags y la galaxia (V2/I4) siguen igual; solo se agrega la pastilla y el ting.
- No se borra código de puntajes viejos sin pedirlo: se deja sin usar, como con las mesas.

## 9. Pruebas que tendrá

- Una cosa con fecha da 3 una sola vez, aunque se reabra, se edite o se sincronice.
- Sin fecha, nota o idea: 0.
- Evento externo con fecha: 3; si aparece en dos calendarios: 3 en total.
- Nivel: curva exacta con K = 30.
- Logros: cada uno se desbloquea con su condición y no se repite.
- Espacio: el polvo sube una vez por día llegado.

## 10. Preguntas para el autor (una a la vez)

1. **Historial (sección 5):** ¿empezar de cero (A) o convertir los puntos viejos (B)?
2. ¿Sirve **K = 30** para los niveles, o prefieres que suban más lento o más rápido?
3. ¿Revisas este documento antes de que empiece a programarlo?

## 11. Pasos siguientes (cuando apruebes)

1. Escribir el plan de implementación (`superpowers:writing-plans`).
2. Implementar en `espacio-galaxia-app` con TDD: primero las pruebas de reglas y nivel.
3. Verificar en navegador (contador, ting y logros) y en tests.
4. Registrar en `I4_REGISTRO_IMPLEMENTACION.md` y `RECORDAR_ACTUALIZAR.md`.
