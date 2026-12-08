/**
 * CONTEXT · Asignaturas y clases guardadas (conectado a la API → MongoDB Atlas)
 * Vive en el layout raíz: todas las pantallas leen los mismos datos.
 * - Al iniciar sesión se cargan las asignaturas del estudiante y el historial de cada una.
 * - Las transcripciones se piden recién al abrir una clase (cargarTranscripcion).
 * - guardarClase() responde al tiro (la app no espera al servidor para mostrar el Resumen)
 *   y sube la clase en segundo plano; si falla, queda pendiente con el motivo y se puede reintentar.
 */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useSesion } from './SesionContext';
import {
  listarAsignaturas,
  detalleAsignatura,
  crearAsignatura,
  eliminarAsignaturaEnServidor,
  guardarClaseEnServidor,
  obtenerClase,
  eliminarClaseEnServidor,
  subirFoto,
} from '../services/api';

const MESES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const NOMBRE_DIA = {
  lunes: 'lunes', martes: 'martes', miercoles: 'miércoles', jueves: 'jueves', viernes: 'viernes', sabado: 'sábado',
};
const GLOSA_VALIDA = /^GL_[A-Z0-9_]+$/;

const ClasesContext = createContext(null);

// 75 segundos -> "1 min"; 4.900 segundos -> "1 h 22 min"
function formatearDuracion(segundos) {
  const minutos = Math.max(1, Math.round(segundos / 60));
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return horas > 0 ? `${horas} h ${resto} min` : `${resto} min`;
}

const textoFecha = (fecha) => {
  const d = new Date(fecha);
  return `Clase del ${d.getDate()} de ${MESES[d.getMonth()]}`;
};

const horaDe = (fecha) => {
  const d = new Date(fecha);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

// { dias: ['lunes','miercoles'], inicio: '10:15', fin: '11:45' } → "Lunes y miércoles, 10:15 – 11:45"
function textoHorario(horario) {
  if (!horario?.dias?.length) return 'Horario por definir';
  const dias = horario.dias.map((d) => NOMBRE_DIA[d] || d);
  const lista = dias.length === 1 ? dias[0] : `${dias.slice(0, -1).join(', ')} y ${dias[dias.length - 1]}`;
  const horas = horario.fin ? `${horario.inicio} – ${horario.fin}` : horario.inicio;
  return `${lista.charAt(0).toUpperCase()}${lista.slice(1)}, ${horas}`;
}

// Documento de la API → forma que usan las pantallas
const aAsignatura = (a) => ({
  id: String(a._id),
  nombre: a.nombre,
  sala: a.sala,
  profesor: a.profesor,
  horario: textoHorario(a.horario),
  color: a.color,
});

const aClase = (c, asignaturaId) => ({
  id: String(c._id),
  asignaturaId: String(c.asignaturaId || asignaturaId),
  fecha: textoFecha(c.fecha),
  fechaISO: new Date(c.fecha).toISOString(),
  duracion: formatearDuracion(c.duracionSegundos),
  palabras: c.palabras,
  deletreadas: c.deletreadas || [],
});

const aFragmentos = (clase) =>
  (clase.fragmentos || []).map((f) => ({ hora: horaDe(f.marcaTiempo), texto: f.texto, claves: f.claves || [] }));

export function ClasesProvider({ children }) {
  const { estado: estadoSesion, sinConexion } = useSesion();

  const [asignaturas, setAsignaturas] = useState([]);
  const [clasesPorAsignatura, setClasesPorAsignatura] = useState({});
  const [transcripciones, setTranscripciones] = useState({});
  // Última asignatura que se abrió en Traducir: la usa el botón "Retomar…" de Asignaturas.
  const [ultimaAsignaturaId, setUltimaAsignaturaId] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [errorCarga, setErrorCarga] = useState(null);
  // Id temporal (clase recién guardada) → id real del servidor, para no romper el Resumen abierto
  const aliasRef = useRef({});
  // Datos de las clases que aún no confirma el servidor (para poder reintentar)
  const porSubirRef = useRef({});
  // Fotos tomadas durante la clase que aún no se suben (por id de clase)
  const fotosRef = useRef({});
  // Copia de las transcripciones para consultarlas sin esperar un redibujo
  const transcripcionesRef = useRef({});
  useEffect(() => {
    transcripcionesRef.current = transcripciones;
  }, [transcripciones]);

  // Trae asignaturas e historiales desde la API
  const recargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga(null);
    try {
      const lista = await listarAsignaturas();
      const detalles = await Promise.all(lista.map((a) => detalleAsignatura(a._id)));
      const porAsignatura = {};
      let masReciente = null;
      detalles.forEach(({ asignatura, historial }) => {
        const id = String(asignatura._id);
        porAsignatura[id] = historial.map((c) => aClase(c, id));
        const primera = porAsignatura[id][0];
        if (primera && (!masReciente || primera.fechaISO > masReciente.fechaISO)) masReciente = primera;
      });
      setAsignaturas(lista.map(aAsignatura));
      setClasesPorAsignatura((prev) => {
        // Conserva las clases que todavía no se pudieron subir (pendientes)
        const siguiente = { ...porAsignatura };
        for (const [id, clases] of Object.entries(prev)) {
          const pendientes = clases.filter((c) => c.pendiente);
          if (pendientes.length && siguiente[id]) siguiente[id] = [...pendientes, ...siguiente[id]];
        }
        return siguiente;
      });
      setUltimaAsignaturaId((prev) =>
        prev && lista.some((a) => String(a._id) === prev) ? prev : masReciente?.asignaturaId ?? null
      );
    } catch (error) {
      setErrorCarga(error.message || 'No se pudieron cargar tus asignaturas.');
    } finally {
      setCargando(false);
    }
  }, []);

  // Al entrar se cargan los datos; al cerrar sesión se borran de la memoria
  useEffect(() => {
    if (estadoSesion === 'listo' && !sinConexion) {
      recargar();
    } else if (estadoSesion === 'sinSesion') {
      setAsignaturas([]);
      setClasesPorAsignatura({});
      setTranscripciones({});
      setUltimaAsignaturaId(null);
      aliasRef.current = {};
      porSubirRef.current = {};
      fotosRef.current = {};
    }
  }, [estadoSesion, sinConexion, recargar]);

  const resolverId = (id) => aliasRef.current[id] || id;

  const cambiarClase = (asignaturaId, idClase, cambios) =>
    setClasesPorAsignatura((prev) => ({
      ...prev,
      [asignaturaId]: (prev[asignaturaId] || []).map((c) => (c.id === idClase ? { ...c, ...cambios } : c)),
    }));

  // Sube las fotos de una clase ya guardada; devuelve las que fallaron
  const enviarFotos = async (idClase, fotos) => {
    const fallidas = [];
    for (const foto of fotos) {
      try {
        await subirFoto(idClase, foto);
      } catch {
        fallidas.push(foto);
      }
    }
    fotosRef.current[idClase] = fallidas;
    return fallidas;
  };

  const reintentarFotos = async (asignaturaId, idClase) => {
    cambiarClase(asignaturaId, idClase, { fotosSinSubir: 0 });
    const fallidas = await enviarFotos(idClase, fotosRef.current[idClase] || []);
    cambiarClase(asignaturaId, idClase, { fotosSinSubir: fallidas.length });
  };

  // Sube (o vuelve a subir) una clase pendiente
  const subirClase = (idTemporal) => {
    const datos = porSubirRef.current[idTemporal];
    if (!datos) return;
    cambiarClase(datos.asignaturaId, idTemporal, { errorGuardado: null });
    guardarClaseEnServidor(datos)
      .then(async (guardada) => {
        const idReal = String(guardada._id);
        // Primero las fotos: así la transcripción ya las encuentra al abrirse
        const fallidas = await enviarFotos(idReal, fotosRef.current[idTemporal] || []);
        delete fotosRef.current[idTemporal];
        aliasRef.current[idTemporal] = idReal;
        delete porSubirRef.current[idTemporal];
        cambiarClase(datos.asignaturaId, idTemporal, { id: idReal, pendiente: false, fotosSinSubir: fallidas.length });
        setTranscripciones((prev) => {
          const { [idTemporal]: frags, ...resto } = prev;
          return { ...resto, [idReal]: frags };
        });
      })
      .catch((error) => {
        // Queda en el teléfono marcada como pendiente, con el motivo a la vista
        const detalle = Object.values(error.campos || {}).join(' ');
        cambiarClase(datos.asignaturaId, idTemporal, {
          errorGuardado: [error.message, detalle].filter(Boolean).join(' '),
        });
      });
  };

  /**
   * Guarda una clase nueva y devuelve su id (temporal, se reemplaza al confirmar el servidor).
   * - fragmentos: [{ hora, marcaTiempo, texto, claves, glosas }] con lo que se tradujo
   * - segundos: cuánto duró la sesión
   * - fotos: [{ imagenBase64, origen }] tomadas durante la clase
   */
  const guardarClase = ({ asignaturaId, fragmentos, segundos, deletreadas = [], fotos = [] }) => {
    const ahora = new Date();
    const idTemporal = `local-${ahora.getTime()}`;
    const duracionSegundos = Math.min(21600, Math.max(1, Math.round(segundos)));
    const palabras = fragmentos.reduce((total, f) => total + f.texto.split(/\s+/).filter(Boolean).length, 0);
    const nueva = {
      id: idTemporal,
      asignaturaId,
      fecha: textoFecha(ahora),
      fechaISO: ahora.toISOString(),
      duracion: formatearDuracion(duracionSegundos),
      palabras,
      deletreadas,
      pendiente: true,
    };

    // Objetos NUEVOS (no se modifica el anterior): así React redibuja las pantallas
    setClasesPorAsignatura((prev) => ({ ...prev, [asignaturaId]: [nueva, ...(prev[asignaturaId] || [])] }));
    setTranscripciones((prev) => ({ ...prev, [idTemporal]: fragmentos }));
    setUltimaAsignaturaId(asignaturaId);

    // Sube la clase en segundo plano
    const inicio = new Date(ahora.getTime() - duracionSegundos * 1000);
    porSubirRef.current[idTemporal] = {
      asignaturaId,
      fecha: inicio.toISOString(),
      duracionSegundos,
      fragmentos: fragmentos.map((f) => ({
        marcaTiempo: f.marcaTiempo || ahora.toISOString(),
        texto: f.texto,
        claves: f.claves || [],
        glosas: (f.glosas || []).filter((g) => GLOSA_VALIDA.test(g)),
      })),
      deletreadas,
    };
    fotosRef.current[idTemporal] = fotos;
    subirClase(idTemporal);

    return idTemporal;
  };

  /**
   * Crea una asignatura en el servidor y devuelve su id.
   * horario: { dias: ['lunes', 'miercoles'], inicio: '10:15', fin: '11:45' } o undefined
   */
  const agregarAsignatura = async ({ nombre, sala, profesor, horario }) => {
    const creada = await crearAsignatura({
      nombre: nombre.trim(),
      sala: sala.trim(),
      profesor: profesor.trim(),
      ...(horario ? { horario } : {}),
    });
    const nueva = aAsignatura(creada);
    setAsignaturas((prev) => [...prev, nueva].sort((a, b) => a.nombre.localeCompare(b.nombre)));
    setClasesPorAsignatura((prev) => ({ ...prev, [nueva.id]: [] })); // empieza sin clases
    return nueva.id;
  };

  // Elimina una asignatura con todo su historial (pantalla Detalle de asignatura → basurero)
  const eliminarAsignatura = async (asignaturaId) => {
    await eliminarAsignaturaEnServidor(asignaturaId);
    const idsClases = (clasesPorAsignatura[asignaturaId] || []).map((c) => c.id);
    setAsignaturas((prev) => prev.filter((a) => a.id !== asignaturaId));
    setClasesPorAsignatura((prev) => {
      const { [asignaturaId]: _borrada, ...resto } = prev;
      return resto;
    });
    setTranscripciones((prev) => {
      const siguiente = { ...prev };
      idsClases.forEach((id) => delete siguiente[id]);
      return siguiente;
    });
    setUltimaAsignaturaId((prev) => (prev === asignaturaId ? null : prev));
  };

  // Elimina una clase (pantalla Transcripción → Eliminar)
  const eliminarClase = async (idClase) => {
    const id = resolverId(idClase);
    if (!id.startsWith('local-')) await eliminarClaseEnServidor(id);
    setClasesPorAsignatura((prev) => {
      const siguiente = {};
      for (const [asignaturaId, lista] of Object.entries(prev)) {
        siguiente[asignaturaId] = lista.filter((c) => c.id !== id && c.id !== idClase);
      }
      return siguiente;
    });
    setTranscripciones((prev) => {
      const { [id]: _a, [idClase]: _b, ...resto } = prev;
      return resto;
    });
  };

  // Busca una clase por su id (acepta el id temporal de una clase recién guardada)
  const buscarClase = (idClase) => {
    const id = resolverId(idClase);
    for (const lista of Object.values(clasesPorAsignatura)) {
      const clase = lista.find((c) => c.id === id || c.id === idClase);
      if (clase) return clase;
    }
    return null;
  };

  // Pide la transcripción de una clase guardada (solo la primera vez)
  const cargarTranscripcion = useCallback(async (idClase) => {
    const id = aliasRef.current[idClase] || idClase;
    if (!id || id.startsWith('local-')) return;
    if (transcripcionesRef.current[id]) return; // ya está en memoria
    const clase = await obtenerClase(id);
    setTranscripciones((prev) => ({ ...prev, [id]: aFragmentos(clase) }));
  }, []);

  return (
    <ClasesContext.Provider
      value={{
        asignaturas, agregarAsignatura, eliminarAsignatura, clasesPorAsignatura, transcripciones,
        guardarClase, subirClase, reintentarFotos, eliminarClase, buscarClase, cargarTranscripcion,
        ultimaAsignaturaId, setUltimaAsignaturaId,
        cargando, errorCarga, recargar,
      }}
    >
      {children}
    </ClasesContext.Provider>
  );
}

// Hook para usar el contexto desde cualquier pantalla: const { guardarClase } = useClases();
export function useClases() {
  const contexto = useContext(ClasesContext);
  if (!contexto) throw new Error('useClases debe usarse dentro de ClasesProvider');
  return contexto;
}
