import { LogOut, Menu, User } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import Logo from './Logo';

// Top bar inside the app. On mobile it shows the menu button that opens the sidebar.
export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);
  const navigate = useNavigate();

  const name = user?.user_metadata?.full_name || user?.email?.split('@')[0];
  const avatar = user?.user_metadata?.avatar_url;

  const handleLogout = async () => {
    await signOut();
    toast.success('Logged out. Safe travels!');
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/5 bg-ink-950/70 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button onClick={toggleSidebar} className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </button>
        <div className="lg:hidden">
          <Logo to="/dashboard" />
        </div>
        <p className="hidden text-sm text-slate-400 lg:block">
          Welcome back, <span className="font-medium text-white">{name}</span> 👋
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Link to="/profile" className="flex items-center gap-2 rounded-xl p-1.5 pr-3 hover:bg-white/5">
          {avatar ? (
            <img src={avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
          ) : (
            <span className="grid h-8 w-8 place-items-center rounded-full bg-violet-600/30 text-violet-200">
              <User className="h-4 w-4" />
            </span>
          )}
          <span className="hidden text-sm sm:inline">{name}</span>
        </Link>
        <button onClick={handleLogout} className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white" title="Log out" aria-label="Log out">
          <LogOut className="h-5 w-5" />
        </button>
      </div>
    </header>
  );
}
