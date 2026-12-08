/**
 * CLIENTE HTTP DEL BACKEND
 * - Dirección del servidor:
 *   1. EXPO_PUBLIC_API_URL en mobile/.env (ej. https://senacampus-api.onrender.com/api), o
 *   2. la misma IP del computador que corre Expo, en el puerto 5000 (desarrollo en la misma red WiFi).
 * - traducirTexto(): POST /v1/traductor/parse → glosas LSCh o letras para deletrear.
 * - pedirVozNube(): POST /v1/voz → dirección del mp3 con voz natural para leer un mensaje.
 * - despertarServidor(): en Render (plan gratis) el servidor se duerme; se llama al abrir la app.
 * - Rutas del estudiante (perfil, asignaturas…): envían el token de Firebase en Authorization.
 */
import Constants from 'expo-constants';
import { auth } from './firebase';

const ipDelComputador = () => {
  // hostUri llega como "192.168.1.20:8081" cuando la app se abre desde Expo
  const host = Constants.expoConfig?.hostUri?.split(':')[0];
  return host ? `http://${host}:5000/api` : 'http://localhost:5000/api';
};

export const API_URL = process.env.EXPO_PUBLIC_API_URL || ipDelComputador();

const TIEMPO_MAXIMO_MS = 8000;

// fetch con tiempo máximo: si el servidor no responde, la app no se queda esperando
const pedir = async (ruta, opciones = {}, tiempoMaximo = TIEMPO_MAXIMO_MS) => {
  const control = new AbortController();
  const temporizador = setTimeout(() => control.abort(), tiempoMaximo);
  try {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...opciones.headers },
      signal: control.signal,
    });
    const json = await respuesta.json().catch(() => ({}));
    if (!respuesta.ok) {
      const error = new Error(json.error || `Error del servidor (${respuesta.status})`);
      error.estado = respuesta.status;
      error.campos = json.campos;
      throw error;
    }
    return json;
  } catch (error) {
    if (error.name === 'AbortError') throw new Error('El servidor no respondió a tiempo.');
    throw error;
  } finally {
    clearTimeout(temporizador);
  }
};

/**
 * Traduce una frase a glosas LSCh.
 * Devuelve [{ id, termino, tipo: 'lottie' | 'gif' | 'dactilologia', asset, deletreo }]
 */
export const traducirTexto = async (texto, contexto = 'academico') => {
  const json = await pedir('/v1/traductor/parse', {
    method: 'POST',
    body: JSON.stringify({ texto, contexto }),
  });
  return json.glosas || [];
};

// Nombre anterior, se mantiene por compatibilidad
export const parseTranscript = (texto, contexto) => traducirTexto(texto, contexto);

/**
 * Pide al servidor la voz natural (ElevenLabs) de un texto.
 * Devuelve la URL del mp3 para el reproductor. Tiempo máximo corto: si tarda, la app
 * usa la voz del teléfono para no dejar a la otra persona esperando.
 */
export const pedirVozNube = async (texto) => {
  const json = await pedir('/v1/voz', { method: 'POST', body: JSON.stringify({ texto }) }, 5000);
  return `${API_URL}${json.data.ruta}`;
};

/**
 * Render (plan gratis) apaga el servidor tras 15 minutos sin uso y tarda ~1 minuto en volver.
 * Se llama al abrir la app: mientras el estudiante elige su asignatura, el servidor ya despierta.
 * No lanza errores: si falla, cada pantalla usa su respaldo (deletreo local, voz del teléfono).
 */
export const despertarServidor = async () => {
  try {
    await pedir('/health', {}, 70000);
    return true;
  } catch {
    return false;
  }
};

// Igual que pedir(), pero con el token de la sesión de Firebase (lo exige el servidor)
const pedirConSesion = async (ruta, opciones = {}) => {
  const usuario = auth?.currentUser;
  if (!usuario) {
    const error = new Error('Inicia sesión para continuar.');
    error.estado = 401;
    throw error;
  }
  const token = await usuario.getIdToken(); // Firebase lo renueva solo cuando está por vencer
  return pedir(ruta, { ...opciones, headers: { ...opciones.headers, Authorization: `Bearer ${token}` } }, 70000);
};

// Fotos de la pizarra de una clase (cámara o galería)
export const listarFotos = async (claseId) => (await pedirConSesion(`/v1/clases/${claseId}/fotos`)).data;
export const subirFoto = async (claseId, datos) =>
  (await pedirConSesion(`/v1/clases/${claseId}/fotos`, { method: 'POST', body: JSON.stringify(datos) })).data;
export const eliminarFotoEnServidor = async (id) => (await pedirConSesion(`/v1/fotos/${id}`, { method: 'DELETE' })).data;

// Perfil del estudiante (GET /v1/usuarios/me). Si la cuenta no tiene perfil: error.estado 404
export const obtenerPerfil = async () => (await pedirConSesion('/v1/usuarios/me')).data;

// Ajustes de accesibilidad (solo los que cambian)
export const actualizarAjustes = async (cambios) =>
  (await pedirConSesion('/v1/usuarios/me/ajustes', { method: 'PATCH', body: JSON.stringify(cambios) })).data;

// Crea el perfil de una cuenta nueva: { nombre, apellido, sede, carrera? }
export const crearPerfil = async (datos) =>
  (await pedirConSesion('/v1/usuarios', { method: 'POST', body: JSON.stringify(datos) })).data;

// ---------------------------------------------------------------------------
// Datos del estudiante (todas con la sesión de Firebase)
// ---------------------------------------------------------------------------

// Asignaturas con contador de clases
export const listarAsignaturas = async () => (await pedirConSesion('/v1/asignaturas')).data;

// Nueva asignatura: { nombre, sala, profesor, horario: { dias, inicio, fin } | undefined }
export const crearAsignatura = async (datos) =>
  (await pedirConSesion('/v1/asignaturas', { method: 'POST', body: JSON.stringify(datos) })).data;

// Detalle e historial de clases (sin transcripción)
export const detalleAsignatura = async (id) => (await pedirConSesion(`/v1/asignaturas/${id}`)).data;

// Borra la asignatura y todas sus clases
export const eliminarAsignaturaEnServidor = async (id) =>
  (await pedirConSesion(`/v1/asignaturas/${id}`, { method: 'DELETE' })).data;

// Guarda una clase terminada en Traducir
export const guardarClaseEnServidor = async (datos) =>
  (await pedirConSesion('/v1/clases', { method: 'POST', body: JSON.stringify(datos) })).data;

// Clase completa con su transcripción
export const obtenerClase = async (id) => (await pedirConSesion(`/v1/clases/${id}`)).data;

export const eliminarClaseEnServidor = async (id) =>
  (await pedirConSesion(`/v1/clases/${id}`, { method: 'DELETE' })).data;

// Diálogo → Contactos
export const listarContactos = async () => (await pedirConSesion('/v1/contactos')).data;

export const crearContactoEnServidor = async (datos) =>
  (await pedirConSesion('/v1/contactos', { method: 'POST', body: JSON.stringify(datos) })).data;

export const guardarMensajesContacto = async (id, mensajes) =>
  (await pedirConSesion(`/v1/contactos/${id}/mensajes`, { method: 'PUT', body: JSON.stringify({ mensajes }) })).data;

export const eliminarContactoEnServidor = async (id) =>
  (await pedirConSesion(`/v1/contactos/${id}`, { method: 'DELETE' })).data;
