/**
 * COMPONENTE · Deletreo animado (alfabeto dactilológico LSCh)
 * Muestra una palabra letra por letra, como la deletrearía un intérprete:
 * - Tarjeta grande con la letra actual (o su imagen, si ya está en data/alfabetoLSCh.js).
 * - Cada letra entra con un pequeño rebote; las letras con movimiento (J, Z, Ñ…) se balancean
 *   y muestran "con movimiento".
 * - Abajo, la palabra completa: letras ya hechas, la actual resaltada en coral y las que faltan.
 * - Respeta "Reducir movimiento" del teléfono (sin rebote ni balanceo).
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Animated, Easing, AccessibilityInfo, StyleSheet } from 'react-native';
import { MoveHorizontal } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { imagenLetra, tieneMovimiento, MS_POR_LETRA } from '../data/alfabetoLSCh';

export function DeletreoAnimado({ letras = [], msPorLetra = MS_POR_LETRA, tamano = 112 }) {
  const [indice, setIndice] = useState(0);
  const [reducirMovimiento, setReducirMovimiento] = useState(false);
  const entrada = useRef(new Animated.Value(0)).current; // 0 → 1 al aparecer cada letra
  const balanceo = useRef(new Animated.Value(0)).current; // -1 ↔ 1 en letras con movimiento
  const clave = letras.join('');

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled?.().then(setReducirMovimiento).catch(() => {});
  }, []);

  // Palabra nueva: vuelve a la primera letra
  useEffect(() => {
    setIndice(0);
  }, [clave]);

  // Avanza a la siguiente letra; en la última se queda (el visor pasa a la siguiente seña)
  useEffect(() => {
    if (indice >= letras.length - 1) return undefined;
    const t = setTimeout(() => setIndice((i) => i + 1), msPorLetra);
    return () => clearTimeout(t);
  }, [indice, letras.length, msPorLetra, clave]);

  const letra = letras[indice] || '';
  const conMovimiento = tieneMovimiento(letra);

  // Animación de entrada de cada letra y balanceo si la letra tiene movimiento
  useEffect(() => {
    if (reducirMovimiento) {
      entrada.setValue(1);
      balanceo.setValue(0);
      return undefined;
    }
    entrada.setValue(0);
    Animated.spring(entrada, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }).start();

    if (!conMovimiento) {
      balanceo.setValue(0);
      return undefined;
    }
    const vaiven = Animated.loop(
      Animated.sequence([
        Animated.timing(balanceo, { toValue: 1, duration: 220, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(balanceo, { toValue: -1, duration: 220, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(balanceo, { toValue: 0, duration: 160, useNativeDriver: true }),
      ])
    );
    vaiven.start();
    return () => vaiven.stop();
  }, [indice, clave, conMovimiento, reducirMovimiento, entrada, balanceo]);

  if (!letras.length) return null;

  const imagen = imagenLetra(letra);
  const escala = entrada.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const giro = balanceo.interpolate({ inputRange: [-1, 1], outputRange: ['-10deg', '10deg'] });
  const desplazamiento = balanceo.interpolate({ inputRange: [-1, 1], outputRange: [-8, 8] });

  return (
    <View
      style={styles.contenedor}
      accessible
      accessibilityLabel={`Deletreo: ${letras.join(' ')}. Letra ${indice + 1} de ${letras.length}: ${letra}`}
    >
      <Animated.View
        style={[
          styles.tarjeta,
          { width: tamano, height: tamano, borderRadius: tamano * 0.28 },
          { opacity: entrada, transform: [{ scale: escala }, { translateX: desplazamiento }, { rotate: giro }] },
        ]}
      >
        {imagen ? (
          <Image source={imagen} style={styles.imagen} resizeMode="contain" />
        ) : (
          <Text style={[styles.letraGrande, { fontSize: tamano * 0.6, lineHeight: tamano * 0.75 }]}>{letra}</Text>
        )}
      </Animated.View>

      {conMovimiento && (
        <View style={styles.movimiento}>
          <MoveHorizontal size={16} strokeWidth={2} color={COLORES.coralTexto} />
          <Text style={styles.textoMovimiento}>con movimiento</Text>
        </View>
      )}

      {/* La palabra completa con la letra actual resaltada */}
      <View style={styles.palabra}>
        {letras.map((l, i) => (
          <Text
            key={`${l}-${i}`}
            style={[styles.letraPalabra, i < indice && styles.letraHecha, i === indice && styles.letraActual]}
          >
            {l}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { alignItems: 'center', gap: 8 },
  tarjeta: {
    backgroundColor: COLORES.blanco,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORES.azul,
    overflow: 'hidden',
  },
  imagen: { width: '90%', height: '90%' },
  letraGrande: { fontFamily: 'Nunito_800ExtraBold', color: COLORES.azul, textAlign: 'center' },
  movimiento: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORES.coralSuave,
    borderRadius: MEDIDAS.radios.chip,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  textoMovimiento: { ...TIPOGRAFIA.secundario, color: COLORES.coralTexto },
  palabra: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 3, paddingHorizontal: 12 },
  letraPalabra: {
    ...TIPOGRAFIA.etiqueta,
    color: COLORES.tintaSuave,
    minWidth: 22,
    textAlign: 'center',
    paddingVertical: 2,
    borderRadius: 6,
  },
  letraHecha: { color: COLORES.tinta },
  letraActual: { color: COLORES.blanco, backgroundColor: COLORES.coral, overflow: 'hidden' },
});
