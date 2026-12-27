import { LogOut } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export const displayName = (user) => user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Traveller';

export function Avatar({ user, className = 'h-9 w-9 text-sm' }) {
  const url = user?.user_metadata?.avatar_url;
  if (url) return <img src={url} alt="" className={`rounded-full object-cover ${className}`} />;
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-leaf-100 font-semibold text-leaf-800 ${className}`}>
      {displayName(user)[0].toUpperCase()}
    </span>
  );
}

// Profile link and log out, at the bottom of the sidebar.
export default function UserMenu({ onNavigate }) {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    onNavigate?.();
    toast.success('Logged out. Safe travels!');
    navigate('/');
  };

  return (
    <div className="mt-4 flex items-center gap-1 border-t border-line pt-4">
      <Link to="/profile" onClick={onNavigate} className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 hover:bg-mist">
        <Avatar user={user} />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">{displayName(user)}</span>
          <span className="block text-xs text-muted">View profile</span>
        </span>
      </Link>
      <button onClick={handleLogout} className="rounded-xl p-2.5 text-muted hover:bg-mist hover:text-ink" title="Log out" aria-label="Log out">
        <LogOut className="h-5 w-5" />
      </button>
    </div>
  );
}
