/**
 * PANTALLA 7 · TRANSCRIPCIÓN GUARDADA · ruta dinámica "/clase/[id]"
 * - Solo lectura: no se puede volver a grabar aquí (decisión de UX).
 * - Datos: la clase y su transcripción desde el Context.
 * - Interacción: compartir el texto con el menú del teléfono (que incluye copiar).
 * - Eliminar transcripción: pide confirmación, borra la clase del Context y vuelve al historial.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Share, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Share2, Hand, Trash2, RotateCcw } from 'lucide-react-native';
import { COLORES } from '../../constants/colores';
import { TIPOGRAFIA } from '../../constants/tipografia';
import { MEDIDAS } from '../../constants/medidas';
import { useClases } from '../../context/ClasesContext';
import { useSesion } from '../../context/SesionContext';
import { BarraSuperior } from '../../components/BarraSuperior';
import { Boton } from '../../components/Boton';
import { Aviso } from '../../components/Aviso';
import { FotosClase } from '../../components/FotosClase';
import { VentanaConfirmacion } from '../../components/VentanaConfirmacion';
import { Pantalla, BandaEncabezado, RotuloSeccion, PanelAcciones } from '../../components/Secciones';

function resaltarClaves(texto, claves = []) {
  if (!claves.length) return texto;
  const regex = new RegExp(`(${claves.join('|')})`, 'gi');
  const partes = texto.split(regex);
  return partes.map((parte, idx) => {
    const esClave = claves.some((c) => c.toLowerCase() === parte.toLowerCase());
    return esClave ? (
      <Text key={idx} style={styles.clave}>
        {parte}
      </Text>
    ) : (
      <Text key={idx}>{parte}</Text>
    );
  });
}

export default function TranscripcionGuardadaScreen() {
  // Ruta dinámica: el id de la clase llega en la URL /clase/[id].
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { ajustes } = useSesion();
  const [intento, setIntento] = useState(0); // al reintentar se vuelve a pedir la transcripción
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);

  // Datos de la clase desde el estado compartido (incluye las recién guardadas)
  const { transcripciones, buscarClase, subirClase, reintentarFotos, eliminarClase, cargarTranscripcion } = useClases();
  const clase = buscarClase(id);
  const [cargandoTexto, setCargandoTexto] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');

  // La transcripción se pide al servidor solo al abrir la clase
  useEffect(() => {
    if (!clase) return;
    setCargandoTexto(true);
    setErrorAccion('');
    cargarTranscripcion(clase.id)
      .catch(() => setErrorAccion('No se pudo cargar la transcripción. Revisa tu conexión.'))
      .finally(() => setCargandoTexto(false));
  }, [clase?.id, cargarTranscripcion, intento]);

  // Abre el menú de compartir del teléfono: copiar, WhatsApp, correo, etc.
  const compartirTexto = async () => {
    const texto = (transcripciones[clase.id] || []).map((f) => `${f.hora}  ${f.texto}`).join('\n');
    if (!texto) return;
    try {
      await Share.share({ message: `${clase.fecha}\n\n${texto}` });
    } catch {
      setErrorAccion('No se pudo compartir el texto.');
    }
  };

  // Borra la clase y vuelve al historial de la asignatura
  const manejarEliminar = async () => {
    setConfirmarEliminar(false);
    try {
      await eliminarClase(clase.id);
      router.back();
    } catch (error) {
      setErrorAccion(error.message || 'No se pudo eliminar. Revisa tu conexión.');
    }
  };

  // Si la clase ya no existe (por ejemplo, recién eliminada) no se muestra nada roto
  if (!clase) {
    return (
      <Pantalla>
        <View style={styles.contenedor}>
          <BarraSuperior textoVolver="Historial" />
          <Aviso tipo="info" mensaje="Esta clase ya no existe o fue eliminada." />
        </View>
      </Pantalla>
    );
  }

  const fragmentos = transcripciones[clase.id] || [];
  const deletreadas = clase.deletreadas || [];

  return (
    <Pantalla>
      <View style={styles.contenedor}>
        {/* 1. Encabezado: fecha y datos de la clase */}
        <BandaEncabezado style={styles.banda}>
          <BarraSuperior
            textoVolver="Historial"
            accion={{ Icono: Share2, etiqueta: 'Compartir texto', onPress: compartirTexto }}
          />
          <Text style={styles.titulo}>{clase.fecha}</Text>
          <Text style={styles.meta}>
            {clase.duracion} · {deletreadas.length} palabras deletreadas
          </Text>
        </BandaEncabezado>

        {/* 2. Contenido: fotos y transcripción */}
        <ScrollView style={styles.scroll} contentContainerStyle={styles.contenidoScroll}>
          {/* Fotos de la pizarra: cámara o galería. Van primero para que se vean sin deslizar */}
          {!!clase.errorGuardado && (
            <>
              <Aviso tipo="error" mensaje={`No se pudo guardar la clase: ${clase.errorGuardado}`} />
              <Boton etiqueta="Reintentar guardado" tipo="secundario" onPress={() => subirClase(clase.id)} />
            </>
          )}

          <RotuloSeccion texto="FOTOS DE LA PIZARRA" />
          {clase.fotosSinSubir > 0 && (
            <>
              <Aviso tipo="error" mensaje={`${clase.fotosSinSubir} foto(s) de la clase no se pudieron subir.`} />
              <Boton
                etiqueta="Reintentar fotos"
                tipo="secundario"
                onPress={() => reintentarFotos(clase.asignaturaId, clase.id)}
              />
            </>
          )}
          {/* key: al terminar un reintento se vuelve a pedir la lista */}
          <FotosClase key={`${clase.id}-${clase.fotosSinSubir || 0}`} claseId={clase.id} />

          <RotuloSeccion texto="TRANSCRIPCIÓN" />
          {!!errorAccion && (
            <>
              <Aviso tipo="error" mensaje={errorAccion} />
              <Boton etiqueta="Reintentar" tipo="secundario" Icono={RotateCcw} onPress={() => setIntento((n) => n + 1)} />
            </>
          )}
          {fragmentos.length === 0 && !errorAccion && (
            <Aviso tipo="info" mensaje={cargandoTexto ? 'Cargando la transcripción…' : 'Esta clase no tiene texto guardado.'} />
          )}
          <View style={[styles.cajaTranscripcion, fragmentos.length === 0 && { display: 'none' }]}>
            {fragmentos.map((frag, idx) => (
              <View key={idx} style={styles.fragmento}>
                <Text style={styles.hora}>{frag.hora}</Text>
                <Text style={[styles.texto, ajustes.textoGrande && styles.textoGrande]}>{resaltarClaves(frag.texto, frag.claves)}</Text>
              </View>
            ))}
          </View>
        </ScrollView>

        {/* 3. Acciones */}
        <PanelAcciones>
          <Boton
            etiqueta="Repasar señas"
            tipo="primario"
            Icono={Hand}
            // Reproduce esta clase desde el principio: frase por frase, con sus señas
            onPress={() => router.push(`/repaso/${clase.id}`)}
          />
          <View style={styles.filaSecundaria}>
            <Boton
              etiqueta="Compartir"
              tipo="secundario"
              Icono={Share2}
              onPress={compartirTexto}
              style={styles.flexUno}
            />
            <Boton
              etiqueta="Eliminar"
              tipo="peligro"
              Icono={Trash2}
              onPress={() => setConfirmarEliminar(true)}
              style={styles.flexUno}
            />
          </View>
        </PanelAcciones>

        <VentanaConfirmacion
          visible={confirmarEliminar}
          titulo="¿Eliminar esta transcripción?"
          mensaje={`Se borrará la ${clase.fecha.toLowerCase()} y su texto. Esta acción no se puede deshacer.`}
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
  textoGrande: { fontSize: 22, lineHeight: 30 },
  contenedor: {
    flex: 1,
    paddingHorizontal: MEDIDAS.margenPantalla,
    paddingBottom: 14,
    gap: 12,
  },
  banda: { paddingTop: 0 }, // la barra superior ya da el aire de arriba
  titulo: { ...TIPOGRAFIA.tituloPantalla, color: COLORES.tinta },
  meta: { ...TIPOGRAFIA.cuerpo, color: COLORES.tintaSuave },
  avisoCopiado: {},
  scroll: { flex: 1 },
  contenidoScroll: { gap: 12 },
  cajaTranscripcion: {
    backgroundColor: COLORES.blanco,
    borderRadius: MEDIDAS.radios.tarjeta,
    borderWidth: 1,
    borderColor: COLORES.borde,
    padding: 16,
    gap: 16,
  },
  fragmento: { gap: 4 },
  hora: { ...TIPOGRAFIA.etiqueta, color: COLORES.tintaSuave },
  texto: { ...TIPOGRAFIA.cuerpo, color: COLORES.tinta },
  clave: { ...TIPOGRAFIA.cuerpoDestacado, color: COLORES.azul },
  filaSecundaria: { flexDirection: 'row', gap: 10 },
  flexUno: { flex: 1 },
});
