import { createClient } from '@supabase/supabase-js';

// Browser Supabase client (uses the public ANON key; RLS keeps data safe).
// It stores the session in localStorage and refreshes the JWT automatically.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.warn('Supabase env vars missing: copy frontend/.env.example to .env and fill them in.');
}

export const supabase = createClient(url || 'http://localhost', anonKey || 'missing-key');
