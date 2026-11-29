/**
 * PANTALLA · VERIFICA TU CORREO · ruta "/verificar"
 * Después de crear la cuenta, Firebase envía un enlace al correo institucional.
 * Solo al tocarlo se puede entrar: así nadie usa un correo de la universidad que no es suyo.
 * - "Ya lo verifiqué": revisa con Firebase y continúa.
 * - "Reenviar correo": por si no llegó (revisar también Spam / Correo no deseado).
 * - "Usar otra cuenta": cierra la sesión y vuelve al Acceso.
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MailCheck, RefreshCw, Send, LogOut } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { Boton } from '../components/Boton';
import { Aviso } from '../components/Aviso';
import { useSesion } from '../context/SesionContext';

export default function VerificarCorreoScreen() {
  const { cuenta, comprobarVerificacion, reenviarVerificacion, cerrarSesion } = useSesion();
  const [aviso, setAviso] = useState(null);
  const [revisando, setRevisando] = useState(false);
  const [reenviando, setReenviando] = useState(false);

  const comprobar = async () => {
    setRevisando(true);
    setAviso(null);
    try {
      const listo = await comprobarVerificacion();
      if (!listo) {
        setAviso({ tipo: 'advertencia', mensaje: 'Todavía no aparece verificado. Toca el enlace del correo y vuelve a intentar.' });
      }
    } catch (error) {
      setAviso({ tipo: 'error', mensaje: error.message });
    } finally {
      setRevisando(false);
    }
  };

  const reenviar = async () => {
    setReenviando(true);
    setAviso(null);
    try {
      await reenviarVerificacion();
      setAviso({ tipo: 'exito', mensaje: 'Te enviamos otro correo. Revisa también la carpeta de correo no deseado.' });
    } catch (error) {
      setAviso({ tipo: 'error', mensaje: error.message });
    } finally {
      setReenviando(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.contenedor}>
        <View style={styles.contenido}>
          <View style={styles.icono}>
            <MailCheck size={40} strokeWidth={2} color={COLORES.azul} />
          </View>
          <Text style={styles.titulo}>Verifica tu correo</Text>
          <Text style={styles.cuerpo}>
            Te enviamos un enlace a{' '}
            <Text style={styles.correo}>{cuenta?.email || 'tu correo institucional'}</Text>.
            Ábrelo desde tu correo de la universidad y toca el enlace para activar tu cuenta.
          </Text>
          <Text style={styles.ayuda}>Si no lo ves, revisa la carpeta de correo no deseado.</Text>
          {aviso && <Aviso tipo={aviso.tipo} mensaje={aviso.mensaje} />}
        </View>

        <View style={styles.acciones}>
          <Boton etiqueta="Ya lo verifiqué" tipo="primario" Icono={RefreshCw} onPress={comprobar} cargando={revisando} />
          <Boton etiqueta="Reenviar correo" tipo="secundario" Icono={Send} onPress={reenviar} cargando={reenviando} />
          <Boton etiqueta="Usar otra cuenta" tipo="texto" Icono={LogOut} onPress={cerrarSesion} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORES.crema },
  contenedor: {
    flexGrow: 1,
    paddingHorizontal: MEDIDAS.margenPantalla,
    paddingTop: 48,
    paddingBottom: 14,
    justifyContent: 'space-between',
    gap: 24,
  },
  contenido: { gap: 16 },
  icono: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: COLORES.azulSuave,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
  cuerpo: { ...TIPOGRAFIA.cuerpo, color: COLORES.tinta },
  correo: { ...TIPOGRAFIA.cuerpoDestacado, color: COLORES.azul },
  ayuda: { ...TIPOGRAFIA.secundario, color: COLORES.tintaSuave },
  acciones: { gap: 12 },
});
