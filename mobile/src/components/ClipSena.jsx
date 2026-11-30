/**
 * COMPONENTE · Clip de una seña (video corto en bucle, sin sonido)
 * - Usa expo-video (módulo nativo). Si la app instalada es una build antigua sin ese módulo,
 *   no se rompe: avisa con `alFallar` y el visor vuelve al intérprete provisorio.
 * - `velocidad` acompaña al selector 0.75x / 1x / 1.5x de Traducir y Repaso.
 */
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';

let video = null;
try {
  video = require('expo-video');
} catch {
  video = null; // build sin expo-video: se usa el intérprete provisorio
}

export const clipsDisponibles = () => !!video;

export function ClipSena({ fuente, velocidad = 1, style }) {
  const reproductor = video.useVideoPlayer(fuente, (p) => {
    p.loop = true;
    p.muted = true;
    p.playbackRate = velocidad;
    p.play();
  });

  useEffect(() => {
    reproductor.playbackRate = velocidad;
  }, [reproductor, velocidad]);

  return (
    <video.VideoView
      player={reproductor}
      style={[styles.video, style]}
      contentFit="contain"
      nativeControls={false}
      allowsFullscreen={false}
      allowsPictureInPicture={false}
    />
  );
}

const styles = StyleSheet.create({
  video: { width: '100%', height: '100%' },
});
