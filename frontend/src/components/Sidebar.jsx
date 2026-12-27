import { AnimatePresence, motion } from 'framer-motion';
import {
  BedDouble, Bookmark, Camera, CloudSun, LayoutDashboard, Map, MessageSquareText, Sparkles, Wallet, X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useUiStore } from '../store/uiStore';
import Logo from './Logo';
import UserMenu from './UserMenu';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/trips', label: 'Saved Trips', icon: Bookmark },
  { to: '/planner', label: 'AI Planner', icon: Sparkles },
  { to: '/photos', label: 'Photo Diary', icon: Camera },
  { to: '/map', label: 'Map Explorer', icon: Map },
  { to: '/hotels', label: 'Hotels', icon: BedDouble },
  { to: '/weather', label: 'Weather', icon: CloudSun },
  { to: '/chat', label: 'AI Assistant', icon: MessageSquareText },
  { to: '/tools', label: 'Travel Tools', icon: Wallet },
];

function NavLinks({ onNavigate }) {
  return (
    <nav aria-label="All pages" className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
      {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              isActive ? 'bg-leaf-100 text-leaf-800' : 'text-body hover:bg-mist hover:text-ink'
            }`
          }
        >
          <Icon className="h-5 w-5" /> {label}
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
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-line bg-white p-4 lg:flex">
        <div className="mb-7 px-2 pt-2">
          <Logo to="/dashboard" />
        </div>
        <NavLinks />
        <UserMenu />
      </aside>

      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            key="backdrop"
            className="fixed inset-0 z-40 bg-leaf-900/50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSidebar}
          />
        )}
        {sidebarOpen && (
          <motion.aside
            key="drawer"
            className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white p-4 lg:hidden"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
          >
            <div className="mb-6 flex items-center justify-between pl-2">
              <Logo to="/dashboard" />
              <button onClick={closeSidebar} className="rounded-xl p-3 hover:bg-mist" aria-label="Close menu">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks onNavigate={closeSidebar} />
            <UserMenu onNavigate={closeSidebar} />
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
