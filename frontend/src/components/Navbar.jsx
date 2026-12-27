import { Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';
import Logo from './Logo';
import { Avatar } from './UserMenu';

// Top bar on phones and tablets. Computers have the sidebar instead.
export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const toggleSidebar = useUiStore((s) => s.toggleSidebar);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white px-3 sm:px-5 lg:hidden">
      <button onClick={toggleSidebar} className="rounded-xl p-3 text-ink hover:bg-mist" aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </button>
      <Logo to="/dashboard" />
      <Link to="/profile" className="rounded-full p-1" aria-label="Profile">
        <Avatar user={user} />
      </Link>
    </header>
  );
}
