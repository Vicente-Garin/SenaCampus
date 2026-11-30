# Cómo grabar las señas de palabras (Avance 2)

La app reproduce un clip corto por cada palabra con seña propia. Mientras una palabra no tenga clip, el visor muestra el intérprete provisorio, así que se pueden agregar de a uno.

## Las 15 palabras

| # | Palabra | Archivo |
|---|---------|---------|
| 1 | hola | `hola.mp4` |
| 2 | clase | `clase.mp4` |
| 3 | profesor | `profesor.mp4` |
| 4 | alumno / estudiante | `alumno.mp4` |
| 5 | prueba / examen | `prueba.mp4` |
| 6 | evaluación / nota | `evaluacion.mp4` |
| 7 | hoy | `hoy.mp4` |
| 8 | mañana | `manana.mp4` |
| 9 | hora / horario | `hora.mp4` |
| 10 | sala de clases | `sala.mp4` |
| 11 | leer | `leer.mp4` |
| 12 | escribir / anotar | `escribir.mp4` |
| 13 | entender | `entender.mp4` |
| 14 | proyecto | `proyecto.mp4` |
| 15 | universidad / campus | `universidad.mp4` |

Antes de grabar, revisa cada seña en el Diccionario Bilingüe LSCh (MINEDUC/UMCE) o con alguien que sepa LSCh.

## Cómo grabar

- **Teléfono en vertical**, apoyado en algo fijo (sin trípode, una pila de libros sirve).
- **Encuadre:** de la cintura a un poco sobre la cabeza, con los codos dentro del cuadro.
- **Fondo liso y claro**, sin ventanas detrás (la luz de frente, no de espalda).
- **Polera de un color liso y oscuro**, para que las manos se vean bien.
- **Duración:** empieza con las manos abajo, haz la seña una vez y vuelve a las manos abajo. Unos **2 segundos**.
- **Sin sonido** (la app lo silencia igual).

## Cómo dejarlos livianos

Los clips van dentro de la app, así que cada uno debería pesar menos de 300 KB.

- Recorta el inicio y el final en la galería del teléfono.
- Si pesan mucho, pásamelos y los comprimo (480 px de ancho, sin audio).

## Cómo agregarlos a la app

1. Copia el video a `mobile/assets/signs/palabras/` con el nombre de la tabla.
2. En `mobile/src/data/senasLSCh.js`, quita el `//` de su línea en `CLIPS`.
3. Recarga la app (`r` en Metro).

La reproducción de video necesita la **build nueva** de la app (con `expo-video`). En una build antigua el visor sigue mostrando el intérprete provisorio, sin errores.
