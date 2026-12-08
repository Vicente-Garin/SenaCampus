/**
 * COMPONENTE · Permisos del teléfono (cámara y micrófono), usado en Ajustes
 * - Muestra si cada permiso está dado.
 * - Activar: pide el permiso; si el teléfono ya no permite preguntar, abre sus ajustes.
 * - Desactivar: un permiso dado solo se quita desde los ajustes del teléfono.
 * - Al volver a la app se revisa de nuevo el estado.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';
import { Camera, Mic } from 'lucide-react-native';
import { FilaAjuste } from './FilaAjuste';

// Módulos nativos: si la build instalada no los trae, esa fila no aparece
let Selector = null;
let Audio = null;
try {
  Selector = require('expo-image-picker');
} catch {
  Selector = null;
}
try {
  Audio = require('expo-audio');
} catch {
  Audio = null;
}

const PERMISOS = [
  Selector && {
    clave: 'camara',
    titulo: 'Cámara',
    detalle: 'Para fotografiar la pizarra',
    Icono: Camera,
    consultar: () => Selector.getCameraPermissionsAsync(),
    pedir: () => Selector.requestCameraPermissionsAsync(),
  },
  Audio && {
    clave: 'microfono',
    titulo: 'Micrófono',
    detalle: 'Para escuchar a tu profe',
    Icono: Mic,
    consultar: () => Audio.getRecordingPermissionsAsync(),
    pedir: () => Audio.requestRecordingPermissionsAsync(),
  },
].filter(Boolean);

export function PermisosTelefono() {
  const [dados, setDados] = useState({});

  const revisar = useCallback(() => {
    PERMISOS.forEach(({ clave, consultar }) => {
      consultar()
        .then((p) => setDados((prev) => ({ ...prev, [clave]: p.granted })))
        .catch(() => {});
    });
  }, []);

  useEffect(() => {
    revisar();
    const aviso = AppState.addEventListener('change', (estado) => estado === 'active' && revisar());
    return () => aviso.remove();
  }, [revisar]);

  const cambiar = async ({ clave, pedir }, activar) => {
    if (!activar) {
      Linking.openSettings();
      return;
    }
    try {
      const permiso = await pedir();
      setDados((prev) => ({ ...prev, [clave]: permiso.granted }));
      if (!permiso.granted && !permiso.canAskAgain) Linking.openSettings();
    } catch {
      Linking.openSettings();
    }
  };

  return PERMISOS.map((permiso) => (
    <FilaAjuste
      key={permiso.clave}
      titulo={permiso.titulo}
      detalle={permiso.detalle}
      Icono={permiso.Icono}
      valor={!!dados[permiso.clave]}
      onCambiar={(v) => cambiar(permiso, v)}
    />
  ));
}
