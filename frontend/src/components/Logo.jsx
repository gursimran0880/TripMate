import { Plane } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2 font-display text-lg font-bold text-white">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 neon-glow">
        <Plane className="h-4 w-4 -rotate-45" />
      </span>
      <span>
        Trip<span className="text-gradient">Mate</span>
      </span>
    </Link>
  );
}
