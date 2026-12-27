import { Camera, CloudSun, Map } from 'lucide-react';
import Logo from '../components/Logo';

const POINTS = [
  { icon: Map, text: 'A day-by-day plan with every stop on a map' },
  { icon: CloudSun, text: 'Weather for the dates you are travelling' },
  { icon: Camera, text: 'A photo diary that sorts itself by trip' },
];

// Login and Signup: the form, beside a green panel on computers.
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-leaf-900 p-12 text-white lg:flex">
        <svg aria-hidden="true" viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full text-leaf-500/45">
          <path d="M-20 700 C 180 720, 160 520, 320 540 S 560 380, 420 260 S 480 60, 640 90" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        </svg>
        <div className="relative"><Logo light /></div>
        <div className="relative max-w-md">
          <p className="font-display text-4xl font-bold leading-tight tracking-tight">Everything for the trip, in one place.</p>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-leaf-100"><Icon className="h-5 w-5 shrink-0 text-leaf-300" /> {text}</li>
            ))}
          </ul>
        </div>
      </aside>
      <main className="grid place-items-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="mb-10 lg:hidden"><Logo /></div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">{title}</h1>
          <p className="mt-2 text-muted">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
