import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center px-4 text-center">
      <div>
        <p className="text-gradient font-display text-7xl font-bold">404</p>
        <p className="mt-2 text-lg text-white">Looks like you're off the map 🧭</p>
        <Link to="/" className="btn-primary mt-6">Back to home</Link>
      </div>
    </div>
  );
}
