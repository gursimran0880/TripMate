import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="border-t border-line px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
        <Logo />
        <p>Uses Gemini, Mapbox, OpenWeather and Open-Meteo</p>
        <p>© {new Date().getFullYear()} TripMate</p>
      </div>
    </footer>
  );
}
