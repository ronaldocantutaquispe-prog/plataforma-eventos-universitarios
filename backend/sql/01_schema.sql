-- Plataforma de Eventos Universitarios. Ejecutar en Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists usuarios (
  id uuid primary key,
  nombre text not null,
  correo text unique not null,
  rol text not null default 'estudiante',
  creado_en timestamptz not null default now()
);

alter table usuarios drop constraint if exists usuarios_rol_check;
update usuarios set rol = lower(rol);
alter table usuarios alter column rol set default 'estudiante';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'usuarios_rol_valido' and conrelid = 'usuarios'::regclass) then
    alter table usuarios add constraint usuarios_rol_valido check (rol in ('estudiante', 'organizador'));
  end if;
end $$;

create table if not exists eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text not null,
  fecha timestamptz not null,
  lugar text not null,
  cupo integer not null check (cupo > 0),
  organizador_id uuid references usuarios(id) on delete restrict,
  creado_en timestamptz not null default now()
);
alter table eventos add column if not exists organizador_id uuid references usuarios(id) on delete restrict;

create table if not exists inscripciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  evento_id uuid not null references eventos(id) on delete cascade,
  asistencia boolean not null default false,
  creado_en timestamptz not null default now(),
  constraint inscripciones_usuario_evento_unico unique (usuario_id, evento_id)
);

-- Si la base antigua contiene duplicados, el índice indicará qué registros revisar.
create unique index if not exists idx_inscripciones_usuario_evento_unico on inscripciones(usuario_id, evento_id);
create index if not exists idx_inscripciones_evento on inscripciones(evento_id);
create index if not exists idx_inscripciones_usuario on inscripciones(usuario_id);

-- Todas las lecturas y escrituras pasan por Express usando la clave privada del servidor.
alter table usuarios enable row level security;
alter table eventos enable row level security;
alter table inscripciones enable row level security;

-- No permite reducir el cupo por debajo del total de inscripciones existentes.
create or replace function validar_cupo_evento()
returns trigger language plpgsql as $$
declare v_inscritos bigint;
begin
  if new.cupo < old.cupo then
    select count(*) into v_inscritos from inscripciones where evento_id = old.id;
    if new.cupo < v_inscritos then
      raise exception 'El nuevo cupo no puede ser menor al número de estudiantes inscritos.';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_validar_cupo_evento on eventos;
create trigger trg_validar_cupo_evento before update of cupo on eventos
for each row execute function validar_cupo_evento();

-- La fila del evento se bloquea durante la operación para que dos solicitudes
-- simultáneas no puedan apropiarse del mismo último cupo.
create or replace function inscribir_usuario_evento(p_usuario_id uuid, p_evento_id uuid)
returns setof inscripciones language plpgsql as $$
declare v_cupo integer; v_inscritos bigint;
begin
  select e.cupo into v_cupo from eventos e where e.id = p_evento_id for update;
  if not found then raise exception using message = 'EVENTO_NO_EXISTE', errcode = 'P0001'; end if;

  if not exists (select 1 from usuarios u where u.id = p_usuario_id and u.rol = 'estudiante') then
    raise exception using message = 'USUARIO_NO_VALIDO', errcode = 'P0001';
  end if;

  if exists (select 1 from inscripciones i where i.usuario_id = p_usuario_id and i.evento_id = p_evento_id) then
    raise exception using message = 'YA_INSCRITO', errcode = 'P0001';
  end if;

  select count(*) into v_inscritos from inscripciones i where i.evento_id = p_evento_id;
  if v_inscritos >= v_cupo then raise exception using message = 'CUPO_COMPLETO', errcode = 'P0001'; end if;

  return query insert into inscripciones(usuario_id, evento_id, asistencia)
    values (p_usuario_id, p_evento_id, false) returning *;
exception when unique_violation then
  raise exception using message = 'YA_INSCRITO', errcode = 'P0001';
end;
$$;

-- Las funciones nuevas reciben EXECUTE para PUBLIC por defecto en PostgreSQL.
-- Se restringe esta función a la credencial privada utilizada por el backend.
revoke all on function inscribir_usuario_evento(uuid, uuid) from public;
revoke all on function inscribir_usuario_evento(uuid, uuid) from anon;
revoke all on function inscribir_usuario_evento(uuid, uuid) from authenticated;
grant execute on function inscribir_usuario_evento(uuid, uuid) to service_role;
