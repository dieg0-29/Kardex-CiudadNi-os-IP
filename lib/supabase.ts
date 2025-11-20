
import { createClient } from '@supabase/supabase-js';

// Obtener variables de entorno de manera segura
const getEnv = (key: string) => {
  // @ts-ignore
  if (typeof process !== 'undefined' && process.env && process.env[key]) return process.env[key];
  // @ts-ignore
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) return import.meta.env[key];
  return '';
};

// Credenciales proporcionadas por el usuario
const HARDCODED_URL = 'https://zabgsaqjqivfdmywiesj.supabase.co';
const HARDCODED_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InphYmdzYXFqcWl2ZmRteXdpZXNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjA5MjY3NzcsImV4cCI6MjA3NjUwMjc3N30.0IeYSXz_JvJNcOEavrDM9gcIbniGFqt4uly_sMcD4ww';

const supabaseUrl = getEnv('REACT_APP_SUPABASE_URL') || getEnv('VITE_SUPABASE_URL') || HARDCODED_URL;
const supabaseKey = getEnv('REACT_APP_SUPABASE_ANON_KEY') || getEnv('VITE_SUPABASE_ANON_KEY') || HARDCODED_KEY;

// Exportamos el cliente o null si no hay configuración.
// Esto evita el error "supabaseUrl is required" al iniciar la app sin configurar.
export const supabase = (supabaseUrl && supabaseKey) 
  ? createClient(supabaseUrl, supabaseKey) 
  : null;
