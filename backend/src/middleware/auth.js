import { supabase } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';

// Protects a route: the frontend sends the Supabase access token (a JWT) as
//   Authorization: Bearer <token>
// We ask Supabase who the token belongs to and attach the user to req.user.
export async function requireAuth(req, _res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw new AppError('Missing auth token', 401);
  if (!supabase) throw new AppError('Supabase is not configured on the server', 500);

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) throw new AppError('Invalid or expired session', 401);

  req.user = data.user;
  next();
}
