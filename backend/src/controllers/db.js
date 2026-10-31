import { supabase } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';

// Returns the Supabase client or a clear error if it isn't configured.
export function db() {
  if (!supabase) throw new AppError('Supabase is not configured on the server', 503);
  return supabase;
}

// Supabase returns { data, error }. This unwraps it and throws on error.
export function unwrap({ data, error }) {
  if (error) throw new AppError(error.message, 400);
  return data;
}
