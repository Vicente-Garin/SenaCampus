// Contacto del Diálogo. Los mensajes van EMBEBIDOS: se leen siempre con el contacto y tienen tope.
const mongoose = require('mongoose');
const { OPCIONES } = require('./opciones');

const TIPOS = ['Profesor/a', 'Compañero/a', 'Funcionario/a', 'Familia', 'Otro'];
const MAX_MENSAJES = 500;

const MensajeSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, maxlength: 40 },
    lado: { type: String, enum: ['yo', 'otra'], required: true },
    mensaje: { type: String, required: true, maxlength: 2000 },
    fecha: { type: Date, required: true },
  },
  { _id: false, strict: 'throw' }
);

const ContactoSchema = new mongoose.Schema(
  {
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    nombre: { type: String, required: true, maxlength: 80 },
    tipo: { type: String, enum: TIPOS, required: true },
    mensajes: { type: [MensajeSchema], validate: (m) => m.length <= MAX_MENSAJES },
    creadoEn: { type: Date, required: true },
    actualizadoEn: { type: Date, required: true },
  },
  OPCIONES
);

module.exports = mongoose.model('Contacto', ContactoSchema, 'contactos');
module.exports.TIPOS = TIPOS;
module.exports.MAX_MENSAJES = MAX_MENSAJES;
