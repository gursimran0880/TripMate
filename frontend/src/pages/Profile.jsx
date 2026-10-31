import { LogOut, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import { CURRENCIES, TRAVEL_STYLES } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { extrasService } from '../services/extrasService';
import { useAuthStore } from '../store/authStore';

export default function Profile() {
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const { data, loading } = useAsync(() => extrasService.profile(), []);
  const [form, setForm] = useState({ full_name: '', home_currency: 'USD', travel_style: '' });
  const [saving, setSaving] = useState(false);

  // Fill the form once the profile loads
  useEffect(() => {
    if (data?.profile) {
      setForm({
        full_name: data.profile.full_name || '',
        home_currency: data.profile.home_currency || 'USD',
        travel_style: data.profile.travel_style || '',
      });
    }
  }, [data]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      // Don't send an empty travel_style (the API only accepts the 5 known styles)
      const { travel_style, ...rest } = form;
      await extrasService.updateProfile(travel_style ? form : rest);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;
  const avatar = user?.user_metadata?.avatar_url;

  return (
    <>
      <PageHeader icon={User} title="Profile" subtitle="Your account and travel preferences" />
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <GlassCard className="flex flex-col items-center text-center">
          {avatar ? <img src={avatar} alt="" className="h-24 w-24 rounded-full object-cover" /> : (
            <span className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 text-3xl font-bold text-white">
              {(form.full_name || user?.email || '?')[0].toUpperCase()}
            </span>
          )}
          <p className="mt-4 font-semibold text-white">{form.full_name || 'Traveller'}</p>
          <p className="text-sm text-slate-400">{user?.email}</p>
          <p className="mt-1 text-xs text-slate-500">Signed in with {user?.app_metadata?.provider || 'email'}</p>
          <button
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className="btn-ghost mt-6 w-full text-red-300"
          >
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </GlassCard>

        <GlassCard>
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="label" htmlFor="name">Full name</label>
              <input id="name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="cur">Home currency</label>
              <select id="cur" value={form.home_currency} onChange={(e) => setForm({ ...form, home_currency: e.target.value })} className="input">
                {CURRENCIES.map((c) => <option key={c} className="bg-ink-900">{c}</option>)}
              </select>
            </div>
            <div>
              <span className="label">Preferred travel style (used for AI recommendations)</span>
              <div className="flex flex-wrap gap-2">
                {TRAVEL_STYLES.map((s) => (
                  <button type="button" key={s.value} onClick={() => setForm({ ...form, travel_style: s.value })}
                    className={`chip px-3 py-1.5 ${form.travel_style === s.value ? 'border-violet-500/50 bg-violet-600/20 text-white' : ''}`}>
                    {s.emoji} {s.value}
                  </button>
                ))}
              </div>
            </div>
            <button disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save changes'}</button>
          </form>
        </GlassCard>
      </div>
    </>
  );
}
