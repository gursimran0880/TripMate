import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Loader from '../components/Loader';
import PasswordInput from '../components/PasswordInput';
import AuthLayout from '../layouts/AuthLayout';
import { useAuthStore } from '../store/authStore';

// Opened from the reset email (its link signs the person in) or from the profile page.
export default function ResetPassword() {
  const { user, loading, updatePassword } = useAuthStore();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [saving, setSaving] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) return toast.error("The passwords don't match");
    setSaving(true);
    try {
      await updatePassword(form.password);
      toast.success('Password changed');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  if (loading) return <Loader full />;
  if (!user) {
    return (
      <AuthLayout title="This link has expired" subtitle="Reset links work once and only for a short time">
        <Link to="/forgot-password" className="btn-primary w-full">Get a new link</Link>
      </AuthLayout>
    );
  }
  return (
    <AuthLayout title="Choose a new password" subtitle={`For ${user.email}`}>
      <form onSubmit={submit} className="space-y-4">
        <PasswordInput id="password" label="New password" minLength={6} autoComplete="new-password" placeholder="At least 6 characters" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <PasswordInput id="confirm" label="Type it again" minLength={6} autoComplete="new-password" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} />
        <button disabled={saving} className="btn-primary w-full">{saving ? 'Saving...' : 'Save password'}</button>
      </form>
      <p className="mt-6 text-center text-sm"><Link to="/dashboard" className="font-medium text-ocean-700 hover:underline">Cancel</Link></p>
    </AuthLayout>
  );
}
