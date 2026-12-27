import axios from 'axios';
import { supabase } from '../lib/supabase';

// One axios instance for every backend call.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 60_000, // AI responses can take a while
});

// Before each request: attach the current Supabase JWT so the backend knows who we are.
api.interceptors.request.use(async (config) => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// After each response: turn errors into a readable message for toasts.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    // An expired session: get a new one and try again. If that fails, Supabase logs the user out.
    if (error.response?.status === 401 && !error.config.retried) {
      const { data } = await supabase.auth.refreshSession();
      if (data.session) return api({ ...error.config, retried: true });
    }
    const message =
      error.response?.data?.details?.[0]?.message ||
      error.response?.data?.error ||
      (error.code === 'ECONNABORTED' ? 'Request timed out' : 'Network error: is the backend running?');
    return Promise.reject(Object.assign(new Error(message), { status: error.response?.status }));
  },
);
