import { db, unwrap } from './db.js';

// Login, signup, Google OAuth and logout happen in the browser with supabase-js
// (that's how Supabase is designed: it manages the JWT + refresh token for us).
// The backend only verifies the token (see middleware/auth.js) and manages the profile row.

// GET /api/auth/me -> the logged-in user's profile from the "users" table
export async function getMe(req, res) {
  const profile = unwrap(await db().from('users').select('*').eq('id', req.user.id).maybeSingle());
  res.json({ user: { id: req.user.id, email: req.user.email }, profile });
}

// PUT /api/auth/profile -> update name, avatar, preferences
export async function updateProfile(req, res) {
  const profile = unwrap(
    await db()
      .from('users')
      .upsert({ id: req.user.id, email: req.user.email, ...req.valid.body, updated_at: new Date().toISOString() })
      .select()
      .single(),
  );
  res.json({ profile });
}
