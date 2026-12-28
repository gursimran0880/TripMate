import { Mail, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuthStore } from '../store/authStore';

// "Continue with Google" (optional; enable Google in Supabase -> Authentication -> Providers).
export function GoogleButton() {
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);

  // Google sends people back here with the reason in the address when it refuses a login
  useEffect(() => {
    const reason = new URLSearchParams(window.location.hash.slice(1) || window.location.search).get('error_description');
    if (reason) toast.error(reason, { id: 'google-login' });
  }, []);

  const handle = async () => {
    try {
      await signInWithGoogle(); // redirects to Google, then back to /dashboard
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-leaf-50" /> OR <span className="h-px flex-1 bg-leaf-50" />
      </div>
      <button type="button" onClick={handle} className="btn-ghost w-full">
        <svg className="h-4 w-4" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </button>
    </>
  );
}

export default function Signup() {
  const signUp = useAuthStore((s) => s.signUp);
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullName = form.fullName.trim();
    if (!fullName) return toast.error('Enter your name');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const { session } = await signUp({ ...form, fullName });
      if (session) {
        toast.success('Account created! 🎉');
        navigate('/dashboard');
      } else {
        // Supabase sends a confirmation email when "Confirm email" is enabled
        toast.success('Check your inbox to confirm your email, then log in.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (key, label, type, Icon, extra = {}) => (
    <div>
      <label className="label" htmlFor={key}>{label}</label>
      <div className="relative">
        <Icon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input id={key} type={type} required value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          className="input pl-10" {...extra} />
      </div>
    </div>
  );

  return (
    <AuthLayout title="Create your account" subtitle="Start planning smarter trips with AI">
      <form onSubmit={handleSubmit} className="space-y-4">
        {field('fullName', 'Full name', 'text', User, { placeholder: 'Alex Traveller', autoComplete: 'name' })}
        {field('email', 'Email', 'email', Mail, { placeholder: 'you@example.com', autoComplete: 'email' })}
        <PasswordInput id="password" label="Password" minLength={6} placeholder="At least 6 characters" autoComplete="new-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Creating account...' : 'Sign up'}</button>
      </form>
      <GoogleButton />
      <p className="mt-6 text-center text-sm text-muted">
        Already have an account? <Link to="/login" className="inline-block py-2 font-medium text-leaf-700 hover:underline">Log in</Link>
      </p>
    </AuthLayout>
  );
}
