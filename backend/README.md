# Backend — Plataforma de Eventos Universitarios

API REST desarrollada con **Node.js**, **Express** y **Supabase (PostgreSQL)**.

## Variables de entorno (`backend/.env`)

Copia `.env.example` a `.env` y pon tus valores reales (nunca subas `.env` a GitHub).

```env
PORT=3000
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_clave_aqui
```

## Ejecutar

```bash
cd backend
npm install
npm run dev
```

## Endpoints

- GET /api/eventos
- GET /api/eventos/:id
- POST /api/eventos
- PUT /api/eventos/:id
- DELETE /api/eventos/:id
- GET /api/eventos/:id/inscritos
- POST /api/inscripciones
- PATCH /api/inscripciones/:id/asistencia
- DELETE /api/inscripciones/:id
- GET /api/usuarios/:id/inscripciones
