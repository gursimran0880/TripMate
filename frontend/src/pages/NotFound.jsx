import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="font-display text-7xl font-semibold text-ocean-600">404</p>
        <p className="mt-2 text-lg text-ink">Looks like you're off the map</p>
        <Link to="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    </div>
  );
}
