/**
 * CONTEXT · Sesión del estudiante (Firebase Authentication + perfil en MongoDB)
 * estado:
 *  - 'cargando'     → la app está revisando si había una sesión guardada en el teléfono
 *  - 'sinSesion'    → mostrar Acceso
 *  - 'sinVerificar' → la cuenta existe pero falta tocar el enlace que llegó al correo institucional
 *  - 'sinPerfil'    → cuenta verificada pero sin perfil en SeñaCampus (Completar perfil)
 *  - 'listo'        → perfil cargado, se entra a la app
 * Verificar el correo asegura que solo entre quien tiene acceso a esa casilla de la universidad
 * (el servidor también lo exige). Si el servidor no responde (sin internet), con una sesión
 * verificada se entra igual en modo "sin conexión" con el nombre guardado en Firebase.
 */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { auth, firebaseConfigurado, mensajeFirebase } from '../services/firebase';
import { obtenerPerfil, crearPerfil, actualizarAjustes } from '../services/api';
import { reiniciarPresentacion } from '../services/primeraVez';

export const DOMINIOS = ['@alumnos.ulagos.cl', '@ulagos.cl'];
export const SEDES = ['Osorno', 'Puerto Montt', 'Chiloé', 'Santiago'];

export const correoInstitucional = (correo) =>
  DOMINIOS.some((d) => correo.trim().toLowerCase().endsWith(d));

const AJUSTES_INICIALES = { textoGrande: false, subtitulos: true, vibracion: true, velocidadSenas: 1 };

const SesionContext = createContext(null);

export function SesionProvider({ children }) {
  const [estado, setEstado] = useState(firebaseConfigurado ? 'cargando' : 'sinSesion');
  const [cuenta, setCuenta] = useState(null); // usuario de Firebase
  const [perfil, setPerfil] = useState(null); // documento de MongoDB
  const [sinConexion, setSinConexion] = useState(false);
  // Mientras se crea una cuenta, el aviso de Firebase no debe buscar un perfil que aún no existe
  const registrandoRef = useRef(false);
  // Datos de Crear cuenta que esperan la verificación del correo para guardarse en el servidor
  const perfilPendienteRef = useRef(null);

  // Crea el perfil pendiente (si hay) o carga el existente
  const cargarPerfil = useCallback(async (usuarioFirebase) => {
    try {
      let datos;
      if (perfilPendienteRef.current) {
        datos = await crearPerfil(perfilPendienteRef.current);
        perfilPendienteRef.current = null;
      } else {
        datos = await obtenerPerfil();
      }
      setPerfil(datos);
      setSinConexion(false);
      setEstado('listo');
    } catch (error) {
      if (error.estado === 404) {
        setEstado('sinPerfil');
      } else if (error.estado === 403 && !usuarioFirebase.emailVerified) {
        setEstado('sinVerificar');
      } else if (error.estado === 401 || error.estado === 403) {
        await signOut(auth);
      } else {
        // Sin servidor: se entra con lo que sabe Firebase
        const nombre = usuarioFirebase.displayName?.split(' ')[0] || usuarioFirebase.email?.split('@')[0] || '';
        setPerfil({ nombre, correo: usuarioFirebase.email });
        setSinConexion(true);
        setEstado('listo');
      }
    }
  }, []);

  // Firebase avisa al abrir la app (sesión guardada) y cada vez que se entra o se sale
  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, (usuarioFirebase) => {
      setCuenta(usuarioFirebase);
      if (!usuarioFirebase) {
        setPerfil(null);
        setEstado('sinSesion');
        return;
      }
      if (registrandoRef.current) return;
      if (!usuarioFirebase.emailVerified) {
        setEstado('sinVerificar');
        return;
      }
      setEstado('cargando');
      cargarPerfil(usuarioFirebase);
    });
  }, [cargarPerfil]);

  // Si se entró sin servidor, vuelve a intentar cargar el perfil (y con él los datos)
  const reintentarConexion = useCallback(() => (cuenta ? cargarPerfil(cuenta) : null), [cuenta, cargarPerfil]);

  const exigirFirebase = () => {
    if (!auth) throw new Error('Falta la configuración de Firebase en mobile/.env.');
  };

  const iniciarSesion = useCallback(async (correo, clave) => {
    exigirFirebase();
    try {
      await signInWithEmailAndPassword(auth, correo.trim().toLowerCase(), clave);
    } catch (error) {
      throw new Error(mensajeFirebase(error));
    }
  }, []);

  // Crear cuenta: Firebase + correo de verificación. El perfil se guarda al verificar.
  // Si la cuenta ya está verificada (solo faltaba el perfil), se guarda de inmediato.
  const registrar = useCallback(async ({ nombre, apellido, sede, correo, clave }) => {
    exigirFirebase();
    const datosPerfil = { nombre: nombre.trim(), apellido: apellido.trim(), sede };
    let usuarioFirebase = auth.currentUser;

    if (usuarioFirebase?.emailVerified) {
      try {
        const datos = await crearPerfil(datosPerfil);
        setPerfil(datos);
        setSinConexion(false);
        setEstado('listo');
        return;
      } catch (error) {
        const campos = error.campos ? Object.values(error.campos).join(' ') : '';
        throw new Error(campos || error.message);
      }
    }

    registrandoRef.current = true;
    try {
      if (!usuarioFirebase) {
        const credencial = await createUserWithEmailAndPassword(auth, correo.trim().toLowerCase(), clave);
        usuarioFirebase = credencial.user;
      }
      await updateProfile(usuarioFirebase, { displayName: `${datosPerfil.nombre} ${datosPerfil.apellido}` }).catch(() => {});
      await sendEmailVerification(usuarioFirebase);
      perfilPendienteRef.current = datosPerfil;
      setCuenta(usuarioFirebase);
      setEstado('sinVerificar');
    } catch (error) {
      throw new Error(mensajeFirebase(error));
    } finally {
      registrandoRef.current = false;
    }
  }, []);

  const reenviarVerificacion = useCallback(async () => {
    exigirFirebase();
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (error) {
      throw new Error(mensajeFirebase(error));
    }
  }, []);

  // "Ya lo verifiqué": recarga la cuenta y, si está verificada, pide un token nuevo
  // (el servidor lee la verificación desde el token) y continúa al perfil.
  const comprobarVerificacion = useCallback(async () => {
    exigirFirebase();
    const usuarioFirebase = auth.currentUser;
    if (!usuarioFirebase) return false;
    await usuarioFirebase.reload();
    if (!auth.currentUser.emailVerified) return false;
    await auth.currentUser.getIdToken(true);
    setCuenta(auth.currentUser);
    setEstado('cargando');
    await cargarPerfil(auth.currentUser);
    return true;
  }, [cargarPerfil]);

  const recuperarClave = useCallback(async (correo) => {
    exigirFirebase();
    try {
      await sendPasswordResetEmail(auth, correo.trim().toLowerCase());
    } catch (error) {
      throw new Error(mensajeFirebase(error));
    }
  }, []);

  // Muestra el cambio al instante y lo guarda en el perfil; si falla, vuelve al valor anterior
  const guardarAjustes = useCallback(async (cambios) => {
    let anteriores;
    setPerfil((p) => {
      anteriores = p?.ajustes;
      return p && { ...p, ajustes: { ...AJUSTES_INICIALES, ...p.ajustes, ...cambios } };
    });
    try {
      await actualizarAjustes(cambios);
    } catch (error) {
      setPerfil((p) => p && { ...p, ajustes: anteriores });
      throw error;
    }
  }, []);

  const cerrarSesion = useCallback(async () => {
    perfilPendienteRef.current = null;
    reiniciarPresentacion(); // al cerrar sesión la app vuelve a empezar por la presentación
    if (auth) await signOut(auth);
  }, []);

  return (
    <SesionContext.Provider
      value={{
        estado,
        cuenta,
        perfil,
        ajustes: { ...AJUSTES_INICIALES, ...perfil?.ajustes },
        guardarAjustes,
        sinConexion,
        reintentarConexion,
        iniciarSesion,
        registrar,
        reenviarVerificacion,
        comprobarVerificacion,
        recuperarClave,
        cerrarSesion,
        firebaseConfigurado,
      }}
    >
      {children}
    </SesionContext.Provider>
  );
}

export function useSesion() {
  const ctx = useContext(SesionContext);
  if (!ctx) throw new Error('useSesion debe usarse dentro de SesionProvider');
  return ctx;
}
