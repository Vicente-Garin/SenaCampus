/**
 * PANTALLA 6 · DETALLE DE ASIGNATURA · ruta dinámica "/asignatura/[id]"
 * - Recibe el id con useLocalSearchParams (ej. /asignatura/twm -> id = 'twm').
 * - Datos: la asignatura y su historial desde el Context.
 * - Interacción: abrir una clase (/clase/[id]) o "Traducir esta clase" con el id como parámetro.
 */
import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Clock, Hand, Inbox, Trash2 } from 'lucide-react-native';
import { VentanaConfirmacion } from '../../components/VentanaConfirmacion';
import { COLORES } from '../../constants/colores';
import { TIPOGRAFIA } from '../../constants/tipografia';
import { MEDIDAS } from '../../constants/medidas';
import { useClases } from '../../context/ClasesContext';
import { BarraSuperior } from '../../components/BarraSuperior';
import { Aviso } from '../../components/Aviso';
import { Tarjeta } from '../../components/Tarjeta';
import { Boton } from '../../components/Boton';
import { Pantalla, BandaEncabezado, RotuloSeccion, PanelAcciones } from '../../components/Secciones';

export default function DetalleAsignaturaScreen() {
  // El nombre del archivo [id] crea una ruta dinámica; aquí se lee ese parámetro.
  const { id } = useLocalSearchParams();
  const router = useRouter();

  // Asignatura e historial desde el estado compartido (incluye las recién creadas)
  const { asignaturas, clasesPorAsignatura, eliminarAsignatura } = useClases();
  const asignatura = asignaturas.find((a) => a.id === id);
  const clases = asignatura ? clasesPorAsignatura[asignatura.id] || [] : [];
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState('');

  // Borra la asignatura con su historial y vuelve a la lista
  const manejarEliminar = async () => {
    setConfirmarEliminar(false);
    setErrorEliminar('');
    try {
      await eliminarAsignatura(asignatura.id);
      router.back();
    } catch (error) {
      setErrorEliminar(error.message || 'No se pudo eliminar. Revisa tu conexión.');
    }
  };

  if (!asignatura) {
    return (
      <Pantalla>
        <View style={styles.contenedor}>
          <BarraSuperior textoVolver="Asignaturas" />
          <Aviso tipo="info" mensaje="Esta asignatura ya no existe o todavía se está cargando." />
        </View>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <View style={styles.contenedor}>
        {/* 1. Encabezado: datos de la asignatura */}
        <BandaEncabezado style={styles.banda}>
          <BarraSuperior
            textoVolver="Asignaturas"
            accion={{ Icono: Trash2, etiqueta: 'Eliminar asignatura', onPress: () => setConfirmarEliminar(true) }}
          />
          <Text style={styles.titulo}>{asignatura.nombre}</Text>
          <Text style={styles.meta}>
            Sala {asignatura.sala} · {asignatura.profesor}
          </Text>
          <Text style={styles.meta}>{asignatura.horario}</Text>
        </BandaEncabezado>

        {!!errorEliminar && <Aviso tipo="error" mensaje={errorEliminar} />}

        {/* 2. Contenido: historial */}
        <RotuloSeccion texto="HISTORIAL DE CLASES" />

        {clases.length === 0 ? (
          <View style={styles.vacio}>
            <View style={styles.circuloVacio}>
              <Inbox size={36} strokeWidth={2} color={COLORES.azul} />
            </View>
            <Text style={styles.tituloVacio}>Aún no hay clases guardadas</Text>
            <Text style={styles.textoVacio}>
              Cuando traduzcas una clase, aparecerá aquí para que la repases.
            </Text>
            <Boton
              etiqueta="Ir a traducir ahora"
              tipo="secundario"
              onPress={() =>
                router.push({ pathname: '/(tabs)/traducir', params: { asignaturaId: asignatura.id } })
              }
            />
          </View>
        ) : (
          <FlatList
            data={clases}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.lista}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <Tarjeta
                titulo={item.fecha}
                detalle={`${item.duracion} · ${item.palabras.toLocaleString('es-CL')} palabras`}
                Icono={Clock}
                onPress={() => router.push(`/clase/${item.id}`)}
              />
            )}
          />
        )}

        {/* 3. Acción principal */}
        <PanelAcciones>
          <Boton
            etiqueta="Traducir esta clase"
            tipo="primario"
            Icono={Hand}
            onPress={() =>
                router.push({ pathname: '/(tabs)/traducir', params: { asignaturaId: asignatura.id } })
              }
          />
        </PanelAcciones>

        <VentanaConfirmacion
          visible={confirmarEliminar}
          titulo={`¿Eliminar ${asignatura.nombre}?`}
          mensaje={
            clases.length
              ? `Se borrarán la asignatura y sus ${clases.length} clases guardadas. Esta acción no se puede deshacer.`
              : 'Se borrará la asignatura. Esta acción no se puede deshacer.'
          }
          textoConfirmar="Sí, eliminar"
          textoCancelar="Cancelar"
          onConfirmar={manejarEliminar}
          onCancelar={() => setConfirmarEliminar(false)}
        />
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
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
  meta: { ...TIPOGRAFIA.cuerpo, color: COLORES.tintaSuave },
  lista: { gap: 12, paddingBottom: 16 },
  vacio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
  },
  circuloVacio: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORES.azulSuave,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  tituloVacio: { ...TIPOGRAFIA.subtitulo, color: COLORES.tinta, textAlign: 'center' },
  textoVacio: {
    ...TIPOGRAFIA.cuerpo,
    color: COLORES.tintaSuave,
    textAlign: 'center',
    marginBottom: 8,
  },
});
