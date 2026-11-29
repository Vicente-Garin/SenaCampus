/**
 * ALFABETO DACTILOLÓGICO (LSCh) · imágenes de cada letra
 *
 * Por ahora el visor dibuja la letra en una tarjeta (provisorio). Para usar las fotos de tu mano
 * (o las del diccionario como relleno temporal):
 *   1. Guarda cada imagen en mobile/assets/signs/alphabet/ con el nombre de la letra en minúscula:
 *      a.png, b.png, … z.png y la Ñ como enie.png (sin la ñ en el nombre del archivo).
 *   2. Agrega su línea en IMAGENES, por ejemplo:  A: require('../../assets/signs/alphabet/a.png'),
 * El require tiene que ser fijo (Metro empaqueta las imágenes al compilar), por eso va letra por letra.
 * Cuando una letra no tiene imagen, el visor muestra la tarjeta con la letra: nada se rompe.
 */

export const ALFABETO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

// Letras que en LSCh se hacen con movimiento (no son una posición fija de la mano).
// El visor las anima y muestra "con movimiento". Revisar la lista con alguien que sepa LSCh.
export const LETRAS_CON_MOVIMIENTO = ['G', 'J', 'Ñ', 'S', 'X', 'Z'];

export const IMAGENES = {
  // A: require('../../assets/signs/alphabet/a.png'),
  // Ñ: require('../../assets/signs/alphabet/enie.png'),
};

export const imagenLetra = (letra) => IMAGENES[letra] || null;
export const tieneMovimiento = (letra) => LETRAS_CON_MOVIMIENTO.includes(letra);

// "Canción 2" → ['C','A','N','C','I','O','N','2'] (igual que el servidor: sin tildes, con Ñ)
export const letrasDe = (texto) =>
  Array.from(String(texto || '').toUpperCase())
    .map((c) => (c === 'Ñ' ? c : c.normalize('NFD').charAt(0)))
    .filter((c) => /[A-ZÑ0-9]/.test(c));

// Tiempo de cada letra a velocidad 1x (ms). Traducir y Repaso lo dividen por la velocidad elegida.
export const MS_POR_LETRA = 650;
