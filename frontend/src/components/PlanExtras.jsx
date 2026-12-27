import { ArrowRight, BedDouble, Bus, Car, CarTaxiFront, CloudSun, ExternalLink, Footprints, Navigation, Plane, Route, Ship, Star, TrainFront } from 'lucide-react';
import { addDays } from '../lib/dates';
import { formatMoney } from '../lib/format';
import { hotelLinks, journeyUrl } from '../lib/links';
import WeatherIcon from './WeatherIcon';

const MODES = [
  [/flight|plane|air/i, Plane],
  [/train|rail|metro/i, TrainFront],
  [/bus|coach/i, Bus],
  [/taxi|cab|auto|rickshaw/i, CarTaxiFront],
  [/ferry|boat|ship/i, Ship],
  [/walk/i, Footprints],
  [/car|drive|scooter|bike/i, Car],
];
const iconFor = (mode) => MODES.find(([pattern]) => pattern.test(mode))?.[1] || Route;

function Section({ icon: Icon, title, action, children }) {
  return (
    <section className="card rounded-2xl p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold text-ink"><Icon className="h-5 w-5 text-leaf-600" /> {title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

const cost = (amount, currency) => (amount > 0 ? `about ${formatMoney(amount, currency)}` : null);
const join = (...parts) => parts.filter(Boolean).join(' · ');

// How to get there: the recommended way, step by step, and how the other ways compare.
export function Journey({ travel, origin, destination, currency }) {
  if (!travel) return null;
  return (
    <Section
      icon={Route}
      title={origin ? `Getting there from ${origin}` : 'Getting there'}
      action={origin && destination && (
        <a href={journeyUrl(origin, destination)} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-xs"><Navigation className="h-3.5 w-3.5" /> Open in Google Maps</a>
      )}
    >
      <p className="text-sm text-body"><span className="font-semibold text-leaf-700">Best choice: {travel.recommendedMode}.</span> {travel.reason}</p>

      <ol className="mt-4 space-y-3">
        {travel.legs.map((leg, i) => {
          const Icon = iconFor(leg.mode);
          return (
            <li key={i} className="flex gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-leaf-100 text-leaf-700"><Icon className="h-4 w-4" /></span>
              <div className="min-w-0 text-sm">
                <p className="font-medium text-ink">{leg.from} <ArrowRight className="inline h-3.5 w-3.5 text-muted" aria-label="to" /> {leg.to}</p>
                <p className="text-body">{join(leg.mode, leg.duration, cost(leg.estimatedCost, currency))}</p>
                {leg.departs && leg.arrives && <p className="text-body">Leaves {leg.departs}. Arrives {leg.arrives}.</p>}
                {leg.note && <p className="text-muted">{leg.note}</p>}
              </div>
            </li>
          );
        })}
      </ol>
      {travel.returnTrip && <p className="mt-4 text-sm text-body"><span className="font-medium text-ink">Coming back:</span> {travel.returnTrip}</p>}

      {travel.options.length > 1 && (
        <>
          <p className="mb-2 mt-5 text-sm font-medium text-ink">Compare one-way options</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {travel.options.map((o, i) => (
              <li key={i} className="rounded-xl bg-mist p-3 text-sm">
                <p className="font-medium text-ink">{o.mode}</p>
                <p className="text-body">{join(o.duration, cost(o.estimatedCost, currency))}</p>
                {o.note && <p className="text-muted">{o.note}</p>}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="mt-4 text-xs text-muted">Times and fares are AI estimates. Check them before you book.</p>
    </Section>
  );
}

const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export function HotelPicks({ hotels, stay: booking, destination, currency, startDate, days, travelers }) {
  if (!hotels?.length) return null;
  const stay = startDate && { checkin: startDate, checkout: addDays(startDate, days - 1) };
  return (
    <Section icon={BedDouble} title="Where to stay">
      <ul className="grid gap-3 sm:grid-cols-2">
        {hotels.map((h, i) => {
          const links = hotelLinks(h, destination, { ...stay, travelers });
          return (
            <li key={i} className="flex flex-col rounded-xl bg-mist p-4 text-sm">
              <p className="font-semibold text-ink">{h.name}</p>
              <p className="text-muted">{join(h.area, h.level)}</p>
              {h.pricePerNight > 0 && <p className="mt-1 text-body">About <span className="font-semibold text-leaf-700">{formatMoney(h.pricePerNight, currency)}</span> a night</p>}
              {h.counted && booking && <p className="text-xs font-medium text-leaf-700">In your total: {count(booking.nights, 'night')}, {count(booking.rooms, 'room')}</p>}
              <p className="mb-3 mt-1 text-body">{h.reason}</p>
              {h.onMap === false && <p className="mb-3 text-xs text-amber-900">Not found on our map. Check that it exists before you rely on it.</p>}
              <div className="mt-auto flex flex-wrap gap-2">
                <a href={links.prices} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-xs">Live prices <ExternalLink className="h-3.5 w-3.5" /></a>
                <a href={links.reviews} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-xs"><Star className="h-3.5 w-3.5" /> Reviews</a>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-muted">Suggested by AI with estimated prices. Check the live price and reviews before you book.</p>
    </Section>
  );
}

// One day's weather, shown in that day's card
export function DayWeatherLine({ day }) {
  if (day?.max == null) return null;
  const rain = day.rainChance != null ? `${day.rainChance}% rain` : day.rainMm > 0 ? `${day.rainMm} mm rain` : null;
  return (
    <p className="mt-3 flex items-center gap-2 text-sm text-body">
      <WeatherIcon condition={day.condition} className="h-5 w-5 shrink-0" />
      <span><span className="inline-block first-letter:uppercase">{day.description}</span>, {day.min}° to {day.max}°C{rain && `, ${rain}`}</span>
    </p>
  );
}

export function WeatherNote({ weather, loading, error, onRetry }) {
  if (loading) return <p className="flex items-center gap-2 text-sm text-muted"><CloudSun className="h-4 w-4" /> Loading the weather...</p>;
  if (error) {
    return (
      <p className="flex flex-wrap items-center gap-2 text-sm text-muted">
        <CloudSun className="h-4 w-4" /> The weather couldn't be loaded. <button onClick={() => onRetry()} className="text-leaf-700 underline">Try again</button>
      </p>
    );
  }
  if (!weather) return null;
  return (
    <p className="text-xs text-muted">
      {weather.some((d) => d.kind === 'typical') && 'Forecasts reach two weeks ahead, so later days show the weather on the same date last year. '}
      Weather by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer" className="underline">Open-Meteo.com</a>
    </p>
  );
}
