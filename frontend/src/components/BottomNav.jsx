import { Bookmark, Camera, LayoutDashboard, MessageSquareText, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ITEMS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/trips', label: 'Trips', icon: Bookmark },
  { to: '/planner', label: 'Plan', icon: Sparkles },
  { to: '/photos', label: 'Photos', icon: Camera },
  { to: '/chat', label: 'Chat', icon: MessageSquareText },
];

// Phone and tablet tab bar. The other pages are in the top-left menu.
export default function BottomNav() {
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-white/10 bg-ink-900/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-1 text-xs ${isActive ? 'text-violet-300' : 'text-slate-400'}`}>
          <Icon className="h-5 w-5" /> {label}
        </NavLink>
      ))}
    </nav>
  );
}
