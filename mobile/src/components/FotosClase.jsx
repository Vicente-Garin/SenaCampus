/**
 * COMPONENTE · Fotos de la pizarra de una clase (funcionalidad nativa: cámara y galería)
 * Recorrido del dato: cámara/galería (expo-image-picker) → se reduce (expo-image-manipulator)
 * → services/api.js → POST /v1/clases/:id/fotos → colección `fotos` → vuelve y se muestra aquí.
 * - Permiso: la cámara lo pide al usarla; si se rechaza, se explica y se ofrece abrir Ajustes.
 *   La galería usa el selector del sistema, que no necesita permiso.
 * - Estados: cargando, error con reintentar, vacío y botones desactivados mientras se guarda.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Image, Pressable, Modal, ActivityIndicator, Linking, StyleSheet } from 'react-native';
import { Camera, Images, Trash2, RotateCcw, Settings } from 'lucide-react-native';
import { COLORES } from '../constants/colores';
import { TIPOGRAFIA } from '../constants/tipografia';
import { MEDIDAS } from '../constants/medidas';
import { Boton } from './Boton';
import { Aviso } from './Aviso';
import { VentanaConfirmacion } from './VentanaConfirmacion';
import { listarFotos, subirFoto, eliminarFotoEnServidor } from '../services/api';

// Módulos nativos: en una build antigua que no los trae, la pantalla no se rompe
let Selector = null;
let Editor = null;
try {
  Selector = require('expo-image-picker');
  Editor = require('expo-image-manipulator');
} catch {
  Selector = null;
}

const ANCHO_MAXIMO = 1280; // suficiente para leer la pizarra y liviano para subir

// Reduce la foto y la devuelve como JPG en base64
const reducir = async ({ uri, width }) => {
  const contexto = Editor.ImageManipulator.manipulate(uri);
  if (width > ANCHO_MAXIMO) contexto.resize({ width: ANCHO_MAXIMO });
  const imagen = await contexto.renderAsync();
  const resultado = await imagen.saveAsync({ format: Editor.SaveFormat.JPEG, compress: 0.6, base64: true });
  return resultado.base64;
};

export function FotosClase({ claseId }) {
  // Una clase recién terminada tiene id temporal hasta que el servidor la confirma
  const guardada = !!claseId && !String(claseId).startsWith('local-');
  const [fotos, setFotos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState('');
  const [guardando, setGuardando] = useState(null); // 'camara' | 'galeria' | null
  const [error, setError] = useState('');
  const [sinPermiso, setSinPermiso] = useState(false);
  const [abierta, setAbierta] = useState(null);
  const [porEliminar, setPorEliminar] = useState(null);

  const cargar = useCallback(async () => {
    if (!guardada) return;
    setCargando(true);
    setErrorCarga('');
    try {
      setFotos(await listarFotos(claseId));
    } catch {
      setErrorCarga('No se pudieron cargar las fotos. Revisa tu conexión.');
    } finally {
      setCargando(false);
    }
  }, [claseId, guardada]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const agregar = async (origen) => {
    setError('');
    setSinPermiso(false);
    try {
      if (origen === 'camara') {
        const permiso = await Selector.requestCameraPermissionsAsync();
        if (!permiso.granted) {
          setSinPermiso(true);
          return;
        }
      }
      const abrir = origen === 'camara' ? Selector.launchCameraAsync : Selector.launchImageLibraryAsync;
      const eleccion = await abrir({ mediaTypes: ['images'], quality: 1 });
      if (eleccion.canceled) return;
      setGuardando(origen);
      const imagenBase64 = await reducir(eleccion.assets[0]);
      const nueva = await subirFoto(claseId, { imagenBase64, origen });
      setFotos((prev) => [...prev, nueva]);
    } catch (e) {
      setError(e.message || 'No se pudo guardar la foto.');
    } finally {
      setGuardando(null);
    }
  };

  const eliminar = async () => {
    const foto = porEliminar;
    setPorEliminar(null);
    setError('');
    try {
      await eliminarFotoEnServidor(foto._id);
      setFotos((prev) => prev.filter((f) => f._id !== foto._id));
    } catch (e) {
      setError(e.message || 'No se pudo eliminar la foto.');
    }
  };

  if (!guardada) {
    return <Aviso tipo="info" mensaje="Podrás agregar fotos cuando la clase termine de guardarse en la nube." />;
  }

  return (
    <View style={styles.contenedor}>
      {cargando && <ActivityIndicator color={COLORES.azul} />}

      {!!errorCarga && (
        <>
          <Aviso tipo="error" mensaje={errorCarga} />
          <Boton etiqueta="Reintentar" tipo="secundario" Icono={RotateCcw} onPress={cargar} />
        </>
      )}

      {!cargando && !errorCarga && fotos.length === 0 && (
        <Text style={styles.vacio}>Aún no hay fotos. Saca una a la pizarra o a una diapositiva para repasarla después.</Text>
      )}

      {fotos.length > 0 && (
        <View style={styles.grilla}>
          {fotos.map((f, i) => (
            <Pressable
              key={f._id}
              onPress={() => setAbierta(f)}
              accessibilityRole="imagebutton"
              accessibilityLabel={`Ver foto ${i + 1} de la pizarra`}
            >
              <Image source={{ uri: f.uri }} style={styles.miniatura} />
            </Pressable>
          ))}
        </View>
      )}

      {sinPermiso && (
        <>
          <Aviso tipo="advertencia" mensaje="Sin permiso de cámara no se puede sacar la foto. Actívalo en Ajustes o elige una de la galería." />
          <Boton etiqueta="Abrir Ajustes" tipo="texto" Icono={Settings} onPress={() => Linking.openSettings()} />
        </>
      )}
      {!!error && <Aviso tipo="error" mensaje={error} />}

      {Selector ? (
        <View style={styles.fila}>
          <Boton
            etiqueta="Cámara"
            tipo="secundario"
            Icono={Camera}
            cargando={guardando === 'camara'}
            deshabilitado={!!guardando}
            onPress={() => agregar('camara')}
            style={styles.flexUno}
          />
          <Boton
            etiqueta="Galería"
            tipo="secundario"
            Icono={Images}
            cargando={guardando === 'galeria'}
            deshabilitado={!!guardando}
            onPress={() => agregar('galeria')}
            style={styles.flexUno}
          />
        </View>
      ) : (
        <Aviso tipo="info" mensaje="Esta versión instalada de la app no incluye la cámara. Actualízala para agregar fotos." />
      )}

      <Modal visible={!!abierta} transparent animationType="fade" onRequestClose={() => setAbierta(null)}>
        <View style={styles.visor}>
          {abierta && <Image source={{ uri: abierta.uri }} style={styles.grande} resizeMode="contain" />}
          <View style={styles.fila}>
            <Boton etiqueta="Cerrar" tipo="secundario" onPress={() => setAbierta(null)} style={styles.flexUno} />
            <Boton
              etiqueta="Eliminar"
              tipo="peligro"
              Icono={Trash2}
              onPress={() => {
                setPorEliminar(abierta);
                setAbierta(null);
              }}
              style={styles.flexUno}
            />
          </View>
        </View>
      </Modal>

      <VentanaConfirmacion
        visible={!!porEliminar}
        titulo="¿Eliminar esta foto?"
        mensaje="Esta acción no se puede deshacer."
        textoConfirmar="Sí, eliminar"
        textoCancelar="Cancelar"
        onConfirmar={eliminar}
        onCancelar={() => setPorEliminar(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: 10 },
  vacio: { ...TIPOGRAFIA.secundario, color: COLORES.tintaSuave },
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  miniatura: { width: 104, height: 104, borderRadius: MEDIDAS.radios.campo, backgroundColor: COLORES.borde },
  fila: { flexDirection: 'row', gap: 10 },
  flexUno: { flex: 1 },
  visor: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', padding: 16, gap: 16 },
  grande: { flex: 1, width: '100%' },
});
