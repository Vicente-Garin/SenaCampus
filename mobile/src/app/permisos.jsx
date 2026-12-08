/**
 * PANTALLA 4 · PERMISOS Y ACCESIBILIDAD · ruta "/permisos"
 * Aparece la primera vez que se entra a la app con una cuenta.
 * - Micrófono: pide el permiso del teléfono.
 * - Los ajustes se guardan en el perfil (MongoDB) y se pueden cambiar en Ajustes.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Linking, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Mic, ALargeSmall, Captions, Vibrate } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { BarraSuperior } from '../components/BarraSuperior';
import { FilaAjuste } from '../components/FilaAjuste';
import { Boton } from '../components/Boton';
import { Aviso } from '../components/Aviso';
import { Pantalla, PanelAcciones } from '../components/Secciones';
import { useSesion } from '../context/SesionContext';

let Audio = null;
try {
  Audio = require('expo-audio');
} catch {
  Audio = null;
}

export default function PermisosScreen() {
  const router = useRouter();
  const { ajustes, guardarAjustes } = useSesion();
  const [microfono, setMicrofono] = useState(false);
  const [aviso, setAviso] = useState('');

  useEffect(() => {
    Audio?.getRecordingPermissionsAsync?.()
      .then((p) => setMicrofono(p.granted))
      .catch(() => {});
  }, []);

  const cambiarMicrofono = async (activar) => {
    setAviso('');
    if (!activar) {
      // Un permiso ya dado solo se quita desde los ajustes del teléfono
      Linking.openSettings();
      return;
    }
    try {
      const permiso = await Audio.requestRecordingPermissionsAsync();
      setMicrofono(permiso.granted);
      if (!permiso.granted) setAviso('Sin micrófono no se puede escuchar la clase. Actívalo en los ajustes del teléfono.');
    } catch {
      setAviso('No se pudo pedir el permiso del micrófono.');
    }
  };

  const cambiar = (clave) => async (valor) => {
    setAviso('');
    try {
      await guardarAjustes({ [clave]: valor });
    } catch {
      setAviso('No se pudo guardar el ajuste. Revisa tu conexión.');
    }
  };

  return (
    <Pantalla>
      <View style={styles.contenedor}>
        <BarraSuperior textoVolver="Inicio" />
        <ScrollView contentContainerStyle={styles.lista}>
          <Text style={styles.titulo}>Antes de empezar</Text>
          <Text style={styles.texto}>
            Ajusta cómo quieres usar SeñaCampus. Puedes cambiarlo después en Ajustes.
          </Text>
          <FilaAjuste titulo="Permitir micrófono" detalle="Para escuchar a tu profe" Icono={Mic} valor={microfono} onCambiar={cambiarMicrofono} />
          <FilaAjuste titulo="Texto grande" detalle="Subtítulos más fáciles de leer" Icono={ALargeSmall} valor={ajustes.textoGrande} onCambiar={cambiar('textoGrande')} />
          <FilaAjuste titulo="Mostrar subtítulos" detalle="Texto bajo las señas" Icono={Captions} valor={ajustes.subtitulos} onCambiar={cambiar('subtitulos')} />
          <FilaAjuste titulo="Vibrar al detectar voz" detalle="Aviso cuando alguien habla" Icono={Vibrate} valor={ajustes.vibracion} onCambiar={cambiar('vibracion')} />
          {!!aviso && <Aviso tipo="advertencia" mensaje={aviso} />}
        </ScrollView>
        <PanelAcciones>
          <Boton etiqueta="Continuar" onPress={() => router.back()} />
        </PanelAcciones>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, paddingHorizontal: MEDIDAS.margenPantalla, paddingBottom: 14, gap: 12 },
  lista: { gap: 12, paddingBottom: 16 },
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
  texto: { ...TIPOGRAFIA.cuerpo, color: COLORES.tintaSuave },
});
