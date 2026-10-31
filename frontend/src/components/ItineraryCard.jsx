import { motion } from 'framer-motion';
import { Bus, CalendarDays, Trash2, Utensils, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate, formatMoney } from '../lib/format';

// Small summary card for lists (dashboard, saved trips).
export default function ItineraryCard({ itinerary, onDelete, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass group flex flex-col rounded-2xl p-5 transition hover:border-violet-500/40"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="chip">{itinerary.travel_style}</span>
        {onDelete && (
          <button
            onClick={() => onDelete(itinerary.id)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
            aria-label="Delete itinerary"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      <Link to={`/itineraries/${itinerary.id}`} className="mt-3 font-semibold text-white hover:text-violet-300">
        {itinerary.title}
      </Link>
      <p className="mt-1 text-sm text-slate-400">{itinerary.destination}</p>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
        <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {itinerary.days} days</span>
        <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5" /> {formatMoney(itinerary.budget, itinerary.currency)}</span>
        <span>{formatDate(itinerary.created_at)}</span>
      </div>
    </motion.div>
  );
}

// Full, day-by-day view of an AI-generated plan.
export function ItineraryDetail({ plan }) {
  const currency = plan.currency || 'USD';
  return (
    <div className="space-y-5">
      <div className="glass rounded-2xl bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-5">
        <h2 className="font-display text-xl font-bold text-white sm:text-2xl">{plan.title}</h2>
        <p className="mt-2 text-sm text-slate-300">{plan.summary}</p>
        <p className="mt-3 text-sm">
          Estimated total: <span className="font-semibold text-neon-lime">{formatMoney(plan.totalEstimatedCost, currency)}</span>
        </p>
      </div>

      {plan.days?.map((day, i) => (
        <motion.div
          key={day.day}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className="glass rounded-2xl p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-white">
              <span className="text-gradient font-display">Day {day.day}</span> · {day.theme}
            </h3>
            <span className="chip">{formatMoney(day.dailyCost, currency)}</span>
          </div>

          {/* Timeline of activities */}
          <ol className="mt-4 space-y-3 border-l border-violet-500/30 pl-4">
            {day.activities?.map((a, j) => (
              <li key={j} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-violet-400 shadow-[0_0_10px] shadow-violet-400" />
                <p className="text-xs uppercase tracking-wide text-violet-300">{a.time}</p>
                <p className="font-medium text-white">
                  {a.title} <span className="font-normal text-slate-400">@ {a.place}</span>
                </p>
                <p className="text-sm text-slate-400">{a.description}</p>
                {a.estimatedCost > 0 && <p className="text-xs text-slate-500">~{formatMoney(a.estimatedCost, currency)}</p>}
              </li>
            ))}
          </ol>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-white/5 p-3 text-sm">
              <p className="mb-1 flex items-center gap-1.5 font-medium text-white"><Utensils className="h-4 w-4 text-neon-pink" /> Food</p>
              {day.food?.map((f, k) => (
                <p key={k} className="text-slate-400">
                  <span className="text-slate-300">{f.meal}:</span> {f.suggestion}
                </p>
              ))}
            </div>
            <div className="rounded-xl bg-white/5 p-3 text-sm">
              <p className="mb-1 flex items-center gap-1.5 font-medium text-white"><Bus className="h-4 w-4 text-neon-cyan" /> Transport</p>
              <p className="text-slate-400">{day.transport}</p>
            </div>
          </div>
        </motion.div>
      ))}

      <div className="grid gap-4 md:grid-cols-3">
        {plan.budgetBreakdown && (
          <div className="glass rounded-2xl p-5">
            <p className="mb-3 font-semibold text-white">💰 Budget breakdown</p>
            {Object.entries(plan.budgetBreakdown).map(([k, v]) => (
              <div key={k} className="flex justify-between py-1 text-sm">
                <span className="capitalize text-slate-400">{k}</span>
                <span className="text-white">{formatMoney(v, currency)}</span>
              </div>
            ))}
          </div>
        )}
        <TipList title="🛡️ Safety tips" items={plan.safetyTips} />
        <TipList title="🎒 Packing tips" items={plan.packingTips} />
      </div>
    </div>
  );
}

function TipList({ title, items }) {
  if (!items?.length) return null;
  return (
    <div className="glass rounded-2xl p-5">
      <p className="mb-3 font-semibold text-white">{title}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-400">
        {items.map((t, i) => <li key={i}>{t}</li>)}
      </ul>
    </div>
  );
}
