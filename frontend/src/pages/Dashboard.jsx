import { Bookmark, CalendarDays, MapPin, MessageSquareText, Plane, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import GlassCard from '../components/GlassCard';
import ItineraryCard from '../components/ItineraryCard';
import { Skeleton } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import Recommendations from '../components/Recommendations';
import WeatherCard from '../components/WeatherCard';
import { useAsync } from '../hooks/useAsync';
import { daysUntil, tripPhase } from '../lib/dates';
import { formatDate } from '../lib/format';
import { chatService } from '../services/chatService';
import { itineraryService } from '../services/itineraryService';
import { placeService, tripService } from '../services/tripService';
import { weatherService } from '../services/weatherService';

function Stat({ icon: Icon, label, value, delay }) {
  return (
    <GlassCard delay={delay} className="flex items-center gap-4">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-violet-600/20 text-violet-300">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-2xl font-bold text-white">{value ?? '–'}</p>
        <p className="text-xs text-slate-400">{label}</p>
      </div>
    </GlassCard>
  );
}

export default function Dashboard() {
  // Each section loads independently so one slow API doesn't block the rest.
  const trips = useAsync(async () => (await tripService.list()).filter((t) => ['upcoming', 'ongoing'].includes(tripPhase(t))), []);
  const itineraries = useAsync(() => itineraryService.list(), []);
  const chats = useAsync(() => chatService.conversations(5), []);
  const favorites = useAsync(() => placeService.list({ category: 'destination' }), []);

  // Weather for the next trip's destination (or a default city)
  const nextTrip = trips.data?.[0];
  const weatherCity = nextTrip?.destination?.split(',')[0] || 'London';
  const weather = useAsync(() => weatherService.get({ city: weatherCity }), [weatherCity], {
    immediate: !trips.loading,
    toastOnError: false,
  });

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your trips, plans and travel insights at a glance"
        actions={<Link to="/planner" className="btn-primary"><Sparkles className="h-4 w-4" /> New plan</Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Plane} label="Upcoming trips" value={trips.data?.length} />
        <Stat icon={Sparkles} label="Saved itineraries" value={itineraries.data?.length} delay={0.05} />
        <Stat icon={MessageSquareText} label="Conversations" value={chats.data?.length} delay={0.1} />
        <Stat icon={Bookmark} label="Favorite places" value={favorites.data?.length} delay={0.15} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* -------- Left column (2/3) -------- */}
        <div className="space-y-6 lg:col-span-2">
          <section>
            <h2 className="mb-3 font-semibold text-white">Upcoming trips</h2>
            {trips.loading ? (
              <Skeleton className="h-24" />
            ) : trips.data?.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {trips.data.slice(0, 4).map((t, i) => (
                  <Link key={t.id} to={`/trips/${t.id}`}>
                  <GlassCard delay={i * 0.05} className="flex h-full items-center justify-between transition hover:border-violet-500/40">
                    <div>
                      <p className="font-medium text-white">{t.destination}</p>
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                        <CalendarDays className="h-3.5 w-3.5" /> {formatDate(t.start_date)} – {formatDate(t.end_date)}
                      </p>
                    </div>
                    <span className="chip border-violet-500/30 text-violet-200">
                      {daysUntil(t.start_date) > 0 ? `in ${daysUntil(t.start_date)}d` : 'Now'}
                    </span>
                  </GlassCard>
                  </Link>
                ))}
              </div>
            ) : (
              <EmptyState icon={Plane} title="No upcoming trips" message="Create a trip from a saved itinerary." action={<Link to="/trips" className="btn-ghost">Add a trip</Link>} />
            )}
          </section>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-white">Saved itineraries</h2>
              <Link to="/trips" className="text-sm text-violet-300 hover:underline">View all</Link>
            </div>
            {itineraries.loading ? (
              <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div>
            ) : itineraries.data?.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {itineraries.data.slice(0, 4).map((it, i) => <ItineraryCard key={it.id} itinerary={it} index={i} />)}
              </div>
            ) : (
              <EmptyState icon={Sparkles} title="No itineraries yet" message="Let AI plan your first trip in seconds." action={<Link to="/planner" className="btn-primary">Plan a trip</Link>} />
            )}
          </section>

          <Recommendations />
        </div>

        {/* -------- Right column (1/3) -------- */}
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 font-semibold text-white">Weather · {weatherCity}</h2>
            {weather.data ? (
              <Link to="/weather"><WeatherCard weather={weather.data} compact /></Link>
            ) : weather.loading ? (
              <Skeleton className="h-36" />
            ) : (
              <EmptyState title="Weather unavailable" message="Add OPENWEATHER_API_KEY to the backend." />
            )}
          </section>

          <GlassCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-white">Recent chats</h2>
              <Link to="/chat" className="text-sm text-violet-300 hover:underline">Open</Link>
            </div>
            {chats.data?.length ? (
              <ul className="space-y-1">
                {chats.data.map((c) => (
                  <li key={c.id}>
                    <Link to={`/chat?c=${c.id}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-300 hover:bg-white/5">
                      <MessageSquareText className="h-4 w-4 shrink-0 text-slate-500" />
                      <span className="truncate">{c.title || 'New conversation'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No chats yet. Tap the chat bubble to ask anything.</p>
            )}
          </GlassCard>

          <GlassCard>
            <h2 className="mb-3 font-semibold text-white">Favorite destinations</h2>
            {favorites.data?.length ? (
              <div className="flex flex-wrap gap-2">
                {favorites.data.map((p) => (
                  <Link key={p.id} to={`/planner?destination=${encodeURIComponent(p.name)}`} className="chip hover:border-violet-500/40 hover:text-white">
                    <MapPin className="h-3 w-3" /> {p.name}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">Bookmark places from the map or hotels page.</p>
            )}
          </GlassCard>
        </div>
      </div>
    </>
  );
}
