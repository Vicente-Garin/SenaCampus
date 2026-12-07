// Opciones y validaciones comunes de los modelos Mongoose.
// Los modelos validan en el servidor; el $jsonSchema de MongoDB (database/schema) es la segunda capa.
// strict 'throw': rechaza campos que no están en el modelo.
// autoIndex/autoCreate false: colecciones e índices ya los crean los scripts de database/.
const OPCIONES = { strict: 'throw', versionKey: false, autoIndex: false, autoCreate: false };

const COLOR = /^#[0-9A-Fa-f]{6}$/;
const HORA = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;

module.exports = { OPCIONES, COLOR, HORA };
