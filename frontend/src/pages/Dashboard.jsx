import { AiPlan, BedDouble, Camera, CloudSun, Map, MapPin, MessageSquareText, Plane } from '../icons';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import Card from '../components/Card';
import ErrorState from '../components/ErrorState';
import ItineraryCard from '../components/ItineraryCard';
import { Skeleton } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import Recommendations from '../components/Recommendations';
import TripBanner from '../components/TripBanner';
import TripCard from '../components/TripCard';
import { displayName } from '../components/UserMenu';
import WeatherCard from '../components/WeatherCard';
import { useAsync } from '../hooks/useAsync';
import { tripPhase } from '../lib/dates';
import { chatService } from '../services/chatService';
import { itineraryService } from '../services/itineraryService';
import { placeService, tripService } from '../services/tripService';
import { useStartPlace } from '../lib/startPlace';
import { weatherService } from '../services/weatherService';
import { useAuthStore } from '../store/authStore';

// Straight to the parts of the next trip people open most
const TRIP_LINKS = [
  { tab: 'plan', label: 'Plan & map', icon: Map },
  { tab: 'weather', label: 'Weather', icon: CloudSun },
  { tab: 'hotels', label: 'Hotels', icon: BedDouble },
  { tab: 'photos', label: 'Photos', icon: Camera },
];

function NextTrip({ trip }) {
  const checklist = trip.checklist || [];
  const packed = checklist.filter((i) => i.done).length;
  return (
    <TripBanner trip={trip} as="h2" eyebrow={tripPhase(trip) === 'ongoing' ? 'Happening now' : 'Your next trip'}>
      {checklist.length > 0 && (
        <Link to={`/trips/${trip.id}?tab=budget`} className="mt-6 block max-w-sm text-sm">
          <span className="flex justify-between text-ocean-100"><span>Checklist</span> <span>{packed} of {checklist.length} done</span></span>
          <span className="mt-2 block h-2 overflow-hidden rounded-full bg-white/20">
            <span className="block h-full rounded-full bg-ocean-300" style={{ width: `${(packed / checklist.length) * 100}%` }} />
          </span>
        </Link>
      )}
      <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {TRIP_LINKS.map(({ tab, label, icon: Icon }) => (
          <Link key={tab} to={`/trips/${trip.id}?tab=${tab}`} className="btn bg-white text-ocean-800 hover:bg-ocean-100 focus-visible:outline-white">
            <Icon className="h-4 w-4" /> {label}
          </Link>
        ))}
      </div>
    </TripBanner>
  );
}

function Stat({ label, value, to }) {
  return (
    <Link to={to} className="rounded-xl px-2 py-2 hover:bg-mist sm:px-4">
      <p className="font-display text-2xl font-semibold text-ink">{value ?? '–'}</p>
      <p className="text-xs text-muted sm:text-sm">{label}</p>
    </Link>
  );
}

export default function Dashboard() {
  const { user, profile } = useAuthStore();
  // Each section loads independently so one slow API doesn't block the rest.
  const trips = useAsync(async () => (await tripService.list()).filter((t) => ['upcoming', 'ongoing'].includes(tripPhase(t))), []);
  const itineraries = useAsync(() => itineraryService.list(), []);
  const chats = useAsync(() => chatService.conversations(5), []);
  const places = useAsync(() => placeService.list(), []);
  const favorites = places.data?.filter((p) => p.category === 'destination');

  // Weather for the next trip's destination (or where the person is)
  const nextTrip = trips.data?.[0];
  const laterTrips = trips.data?.slice(1, 5) || [];
  const start = useStartPlace();
  const tripCity = nextTrip?.destination?.split(',')[0];
  const weather = useAsync(
    async () => (tripCity ? weatherService.get({ city: tripCity }) : start && weatherService.get({ lat: start.lat, lon: start.lng })),
    [tripCity, start?.lat, start?.lng],
    { immediate: !trips.loading, toastOnError: false },
  );
  const weatherCity = tripCity || weather.data?.current.city || 'near you';

  return (
    <>
      <PageHeader
        title={`Hello, ${displayName(user, profile).split(' ')[0]}`}
        actions={<Link to="/planner" className="btn-primary"><AiPlan className="h-4 w-4" /> New plan</Link>}
      />

      {trips.loading ? (
        <Skeleton className="h-64 rounded-3xl" />
      ) : trips.error ? (
        <ErrorState message={trips.error.message} onRetry={trips.reload} />
      ) : nextTrip ? (
        <NextTrip trip={nextTrip} />
      ) : (
        <EmptyState icon={Plane} title="No upcoming trips" message="Plan one with AI, or add the dates of a trip you already have." action={<Link to="/trips" className="btn-ghost">Add a trip</Link>} />
      )}

      <div className="mt-4 grid grid-cols-4 gap-1 sm:gap-2">
        <Stat to="/trips" label="Upcoming" value={trips.data?.length} />
        <Stat to="/trips?tab=itineraries" label="Itineraries" value={itineraries.data?.length} />
        <Stat to="/trips?tab=places" label="Places" value={places.data?.length} />
        <Stat to="/chat" label="Chats" value={chats.data?.length} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* -------- Left column (2/3) -------- */}
        <div className="space-y-6 lg:col-span-2">
          {laterTrips.length > 0 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold">Later trips</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {laterTrips.map((t) => <TripCard key={t.id} trip={t} />)}
              </div>
            </section>
          )}

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Saved itineraries</h2>
              <Link to="/trips?tab=itineraries" className="text-sm text-ocean-700 hover:underline">View all</Link>
            </div>
            {itineraries.loading ? (
              <div className="grid gap-3 sm:grid-cols-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div>
            ) : itineraries.error ? (
              <ErrorState message={itineraries.error.message} onRetry={itineraries.reload} />
            ) : itineraries.data?.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {itineraries.data.slice(0, 4).map((it, i) => <ItineraryCard key={it.id} itinerary={it} index={i} />)}
              </div>
            ) : (
              <EmptyState icon={AiPlan} title="No itineraries yet" message="Let AI plan your first trip in seconds." action={<Link to="/planner" className="btn-primary">Plan a trip</Link>} />
            )}
          </section>

          <Recommendations />
        </div>

        {/* -------- Right column (1/3) -------- */}
        <div className="space-y-6">
          <section>
            <h2 className="mb-3 font-display text-xl font-semibold">Weather · {weatherCity}</h2>
            {weather.data ? (
              <Link to="/weather"><WeatherCard weather={weather.data} compact /></Link>
            ) : weather.loading || !weather.error ? (
              <Skeleton className="h-36" />
            ) : (
              <EmptyState title="Weather unavailable" message="Try again in a few minutes." />
            )}
          </section>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-xl font-semibold">Recent chats</h2>
              <Link to="/chat" className="text-sm text-ocean-700 hover:underline">Open</Link>
            </div>
            {chats.data?.length ? (
              <ul className="space-y-1">
                {chats.data.map((c) => (
                  <li key={c.id}>
                    <Link to={`/chat?c=${c.id}`} className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-body hover:bg-mist">
                      <MessageSquareText className="h-4 w-4 shrink-0 text-muted" />
                      <span className="truncate">{c.title || 'New conversation'}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No chats yet. Tap the chat bubble to ask anything.</p>
            )}
          </Card>

          <Card>
            <h2 className="mb-3 font-display text-xl font-semibold">Favorite destinations</h2>
            {favorites?.length ? (
              <div className="flex flex-wrap gap-2">
                {favorites.map((p) => (
                  <Link key={p.id} to={`/planner?destination=${encodeURIComponent(p.name)}`} className="chip hover:border-ocean-300 hover:text-ink">
                    <MapPin className="h-3 w-3" /> {p.name}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">Bookmark a destination in Map Explorer to see it here.</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
