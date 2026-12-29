import { Key, LogOut, User } from '../icons';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import Card from '../components/Card';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import { Avatar } from '../components/UserMenu';
import { CURRENCIES, TRAVEL_STYLES } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { extrasService } from '../services/extrasService';
import { useAuthStore } from '../store/authStore';

export default function Profile() {
  const { user, signOut, setProfile } = useAuthStore();
  const navigate = useNavigate();
  const { data, loading, error, reload } = useAsync(() => extrasService.profile(), []);
  const [form, setForm] = useState({ full_name: '', home_currency: 'INR', travel_style: '' });
  const [saving, setSaving] = useState(false);

  // Fill the form once the profile loads
  useEffect(() => {
    if (data?.profile) {
      setForm({
        full_name: data.profile.full_name || '',
        home_currency: data.profile.home_currency || 'INR',
        travel_style: data.profile.travel_style || '',
      });
    }
  }, [data]);

  const save = async (e) => {
    e.preventDefault();
    if (!form.full_name.trim()) return toast.error('Enter your name');
    setSaving(true);
    try {
      // Don't send an empty travel_style (the API only accepts the 5 known styles)
      const { travel_style, ...rest } = form;
      setProfile(await extrasService.updateProfile(travel_style ? form : rest));
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;

  const hasPassword = user?.app_metadata?.providers?.includes('email') ?? user?.app_metadata?.provider === 'email';

  return (
    <>
      <PageHeader icon={User} title="Profile" subtitle="Your account and travel preferences" />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Card className="flex flex-col items-center text-center">
          <Avatar user={user} className="h-24 w-24 text-4xl" />
          <p className="mt-4 font-semibold text-ink">{form.full_name || 'Traveller'}</p>
          <p className="text-sm text-muted">{user?.email}</p>
          <p className="mt-1 text-xs text-muted">Signed in with {user?.app_metadata?.provider || 'email'}</p>
          {hasPassword && <Link to="/reset-password" className="btn-ghost mt-6 w-full"><Key className="h-4 w-4" /> Change password</Link>}
          <button
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className={`btn-ghost w-full text-red-700 ${hasPassword ? 'mt-2' : 'mt-6'}`}
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </Card>

        <Card>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" required maxLength={100} value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="cur">Home currency</label>
              <select id="cur" value={form.home_currency} onChange={(e) => setForm({ ...form, home_currency: e.target.value })} className="input">
                {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <span className="label">Preferred travel style (used for AI recommendations)</span>
              <div className="flex flex-wrap gap-2">
                {TRAVEL_STYLES.map((s) => (
                  <button type="button" key={s.value} onClick={() => setForm({ ...form, travel_style: s.value })}
                    className={`chip px-3 py-1.5 ${form.travel_style === s.value ? 'border-ocean-600 bg-ocean-50 text-ocean-800' : ''}`}>
                    <s.icon className="h-4 w-4" /> {s.value}
                  </button>
                ))}
              </div>
            </div>
            <button disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save changes'}</button>
          </form>
        </Card>
      </div>
    </>
  );
}
