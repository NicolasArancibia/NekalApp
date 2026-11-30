# I4 · Resumen de progreso (Espacio como círculo con centro)

Estado al 30/11/2026. Solo maquetas: la app no cambió.

## Decidido

- Maqueta **07** aprobada por el autor: rótulos de anillos arriba, en columna, con pasillo libre (ningún punto cae sobre un rótulo).
- Líneas entre puntos: fuera por defecto.
- Origen con letra en círculo (G Google, O Outlook, N Nekal), no solo color.
- Intro de pasos la primera vez en el Espacio.
- Polvo estelar: se gana cuando el centro se come lo que llega a su día, con «ting» por cosa.
- Texto del paso «El centro es hoy»: «Mientras más cerca del centro, más pronto lo tienes que hacer». (La cercanía es por fecha, no por importancia.)
- Partículas que entran al centro de vez en cuando (decorativo).
- Easter egg: Neka en cohete que se tira al centro, muy rara vez.

## Hecho

- Maquetas 01 a 09 guardadas en `DOCUMENTOS/V2/I4_MAQUETA/`. Ninguna se borró.
- Crítica de diseño y revisión de accesibilidad aplicadas (maqueta 04).
- Revisión de textos (maqueta 05) y rótulos (maqueta 07).
- Medición de choques entre puntos y rótulos: 24 combinaciones, 0 choques en la versión final.
- Imagen de Neka en cohete guardada en `front/assets/Img/Neka_Cohete.webp`, en `img/` de la maqueta y en `SISTEMA_DE_DISENO/assets/neka-poses/` (esta última está en tu checkout principal, fuera de la rama).
- Commits en `claude/espacio-galaxia-d8c3e5`: `a2fd673` (maquetas 01 a 07, README, config de impeccable), `531dbd1` (08), `b8f07cc` (09), `8755c62` (imagen).

## Pendiente

- **Rama:** está en un commit viejo (`ead8a66`) sin historia común con `main`. Mi `git reset --hard` fue bloqueado. Hay que decidir: mover la rama a `main` o crear una nueva desde `main`.
- **Elegir el centro (agujero o esfera):** el autor quiere conservar ambos. Falta decidir si la elección queda en Ajustes.
- **Colores de origen con contraste:** verde `#1F7A52` y naranjo `#B4531F`, para agregar a `theme.ts`.
- **Tutorial:** el paso de Espacio sigue con texto genérico. Propuesta: «Tu Espacio» / «Tu tiempo en un círculo: el centro es hoy y, mientras más lejos, más adelante.»
- **Letras G, O, N:** provisorias; podrían ser los logos de cada cuenta.
- **Maqueta 09 sin verificar en el navegador:** la pestaña se niega a abrirla. Hay que abrirla a mano para ver el cohete.
- **Mega maqueta y `SISTEMA_DE_DISENO/`:** sin tocar.
- **Pruebas con personas** que no conocen la app: pendientes antes de implementar.
- **Logros rehechos y textos de puntos:** fuera de esta etapa.
