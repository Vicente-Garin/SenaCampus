/**
 * ANIMACIONES de la app (API Animated de React Native, sin librerías extra).
 * - Aparecer: el contenido entra subiendo un poco (para guiar la vista).
 * - LogoAnimado: el logo entra y emite ondas, como la voz que se convierte en señas.
 * Solo animan opacidad y transformaciones (corren en el hilo nativo) y respetan
 * la opción "reducir movimiento" del teléfono.
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Animated, Easing, AccessibilityInfo, StyleSheet } from 'react-native';
import { Logo } from './Logo';
import { COLORES } from '../constants/colores';

const useReducirMovimiento = () => {
  const [reducir, setReducir] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReducir).catch(() => {});
    const aviso = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducir);
    return () => aviso.remove();
  }, []);
  return reducir;
};

// retraso (ms): permite que varios elementos entren uno después de otro
export function Aparecer({ children, retraso = 0, style }) {
  const avance = useRef(new Animated.Value(0)).current;
  const reducir = useReducirMovimiento();

  useEffect(() => {
    const animacion = Animated.timing(avance, {
      toValue: 1,
      duration: 300,
      delay: retraso,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animacion.start();
    return () => animacion.stop();
  }, [avance, retraso]);

  const translateY = avance.interpolate({ inputRange: [0, 1], outputRange: [reducir ? 0 : 16, 0] });
  return <Animated.View style={[style, { opacity: avance, transform: [{ translateY }] }]}>{children}</Animated.View>;
}

const DURACION_ONDA = 2400;

// Un círculo que crece y se desvanece, en bucle
function Onda({ tamano, retraso, color }) {
  const avance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const bucle = Animated.sequence([
      Animated.delay(retraso),
      Animated.loop(
        Animated.timing(avance, {
          toValue: 1,
          duration: DURACION_ONDA,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        })
      ),
    ]);
    bucle.start();
    return () => bucle.stop();
  }, [avance, retraso]);

  return (
    <Animated.View
      style={[
        styles.onda,
        {
          width: tamano,
          height: tamano,
          borderRadius: tamano * 0.28,
          backgroundColor: color,
          opacity: avance.interpolate({ inputRange: [0, 0.1, 1], outputRange: [0, 0.35, 0] }),
          transform: [{ scale: avance.interpolate({ inputRange: [0, 1], outputRange: [1, 1.7] }) }],
        },
      ]}
    />
  );
}

export function LogoAnimado({ tamano = 128, colorOnda = COLORES.coral }) {
  const entrada = useRef(new Animated.Value(0)).current;
  const reducir = useReducirMovimiento();

  useEffect(() => {
    Animated.spring(entrada, { toValue: 1, friction: 6, tension: 60, useNativeDriver: true }).start();
  }, [entrada]);

  const escala = entrada.interpolate({ inputRange: [0, 1], outputRange: [reducir ? 1 : 0.85, 1] });

  return (
    <View style={[styles.centro, { width: tamano * 1.7, height: tamano * 1.7 }]}>
      {!reducir && (
        <>
          <Onda tamano={tamano} retraso={0} color={colorOnda} />
          <Onda tamano={tamano} retraso={DURACION_ONDA / 2} color={colorOnda} />
        </>
      )}
      <Animated.View style={{ opacity: entrada, transform: [{ scale: escala }] }}>
        <Logo tamano={tamano} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center' },
  onda: { position: 'absolute' },
});
