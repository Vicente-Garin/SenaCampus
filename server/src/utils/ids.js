const { ObjectId } = require('mongoose').mongo;

// Convierte un texto en ObjectId, o devuelve null si no tiene el formato correcto
const aObjectId = (valor) => (typeof valor === 'string' && ObjectId.isValid(valor) && valor.length === 24 ? new ObjectId(valor) : null);

module.exports = { aObjectId };
