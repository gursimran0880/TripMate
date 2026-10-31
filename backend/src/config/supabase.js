import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

// Server-side Supabase client using the SERVICE ROLE key.
// It bypasses Row Level Security, so every query below must filter by user_id itself.
export const supabase =
  env.supabaseUrl && env.supabaseServiceKey
    ? createClient(env.supabaseUrl, env.supabaseServiceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : null;
