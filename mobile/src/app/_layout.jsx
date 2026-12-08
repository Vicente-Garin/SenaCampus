/**
 * LAYOUT RAÍZ (envuelve a toda la app)
 * - Carga la fuente Nunito antes de mostrar la app (useFonts + SplashScreen).
 * - SafeAreaProvider: permite respetar el notch y la barra de gestos.
 * - ClasesProvider: estado compartido de asignaturas y clases (src/context).
 * - ConversacionesProvider: contactos y conversaciones guardadas de Diálogo.
 * - SesionProvider + Navegacion: sin sesión las pantallas de la app NO existen (Stack.Protected),
 *   así el botón "atrás" no puede volver a ellas.
 * - Stack: navegación en pila; las pantallas nuevas se apilan encima.
 */
import React, { useEffect } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ClasesProvider } from '../context/ClasesContext';
import { ConversacionesProvider } from '../context/ConversacionesContext';
import { despertarServidor } from '../services/api';
import { SesionProvider, useSesion } from '../context/SesionContext';
import { COLORES } from '../constants/colores';
import { LogoAnimado, Aparecer } from '../components/Animaciones';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Nunito_400Regular,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';

// Mantiene la splash visible hasta que la fuente Nunito termine de cargar
SplashScreen.preventAutoHideAsync();

// Pantallas que exigen una sesión con perfil
const PANTALLAS_PRIVADAS = [
  '(tabs)', 'permisos', 'ajustes', 'ayuda', 'resumen', 'nueva-asignatura', 'nuevo-contacto',
  'asignatura/[id]', 'clase/[id]', 'repaso/[id]', 'contacto/[id]',
];

// Stack = pila: cada pantalla nueva se apila encima y «Volver» la saca.
// Stack.Protected: cuando guard es false, esas pantallas salen de la pila y del historial.
function Navegacion() {
  const { estado } = useSesion();
  const conSesion = estado === 'listo';

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!conSesion}>
        <Stack.Screen name="index" />
        <Stack.Screen name="bienvenida" />
        <Stack.Screen name="registro" />
        <Stack.Screen name="verificar" />
      </Stack.Protected>
      <Stack.Protected guard={conSesion}>
        {PANTALLAS_PRIVADAS.map((nombre) => (
          <Stack.Screen key={nombre} name={nombre} />
        ))}
      </Stack.Protected>
    </Stack>
  );
}

// Lleva a Verificar correo o Completar perfil cuando a la cuenta le falta un paso
function GuardiaSesion() {
  const { estado } = useSesion();
  const segmentos = useSegments();
  const router = useRouter();

  // La splash se esconde de inmediato; si revisar la sesión tarda (servidor dormido), se ve el aviso
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    if (estado === 'sinVerificar' && segmentos[0] !== 'verificar') router.replace('/verificar');
    else if (estado === 'sinPerfil' && segmentos[0] !== 'registro') router.replace('/registro');
    else if (estado === 'sinSesion' && segmentos[0] === 'verificar') router.replace('/');
  }, [estado, segmentos, router]);

  if (estado !== 'cargando') return null;
  // Splash (pantalla 1 del Figma) mientras se revisa la sesión guardada
  return (
    <View style={[StyleSheet.absoluteFill, estilos.cargando]}>
      <View style={estilos.centro}>
        <LogoAnimado tamano={128} />
        <Aparecer retraso={150}>
          <Text style={estilos.nombre}>SeñaCampus</Text>
        </Aparecer>
        <Aparecer retraso={300}>
          <Text style={estilos.texto}>Voz a Lengua de Señas Chilena, en tu campus.</Text>
        </Aparecer>
      </View>
      <ActivityIndicator size="large" color={COLORES.coral} />
      <Text style={estilos.texto}>Universidad de Los Lagos</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  cargando: { backgroundColor: COLORES.crema, alignItems: 'center', gap: 12, padding: 24 },
  centro: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  nombre: { fontFamily: 'Nunito_800ExtraBold', fontSize: 32, color: COLORES.tinta },
  texto: { fontFamily: 'Nunito_700Bold', fontSize: 16, color: COLORES.tintaSuave, textAlign: 'center' },
});

export default function RootLayout() {
  const [fuentesCargadas] = useFonts({
    Nunito_400Regular,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  // Despierta el backend de Render apenas se abre la app (ver services/api.js)
  useEffect(() => {
    despertarServidor();
  }, []);

  if (!fuentesCargadas) return null;

  return (
    <SafeAreaProvider>
      {/* ClasesProvider comparte las clases guardadas con todas las pantallas */}
      <SesionProvider>
        <ClasesProvider>
          <ConversacionesProvider>
            <Navegacion />
            <GuardiaSesion />
          </ConversacionesProvider>
        </ClasesProvider>
      </SesionProvider>
    </SafeAreaProvider>
  );
}
