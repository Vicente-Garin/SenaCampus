/**
 * Cámara y galería del teléfono (funcionalidad nativa).
 * La usan Traducir (foto durante la clase) y la transcripción guardada.
 */

// Módulos nativos: en una build antigua que no los trae, la app no se rompe
let Selector = null;
let Editor = null;
try {
  Selector = require('expo-image-picker');
  Editor = require('expo-image-manipulator');
} catch {
  Selector = null;
}

export const camaraDisponible = !!Selector;

const ANCHO_MAXIMO = 1280; // suficiente para leer la pizarra y liviano para subir

// Reduce la foto y la devuelve como JPG en base64
const reducir = async ({ uri, width }) => {
  const contexto = Editor.ImageManipulator.manipulate(uri);
  if (width > ANCHO_MAXIMO) contexto.resize({ width: ANCHO_MAXIMO });
  const imagen = await contexto.renderAsync();
  const resultado = await imagen.saveAsync({ format: Editor.SaveFormat.JPEG, compress: 0.6, base64: true });
  return resultado.base64;
};

/**
 * Abre la cámara o la galería. origen: 'camara' | 'galeria'.
 * Devuelve { sinPermiso: true }, { cancelada: true } o { imagenBase64 }.
 * alElegir: se llama cuando ya hay una imagen y empieza a procesarse.
 */
export const elegirFoto = async (origen, alElegir) => {
  if (origen === 'camara') {
    const permiso = await Selector.requestCameraPermissionsAsync();
    if (!permiso.granted) return { sinPermiso: true };
  }
  const abrir = origen === 'camara' ? Selector.launchCameraAsync : Selector.launchImageLibraryAsync;
  const eleccion = await abrir({ mediaTypes: ['images'], quality: 1 });
  if (eleccion.canceled) return { cancelada: true };
  alElegir?.();
  return { imagenBase64: await reducir(eleccion.assets[0]) };
};
