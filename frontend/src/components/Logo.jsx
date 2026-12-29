import { Link } from 'react-router-dom';

// Two map pins sharing one tip: two travellers, one place. The same shapes are in public/favicon.svg.
const LEFT = 'M32 53.88C23.45 47.36 13.26 41.24 10.42 29.83C8.4 21.72 13.33 13.52 21.43 11.5C29.54 9.48 37.74 14.41 39.76 22.51C42.61 33.92 36.49 44.1 32 53.88Z';
const RIGHT = 'M32 53.88C27.51 44.1 21.39 33.92 24.24 22.51C26.26 14.41 34.46 9.48 42.57 11.5C50.67 13.52 55.6 21.72 53.58 29.83C50.74 41.24 40.55 47.36 32 53.88Z';
const SHARED = 'M32 53.88C27.51 44.1 21.39 33.92 24.24 22.51C25.34 18.11 28.26 14.64 32 12.72C35.74 14.64 38.66 18.11 39.76 22.51C42.61 33.92 36.49 44.1 32 53.88Z';

// `light` is for dark backgrounds.
export function LogoMark({ light = false, className = 'h-9 w-9' }) {
  return (
    <svg viewBox="8 9 48 48" aria-hidden="true" className={className}>
      <path d={LEFT} className={light ? 'fill-ocean-400' : 'fill-ocean-600'} />
      <path d={RIGHT} className={light ? 'fill-ocean-100' : 'fill-ocean-400'} />
      <path d={SHARED} className={light ? 'fill-ocean-600' : 'fill-ocean-900'} />
    </svg>
  );
}

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className={`flex items-center gap-2 font-display text-[1.375rem] font-semibold tracking-tight ${light ? 'text-white' : 'text-ink'}`}>
      <LogoMark light={light} />
      TripMate
    </Link>
  );
}
