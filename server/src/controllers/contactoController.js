// Diálogo → Contactos: personas con las que el estudiante conversa seguido.
// Cada contacto guarda su conversación embebida (colección "contactos").
const { contactos, aObjectId } = require('../datos/colecciones');
const { noEncontrado, solicitudInvalida } = require('../utils/errores');

const TIPOS = ['Profesor/a', 'Compañero/a', 'Funcionario/a', 'Familia', 'Otro'];
const MAX_MENSAJES = 500;

const idDeRuta = (req) => {
  const id = aObjectId(req.params.id);
  if (!id) throw solicitudInvalida('El id del contacto no es válido.');
  return id;
};

// Deja solo los campos permitidos de cada mensaje (lo que manda la app)
const limpiarMensajes = (lista) => {
  if (!Array.isArray(lista)) throw solicitudInvalida('Los mensajes deben ser una lista.', { mensajes: 'Lista no válida.' });
  return lista
    .slice(-MAX_MENSAJES)
    .filter((m) => m && typeof m.mensaje === 'string' && m.mensaje.trim())
    .map((m) => {
      const fecha = new Date(m.fecha || Date.now());
      return {
        id: String(m.id || `m-${Date.now()}`).slice(0, 40),
        lado: m.lado === 'yo' ? 'yo' : 'otra',
        mensaje: m.mensaje.trim().slice(0, 2000),
        fecha: Number.isNaN(fecha.getTime()) ? new Date() : fecha,
      };
    });
};

// GET /api/v1/contactos — lista con su conversación, el más reciente primero
const listar = async (req, res) => {
  const lista = await contactos()
    .find({ usuarioId: req.usuario._id }, { projection: { usuarioId: 0 } })
    .sort({ actualizadoEn: -1 })
    .toArray();
  res.json({ ok: true, data: lista });
};

// POST /api/v1/contactos — Nuevo contacto { nombre, tipo }
const crear = async (req, res) => {
  const nombre = String(req.body?.nombre || '').trim();
  const tipo = TIPOS.includes(req.body?.tipo) ? req.body.tipo : 'Otro';
  if (!nombre) throw solicitudInvalida('Escribe el nombre del contacto.', { nombre: 'Obligatorio.' });
  const ahora = new Date();
  const doc = { usuarioId: req.usuario._id, nombre: nombre.slice(0, 80), tipo, mensajes: [], creadoEn: ahora, actualizadoEn: ahora };
  const { insertedId } = await contactos().insertOne(doc);
  const { usuarioId, ...respuesta } = doc;
  res.status(201).json({ ok: true, data: { _id: insertedId, ...respuesta } });
};

// PUT /api/v1/contactos/:id/mensajes — guarda la conversación completa
// (la app la envía unos segundos después del último cambio, así no hay una solicitud por letra)
const guardarMensajes = async (req, res) => {
  const id = idDeRuta(req);
  const mensajes = limpiarMensajes(req.body?.mensajes);
  const { matchedCount } = await contactos().updateOne(
    { _id: id, usuarioId: req.usuario._id },
    { $set: { mensajes, actualizadoEn: new Date() } }
  );
  if (matchedCount === 0) throw noEncontrado('El contacto');
  res.json({ ok: true, data: { mensajes: mensajes.length } });
};

// DELETE /api/v1/contactos/:id — elimina el contacto y su conversación
const eliminar = async (req, res) => {
  const id = idDeRuta(req);
  const { deletedCount } = await contactos().deleteOne({ _id: id, usuarioId: req.usuario._id });
  if (deletedCount === 0) throw noEncontrado('El contacto');
  res.json({ ok: true, data: { contactosEliminados: 1 } });
};

module.exports = { listar, crear, guardarMensajes, eliminar };
