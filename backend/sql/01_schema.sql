create table if not exists usuarios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  correo text unique not null,
  rol text not null default 'Estudiante' check (rol in ('Estudiante', 'Organizador')),
  creado_en timestamptz default now()
);

create table if not exists eventos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text not null,
  fecha timestamptz not null,
  lugar text not null,
  cupo integer not null check (cupo >= 0),
  creado_en timestamptz default now()
);

create table if not exists inscripciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references usuarios(id) on delete cascade,
  evento_id uuid not null references eventos(id) on delete cascade,
  asistencia boolean not null default false,
  creado_en timestamptz default now()
);