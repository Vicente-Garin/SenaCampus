// Fotos de la pizarra de una clase (pantalla Transcripción)
const Foto = require('../models/Foto');
const Clase = require('../models/Clase');
const { aObjectId } = require('../utils/ids');
const { noEncontrado, solicitudInvalida } = require('../utils/errores');

const MAX_FOTOS_POR_CLASE = 6;

// La clase debe existir y ser del estudiante que hace la solicitud
const claseDelEstudiante = async (req) => {
  const id = aObjectId(req.params.id);
  if (!id) throw solicitudInvalida('El id de la clase no es válido.');
  const clase = await Clase.findOne({ _id: id, usuarioId: req.usuario._id }, { asignaturaId: 1 }).lean();
  if (!clase) throw noEncontrado('La clase');
  return clase;
};

// Comprueba los primeros bytes: que de verdad sea un JPG o un PNG y no cualquier archivo
const tipoReal = (b) => {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png';
  return null;
};

const aRespuesta = (f) => ({
  _id: f._id,
  claseId: f.claseId,
  origen: f.origen,
  creadoEn: f.creadoEn,
  uri: `data:${f.tipo};base64,${f.imagen.toString('base64')}`,
});

// GET /api/v1/clases/:id/fotos
const listar = async (req, res) => {
  const clase = await claseDelEstudiante(req);
  const fotos = await Foto.find({ claseId: clase._id, usuarioId: req.usuario._id }).sort({ creadoEn: 1 });
  res.json({ ok: true, data: fotos.map(aRespuesta) });
};

// POST /api/v1/clases/:id/fotos — { imagenBase64, origen: 'camara' | 'galeria' }
const agregar = async (req, res) => {
  const clase = await claseDelEstudiante(req);
  const { imagenBase64, origen } = req.body || {};
  const imagen = Buffer.from(typeof imagenBase64 === 'string' ? imagenBase64 : '', 'base64');
  const tipo = tipoReal(imagen);
  if (!tipo) throw solicitudInvalida('La foto debe ser JPG o PNG.', { imagenBase64: 'Imagen no válida.' });

  if ((await Foto.countDocuments({ claseId: clase._id })) >= MAX_FOTOS_POR_CLASE) {
    throw solicitudInvalida(`Cada clase admite hasta ${MAX_FOTOS_POR_CLASE} fotos.`);
  }

  try {
    const foto = await Foto.create({
      usuarioId: req.usuario._id,
      asignaturaId: clase.asignaturaId,
      claseId: clase._id,
      tipo,
      origen,
      imagen,
    });
    res.status(201).json({ ok: true, data: aRespuesta(foto) });
  } catch (error) {
    if (error.name !== 'ValidationError') throw error;
    // El esquema Mongoose rechazó el documento
    const campos = Object.fromEntries(Object.entries(error.errors).map(([k, v]) => [k, v.message]));
    throw solicitudInvalida('La foto no es válida.', campos);
  }
};

// DELETE /api/v1/fotos/:id
const eliminar = async (req, res) => {
  const id = aObjectId(req.params.id);
  if (!id) throw solicitudInvalida('El id de la foto no es válido.');
  const { deletedCount } = await Foto.deleteOne({ _id: id, usuarioId: req.usuario._id });
  if (deletedCount === 0) throw noEncontrado('La foto');
  res.json({ ok: true, data: { fotosEliminadas: 1 } });
};

module.exports = { listar, agregar, eliminar };
