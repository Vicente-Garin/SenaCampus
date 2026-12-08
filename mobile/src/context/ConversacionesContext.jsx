/**
 * CONTEXT · Contactos y conversaciones guardadas (Diálogo → Contactos), conectado a la API
 * Para las personas con las que el estudiante habla seguido (un profesor, un compañero,
 * la secretaria de la carrera): cada contacto tiene su propia conversación, que se puede retomar.
 * - Se guardan en MongoDB (colección `contactos`, mensajes embebidos).
 * - La conversación se sube 1,5 s después del último cambio (mientras alguien dicta, el texto
 *   cambia muchas veces: así se envía una sola vez y no una por palabra).
 */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useSesion } from './SesionContext';
import {
  listarContactos,
  crearContactoEnServidor,
  guardarMensajesContacto,
  eliminarContactoEnServidor,
} from '../services/api';

export const TIPOS_CONTACTO = ['Profesor/a', 'Compañero/a', 'Funcionario/a', 'Familia', 'Otro'];

const ESPERA_GUARDADO_MS = 1500;

const ConversacionesContext = createContext(null);

export function ConversacionesProvider({ children }) {
  const { estado: estadoSesion, sinConexion } = useSesion();
  const [contactos, setContactos] = useState([]);
  const [mensajesPorContacto, setMensajesPorContacto] = useState({});
  const [errorGuardado, setErrorGuardado] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(null);
  const temporizadoresRef = useRef({});
  const pendientesRef = useRef({}); // id → mensajes por subir

  const recargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const lista = await listarContactos();
      setContactos(lista.map((c) => ({ id: String(c._id), nombre: c.nombre, tipo: c.tipo })));
      const mensajes = {};
      lista.forEach((c) => {
        mensajes[String(c._id)] = (c.mensajes || []).map((m) => ({
          id: m.id,
          lado: m.lado,
          autor: m.lado === 'yo' ? 'Tú' : c.nombre,
          mensaje: m.mensaje,
          fecha: m.fecha,
        }));
      });
      setMensajesPorContacto(mensajes);
    } catch {
      // Se mantiene lo que había en memoria y se ofrece reintentar
      setErrorCarga('No se pudieron cargar tus contactos. Revisa tu conexión.');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    if (estadoSesion === 'listo' && !sinConexion) {
      recargar();
    } else if (estadoSesion === 'sinSesion') {
      setContactos([]);
      setMensajesPorContacto({});
    }
  }, [estadoSesion, sinConexion, recargar]);

  // Al salir de la app no se pierden los últimos mensajes: se suben los pendientes
  useEffect(() => () => {
    Object.values(temporizadoresRef.current).forEach(clearTimeout);
  }, []);

  const subir = useCallback(async (id) => {
    const mensajes = pendientesRef.current[id];
    if (!mensajes) return;
    delete pendientesRef.current[id];
    try {
      await guardarMensajesContacto(
        id,
        mensajes.map((m) => ({ id: m.id, lado: m.lado, mensaje: m.mensaje, fecha: m.fecha || new Date().toISOString() }))
      );
      setErrorGuardado(null);
    } catch (error) {
      pendientesRef.current[id] ??= mensajes; // se reintenta en el próximo cambio
      setErrorGuardado(error.message || 'No se pudo guardar la conversación.');
    }
  }, []);

  // Agrega un contacto y devuelve su id (para abrir su conversación de inmediato)
  const agregarContacto = useCallback(async ({ nombre, tipo }) => {
    const creado = await crearContactoEnServidor({ nombre: nombre.trim(), tipo });
    const id = String(creado._id);
    setContactos((prev) => [{ id, nombre: creado.nombre, tipo: creado.tipo }, ...prev]);
    setMensajesPorContacto((prev) => ({ ...prev, [id]: [] }));
    return id;
  }, []);

  // Borra el contacto y su conversación
  const eliminarContacto = useCallback(async (id) => {
    clearTimeout(temporizadoresRef.current[id]);
    delete pendientesRef.current[id];
    await eliminarContactoEnServidor(id);
    setContactos((prev) => prev.filter((c) => c.id !== id));
    setMensajesPorContacto((prev) => {
      const { [id]: _borrado, ...resto } = prev;
      return resto;
    });
  }, []);

  // Igual que un setState: recibe la lista nueva o una función (prev) => nueva lista.
  // Después programa el guardado en el servidor.
  const setMensajesDe = useCallback((id, cambio) => {
    setMensajesPorContacto((prev) => {
      const actuales = prev[id] || [];
      const nuevos = (typeof cambio === 'function' ? cambio(actuales) : cambio).map((m) => ({
        ...m,
        fecha: m.fecha || new Date().toISOString(),
      }));
      pendientesRef.current[id] = nuevos;
      return { ...prev, [id]: nuevos };
    });
    clearTimeout(temporizadoresRef.current[id]);
    temporizadoresRef.current[id] = setTimeout(() => subir(id), ESPERA_GUARDADO_MS);
  }, [subir]);

  const buscarContacto = useCallback((id) => contactos.find((c) => c.id === id), [contactos]);

  return (
    <ConversacionesContext.Provider
      value={{ contactos, mensajesPorContacto, agregarContacto, eliminarContacto, setMensajesDe, buscarContacto, errorGuardado, cargando, errorCarga, recargar }}
    >
      {children}
    </ConversacionesContext.Provider>
  );
}

export function useConversaciones() {
  const ctx = useContext(ConversacionesContext);
  if (!ctx) throw new Error('useConversaciones debe usarse dentro de ConversacionesProvider');
  return ctx;
}
