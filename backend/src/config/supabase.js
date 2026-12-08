import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const anonKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !serviceRoleKey || !anonKey) {
  throw new Error(
    'Configura SUPABASE_URL, SUPABASE_ANON_KEY y SUPABASE_SERVICE_ROLE_KEY en backend/.env'
  );
}

const opcionesAuth = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false
  }
};

// El cliente administrativo se usa solo en el servidor. Nunca se expone al navegador.
export const supabase = createClient(supabaseUrl, serviceRoleKey, opcionesAuth);

// Cada inicio de sesión usa un cliente independiente para no compartir sesiones entre usuarios.
export const crearClienteAuth = () => createClient(supabaseUrl, anonKey, opcionesAuth);
