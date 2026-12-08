/**
 * Recuerda qué pantallas de ingreso ya se mostraron.
 * - Presentación: se muestra cada vez que se abre la app sin sesión (solo en memoria).
 * - Permisos: una vez por cuenta (se guarda en el teléfono).
 */
let presentacionMostrada = false;
export const presentacionVista = () => presentacionMostrada;
export const marcarPresentacion = () => { presentacionMostrada = true; };
export const reiniciarPresentacion = () => { presentacionMostrada = false; };

let Almacen = null;
try {
  Almacen = require('@react-native-async-storage/async-storage').default;
} catch {
  Almacen = null;
}

export const yaVisto = async (clave) => {
  try {
    return !Almacen || !!(await Almacen.getItem(`visto:${clave}`));
  } catch {
    return true; // si no se puede leer, no se interrumpe al usuario
  }
};

export const marcarVisto = async (clave) => {
  try {
    await Almacen?.setItem(`visto:${clave}`, '1');
  } catch {
    // no es grave: la pantalla volverá a aparecer
  }
};
