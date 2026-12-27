import { db, unwrap } from './db.js';

// Login, signup, Google OAuth and logout happen in the browser with supabase-js
// (that's how Supabase is designed: it manages the JWT + refresh token for us).
// The backend only verifies the token (see middleware/auth.js) and manages the profile row.

// Databases made before INR became the default still give new profiles USD. A profile that was
// never saved has equal timestamps, so its USD is that old default and not the person's choice.
export function withHomeCurrency(profile) {
  if (!profile) return profile;
  const untouched = profile.created_at === profile.updated_at;
  return { ...profile, home_currency: profile.home_currency && !untouched ? profile.home_currency : 'INR' };
}

// GET /api/auth/me -> the logged-in user's profile from the "users" table
export async function getMe(req, res) {
  const profile = unwrap(await db().from('users').select('*').eq('id', req.user.id).maybeSingle());
  res.json({ user: { id: req.user.id, email: req.user.email }, profile: withHomeCurrency(profile) });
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
