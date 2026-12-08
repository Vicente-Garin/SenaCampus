/**
 * PANTALLA · AYUDA · ruta "/ayuda" (se abre desde Ajustes)
 * Guía corta de uso y qué hacer cuando algo falla (heurística 10 de Nielsen: ayuda y documentación).
 */
import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { BarraSuperior } from '../components/BarraSuperior';
import { Pantalla, BandaEncabezado, RotuloSeccion } from '../components/Secciones';

const SECCIONES = [
  {
    rotulo: 'EN CLASE',
    temas: [
      ['Traducir una clase', 'Abre la pestaña Traducir, elige la asignatura y deja el teléfono apuntando hacia quien habla.'],
      ['Guardarla', 'Toca Terminar y confirma. Queda en el historial de la asignatura.'],
      ['Foto de la pizarra', 'Sácala durante la clase o agrégala después desde la clase guardada.'],
    ],
  },
  {
    rotulo: 'FUERA DE CLASE',
    temas: [
      ['Conversar', 'En Diálogo, escribe y el teléfono lo dice en voz alta. La otra persona mantiene presionado el micrófono para responder.'],
    ],
  },
  {
    rotulo: 'SI ALGO FALLA',
    temas: [
      ['No aparecen mis datos', 'Revisa tu conexión y desliza la lista hacia abajo o toca Reintentar.'],
      ['La cámara no abre', 'Activa el permiso de cámara en los ajustes del teléfono, o elige la foto desde la galería.'],
      ['No escucha la voz', 'Activa el permiso de micrófono. En Expo Go la voz es solo una simulación.'],
    ],
  },
];

export default function AyudaScreen() {
  return (
    <Pantalla>
      <View style={styles.contenedor}>
        <BandaEncabezado style={styles.banda}>
          <BarraSuperior textoVolver="Ajustes" />
          <Text style={styles.titulo}>Ayuda</Text>
        </BandaEncabezado>

        <ScrollView contentContainerStyle={styles.lista} showsVerticalScrollIndicator={false}>
          {SECCIONES.map(({ rotulo, temas }) => (
            <View key={rotulo} style={styles.seccion}>
              <RotuloSeccion texto={rotulo} />
              {temas.map(([pregunta, respuesta]) => (
                <View key={pregunta} style={styles.tarjeta}>
                  <Text style={styles.pregunta}>{pregunta}</Text>
                  <Text style={styles.respuesta}>{respuesta}</Text>
                </View>
              ))}
            </View>
          ))}
        </ScrollView>
      </View>
    </Pantalla>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, paddingHorizontal: MEDIDAS.margenPantalla, gap: 14 },
  banda: { paddingTop: 0 },
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
  lista: { gap: 20, paddingBottom: 24 },
  seccion: { gap: 10 },
  tarjeta: {
    backgroundColor: COLORES.blanco,
    borderRadius: MEDIDAS.radios.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    padding: 16,
    gap: 4,
  },
  pregunta: { ...TIPOGRAFIA.cuerpoDestacado, color: COLORES.tinta },
  respuesta: { ...TIPOGRAFIA.cuerpo, color: COLORES.tintaSuave },
});
