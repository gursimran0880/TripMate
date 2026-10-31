import { AnimatePresence, motion } from 'framer-motion';
import { Bookmark, CalendarDays, ChevronDown, MapPin, Plane, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ExpenseCalculator from '../components/ExpenseCalculator';
import GlassCard from '../components/GlassCard';
import ItineraryCard from '../components/ItineraryCard';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import TravelChecklist from '../components/TravelChecklist';
import { DEFAULT_CHECKLIST } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { daysUntil, formatDate, uid } from '../lib/format';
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

// ---------- One trip with expandable checklist + expenses ----------
function TripItem({ trip, onChange, onDelete }) {
  const [open, setOpen] = useState(false);
  const saveTimer = useRef();

  // Update locally right away, then save to the API after a short pause (debounced)
  const patch = (changes) => {
    onChange({ ...trip, ...changes });
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => tripService.update(trip.id, changes).catch((e) => toast.error(e.message)), 600);
  };

  const until = daysUntil(trip.start_date);
  return (
    <GlassCard className="p-0">
      <div className="flex flex-wrap items-center gap-3 p-5">
        <div className="flex-1">
          <p className="font-semibold text-white">{trip.destination}</p>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
            <CalendarDays className="h-3.5 w-3.5" /> {formatDate(trip.start_date)} – {formatDate(trip.end_date)}
            {trip.status === 'upcoming' && until > 0 && <span className="ml-2 text-violet-300">· in {until} days</span>}
          </p>
        </div>
        <select
          value={trip.status}
          onChange={(e) => patch({ status: e.target.value })}
          className={`chip cursor-pointer bg-transparent ${STATUS_COLORS[trip.status]}`}
          aria-label="Trip status"
        >
          {Object.keys(STATUS_COLORS).map((s) => <option key={s} value={s} className="bg-ink-900 text-white">{s}</option>)}
        </select>
        {trip.itinerary_id && <Link to={`/itineraries/${trip.itinerary_id}`} className="btn-ghost px-3 py-1.5 text-xs">Itinerary</Link>}
        <button onClick={() => setOpen(!open)} className="btn-ghost px-3 py-1.5 text-xs">
          Plan & expenses <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
        </button>
        <button onClick={() => onDelete(trip.id)} className="p-1.5 text-slate-500 hover:text-red-400" aria-label="Delete trip">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="grid gap-4 border-t border-white/5 p-5 lg:grid-cols-2">
              <TravelChecklist items={trip.checklist || []} onChange={(checklist) => patch({ checklist })} />
              <ExpenseCalculator expenses={trip.expenses || []} budget={Number(trip.budget) || 0} onChange={(expenses) => patch({ expenses })} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}

// ---------- New trip form ----------
function NewTripForm({ onCreated }) {
  const [form, setForm] = useState({ destination: '', start_date: '', end_date: '', budget: '' });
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
      setForm({ destination: '', start_date: '', end_date: '', budget: '' });
      toast.success('Trip created');
    } catch (err) {
      toast.error(err.message);
    }
  };
  return (
    <GlassCard className="mb-4">
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_160px_160px_120px_auto] lg:items-end">
        <div><label className="label">Destination</label><input required value={form.destination} onChange={(e) => setForm({ ...form, destination: e.target.value })} className="input" placeholder="Tokyo, Japan" /></div>
        <div><label className="label">Start</label><input required type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} className="input" /></div>
        <div><label className="label">End</label><input required type="date" min={form.start_date} value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} className="input" /></div>
        <div><label className="label">Budget</label><input type="number" min="0" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input" placeholder="1000" /></div>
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

  const removeWith = (service, state, label) => async (id) => {
    if (!confirm(`Delete this ${label}?`)) return;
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

      <div className="mb-6 inline-flex rounded-xl bg-white/5 p-1">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setTab(key)} className={`relative flex items-center gap-2 rounded-lg px-4 py-2 text-sm ${tab === key ? 'text-white' : 'text-slate-400'}`}>
            {tab === key && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-lg bg-violet-600/40" />}
            <Icon className="relative h-4 w-4" /> <span className="relative">{label}</span>
          </button>
        ))}
      </div>

      {tab === 'trips' && (
        <>
          {showForm && <NewTripForm onCreated={(t) => trips.setData((list) => [...(list || []), t])} />}
          {trips.loading ? <Loader /> : trips.data?.length ? (
            <div className="space-y-3">
              {trips.data.map((t) => (
                <TripItem
                  key={t.id}
                  trip={t}
                  onChange={(updated) => trips.setData((list) => list.map((x) => (x.id === updated.id ? updated : x)))}
                  onDelete={removeWith(tripService, trips, 'Trip')}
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
