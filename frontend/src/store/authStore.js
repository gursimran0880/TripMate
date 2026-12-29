import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { extrasService } from '../services/extrasService';

// Global auth state with Zustand. Any component can do:
//   const user = useAuthStore((s) => s.user);
export const useAuthStore = create((set) => ({
  user: null,
  session: null,
  profile: null, // the row in our users table: name, home currency, travel style
  loading: true, // true until we know whether a session exists

  // Called once on app start: read the stored session and listen for changes.
  init: async () => {
    const { data } = await supabase.auth.getSession();
    set({ session: data.session, user: data.session?.user ?? null, loading: false });

    supabase.auth.onAuthStateChange((_event, session) => {
      set({ session, user: session?.user ?? null, ...(!session && { profile: null }) });
    });
  },

  // Not critical: without it, the app falls back to the sign-in name and INR.
  loadProfile: async () => {
    try {
      set({ profile: (await extrasService.profile()).profile });
    } catch (err) {
      console.warn('Could not load the profile:', err.message);
    }
  },
  setProfile: (profile) => set({ profile }),

  signUp: async ({ email, password, fullName }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName }, emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
    // With "Confirm email" on, Supabase gives no error for an address that already has an account,
    // only a user without identities, and it sends no email.
    if (data.user?.identities?.length === 0) throw new Error('This email already has an account. Log in or reset your password.');
    return data;
  },

  signIn: async ({ email, password }) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  signInWithGoogle: async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
  },

  sendPasswordReset: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  },

  updatePassword: async (password) => {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  signOut: async () => {
    await supabase.auth.signOut({ scope: 'local' }); // other devices stay logged in
    set({ user: null, session: null, profile: null });
  },
}));

// The currency new trips, plans and tools start with.
export const useHomeCurrency = () => useAuthStore((s) => s.profile?.home_currency) || 'INR';
