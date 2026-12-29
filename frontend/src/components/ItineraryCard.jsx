import { motion } from 'framer-motion';
import { Backpack, Bus, CalendarDays, Navigation, ShieldCheck, Trash, Utensils, Wallet } from '../icons';
import { Link } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync';
import { addDays } from '../lib/dates';
import { formatDate, formatMoney } from '../lib/format';
import { dayRouteUrl } from '../lib/links';
import { weatherService } from '../services/weatherService';
import { DayWeatherLine, HotelPicks, Journey, WeatherNote } from './PlanExtras';

// Small summary card for lists (dashboard, saved trips).
export default function ItineraryCard({ itinerary, onDelete, index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="card group flex flex-col rounded-2xl p-5 transition hover:border-ocean-300"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="chip">{itinerary.travel_style}</span>
        {onDelete && (
          <button
            onClick={() => onDelete(itinerary.id)}
            className="rounded-lg p-1.5 text-muted hover:bg-red-500/10 hover:text-red-700"
            aria-label="Delete itinerary"
          >
            <Trash className="h-4 w-4" />
          </button>
        )}
      </div>
      <Link to={`/itineraries/${itinerary.id}`} className="mt-3 font-semibold text-ink hover:text-ocean-700">
        {itinerary.title}
      </Link>
      <p className="mt-1 text-sm text-muted">{itinerary.destination}</p>
      <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted">
        <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" /> {itinerary.days} days</span>
        <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5" /> {formatMoney(itinerary.budget, itinerary.currency)}</span>
        <span>{formatDate(itinerary.created_at)}</span>
      </div>
    </motion.div>
  );
}

// The whole AI-generated plan: getting there, hotels, then each day with its route and weather.
// `startDate` is the trip's own date if it has one. `onlyDay` shows a single day.
export function ItineraryDetail({ plan, destination, startDate = plan.startDate, travelers, onlyDay = null }) {
  const currency = plan.currency || 'USD';
  const days = plan.days || [];
  const weather = useAsync(
    async () => (startDate && days.length ? weatherService.forTrip(destination, startDate, days.length) : null),
    [destination, startDate, days.length],
    { toastOnError: false },
  );

  return (
    <div className="space-y-5">
      <div className="card rounded-2xl border-ocean-200 bg-ocean-50 p-5">
        <h2 className="font-display text-xl font-semibold text-ink sm:text-2xl">{plan.title}</h2>
        <p className="mt-2 text-sm text-body">{plan.summary}</p>
        <p className="mt-3 text-sm">
          Estimated total: <span className="font-semibold text-ocean-700">{formatMoney(plan.totalEstimatedCost, currency)}</span>
        </p>
        {plan.travel && <p className="mt-1 text-xs text-muted">Includes the journey both ways{plan.hotels?.length ? ' and the hotel' : ', but no hotel, as none was suggested'}. The amounts beside each day are for that day's activities, food and local transport.</p>}
        {plan.totalEstimatedCost > plan.budget && (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-900">
            This plan is {formatMoney(plan.totalEstimatedCost - plan.budget, currency)} over your budget of {formatMoney(plan.budget, currency)}.
          </p>
        )}
      </div>

      {onlyDay == null && (
        <>
          <Journey travel={plan.travel} origin={plan.origin} destination={destination} currency={currency} />
          <HotelPicks hotels={plan.hotels} stay={plan.stay} destination={destination} currency={currency} startDate={startDate} days={days.length} travelers={travelers} />
        </>
      )}

      {startDate && <WeatherNote weather={weather.data} loading={weather.loading} error={weather.error} onRetry={weather.reload} />}
      {days.map((day, i) => (onlyDay == null || day.day === onlyDay) && (
        <motion.div
          key={day.day}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.08 }}
          className="card rounded-2xl p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-ink">
              <span className="font-display text-ocean-700">Day {day.day}</span> · {day.theme}
              {startDate && <span className="block text-sm font-normal text-muted">{formatDate(addDays(startDate, i), { weekday: 'long', day: 'numeric', month: 'long' })}</span>}
            </h3>
            <span className="chip">{formatMoney(day.dailyCost, currency)}</span>
          </div>

          <DayWeatherLine day={weather.data?.[i]} />

          {/* Timeline of activities */}
          <ol className="mt-4 space-y-3 border-l border-ocean-200 pl-4">
            {day.activities?.map((a, j) => (
              <li key={j} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-ocean-600 ring-4 ring-white" />
                <p className="text-xs font-semibold text-ocean-700">{a.time}</p>
                <p className="font-medium text-ink">
                  {a.title} <span className="font-normal text-muted">@ {a.place}</span>
                </p>
                {a.getThere && <p className="flex items-center gap-1.5 text-sm text-body"><Navigation className="h-3.5 w-3.5 shrink-0 text-ocean-600" /> {a.getThere}</p>}
                <p className="text-sm text-muted">{a.description}</p>
                {a.estimatedCost > 0 && <p className="text-xs text-muted">~{formatMoney(a.estimatedCost, currency)}</p>}
              </li>
            ))}
          </ol>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {day.food?.length > 0 && (
              <div className="rounded-xl bg-mist p-3 text-sm">
                <p className="mb-1 flex items-center gap-1.5 font-medium text-ink"><Utensils className="h-4 w-4 text-ocean-600" /> Food</p>
                {day.food?.map((f, k) => (
                  <p key={k} className="text-muted">
                    <span className="text-body">{f.meal}:</span> {f.suggestion}
                  </p>
                ))}
              </div>
            )}
            <div className="rounded-xl bg-mist p-3 text-sm">
              <p className="mb-1 flex items-center gap-1.5 font-medium text-ink"><Bus className="h-4 w-4 text-ocean-600" /> Transport</p>
              <p className="text-muted">{day.transport}</p>
            </div>
          </div>
          <DayRoute day={day} destination={destination} />
        </motion.div>
      ))}

      <div className="grid gap-4 md:grid-cols-3">
        {plan.budgetBreakdown && (
          <div className="card rounded-2xl p-5">
            <p className="mb-3 flex items-center gap-2 font-semibold text-ink"><Wallet className="h-4 w-4 text-ocean-600" /> Budget breakdown</p>
            {Object.entries(plan.budgetBreakdown).map(([k, v]) => (
              <div key={k} className="flex justify-between py-1 text-sm">
                <span className="capitalize text-muted">{k}</span>
                <span className="text-ink">{formatMoney(v, currency)}</span>
              </div>
            ))}
          </div>
        )}
        <TipList icon={ShieldCheck} title="Safety tips" items={plan.safetyTips} />
        <TipList icon={Backpack} title="Packing tips" items={plan.packingTips} />
      </div>
    </div>
  );
}

function DayRoute({ day, destination }) {
  const places = (day.activities || []).map((a) => a.place).filter(Boolean);
  if (places.length < 2) return null;
  return (
    <a href={dayRouteUrl(places, destination)} target="_blank" rel="noreferrer" className="btn-ghost mt-4 px-3 py-2 text-xs">
      <Navigation className="h-3.5 w-3.5" /> Day {day.day} route in Google Maps
    </a>
  );
}

function TipList({ icon: Icon, title, items }) {
  if (!items?.length) return null;
  return (
    <div className="card rounded-2xl p-5">
      <p className="mb-3 flex items-center gap-2 font-semibold text-ink"><Icon className="h-4 w-4 text-ocean-600" /> {title}</p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-muted">
        {items.map((t, i) => <li key={i}>{t}</li>)}
      </ul>
    </div>
  );
}
