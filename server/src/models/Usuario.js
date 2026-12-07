// Perfil del estudiante (pantallas Acceso y Ajustes). La contraseña la guarda Firebase, no MongoDB.
const mongoose = require('mongoose');
const { OPCIONES } = require('./opciones');

const SEDES = ['Osorno', 'Puerto Montt', 'Chiloé', 'Santiago'];

// EMBEBIDO: los ajustes se leen y se guardan siempre junto con el usuario
const AjustesSchema = new mongoose.Schema(
  {
    textoGrande: { type: Boolean, required: true },
    subtitulos: { type: Boolean, required: true },
    vibracion: { type: Boolean, required: true },
    velocidadSenas: { type: Number, enum: [0.75, 1, 1.5], required: true },
  },
  { _id: false, strict: 'throw' }
);

const UsuarioSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, match: /^[A-Za-z0-9]{20,128}$/ },
    nombre: { type: String, required: true, minlength: 2, maxlength: 60 },
    apellido: { type: String, required: true, minlength: 2, maxlength: 60 },
    correo: { type: String, required: true, match: /^[a-z0-9._-]+@(alumnos\.)?ulagos\.cl$/ },
    rol: { type: String, enum: ['estudiante', 'docente'], required: true },
    carrera: { type: String, maxlength: 100 },
    sede: { type: String, enum: SEDES, required: true },
    ajustes: { type: AjustesSchema, required: true },
    creadoEn: { type: Date, required: true, default: Date.now },
    ultimoAcceso: Date,
  },
  OPCIONES
);

module.exports = mongoose.model('Usuario', UsuarioSchema, 'usuarios');
module.exports.SEDES = SEDES;
