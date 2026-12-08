/**
 * PANTALLA 2 · BIENVENIDA · ruta "/bienvenida"
 * Portada animada y 3 pasos de introducción; es lo primero que se ve sin sesión, antes de Acceso.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronRight, Info, Mic, BookOpen, MessageCircle } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { LogoAnimado, Aparecer } from '../components/Animaciones';
import { Boton } from '../components/Boton';
import { Portada } from '../components/Portada';
import { marcarPresentacion } from '../services/primeraVez';

const PASOS = [
  {
    Icono: Mic,
    titulo: 'Escucha la clase, míralo en señas',
    texto: 'SeñaCampus convierte la voz de tu profe en Lengua de Señas Chilena y subtítulos, en tiempo real.',
  },
  {
    Icono: BookOpen,
    titulo: 'Repasa cuando quieras',
    texto: 'Cada clase queda guardada en su asignatura, con la transcripción y las fotos de la pizarra.',
  },
  {
    Icono: MessageCircle,
    titulo: 'Conversa fuera de clase',
    texto: 'Escribe y el teléfono lo dice en voz alta, para hablar con quien no conoce las señas.',
  },
];

export default function BienvenidaScreen() {
  const router = useRouter();
  const [paso, setPaso] = useState(0);
  const [enPortada, setEnPortada] = useState(true);
  const { Icono, titulo, texto } = PASOS[paso];
  const esUltimo = paso === PASOS.length - 1;

  useEffect(() => {
    marcarPresentacion();
  }, []);

  const salir = () => router.replace('/');

  if (enPortada) return <Portada alComenzar={() => setEnPortada(false)} alOmitir={salir} />;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom', 'left', 'right']}>
      <View style={styles.contenido}>
        <View style={styles.escena}>
          <LogoAnimado tamano={140} />
        </View>
        {/* key: al cambiar de paso, el ícono y los textos vuelven a entrar */}
        <View key={paso} style={styles.mensaje}>
          <Aparecer style={styles.insignia}>
            <Icono size={28} strokeWidth={2} color={COLORES.azul} />
          </Aparecer>
          <Aparecer retraso={80}>
            <Text style={styles.titulo}>{titulo}</Text>
          </Aparecer>
          <Aparecer retraso={160}>
            <Text style={styles.texto}>{texto}</Text>
          </Aparecer>
        </View>
        <View style={styles.puntos} accessibilityLabel={`Paso ${paso + 1} de ${PASOS.length}`}>
          {PASOS.map((p, i) => (
            <View key={p.titulo} style={[styles.punto, i === paso && styles.puntoActivo]} />
          ))}
        </View>
      </View>

      <View style={styles.acciones}>
        <View style={styles.nota}>
          <Info size={20} strokeWidth={2} color={COLORES.tintaSuave} />
          <Text style={styles.textoNota}>Es un apoyo: no reemplaza a un intérprete.</Text>
        </View>
        <Boton
          etiqueta={esUltimo ? 'Empezar' : 'Siguiente'}
          Icono={ChevronRight}
          onPress={esUltimo ? salir : () => setPaso(paso + 1)}
        />
        <Boton etiqueta="Omitir" tipo="texto" onPress={salir} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORES.crema,
    paddingHorizontal: MEDIDAS.margenPantalla,
    justifyContent: 'space-between',
  },
  contenido: { gap: 16, paddingTop: 16 },
  escena: { height: 260, alignItems: 'center', justifyContent: 'center' },
  mensaje: { gap: 12 },
  insignia: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORES.azulSuave,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
  texto: { ...TIPOGRAFIA.cuerpo, color: COLORES.tintaSuave },
  puntos: { flexDirection: 'row', gap: 8 },
  punto: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORES.bordeCampo },
  puntoActivo: { width: 28, backgroundColor: COLORES.azul },
  acciones: { gap: 12, paddingBottom: 14 },
  nota: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  textoNota: { ...TIPOGRAFIA.secundario, color: COLORES.tintaSuave, flex: 1 },
});
