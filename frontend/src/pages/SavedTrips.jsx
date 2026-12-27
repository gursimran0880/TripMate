import { motion } from 'framer-motion';
import { Bookmark, MapPin, Plane, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import GlassCard from '../components/GlassCard';
import ItineraryCard from '../components/ItineraryCard';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import { CURRENCIES, DEFAULT_CHECKLIST } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { daysUntil, tripPhase } from '../lib/dates';
import { formatDate, uid } from '../lib/format';
import { itineraryService } from '../services/itineraryService';
import { placeService, tripService } from '../services/tripService';

const TABS = [
  { key: 'trips', label: 'Trips', icon: Plane },
  { key: 'itineraries', label: 'Itineraries', icon: Sparkles },
  { key: 'places', label: 'Bookmarks', icon: Bookmark },
];
const STATUS_COLORS = {
  upcoming: 'text-cyan-300 border-cyan-400/30',
  ongoing: 'text-lime-300 border-lime-400/30',
  completed: 'text-slate-400',
  cancelled: 'text-red-300 border-red-400/30',
};

// ---------- One trip, linking to its page ----------
function TripItem({ trip, onDelete }) {
  const phase = tripPhase(trip);
  const until = daysUntil(trip.start_date);
  return (
    <GlassCard className="flex items-center gap-2">
      <Link to={`/trips/${trip.id}`} className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-2">
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white">{trip.destination}</p>
          <p className="mt-1 text-xs text-slate-400">
            {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
            {phase === 'upcoming' && <span className="text-violet-300"> · in {until} day{until === 1 ? '' : 's'}</span>}
          </p>
        </div>
        <span className={`chip ${STATUS_COLORS[phase]}`}>{phase}</span>
      </Link>
      <button onClick={() => onDelete(trip.id)} className="p-3 text-slate-500 hover:text-red-400" aria-label={`Delete ${trip.destination} trip`}>
        <Trash2 className="h-4 w-4" />
      </button>
    </GlassCard>
  );
}

// ---------- New trip form ----------
function NewTripForm({ onCreated }) {
  const [form, setForm] = useState({ destination: '', start_date: '', end_date: '', budget: '', currency: 'USD' });
  const submit = async (e) => {
    e.preventDefault();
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
    }
  };
  return (
    <GlassCard className="mb-4">
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_150px_150px_110px_100px_auto] lg:items-end">
        <div><label className="label">Destination</label><input required value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="input" placeholder="Tokyo, Japan" /></div>
        <div><label className="label">Start</label><input required type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="input" /></div>
        <div><label className="label">End</label><input required type="date" min={form.start_date} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="input" /></div>
        <div><label className="label">Budget</label><input type="number" min="0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input" placeholder="1000" /></div>
        <div>
          <label className="label" htmlFor="trip-currency">Currency</label>
          <select id="trip-currency" value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} className="input">
            {CURRENCIES.map((c) => <option key={c} className="bg-ink-900">{c}</option>)}
          </select>
        </div>
        <button className="btn-primary"><Plus className="h-4 w-4" /> Add</button>
      </form>
    </GlassCard>
  );
}

export default function SavedTrips() {
  const [tab, setTab] = useState('trips');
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

      <div className="no-scrollbar mb-6 flex max-w-full overflow-x-auto rounded-xl bg-white/5 p-1 sm:w-fit">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)} className={`relative flex items-center shrink-0 gap-2 rounded-lg px-3 py-2 text-sm sm:px-4 ${tab === key ? 'text-white' : 'text-slate-400'}`}>
            {tab === key && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-lg bg-violet-600/40" />}
            <Icon className="relative h-4 w-4" /> <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {tab === 'trips' && (
        <>
          {showForm && <NewTripForm onCreated={(t) => navigate(`/trips/${t.id}`)} />}
          {trips.loading ? <Loader /> : trips.data?.length ? (
            <div className="space-y-3">
              {trips.data.map((t) => (
                <TripItem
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

      {tab === 'itineraries' && (itineraries.loading ? <Loader /> : itineraries.data?.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {itineraries.data.map((it, i) => <ItineraryCard key={it.id} itinerary={it} index={i} onDelete={removeWith(itineraryService, itineraries, 'Itinerary')} />)}
        </div>
      ) : (
        <EmptyState icon={Sparkles} title="No saved itineraries" action={<Link to="/planner" className="btn-primary">Plan with AI</Link>} />
      ))}

      {tab === 'places' && (places.loading ? <Loader /> : places.data?.length ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {places.data.map((p, i) => (
            <GlassCard key={p.id} delay={i * 0.03} className="flex items-start gap-3">
              {p.image_url ? <img src={p.image_url} alt="" className="h-14 w-14 rounded-xl object-cover" /> : (
                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-violet-600/20"><MapPin className="h-5 w-5 text-violet-300" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-white">{p.name}</p>
                <p className="truncate text-xs text-slate-400">{p.address}</p>
                <span className="chip mt-2">{p.category}</span>
              </div>
              <button onClick={removeWith(placeService, places, 'Bookmark').bind(null, p.id)} className="p-1.5 text-slate-500 hover:text-red-400" aria-label="Remove bookmark">
                <Trash2 className="h-4 w-4" />
              </button>
            </GlassCard>
          ))}
        </div>
      ) : (
        <EmptyState icon={Bookmark} title="No bookmarks" message="Bookmark destinations from the map and hotels from the hotels page." />
      ))}
    </>
  );
}
