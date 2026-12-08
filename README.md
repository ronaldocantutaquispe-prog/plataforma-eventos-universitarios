# Plataforma de Eventos Universitarios

Aplicación web para publicar charlas, talleres y torneos universitarios, y permitir que los estudiantes se inscriban hasta completar los cupos disponibles.

## Tecnologías

- Frontend: React, React Router, Vite y Axios.
- Backend: Node.js 22+, Express y API REST.
- Base de datos y autenticación: Supabase (PostgreSQL y JWT).

## Integrantes y responsabilidades

Completar con los nombres reales del equipo de cinco integrantes y sus responsabilidades:
- Product Owner: [nombre].
- Dev Backend A: [nombre].
- Dev Backend B: [nombre].
- Dev Frontend A: [nombre].
- Dev Frontend B: [nombre].

## Roles del sistema

- Estudiante: consulta eventos, se inscribe, revisa sus inscripciones y cancela una inscripción propia.
- Organizador: publica y administra sus eventos, consulta la lista de inscritos y marca asistencia.

## Requisitos previos

- Node.js 22 o superior y npm.
- Un proyecto de Supabase.

## Configuración de la base de datos

1. Abre tu proyecto de Supabase.
2. Entra a SQL Editor.
3. Ejecuta el contenido completo de backend/sql/01_schema.sql.
4. En Project Settings > API, copia la URL del proyecto, la clave anon/public y la clave service_role.

La clave service_role es privada: solo va en backend/.env. No la publiques ni la coloques en el frontend.

Si ya existían eventos creados antes de esta versión, después de promover una cuenta a organizador puedes vincularlos a esa cuenta para que aparezcan en su panel:

~~~sql
update eventos
set organizador_id = (
  select id from usuarios where correo = 'correo-del-organizador@ejemplo.com'
)
where organizador_id is null;
~~~

## Ejecutar el backend

~~~bash
cd backend
npm install
~~~

Copia backend/.env.example como backend/.env y completa:

~~~env
PORT=3000
NODE_ENV=development
SUPABASE_URL=https://TU_PROYECTO.supabase.co
SUPABASE_ANON_KEY=TU_CLAVE_ANON_PUBLICA
SUPABASE_SERVICE_ROLE_KEY=TU_CLAVE_SERVICE_ROLE_PRIVADA
~~~

Inicia el servidor:

~~~bash
npm run dev
~~~

La API responde en http://localhost:3000. Comprueba http://localhost:3000/api/health.

## Ejecutar el frontend

Abre otra terminal:

~~~bash
cd frontend
npm install
npm run dev
~~~

Abre la dirección local que muestra Vite (normalmente http://localhost:5173). El proxy de Vite envía las solicitudes /api al backend en el puerto 3000.

## Crear usuarios de prueba

1. Desde Crear cuenta, registra un estudiante.
2. Registra una segunda cuenta que será el organizador.
3. En Supabase > SQL Editor, asigna el rol organizador a la segunda cuenta:

~~~sql
update usuarios
set rol = 'organizador'
where correo = 'correo-del-organizador@ejemplo.com';
~~~

Las cuentas registradas desde la web siempre comienzan con rol estudiante. No se puede elegir organizador desde el formulario público.

## Regla de negocio: cupos limitados

La inscripción se ejecuta en una función de PostgreSQL que bloquea la fila del evento mientras verifica el cupo y registra al estudiante. De esta manera, dos solicitudes simultáneas no pueden ocupar el mismo último cupo. Además, una restricción única impide que una persona se inscriba dos veces al mismo evento. Al cancelar una inscripción, se elimina el registro y el cupo se libera.

## Rutas principales

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/auth/register | Público |
| POST | /api/auth/login | Público |
| GET | /api/auth/me | Usuario autenticado |
| GET | /api/eventos | Público |
| GET | /api/eventos/:id | Público |
| POST | /api/eventos | Organizador |
| PUT / DELETE | /api/eventos/:id | Organizador propietario |
| GET | /api/eventos/:id/inscritos | Organizador propietario |
| POST | /api/inscripciones | Estudiante |
| DELETE | /api/inscripciones/:id | Estudiante propietario |
| PATCH | /api/inscripciones/:id/asistencia | Organizador propietario |
| GET | /api/usuarios/:id/inscripciones | El propio estudiante |

Las rutas protegidas requieren Authorization: Bearer <JWT>.

## Estructura del proyecto

~~~text
backend/
  sql/01_schema.sql
  src/
    config/
    controllers/
    middlewares/
    routes/
frontend/
  src/
    context/
    pages/
    services/
docs/
  PRODUCTO.md
~~~

## Demostración

- Mostrar el catálogo público de eventos.
- Iniciar sesión como estudiante, inscribirse y cancelar.
- Mostrar la validación de cupo completo y de inscripción duplicada.
- Iniciar sesión como organizador, crear/editar/eliminar un evento y revisar inscritos.
- Marcar asistencia en la lista.
