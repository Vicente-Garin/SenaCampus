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
 *
 * Imágenes actuales: ilustraciones propias generadas con IA en Figma (archivo señaCampus),
 * tomando como referencia el abecedario LSCh (Q y T en su 1.ª forma). Validar con alguien que sepa LSCh.
 */

export const ALFABETO = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

// Letras que en LSCh se hacen con movimiento (no son una posición fija de la mano).
// El visor las anima y muestra "con movimiento". Revisar la lista con alguien que sepa LSCh.
export const LETRAS_CON_MOVIMIENTO = ['G', 'J', 'Ñ', 'S', 'X', 'Z'];

export const IMAGENES = {
  A: require('../../assets/signs/alphabet/a.png'),
  B: require('../../assets/signs/alphabet/b.png'),
  C: require('../../assets/signs/alphabet/c.png'),
  D: require('../../assets/signs/alphabet/d.png'),
  E: require('../../assets/signs/alphabet/e.png'),
  F: require('../../assets/signs/alphabet/f.png'),
  G: require('../../assets/signs/alphabet/g.png'),
  H: require('../../assets/signs/alphabet/h.png'),
  I: require('../../assets/signs/alphabet/i.png'),
  J: require('../../assets/signs/alphabet/j.png'),
  K: require('../../assets/signs/alphabet/k.png'),
  L: require('../../assets/signs/alphabet/l.png'),
  M: require('../../assets/signs/alphabet/m.png'),
  N: require('../../assets/signs/alphabet/n.png'),
  Ñ: require('../../assets/signs/alphabet/enie.png'),
  O: require('../../assets/signs/alphabet/o.png'),
  P: require('../../assets/signs/alphabet/p.png'),
  Q: require('../../assets/signs/alphabet/q.png'),
  R: require('../../assets/signs/alphabet/r.png'),
  S: require('../../assets/signs/alphabet/s.png'),
  T: require('../../assets/signs/alphabet/t.png'),
  U: require('../../assets/signs/alphabet/u.png'),
  V: require('../../assets/signs/alphabet/v.png'),
  W: require('../../assets/signs/alphabet/w.png'),
  X: require('../../assets/signs/alphabet/x.png'),
  Y: require('../../assets/signs/alphabet/y.png'),
  Z: require('../../assets/signs/alphabet/z.png'),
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
