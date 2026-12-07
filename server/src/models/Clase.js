// Clase traducida (pantallas Traducir, Resumen y Transcripción).
// REFERENCIA a la asignatura y al usuario (hay muchas clases y se consultan por separado);
// la transcripción va EMBEBIDA porque siempre se lee junto con su clase.
const mongoose = require('mongoose');
const { OPCIONES, COLOR } = require('./opciones');

const FragmentoSchema = new mongoose.Schema(
  {
    marcaTiempo: { type: Date, required: true },
    texto: { type: String, required: true },
    claves: [String],
    glosas: [{ type: String, match: /^GL_[A-Z0-9_]+$/ }],
  },
  { _id: false, strict: 'throw' }
);

// Copia del nombre y color (referencia extendida): el Resumen no necesita otra consulta
const CopiaAsignaturaSchema = new mongoose.Schema(
  {
    nombre: { type: String, required: true, minlength: 3 },
    color: { type: String, required: true, match: COLOR },
  },
  { _id: false, strict: 'throw' }
);

const ClaseSchema = new mongoose.Schema(
  {
    asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura', required: true },
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    asignatura: { type: CopiaAsignaturaSchema, required: true },
    fecha: { type: Date, required: true },
    duracionSegundos: { type: Number, required: true, min: 1, max: 21600, validate: Number.isInteger },
    palabras: { type: Number, required: true, min: 0, validate: Number.isInteger },
    estado: { type: String, enum: ['en_curso', 'finalizada'], required: true },
    fragmentos: [FragmentoSchema],
    deletreadas: [String],
  },
  OPCIONES
);

module.exports = mongoose.model('Clase', ClaseSchema, 'clases');
