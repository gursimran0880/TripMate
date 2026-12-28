import { Mail } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import PasswordInput from '../components/PasswordInput';
import { useAuthStore } from '../store/authStore';
import { GoogleButton } from './Signup';

export default function Login() {
  const signIn = useAuthStore((s) => s.signIn);
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(form);
      toast.success('Welcome back!');
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue planning your adventures">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input id="email" type="email" required autoComplete="email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} className="input pl-10" placeholder="you@example.com" />
          </div>
        </div>
        <div>
          <PasswordInput id="password" label="Password" autoComplete="current-password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <p className="mt-2 text-right text-sm"><Link to="/forgot-password" className="inline-block py-2 font-medium text-leaf-700 hover:underline">Forgot password?</Link></p>
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Logging in...' : 'Log in'}</button>
      </form>

      <GoogleButton />

      <p className="mt-6 text-center text-sm text-muted">
        New to TripMate? <Link to="/signup" className="inline-block py-2 font-medium text-leaf-700 hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
