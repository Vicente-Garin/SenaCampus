# SeñaCampus — Asistente Móvil de Interpretación Académica en Tiempo Real

Aplicación móvil desarrollada en **React Native con Expo (SDK 58)** para apoyar la inclusión de estudiantes sordos o hipoacúsicos en aulas universitarias. Escucha la explicación del docente y la muestra en **Lengua de Señas Chilena (LSCh)** junto con subtítulos, organizada por asignatura. Es un apoyo: no reemplaza a un intérprete de LSCh.

> **Proyecto académico:** Avance N°2 — Integración NoSQL y funcionalidad nativa (rama `avance-2`)
> **Asignatura:** Tecnologías Web y Móviles (6º semestre) — Ingeniería Civil en Informática, Universidad de Los Lagos
> **Autor:** Vicente Martín Garín Pereda

---

## Entregables

| Entrega | Documento |
| :--- | :--- |
| **Avance N°2** | [Bitácora, sección Avance N°2](./docs/bitacora.md#avance-n2--integración-nosql-y-funcionalidad-nativa) · [API](./docs/api.md) |
| **Avance N°1** | [Bitácora de diseño y frontend](./docs/bitacora.md) · [Figma](https://www.figma.com/design/bCv8y8gXMaHy6oLUagS4PI/se%C3%B1aCampus?node-id=3-362&t=3c6s7hihCM2XMi2I-1) |
| **Trabajo 3** (Bases de Datos Avanzadas) | [Informe](./docs/bd-nosql.md) · [Scripts de la base](./database) |

---

## Funcionalidades

* **Cuentas** con Firebase Authentication: solo correos `@alumnos.ulagos.cl` o `@ulagos.cl`, con verificación por correo.
* **Asignaturas:** crear, listar y eliminar, con formulario validado.
* **Traducir:** subtítulos y señas de lo que dice el docente; al terminar, la clase se guarda en la nube.
* **Historial, transcripción y repaso** de cada clase.
* **Fotos de la pizarra** con la cámara o la galería, guardadas junto a la clase (funcionalidad nativa).
* **Diálogo** por texto con contactos guardados, lectura en voz alta y respuesta por voz.
* **Ajustes** de accesibilidad.

**Estado actual de las señas:** el deletreo usa ilustraciones propias del alfabeto; las señas de palabras muestran un intérprete provisorio mientras se graban los [clips](./docs/grabar-senas.md). El material debe validarse con una persona que sepa LSCh.

### Qué funciona en Expo Go

Cuentas, datos en la nube, fotos con cámara y galería, y el resto de las pantallas. El **reconocimiento de voz** necesita la app instalada (development build o APK): en Expo Go, Traducir muestra una simulación y lo avisa en pantalla.

---

## Stack

* **App:** React Native + Expo SDK 58, Expo Router, Context para el estado compartido.
* **Nativo:** `expo-image-picker`, `expo-image-manipulator`, `expo-speech-recognition`, `expo-speech`, `expo-audio`, `expo-video`.
* **Backend:** Node.js + Express 5 + Mongoose, publicado en Render (`https://senacampus-api.onrender.com`).
* **Base de datos:** MongoDB Atlas, con validación en Mongoose y `$jsonSchema`.
* **Servicios:** Firebase Authentication y ElevenLabs (voz natural, opcional).

---

## Estructura

    SenaCampus/
    ├── docs/            # Bitácora, API, informe de base de datos y capturas
    ├── database/        # Esquemas $jsonSchema, datos de prueba, consultas e índices
    ├── server/          # Backend
    │   ├── scripts/     # Carga del diccionario LSCh y prueba de la API
    │   └── src/
    │       ├── models/       # Usuario, Asignatura, Clase, Contacto, Foto, Gloss
    │       ├── controllers/  # Lógica de cada recurso
    │       ├── routes/       # Rutas de la API
    │       ├── middlewares/  # Autenticación y manejo de errores
    │       └── services/     # Voz en la nube
    ├── mobile/          # App
    │   └── src/
    │       ├── app/          # Pantallas (Expo Router)
    │       ├── components/   # Componentes reutilizables
    │       ├── context/      # Sesión, clases y conversaciones
    │       ├── hooks/        # Voz a texto, lectura en voz alta, teclado
    │       ├── services/     # api.js (backend) y firebase.js
    │       ├── data/         # Alfabeto, señas y subtítulos de la simulación
    │       └── constants/    # Colores, medidas y tipografía
    └── render.yaml      # Despliegue del backend

---

## Cómo ejecutarlo

Requisitos: **Node.js 20** o superior y **Expo Go** (SDK 58) en el teléfono.

### App (usa el backend publicado)

    git clone https://github.com/Vicente-Garin/SenaCampus.git
    cd SenaCampus
    git checkout avance-2
    cd mobile
    npm install

Copia `mobile/.env.example` como `mobile/.env`, pon `EXPO_PUBLIC_API_URL=https://senacampus-api.onrender.com/api` y completa las variables de Firebase. Luego:

    npx expo start --go -c

Escanea el código QR con Expo Go. El servidor gratuito se duerme sin uso, así que la primera respuesta puede tardar cerca de un minuto.

### Backend local (opcional)

Copia `server/.env.example` como `server/.env` y completa los valores (`MONGO_URI` de Atlas o de Docker).

    cd server
    npm install
    npm run dev        # http://localhost:5000
    npm run probar     # en otra terminal; requiere AUTH_MODO=desarrollo

Para que la app use este backend, deja `EXPO_PUBLIC_API_URL` vacía y conecta el teléfono a la misma red Wi-Fi que el computador.

Para una base local con Docker: copia `.env.example` como `.env` en la raíz, ejecuta `docker compose up -d` y sigue los pasos del [informe de base de datos](./docs/bd-nosql.md).

Los archivos `.env` no se suben al repositorio.

---

## Capturas

Capturas del Avance N°1:

| Acceso | Asignaturas | Nueva asignatura | Detalle de asignatura |
| :---: | :---: | :---: | :---: |
| ![App Acceso](./docs/img/app-acceso.png) | ![App Asignaturas](./docs/img/app-asignaturas.png) | ![App Nueva asignatura](./docs/img/app-nueva-asignatura.png) | ![App Detalle](./docs/img/app-detalle.png) |

| Traducción en clase | Modo diálogo | Ajustes |
| :---: | :---: | :---: |
| ![App Traducir](./docs/img/app-traducir.png) | ![App Diálogo](./docs/img/app-dialogo.png) | ![App Ajustes](./docs/img/app-ajustes.png) |
