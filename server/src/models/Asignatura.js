// Ramo del estudiante (pantallas Asignaturas y Nueva asignatura). REFERENCIA a su usuario.
const mongoose = require('mongoose');
const { OPCIONES, COLOR, HORA } = require('./opciones');

const DIAS = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];

// EMBEBIDO y opcional: el horario solo existe dentro de su asignatura
const HorarioSchema = new mongoose.Schema(
  {
    dias: {
      type: [{ type: String, enum: DIAS }],
      validate: (dias) => dias.length > 0 && new Set(dias).size === dias.length,
    },
    inicio: { type: String, required: true, match: HORA },
    fin: { type: String, match: HORA },
  },
  { _id: false, strict: 'throw' }
);

const AsignaturaSchema = new mongoose.Schema(
  {
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    nombre: { type: String, required: true, minlength: 3, maxlength: 80 },
    sala: { type: String, required: true, maxlength: 40 },
    profesor: { type: String, required: true, maxlength: 80 },
    horario: HorarioSchema,
    color: { type: String, required: true, match: COLOR },
    creadaEn: { type: Date, required: true, default: Date.now },
  },
  OPCIONES
);

module.exports = mongoose.model('Asignatura', AsignaturaSchema, 'asignaturas');
