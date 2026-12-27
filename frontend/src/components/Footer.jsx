import { Heart } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <Logo />
        <p className="flex items-center gap-1 text-sm text-slate-500">
          Built with <Heart className="h-3.5 w-3.5 text-neon-pink" /> using Gemini, Mapbox & OpenWeather
        </p>
        <p className="text-sm text-slate-500">© {new Date().getFullYear()} TripMate</p>
      </div>
    </footer>
  );
}
