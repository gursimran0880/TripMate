import { Plane } from 'lucide-react';
import { Link } from 'react-router-dom';

// `light` is for dark green backgrounds.
export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`flex items-center gap-2.5 font-display text-xl font-bold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${light ? 'bg-white text-leaf-700' : 'bg-leaf-600 text-white'}`}>
        <Plane className="h-4.5 w-4.5 -rotate-45" />
      </span>
      TripMate
    </Link>
  );
}
