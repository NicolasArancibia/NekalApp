# Recordar actualizar

Hay piezas de Nekal que **describen** la app: el tutorial, los términos y la privacidad, la hoja de planes, la mega maqueta y el sistema de diseño. Cuando la app cambia, se quedan atrás sin avisar. Esta lista dice qué revisar después de cada cambio.

**Regla:** al terminar cualquier corrida que cambie una pantalla, lo que se guarda o lo que se conecta, recorre esta tabla y marca en el registro de la corrida lo que actualizaste (o escribe «no aplica»).

| Si cambia… | Revisa… |
|---|---|
| Una pestaña o lo que se ve en ella (por ejemplo, la **renovación del Espacio**: galaxia, ramas, agujero negro) | Los pasos del **tutorial** que apuntan a esa pestaña (texto y zona iluminada); la mega maqueta; `SISTEMA_DE_DISENO/` |
| Lo que se guarda en la nube (Firestore) o en el dispositivo | **Privacidad** (qué se guarda y dónde); la sección «Privacidad» de Ajustes |
| Las conexiones (Google, Outlook u otra cuenta, permisos nuevos) | **Términos y privacidad** (qué permisos se piden y para qué); el paso «Conecta tus cuentas» del tutorial |
| Neka o la IA (modelo, qué lee, límites) | **Privacidad** (qué se manda a la IA); la hoja de **planes** si cambia el límite diario |
| El puntaje, los logros o el nivel | El paso del **tutorial** que los explica; los textos de Ajustes sobre puntos |
| Los planes o los precios | La **hoja de planes** (`components/ui/planes/HojaPlanes.tsx`); los **términos** (pago y cancelación) |
| Amigos (qué se comparte) | **Privacidad** (qué ven tus amigos) |
| El dominio o el hosting | **Términos** (dirección de la web); orígenes en Google, Microsoft y reCAPTCHA |

## Dónde vive cada pieza

- Tutorial: `front/src/components/ui/tutorial/` (los pasos están en una lista; cambiar un paso no exige tocar la lógica).
- Términos y privacidad: el texto vive en el código de la app (Ajustes → «Términos y privacidad») y una copia en `DOCUMENTOS/V2/I_TERMINOS_Y_PRIVACIDAD.md`. Si cambias uno, cambia el otro.
- Planes: `front/src/components/ui/planes/HojaPlanes.tsx`.
- Mega maqueta: `DOCUMENTOS/V2/MEGA_MAQUETA/`.
- Sistema de diseño: `SISTEMA_DE_DISENO/` (anota el cambio en `REGISTRO_DE_CAMBIOS.md`).

## Revisión de la corrida I2 · hosting e inicio de sesión (30/11/2026)

- Términos y privacidad: **actualizados** (responsable, contacto, Google y Outlook; páginas públicas en `front/public/`). **Pendiente:** explicar que conectar una cuenta puede convertirla en forma de entrar.
- Dominio: orígenes en Google, Microsoft, Firebase y reCAPTCHA **hechos** (`I2_REGISTRO_HOSTING.md`).
- Tutorial: **pendiente** revisar el paso «Conecta tus cuentas» por la vinculación.
- Mega maqueta: **pendiente** (botones «Entrar con Google/Outlook», ojo de contraseña, «Formas de entrar»).
- Sistema de diseño: **anotado** en su registro. Planes: no aplica.


## Revisión de la corrida J · polvo estelar (1/12/2026)

- Tutorial: **actualizado** (pasos Resumen y Perfil hablan de polvo estelar, no de marcar hecho). La guía del Espacio suma un quinto paso: «Llega su día y se lo come».
- Ajustes: «¿Qué es el polvo estelar?» reemplaza a «¿Cómo se calculan los puntos?». El editor de ítems ya no estima puntos.
- Términos y privacidad: **no aplica** (el polvo se guarda en `rewards`, que ya existía).
- Mega maqueta: **pendiente** (la pastilla de polvo en el Espacio, los logros nuevos, «de polvo» en lugar de «pts»).
- Sistema de diseño: **anotado** en su registro; copia de `PolvoPastilla.tsx` en `componentes/espacio/`.
- «Tus días» (Resumen) mide el polvo desde el 2/12: su leyenda dice «Menos» y «Más». «Hoy: N de M listo» y el mapa de cada mesa siguen midiendo lo completado.
- Texto de Neka al terminar el día: «Listo por hoy. Ganaste N de polvo estelar.» (antes «Sumaste N puntos»).

## Revisión de la corrida K · cierre (2/12/2026)
- Ajustes reordenado, selector de hora y número de versión: **hecho**. Sistema de diseño: **anotado**.
- Términos y privacidad: **actualizados** (conectar una cuenta puede ser una forma de entrar; fecha 2/12). Copias en `legal.ts`, `front/public/terminos.html`, `privacidad.html` e `I_TERMINOS_Y_PRIVACIDAD.md`. Siguen como borrador, sin revisión legal.
- «Conecta tus cuentas»: **actualizado** (texto de la hoja y mega maqueta v3). El tutorial general no tiene un paso con ese nombre.
- Logros: ids nuevos `comidas-N` y `primera-cuenta`; reglas publicadas. Tutorial y mega maqueta: sin cambios de texto.
- Mega maqueta v3: **sigue pendiente** la pastilla de polvo, los logros nuevos, «de polvo» en lugar de «pts», los logos de origen, el logo de Nekal en las tareas del Calendario y el Ajustes reordenado.
- Reglas de atrasada: los eventos propios nunca quedan atrasados (`esEvento`).

## Revisión de la corrida N · conexión permanente y conflictos (4/12/2026)

- Tutorial: **no aplica** (ningún paso cambió).
- Términos y privacidad: **actualizados** (`legal.ts`, `public/privacidad.html`, `public/terminos.html`, `I_TERMINOS_Y_PRIVACIDAD.md`): la llave de renovación cifrada en el servidor, qué lee Neka (los choques), fecha 4/12. Borrador sin revisión legal.
- Planes: **no aplica**.
- Mega maqueta: **pendiente** el aviso de conflicto con nombre («"Cumpleaños Papá" se cambió distinto…»).
- Sistema de diseño: **anotado** (textos del aviso y de la hoja de conflictos).
- Logros y conflictos entre dispositivos: el mismo logro visto en dos dispositivos ya no choca; el tutorial y Ajustes no cambian.
