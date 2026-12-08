/**
 * PANTALLA 11 · AJUSTES · ruta "/ajustes" (se abre desde Asignaturas)
 * - Los interruptores y la velocidad se guardan en el perfil del estudiante (MongoDB).
 * - Cerrar sesión: cierra la sesión de Firebase; GuardiaSesion vuelve al Acceso.
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useSesion } from '../context/SesionContext';
import { ALargeSmall, Captions, Vibrate, Gauge, Globe, LogOut, CircleHelp } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { BarraSuperior } from '../components/BarraSuperior';
import { PermisosTelefono } from '../components/PermisosTelefono';
import { FilaAjuste } from '../components/FilaAjuste';
import { Tarjeta } from '../components/Tarjeta';
import { Aviso } from '../components/Aviso';
import { Boton } from '../components/Boton';
import { Pantalla, BandaEncabezado, RotuloSeccion, PanelAcciones } from '../components/Secciones';

const VELOCIDADES = ['0.75x (lenta)', '1x (normal)', '1.5x (rápida)'];
const VALORES_VELOCIDAD = [0.75, 1, 1.5];

// Pantalla 11 · Ajustes (Figma). Se abre desde el botón de ajustes de Asignaturas.
export default function AjustesScreen() {
  const { cerrarSesion, ajustes, guardarAjustes } = useSesion();

  const router = useRouter();
  const [error, setError] = useState('');
  const indiceVelocidad = Math.max(0, VALORES_VELOCIDAD.indexOf(ajustes.velocidadSenas));

  const guardar = async (cambios) => {
    setError('');
    try {
      await guardarAjustes(cambios);
    } catch {
      setError('No se pudo guardar el ajuste. Revisa tu conexión.');
    }
  };

  return (
    <Pantalla>
      <View style={styles.contenedor}>
        {/* 1. Encabezado */}
        <BandaEncabezado style={styles.banda}>
          <BarraSuperior textoVolver="Inicio" />
          <Text style={styles.titulo}>Ajustes</Text>
        </BandaEncabezado>

        {/* 2. Contenido agrupado por secciones */}
        <ScrollView contentContainerStyle={styles.lista} showsVerticalScrollIndicator={false}>
          <RotuloSeccion texto="ACCESIBILIDAD" />
          <FilaAjuste
            titulo="Texto grande"
            detalle="Subtítulos más fáciles de leer"
            Icono={ALargeSmall}
            valor={ajustes.textoGrande}
            onCambiar={(v) => guardar({ textoGrande: v })}
          />
          <FilaAjuste
            titulo="Mostrar subtítulos"
            detalle="Texto bajo las señas"
            Icono={Captions}
            valor={ajustes.subtitulos}
            onCambiar={(v) => guardar({ subtitulos: v })}
          />
          <FilaAjuste
            titulo="Vibrar al detectar voz"
            detalle="Aviso cuando alguien habla"
            Icono={Vibrate}
            valor={ajustes.vibracion}
            onCambiar={(v) => guardar({ vibracion: v })}
          />

          <RotuloSeccion texto="PERMISOS DEL TELÉFONO" style={styles.rotulo} />
          <PermisosTelefono />

          <RotuloSeccion texto="SEÑAS Y VOZ" style={styles.rotulo} />
          {/* Al tocar, rota entre las tres velocidades */}
          <Tarjeta
            titulo="Velocidad de las señas"
            detalle={VELOCIDADES[indiceVelocidad]}
            Icono={Gauge}
            onPress={() => guardar({ velocidadSenas: VALORES_VELOCIDAD[(indiceVelocidad + 1) % VELOCIDADES.length] })}
          />
          <Tarjeta
            titulo="Idioma de la voz"
            detalle="Español de Chile (es-CL)"
            Icono={Globe}
            mostrarChevron={false}
          />

          <RotuloSeccion texto="AYUDA" style={styles.rotulo} />
          <Tarjeta
            titulo="Cómo usar SeñaCampus"
            detalle="Guía rápida y solución de problemas"
            Icono={CircleHelp}
            onPress={() => router.push('/ayuda')}
          />

          {!!error && <Aviso tipo="error" mensaje={error} />}
          <Aviso
            tipo="info"
            mensaje="SeñaCampus es un apoyo. No reemplaza a un intérprete de LSCh."
          />
        </ScrollView>

        {/* 3. Acciones */}
        <PanelAcciones>
          <Boton
            etiqueta="Cerrar sesión"
            tipo="secundario"
            Icono={LogOut}
            onPress={cerrarSesion}
          />
        </PanelAcciones>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    paddingHorizontal: MEDIDAS.margenPantalla,
    paddingBottom: 14,
    gap: 14,
  },
  banda: { paddingTop: 0 }, // la barra superior ya da el aire de arriba
  rotulo: { marginTop: 8 },
  lista: { gap: 12, paddingBottom: 16 },
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
});
