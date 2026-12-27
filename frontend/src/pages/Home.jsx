import { ArrowRight, BedDouble, Camera, CloudSun, Map, MessageSquareText, Sparkles, Sun, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import { POPULAR_DESTINATIONS } from '../data/sample';
import { useAuthStore } from '../store/authStore';

const FEATURES = [
  { icon: Sparkles, title: 'AI itinerary planner', text: 'Day-by-day plans with costs, food and transport, tuned to your budget and style.' },
  { icon: Map, title: 'Maps and routes', text: 'Every stop of your plan on a map, with directions for each day.' },
  { icon: CloudSun, title: 'Weather for your dates', text: 'A forecast for each day of the trip, or last year’s weather when it is further ahead.' },
  { icon: BedDouble, title: 'Hotel options', text: 'Hotels near your destination, with links to live prices and reviews.' },
  { icon: Camera, title: 'Photo diary', text: 'Add your photos and they are sorted into trips by the day they were taken.' },
  { icon: Wallet, title: 'Budget and checklist', text: 'Track spending in the trip’s own currency and tick off your packing.' },
];

// A sample day, showing what a plan looks like in the app
const SAMPLE_STOPS = [
  { time: 'Morning', title: 'Beach walk', place: 'Calangute Beach' },
  { time: 'Afternoon', title: 'Fort visit', place: 'Fort Aguada' },
  { time: 'Evening', title: 'Sunset', place: 'Baga Beach' },
];

function SamplePlan() {
  return (
    <div className="card overflow-hidden rounded-3xl shadow-xl shadow-leaf-900/10">
      <div className="relative h-44 bg-leaf-100 sm:h-52" aria-hidden="true">
        <svg viewBox="0 0 480 208" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          <path d="M0 0 H150 C120 50 175 90 130 130 S 90 180 110 208 H0 Z" fill="#b5e0c5" />
          <path d="M210 -10 C 230 60, 340 70, 330 220 M150 120 C 260 110, 360 140, 500 90" fill="none" stroke="#fff" strokeWidth="9" />
          <path d="M190 48 C 250 60, 250 130, 300 138 S 380 100, 408 62" fill="none" stroke="#15804b" strokeWidth="4" strokeDasharray="1 10" strokeLinecap="round" />
          {[[190, 48], [300, 138], [408, 62]].map(([x, y], i) => (
            <g key={x}>
              <circle cx={x} cy={y} r="16" fill="#15804b" stroke="#fff" strokeWidth="3" />
              <text x={x} y={y + 5} textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">{i + 1}</text>
            </g>
          ))}
        </svg>
      </div>
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-xl font-bold">Goa, day 1</p>
            <p className="text-sm text-muted">North Goa beaches</p>
          </div>
          <span className="flex items-center gap-1.5 text-sm font-semibold text-body"><Sun className="h-5 w-5 text-amber-600" /> 30°</span>
        </div>
        <ol className="mt-4 space-y-3">
          {SAMPLE_STOPS.map((s, i) => (
            <li key={s.title} className="flex items-center gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-leaf-100 text-xs font-bold text-leaf-800">{i + 1}</span>
              <span className="min-w-0 flex-1 text-sm"><span className="font-semibold">{s.title}</span> <span className="text-muted">at {s.place}</span></span>
              <span className="text-xs text-muted">{s.time}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

export default function Home() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex gap-2">
          {user ? (
            <Link to="/dashboard" className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn px-3 text-leaf-800 hover:bg-leaf-50">Log in</Link>
              <Link to="/signup" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-24 lg:pt-14">
        <div>
          <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
            Plan the trip. <span className="block text-leaf-600">Keep the memories.</span>
          </h1>
          <p className="mt-5 max-w-lg text-lg text-body">
            Get an itinerary for your budget, see it on a map, check the weather and hotels, then keep your photos with the trip.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to={user ? '/planner' : '/signup'} className="btn-primary px-6 py-3.5 text-base">
              Plan a trip <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#features" className="btn-ghost px-6 py-3.5 text-base">See features</a>
          </div>
        </div>
        <SamplePlan />
      </section>

      {/* ---------- Destinations ---------- */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="mb-5 font-display text-2xl font-bold tracking-tight">Start with a place</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {POPULAR_DESTINATIONS.map((d) => (
            <Link
              key={d.name}
              to={user ? `/planner?destination=${encodeURIComponent(d.name)}` : '/signup'}
              className="group relative h-52 overflow-hidden rounded-2xl bg-leaf-800 sm:h-64"
            >
              <img src={d.image} alt="" loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-leaf-900/85 via-leaf-900/10 to-transparent" />
              <span className="absolute inset-x-4 bottom-4 text-white">
                <span className="block font-semibold">{d.name}</span>
                <span className="text-sm text-leaf-100">{d.tag}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <h2 className="max-w-md font-display text-3xl font-bold tracking-tight sm:text-4xl">From the first idea to the last photo</h2>
        <div className="mt-10 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <Icon className="h-6 w-6 text-leaf-600" />
              <h3 className="mt-3 text-lg font-semibold">{title}</h3>
              <p className="mt-1 text-body">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- Assistant ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-leaf-900 p-7 text-white sm:p-12 md:flex-row md:items-center">
          <div>
            <h2 className="flex items-center gap-3 font-display text-2xl font-bold tracking-tight sm:text-3xl">
              <MessageSquareText className="h-7 w-7 shrink-0 text-leaf-300" /> Not sure where to go?
            </h2>
            <p className="mt-2 max-w-lg text-leaf-100">Ask the assistant about places, food, safety and getting around, by typing or by voice.</p>
          </div>
          <Link to={user ? '/chat' : '/signup'} className="btn shrink-0 bg-white px-6 py-3.5 text-base text-leaf-800 hover:bg-leaf-50">Ask the assistant</Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
