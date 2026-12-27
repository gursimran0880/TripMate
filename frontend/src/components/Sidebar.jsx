import { AnimatePresence, motion } from 'framer-motion';
import {
  BedDouble, Bookmark, Camera, CloudSun, LayoutDashboard, Map, MessageSquareText, Sparkles, User, Wallet, X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import Logo from './Logo';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/planner', label: 'AI Planner', icon: Sparkles },
  { to: '/chat', label: 'AI Assistant', icon: MessageSquareText },
  { to: '/map', label: 'Map Explorer', icon: Map },
  { to: '/hotels', label: 'Hotels', icon: BedDouble },
  { to: '/weather', label: 'Weather', icon: CloudSun },
  { to: '/trips', label: 'Saved Trips', icon: Bookmark },
  { to: '/photos', label: 'Photo Diary', icon: Camera },
  { to: '/tools', label: 'Travel Tools', icon: Wallet },
  { to: '/profile', label: 'Profile', icon: User },
];

function NavLinks({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {/* Animated neon bar that slides to the active item */}
              {isActive && (
                <motion.span layoutId="active-nav" className="absolute inset-y-2 left-0 w-1 rounded-full bg-gradient-to-b from-violet-400 to-cyan-400" />
              )}
              <Icon className={`h-5 w-5 ${isActive ? 'text-violet-300' : ''}`} />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

// Desktop: fixed sidebar. Mobile: slide-in drawer controlled by uiStore.
export default function Sidebar() {
  const { sidebarOpen, closeSidebar } = useUiStore();

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/5 bg-ink-900/60 p-5 backdrop-blur-xl lg:flex">
        <div className="mb-8">
          <Logo to="/dashboard" />
        </div>
        <NavLinks />
        <div className="mt-auto rounded-2xl bg-gradient-to-br from-violet-600/30 to-indigo-600/20 p-4 text-sm">
          <p className="font-semibold text-white">Need ideas?</p>
          <p className="mt-1 text-slate-300">Ask the AI assistant for a weekend getaway on your budget.</p>
        </div>
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/60 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closeSidebar}
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-ink-900 p-5 lg:hidden"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            >
              <div className="mb-8 flex items-center justify-between">
                <Logo to="/dashboard" />
                <button onClick={closeSidebar} className="rounded-lg p-2 hover:bg-white/5" aria-label="Close menu">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <NavLinks onNavigate={closeSidebar} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
