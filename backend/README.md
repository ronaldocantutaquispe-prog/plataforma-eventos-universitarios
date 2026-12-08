# Backend - Plataforma de Eventos Universitarios

API REST con Node.js 22 o superior, Express y Supabase PostgreSQL.

## Configurar Supabase

1. Crea un proyecto de Supabase.
2. Abre SQL Editor y ejecuta el archivo sql/01_schema.sql.
3. En Project Settings > API copia la URL, la clave anon/public y la clave service_role.
4. Copia .env.example como .env y coloca los valores reales. La clave service_role es privada y nunca debe ponerse en el frontend ni subirse a GitHub.

## Instalar y ejecutar

~~~bash
cd backend
npm install
npm run dev
~~~

La API queda disponible en http://localhost:3000. Comprueba http://localhost:3000/api/health.

## Crear cuentas de prueba

- Registra desde la aplicación una cuenta de estudiante.
- Registra una segunda cuenta que utilizará el organizador.
- En Supabase > SQL Editor, cambia el rol de esa segunda cuenta:

~~~sql
update usuarios
set rol = 'organizador'
where correo = 'correo-del-organizador@ejemplo.com';
~~~

El formulario público no permite elegir el rol: todas las cuentas nuevas comienzan como estudiantes.

## Endpoints

| Método | Ruta | Acceso |
|---|---|---|
| POST | /api/auth/register | Público |
| POST | /api/auth/login | Público |
| GET | /api/auth/me | Usuario autenticado |
| GET | /api/eventos | Público |
| GET | /api/eventos/:id | Público |
| POST | /api/eventos | Organizador |
| PUT | /api/eventos/:id | Organizador propietario |
| DELETE | /api/eventos/:id | Organizador propietario |
| GET | /api/eventos/:id/inscritos | Organizador propietario |
| POST | /api/inscripciones | Estudiante |
| DELETE | /api/inscripciones/:id | Estudiante propietario |
| PATCH | /api/inscripciones/:id/asistencia | Organizador propietario |
| GET | /api/usuarios/:id/inscripciones | El propio estudiante |

Las rutas protegidas reciben Authorization: Bearer <token>.

## Regla de cupos

La inscripción se realiza con la función PostgreSQL inscribir_usuario_evento. Esta bloquea la fila del evento, comprueba que el estudiante no esté inscrito y que queden cupos, y registra la inscripción dentro de una transacción. También existe una restricción única para impedir duplicados. Al cancelar, se elimina la inscripción y el cupo vuelve a estar disponible.
