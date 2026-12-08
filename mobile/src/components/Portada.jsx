/**
 * COMPONENTE · Portada animada de la Bienvenida
 * Secuencia: el logo entra con ondas → "Hola" con una mano que saluda → "bienvenido a"
 * → "SeñaCampus" letra por letra → botones.
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Pressable, Animated, Easing, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Hand, ChevronRight } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { LogoAnimado, Aparecer } from './Animaciones';
import { Boton } from './Boton';

const FONDO = '#B83A1E'; // el mismo coral del logo: las manos quedan flotando sobre la pantalla
const SOL = '#FFC93C';
const NOMBRE = 'SeñaCampus';

// Mano que saluda: oscila un par de veces, descansa y vuelve a saludar
function ManoSaludando() {
  const giro = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const mover = (valor) =>
      Animated.timing(giro, { toValue: valor, duration: 160, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    const saludo = Animated.loop(
      Animated.sequence([Animated.delay(900), mover(1), mover(-1), mover(1), mover(-1), mover(0), Animated.delay(900)])
    );
    saludo.start();
    return () => saludo.stop();
  }, [giro]);

  const rotate = giro.interpolate({ inputRange: [-1, 1], outputRange: ['-18deg', '18deg'] });
  return (
    <Animated.View style={{ transform: [{ rotate }] }}>
      <Hand size={44} strokeWidth={2} color={SOL} />
    </Animated.View>
  );
}

export function Portada({ alComenzar, alOmitir }) {
  return (
    <SafeAreaView style={styles.pantalla} edges={['top', 'bottom', 'left', 'right']}>
      <StatusBar style="light" />
      <View style={styles.centro}>
        <LogoAnimado tamano={168} colorOnda={COLORES.blanco} />

        <Aparecer retraso={500} style={styles.saludo}>
          <Text style={styles.hola}>¡Hola!</Text>
          <ManoSaludando />
        </Aparecer>
        <Aparecer retraso={900}>
          <Text style={styles.bienvenido}>Te damos la bienvenida a</Text>
        </Aparecer>

        <View style={styles.nombre} accessible accessibilityLabel={NOMBRE}>
          {NOMBRE.split('').map((letra, i) => (
            <Aparecer key={i} retraso={1200 + i * 60}>
              <Text style={[styles.letra, i >= 4 && styles.letraSol]}>{letra}</Text>
            </Aparecer>
          ))}
        </View>
      </View>

      <Aparecer retraso={2000} style={styles.acciones}>
        <Boton etiqueta="Comenzar" tipo="secundario" Icono={ChevronRight} onPress={alComenzar} />
        <Pressable accessibilityRole="button" onPress={alOmitir} style={styles.omitir}>
          <Text style={styles.textoOmitir}>Omitir</Text>
        </Pressable>
      </Aparecer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: FONDO, paddingHorizontal: MEDIDAS.margenPantalla },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  saludo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  hola: { fontFamily: 'Nunito_800ExtraBold', fontSize: 48, color: COLORES.blanco },
  bienvenido: { ...TIPOGRAFIA.cuerpo, color: COLORES.blanco },
  nombre: { flexDirection: 'row' },
  letra: { fontFamily: 'Nunito_800ExtraBold', fontSize: 40, color: COLORES.blanco },
  letraSol: { color: SOL }, // "Campus" en amarillo, como las ondas del logo
  acciones: { gap: 8, paddingBottom: 14 },
  omitir: { minHeight: MEDIDAS.altos.tactilMin, alignItems: 'center', justifyContent: 'center' },
  textoOmitir: { ...TIPOGRAFIA.cuerpoDestacado, color: COLORES.blanco },
});
