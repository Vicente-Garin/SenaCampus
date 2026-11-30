/**
 * SEÑAS DE PALABRAS (LSCh) · clips de video por glosa
 *
 * El traductor devuelve glosas como GL_PROFESOR. Si la glosa tiene clip aquí, el visor lo reproduce
 * en bucle; si no, muestra el intérprete provisorio. Nada se rompe si falta un clip.
 *
 * Para agregar un clip (guía completa en docs/grabar-senas.md):
 *   1. Guarda el video en mobile/assets/signs/palabras/ con el nombre de la tabla (ej.: profesor.mp4).
 *   2. Descomenta su línea en CLIPS.
 * El require tiene que ser fijo (Metro empaqueta los videos al compilar), por eso va uno por uno.
 */

// Las 15 señas del Avance 2: las que más se repiten en una clase universitaria.
export const SENAS_AVANCE_2 = [
  { glosa: 'GL_HOLA', termino: 'hola', archivo: 'hola.mp4' },
  { glosa: 'GL_CLASE', termino: 'clase', archivo: 'clase.mp4' },
  { glosa: 'GL_PROFESOR', termino: 'profesor', archivo: 'profesor.mp4' },
  { glosa: 'GL_ALUMNO', termino: 'alumno / estudiante', archivo: 'alumno.mp4' },
  { glosa: 'GL_PRUEBA', termino: 'prueba / examen', archivo: 'prueba.mp4' },
  { glosa: 'GL_EVALUACION', termino: 'evaluación / nota', archivo: 'evaluacion.mp4' },
  { glosa: 'GL_HOY', termino: 'hoy', archivo: 'hoy.mp4' },
  { glosa: 'GL_MANANA', termino: 'mañana', archivo: 'manana.mp4' },
  { glosa: 'GL_HORA', termino: 'hora / horario', archivo: 'hora.mp4' },
  { glosa: 'GL_SALA_DE_CLASES', termino: 'sala de clases', archivo: 'sala.mp4' },
  { glosa: 'GL_LEER', termino: 'leer', archivo: 'leer.mp4' },
  { glosa: 'GL_ESCRIBIR', termino: 'escribir / anotar', archivo: 'escribir.mp4' },
  { glosa: 'GL_ENTENDER', termino: 'entender', archivo: 'entender.mp4' },
  { glosa: 'GL_PROYECTO', termino: 'proyecto', archivo: 'proyecto.mp4' },
  { glosa: 'GL_UNIVERSIDAD', termino: 'universidad / campus', archivo: 'universidad.mp4' },
];

export const CLIPS = {
  // GL_HOLA: require('../../assets/signs/palabras/hola.mp4'),
  // GL_CLASE: require('../../assets/signs/palabras/clase.mp4'),
  // GL_PROFESOR: require('../../assets/signs/palabras/profesor.mp4'),
  // GL_ALUMNO: require('../../assets/signs/palabras/alumno.mp4'),
  // GL_PRUEBA: require('../../assets/signs/palabras/prueba.mp4'),
  // GL_EVALUACION: require('../../assets/signs/palabras/evaluacion.mp4'),
  // GL_HOY: require('../../assets/signs/palabras/hoy.mp4'),
  // GL_MANANA: require('../../assets/signs/palabras/manana.mp4'),
  // GL_HORA: require('../../assets/signs/palabras/hora.mp4'),
  // GL_SALA_DE_CLASES: require('../../assets/signs/palabras/sala.mp4'),
  // GL_LEER: require('../../assets/signs/palabras/leer.mp4'),
  // GL_ESCRIBIR: require('../../assets/signs/palabras/escribir.mp4'),
  // GL_ENTENDER: require('../../assets/signs/palabras/entender.mp4'),
  // GL_PROYECTO: require('../../assets/signs/palabras/proyecto.mp4'),
  // GL_UNIVERSIDAD: require('../../assets/signs/palabras/universidad.mp4'),
};

export const clipDe = (glosa) => (glosa && CLIPS[glosa]) || null;
