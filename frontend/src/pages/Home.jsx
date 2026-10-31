import { motion } from 'framer-motion';
import { ArrowRight, BedDouble, CloudSun, Map, MessageSquareText, Mic, Sparkles, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import Logo from '../components/Logo';
import { POPULAR_DESTINATIONS } from '../data/sample';
import { useAuthStore } from '../store/authStore';

const FEATURES = [
  { icon: Sparkles, title: 'AI Itinerary Planner', text: 'Day-by-day plans with costs, food and transport, tuned to your budget and style.' },
  { icon: MessageSquareText, title: 'Travel Assistant', text: 'Chat with an AI guide about places, safety, local food and getting around.' },
  { icon: CloudSun, title: 'Live Weather', text: 'Current conditions and a 5-day forecast for any destination.' },
  { icon: Map, title: 'Maps & Routes', text: 'Explore hotels, food and sights, then compare the fastest and alternative routes.' },
  { icon: BedDouble, title: 'Hotel Suggestions', text: 'Hotels near your destination, filtered by budget and rating.' },
  { icon: Wallet, title: 'Travel Tools', text: 'Expense calculator, currency converter, checklists and bookmarks.' },
];

// Fade-up animation reused by sections
const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: 0.15 }, transition: { duration: 0.5 } };

export default function Home() {
  const user = useAuthStore((s) => s.user);

  return (
    <div className="min-h-dvh">
      {/* ---------- Top nav ---------- */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex gap-2">
          {user ? (
            <Link to="/dashboard" className="btn-primary">Dashboard</Link>
          ) : (
            <>
              <Link to="/login" className="btn-ghost">Log in</Link>
              <Link to="/signup" className="btn-primary">Get started</Link>
            </>
          )}
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 text-center sm:px-6 sm:pt-20">
        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="chip mx-auto mb-6 border-violet-500/40 text-violet-200">
          <Mic className="h-3.5 w-3.5" /> Now with voice assistant
        </motion.span>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-display text-4xl font-bold leading-tight text-white sm:text-6xl"
        >
          Plan your next trip <br className="hidden sm:block" />
          with <span className="text-gradient">AI that gets travel</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto mt-5 max-w-2xl text-slate-400 sm:text-lg"
        >
          Itineraries in seconds, live weather, smart routes and hotel picks, all in one place and within your budget.
        </motion.p>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to={user ? '/planner' : '/signup'} className="btn-primary px-6 py-3 text-base">
            Plan a trip free <ArrowRight className="h-4 w-4" />
          </Link>
          <a href="#features" className="btn-ghost px-6 py-3 text-base">See features</a>
        </motion.div>
      </section>

      {/* ---------- Destinations ---------- */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
          {POPULAR_DESTINATIONS.map((d, i) => (
            <motion.div key={d.name} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.08 }} className="group relative h-48 overflow-hidden rounded-2xl sm:h-64">
              <img src={d.image} alt={d.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute bottom-3 left-3">
                <span className="chip bg-black/40 backdrop-blur">{d.tag}</span>
                <p className="mt-1 font-semibold text-white">{d.name}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section id="features" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <motion.h2 {...fadeUp} className="text-center font-display text-3xl font-bold text-white">
          Everything you need for the trip
        </motion.h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }, i) => (
            <motion.div key={title} {...fadeUp} transition={{ delay: i * 0.06 }} className="glass rounded-2xl p-6 transition hover:-translate-y-1 hover:border-violet-500/40">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-semibold text-white">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <motion.div {...fadeUp} className="neon-glow rounded-3xl bg-gradient-to-br from-violet-700/40 via-indigo-800/30 to-ink-900 p-8 text-center sm:p-12">
          <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Your next adventure is one prompt away</h2>
          <p className="mt-2 text-slate-300">Free to use. No credit card required.</p>
          <Link to={user ? '/planner' : '/signup'} className="btn-primary mt-6 px-6 py-3">Start planning</Link>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
