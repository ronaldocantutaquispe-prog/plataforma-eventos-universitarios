# Frontend — Plataforma de Eventos Universitarios

Aplicación en **React + Vite** para publicar eventos de carreras y centros de estudiantes, e inscribirse hasta completar los cupos.

## Qué se puede hacer

- **Estudiante:** ver eventos disponibles, inscribirse, cancelar su inscripción y ver "Mis inscripciones".
- **Organizador:** ver la lista de inscritos de cada evento y marcar asistencia.
- La app muestra en pantalla los errores de la API (por ejemplo "El evento ya alcanzó su cupo máximo" o "El usuario ya está inscrito en este evento").

## Requisitos

- Node.js 18 o superior
- El backend de este repositorio (`/backend`) encendido

## Instalación y ejecución

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Se abre en `http://localhost:5173`.

## Variables de entorno (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3000/api
```

Solo para pruebas mientras no haya login, se puede poner el `id` de un usuario de la tabla `usuarios`:

```env
VITE_USUARIO_ID=id-del-usuario
VITE_USUARIO_ROL=Estudiante
```

No subas el archivo `.env` a GitHub.

## Estructura de las vistas

```
src/
├── components/Mensaje.jsx           mensajes de éxito y error
├── pages/EventosPage.jsx            lista de eventos, inscribirse y cancelar
├── pages/MisInscripcionesPage.jsx   inscripciones del estudiante
├── pages/PanelOrganizadorPage.jsx   inscritos y asistencia
├── services/eventosApi.js           llamadas a la API
├── services/sesion.js               usuario con sesión iniciada
└── styles/vistas.css
```

## Integrantes

- Product Owner: [nombre]
- Backend A: [nombre]
- Backend B: [nombre]
- Frontend A: [nombre]
- Frontend B: [nombre]
