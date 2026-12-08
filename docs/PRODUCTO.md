# Plataforma de Eventos Universitarios

## Visión
Sistema web para publicar eventos de las carreras y centros de estudiantes y permitir inscripciones en línea hasta completar los cupos.

## Roles
- Estudiante: consulta eventos, se inscribe, revisa sus inscripciones y cancela una inscripción propia.
- Organizador: crea y administra eventos propios, consulta sus inscritos y marca asistencia.

## CRUD principal
- Eventos: título, descripción, fecha, lugar, cupo y organizador responsable.
- Inscripciones: estudiante, evento, asistencia y fecha de inscripción.

## Reglas de negocio
1. No se puede inscribir a un estudiante si el evento ya completó su cupo.
2. Un usuario no puede inscribirse dos veces al mismo evento.
3. Si un estudiante cancela su inscripción, el cupo se libera.
4. La validación de cupos se ejecuta en una transacción de PostgreSQL para evitar sobrepasar el aforo con solicitudes simultáneas.
5. Un organizador solo administra sus propios eventos y sus listas de inscritos.
6. El cupo no puede reducirse por debajo de las inscripciones ya registradas.

## Historias de usuario
1. Como visitante quiero ver los eventos publicados.
2. Como estudiante quiero registrarme e iniciar sesión.
3. Como estudiante quiero inscribirme a un evento disponible.
4. Como estudiante quiero consultar y cancelar mis inscripciones.
5. Como organizador quiero crear, editar y eliminar mis eventos.
6. Como organizador quiero consultar los estudiantes inscritos.
7. Como organizador quiero marcar la asistencia de cada estudiante.
