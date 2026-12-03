// Foto de la pizarra tomada en una clase (cámara o galería del teléfono).
// Va en su propia colección y REFERENCIA a la clase: la imagen pesa mucho más que el resto,
// así el historial y la transcripción se consultan sin cargarla.
const mongoose = require('mongoose');

const MAX_BYTES = 1.5 * 1024 * 1024; // la app la reduce antes de enviarla

const FotoSchema = new mongoose.Schema(
  {
    usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', required: true },
    asignaturaId: { type: mongoose.Schema.Types.ObjectId, ref: 'Asignatura', required: true },
    claseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Clase', required: true },
    tipo: { type: String, enum: ['image/jpeg', 'image/png'], required: true },
    origen: { type: String, enum: ['camara', 'galeria'], required: true },
    imagen: {
      type: Buffer,
      required: true,
      validate: {
        validator: (b) => b.length > 0 && b.length <= MAX_BYTES,
        message: 'La imagen está vacía o pesa más de 1,5 MB.',
      },
    },
  },
  { timestamps: { createdAt: 'creadoEn', updatedAt: false }, strict: 'throw', versionKey: false }
);

// Índice para la consulta de la pantalla Transcripción: las fotos de una clase, en orden
FotoSchema.index({ claseId: 1, creadoEn: 1 });

module.exports = mongoose.model('Foto', FotoSchema, 'fotos');
