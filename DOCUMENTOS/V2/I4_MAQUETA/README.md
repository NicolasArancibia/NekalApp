# I4 · Espacio como círculo con centro

Maquetas de la renovación del Espacio. Son HTML para decidir, no pantallas de la app. Ninguna se borra.

| Archivo | Qué es |
|---|---|
| 01-galaxia-tres-opciones.html | Primera idea (galaxia). Descartada por el autor: demasiado alejada de la app. |
| 02-circulo-con-agujero.html | Partir del círculo real, con agujero o esfera. |
| 03-circulo-pulido.html | Íconos reales de la app (Ionicons), barra real, líneas opcionales. |
| 04-circulo-con-sentido.html | Crítica de diseño y accesibilidad aplicada: sin líneas, origen por letra. |
| 05-circulo-explicado.html | Rótulos más claros y una intro de 4 pasos. |
| 06-elige-tu-centro.html | Intro con elección de centro (agujero o esfera) y polvo con «ting». |
| **07-rotulos-con-pasillo.html** | **Aprobada por el autor (30/11/2026): rótulos de anillos arriba, en columna, con pasillo libre.** |
| 09-neka-en-cohete.html | 08 con la imagen real de Neka en cohete (`img/neka-cohete-384.webp`; mandar con la carpeta `img/`). |
| 11-selector-y-sin-fecha.html | 10 con el selector (Como ahora vs Propuesta) y «sin fecha» (anillo punteado vs cinturón que gira). Sin revisar en el navegador todavía. |
| 10-mas-particulas.html | 09 con más partículas que entran al centro (cada 0,8 a 2,4 s, hasta 9 a la vez). |
| 08-centro-que-se-lo-come-todo.html | 07 + partículas que entran al centro de vez en cuando y easter egg de Neka en cohete (dibujo provisorio hasta tener la imagen real). |

## Lo que queda decidido (solo en la maqueta 07)

- Rótulos de anillos arriba, en columna: `SIN FECHA`, `ESTA SEMANA` (o `EN 2 SEMANAS` / `MÁS ADELANTE`), `MAÑANA`, `HOY`.
- Ningún punto cae en el pasillo de los rótulos (probado en 24 combinaciones de cantidad, ventana y posición).
- Líneas entre puntos: fuera por defecto.
- Origen con letra en círculo (G, O, N), no solo color.
- Intro de pasos la primera vez; el paso «El centro es hoy» dice «Mientras más cerca del centro, más pronto lo tienes que hacer».
- Polvo estelar: se gana cuando el centro se come lo que llega a su día; con «ting» por cosa.

## Pendiente (no implementado)

- Elegir el centro (agujero o esfera): el autor quiere conservar ambos. Pendiente decidir si queda en Ajustes.
- Colores de origen con contraste ≥ 4,5 : 1: verde `#1F7A52` y naranjo `#B4531F` (agregar a `theme.ts`).
- Tutorial: el paso «Espacio» sigue con el texto genérico. Propuesta: título «Tu Espacio» y texto «Tu tiempo en un círculo: el centro es hoy y, mientras más lejos, más adelante.»
- Mega maqueta y `SISTEMA_DE_DISENO/`: no tocados.
- Letras G/O/N provisorias; podrían ser los logos de cada cuenta.
- Logros rehechos y textos de puntos: fuera de esta etapa.

## Pruebas hechas

- Revisión de diseño y accesibilidad con skills `design:design-critique` y `design:accessibility-review` (sin personas reales).
- Revisión de textos con `design:ux-copy`.
- Medición en el navegador de solapes entre puntos y rótulos (24 combinaciones, 0 choques en la versión final).
- Ninguna prueba con personas que no conozcan la app: pendiente antes de implementar.
