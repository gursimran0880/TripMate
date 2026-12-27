import { motion } from 'framer-motion';
import { Bookmark, MapPin, Plane, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Card from '../components/Card';
import ItineraryCard from '../components/ItineraryCard';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import TripCard from '../components/TripCard';
import { CURRENCIES, DEFAULT_CHECKLIST } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { uid } from '../lib/format';
import { itineraryService } from '../services/itineraryService';
import { placeService, tripService } from '../services/tripService';
import { useHomeCurrency } from '../store/authStore';

const TABS = [
  { key: 'trips', label: 'Trips', icon: Plane },
  { key: 'itineraries', label: 'Itineraries', icon: Sparkles },
  { key: 'places', label: 'Bookmarks', icon: Bookmark },
];
// ---------- New trip form ----------
function NewTripForm({ onCreated }) {
  const homeCurrency = useHomeCurrency();
  const [choices, setForm] = useState({ destination: '', start_date: '', end_date: '', budget: '', currency: '' });
  const form = { ...choices, currency: choices.currency || homeCurrency };
  const [saving, setSaving] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const item = await tripService.create({
        ...form,
        budget: form.budget ? Number(form.budget) : undefined,
        // Start every new trip with a sensible packing checklist
        checklist: DEFAULT_CHECKLIST.map((text) => ({ id: uid(), text, done: false })),
      });
      onCreated(item);
      toast.success('Trip created');
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };
  return (
    <Card className="mb-4">
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_150px_150px_110px_100px_auto] lg:items-end">
        <div>
          <label className="label" htmlFor="trip-destination">Destination</label>
          <PlaceSearch id="trip-destination" required maxLength={100} destinationsOnly value={form.destination} onChange={(destination) => setForm((f) => ({ ...f, destination }))} placeholder="Tokyo, Japan" />
        </div>
        <div>
          <label className="label" htmlFor="trip-from">Start</label>
          <input id="trip-from" required type="date" value={form.start_date} className="input"
            onChange={({ target: { value } }) => setForm((f) => ({ ...f, start_date: value, end_date: f.end_date && f.end_date < value ? value : f.end_date }))} />
        </div>
        <div><label className="label" htmlFor="trip-to">End</label><input id="trip-to" required type="date" min={form.start_date} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="input" /></div>
        <div><label className="label" htmlFor="trip-budget">Budget</label><input id="trip-budget" type="number" min="0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input" placeholder="1000" /></div>
        <div>
          <label className="label" htmlFor="trip-currency">Currency</label>
          <select id="trip-currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="input">
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <button disabled={saving} className="btn-primary"><Plus className="h-4 w-4" /> {saving ? 'Adding...' : 'Add'}</button>
      </form>
    </Card>
  );
}

export default function SavedTrips() {
  const [params, setParams] = useSearchParams(); // the open tab is in the URL, so the dashboard can link to it
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'trips';
  const trips = useAsync(() => tripService.list(), []);
  const itineraries = useAsync(() => itineraryService.list(), []);
  const places = useAsync(() => placeService.list(), []);
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const removeWith = (service, state, label, note = '') => async (id) => {
    if (!confirm(`Delete this ${label.toLowerCase()}?${note}`)) return;
    try {
      await service.remove(id);
      state.setData((list) => list.filter((x) => x.id !== id));
      toast.success(`${label} deleted`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader
        icon={Bookmark}
        title="Saved Trips"
        subtitle="Your trips, AI itineraries and bookmarked places"
        actions={tab === 'trips' && <button onClick={() => setShowForm(!showForm)} className="btn-primary"><Plus className="h-4 w-4" /> New trip</button>}
      />

      <div className="no-scrollbar mb-6 flex max-w-full overflow-x-auto rounded-xl bg-mist p-1 sm:w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setParams({ tab: key }, { replace: true })} className={`relative flex items-center shrink-0 gap-2 rounded-lg px-3 py-2 text-sm sm:px-4 ${tab === key ? 'text-leaf-800' : 'text-muted'}`}>
            {tab === key && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-lg bg-white shadow-sm" />}
            <Icon className="relative h-4 w-4" /> <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {tab === 'trips' && (
        <>
          {showForm && <NewTripForm onCreated={(t) => navigate(`/trips/${t.id}`)} />}
          {trips.loading ? <Loader /> : trips.error ? <ErrorState message={trips.error.message} onRetry={trips.reload} /> : trips.data?.length ? (
            <div className="grid gap-3 lg:grid-cols-2">
              {trips.data.map((t) => (
                <TripCard
                  key={t.id}
                  trip={t}
                  onDelete={removeWith(tripService, trips, 'Trip', ' Its photos move to Unsorted.')}
                />
              ))}
            </div>
          ) : (
            <EmptyState icon={Plane} title="No trips yet" message="Add a trip to track dates, a packing checklist and expenses." action={<button onClick={() => setShowForm(true)} className="btn-primary">Create a trip</button>} />
          )}
        </>
      )}

      {tab === 'itineraries' && (itineraries.loading ? <Loader /> : itineraries.error ? <ErrorState message={itineraries.error.message} onRetry={itineraries.reload} /> : itineraries.data?.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {itineraries.data.map((it, i) => <ItineraryCard key={it.id} itinerary={it} index={i} onDelete={removeWith(itineraryService, itineraries, 'Itinerary')} />)}
        </div>
      ) : (
        <EmptyState icon={Sparkles} title="No saved itineraries" action={<Link to="/planner" className="btn-primary">Plan with AI</Link>} />
      ))}

      {tab === 'places' && (places.loading ? <Loader /> : places.error ? <ErrorState message={places.error.message} onRetry={places.reload} /> : places.data?.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {places.data.map((p, i) => (
            <Card key={p.id} delay={i * 0.03} className="flex items-start gap-3">
              {p.image_url ? <img src={p.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" /> : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-leaf-100"><MapPin className="h-5 w-5 text-leaf-700" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-ink">{p.name}</p>
                <p className="truncate text-xs text-muted">{p.address}</p>
                <span className="chip mt-2">{p.category}</span>
              </div>
              <button onClick={removeWith(placeService, places, 'Bookmark').bind(null, p.id)} className="p-1.5 text-muted hover:text-red-700" aria-label="Remove bookmark">
                <Trash2 className="h-4 w-4" />
              </button>
            </Card>
          ))}
        </div>
      ) : (
        <EmptyState icon={Bookmark} title="No bookmarks" message="Bookmark destinations from the map and hotels from the hotels page." />
      ))}
    </>
  );
}
