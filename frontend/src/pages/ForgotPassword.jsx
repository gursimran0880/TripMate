import { Mail } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import { useAuthStore } from '../store/authStore';

export default function ForgotPassword() {
  const sendPasswordReset = useAuthStore((s) => s.sendPasswordReset);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | sent

  const submit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      await sendPasswordReset(email);
      setStatus('sent');
    } catch (err) {
      toast.error(err.message);
      setStatus('idle');
    }
  };

  return (
    <AuthLayout title="Forgot your password?" subtitle="We'll email you a link to choose a new one">
      {status === 'sent' ? (
        <p className="rounded-xl bg-leaf-50 p-4 text-sm text-leaf-800" role="status">
          If {email} has a TripMate account, a link is on its way. Check your spam folder too. Open it in this browser.
        </p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-10" placeholder="you@example.com" />
            </div>
          </div>
          <button disabled={status === 'sending'} className="btn-primary w-full">{status === 'sending' ? 'Sending...' : 'Email me a link'}</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-muted">
        <Link to="/login" className="inline-block py-2 font-medium text-leaf-700 hover:underline">Back to log in</Link>
      </p>
    </AuthLayout>
  );
}
