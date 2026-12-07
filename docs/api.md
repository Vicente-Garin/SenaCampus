# API de SeñaCampus (Avance N°2)

Backend en **Node.js + Express 5** sobre **MongoDB** (Atlas en la nube o Docker en local). Las consultas son las mismas del Trabajo 3 ([`database/queries/consultas.js`](../database/queries/consultas.js)), y los datos se validan dos veces: con los modelos Mongoose ([`server/src/models`](../server/src/models)) y en MongoDB con `$jsonSchema`.

**URL base local:** `http://localhost:5000/api`

## Identificación del usuario

Todas las rutas de `/api/v1/usuarios`, `/api/v1/asignaturas`, `/api/v1/clases` y `/api/v1/contactos` necesitan saber quién es el estudiante:

| Modo | Cómo se identifica | Cuándo |
|---|---|---|
| **Firebase** | Encabezado `Authorization: Bearer <idToken de Firebase>` | App y servidor publicado en Render |
| **Desarrollo** (`AUTH_MODO=desarrollo` en `server/.env`) | Encabezado `X-Usuario-Correo: vicente.garin@alumnos.ulagos.cl` | Pruebas locales y Postman, mientras se configura Firebase |

Cada consulta filtra por el usuario identificado, así que un estudiante nunca ve, edita ni borra datos de otro.

Con Firebase, el servidor verifica el token (firma, vencimiento y proyecto con `FIREBASE_PROJECT_ID`) y además exige:
- **Correo institucional** `@alumnos.ulagos.cl` o `@ulagos.cl` (si no: 403 `campos.correo = "no-institucional"`).
- **Correo verificado**: el estudiante tocó el enlace que Firebase envió a esa casilla (si no: 403 `campos.correo = "sin-verificar"`). Así nadie se registra con un correo de la universidad que no es suyo.
- La primera vez que entra una cuenta, `POST /api/v1/usuarios` crea su perfil (el correo sale del token, no del cuerpo).

## Formato de las respuestas

```json
{ "ok": true, "data": { } }
{ "ok": false, "error": "Revisa los datos ingresados.", "campos": { "nombre": "El nombre es obligatorio (entre 3 y 80 caracteres)." } }
```

`campos` trae un mensaje por cada campo inválido, para mostrarlo debajo del campo en los formularios de la app.

| Código | Cuándo |
|---|---|
| 200 / 201 | Todo bien / recurso creado |
| 400 | Datos inválidos (incluye los rechazos de `$jsonSchema`) o id con formato incorrecto |
| 401 | No se pudo identificar al usuario (sin token o token inválido/vencido) |
| 403 | Correo no institucional o sin verificar |
| 404 | El recurso no existe o es de otro usuario |
| 409 | Registro duplicado |
| 500 | Error interno |

## Rutas por pantalla

| Pantalla de la app | Método y ruta | Cuerpo / parámetros |
|---|---|---|
| — | `GET /api/health` | Comprobar que el servidor responde |
| **Traducir** (motor de glosas) | `POST /api/v1/traductor/parse` | `{ "texto": "Mañana hay prueba", "contexto": "academico" }` (público) |
| **Crear cuenta** | `POST /api/v1/usuarios` | `{ "nombre", "apellido", "sede" }` (solo token verificado; si ya existe, lo devuelve) |
| **Acceso** | `GET /api/v1/usuarios/me` | Perfil y ajustes; registra el último acceso (404 si falta el perfil) |
| **Ajustes** | `PATCH /api/v1/usuarios/me/ajustes` | `{ "textoGrande": true, "velocidadSenas": 0.75 }` (solo los que cambian) |
| **Asignaturas** | `GET /api/v1/asignaturas` | Lista con `clasesGuardadas` y `ultimaClase` (`$lookup`) |
| **Nueva asignatura** | `POST /api/v1/asignaturas` | `{ "nombre", "sala", "profesor", "horario": { "dias": ["lunes"], "inicio": "10:15", "fin": "11:35" }, "color": "#FAD9CF" }` |
| **Detalle de asignatura** | `GET /api/v1/asignaturas/:id` | Asignatura + historial de clases (más nueva primero) |
| **Detalle** → Editar | `PATCH /api/v1/asignaturas/:id` | Campos a cambiar. Si cambia nombre o color, se actualiza en sus clases |
| **Detalle** → Eliminar | `DELETE /api/v1/asignaturas/:id` | Borra la asignatura y sus clases |
| **Detalle** (encabezado) | `GET /api/v1/asignaturas/estadisticas` | Clases, minutos y palabras por asignatura (`$group`) |
| **Traducir** → Guardar | `POST /api/v1/clases` | `{ "asignaturaId", "fecha", "duracionSegundos", "fragmentos": [{ "marcaTiempo", "texto", "claves", "glosas" }], "deletreadas" }` |
| **Resumen de sesión** | `GET /api/v1/clases/:id?vista=resumen` | Duración, palabras y deletreadas |
| **Transcripción** | `GET /api/v1/clases/:id` | Clase completa con sus fragmentos |
| **Transcripción** → Eliminar | `DELETE /api/v1/clases/:id` | Borra también sus fotos |
| **Transcripción** → Fotos | `GET /api/v1/clases/:id/fotos` | Fotos de la pizarra de esa clase |
| **Transcripción** → Agregar foto | `POST /api/v1/clases/:id/fotos` | `{ "imagenBase64", "origen": "camara" | "galeria" }` (JPG o PNG, máx. 1,5 MB, 6 por clase) |
| **Transcripción** → Eliminar foto | `DELETE /api/v1/fotos/:id` | |
| **Resumen** (palabras sin seña) | `GET /api/v1/clases/deletreadas?limite=10` | Términos más deletreados (`$unwind` + `$group`) |
| **Diálogo → Contactos** | `GET /api/v1/contactos` | Contactos con su conversación (el más reciente primero) |
| **Nuevo contacto** | `POST /api/v1/contactos` | `{ "nombre": "Prof. Andrés Morales", "tipo": "Profesor/a" }` |
| **Conversación** (guardado) | `PUT /api/v1/contactos/:id/mensajes` | `{ "mensajes": [{ "id", "lado": "yo" \| "otra", "mensaje", "fecha" }] }` (máx. 500; la app la envía 1,5 s después del último cambio) |
| **Conversación** → Eliminar | `DELETE /api/v1/contactos/:id` | Borra el contacto y su conversación |
| **Diálogo** (voz natural) | `POST /api/v1/voz` → `GET /api/v1/voz/:id.mp3` | `{ "texto" }` (público, máx. 400 caracteres, 30 por minuto por IP) |

Las fechas viajan como texto ISO (`"2026-11-18T13:15:00.000Z"`) y la API las guarda como `Date`. `palabras` lo calcula el servidor a partir de los fragmentos.

## Cómo probarla

1. En `server/.env` (ver [`server/.env.example`](../server/.env.example)): `MONGO_URI` y `AUTH_MODO=desarrollo`.
2. `cd server` → `npm install` → `npm run dev`
3. En otra terminal: `npm run probar` (recorre todas las pantallas: 23 pruebas, crea datos de prueba y los borra al final).
