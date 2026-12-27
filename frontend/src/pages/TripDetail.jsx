import { ArrowLeft, BedDouble, Camera, CloudSun, Compass, ListChecks, Map, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ErrorState from '../components/ErrorState';
import ExpenseCalculator from '../components/ExpenseCalculator';
import Loader from '../components/Loader';
import PlaceSearch from '../components/PlaceSearch';
import TravelChecklist from '../components/TravelChecklist';
import TripBanner from '../components/TripBanner';
import HotelsTab from '../components/trip/HotelsTab';
import PhotosTab from '../components/trip/PhotosTab';
import PlanTab from '../components/trip/PlanTab';
import SimilarTab from '../components/trip/SimilarTab';
import WeatherTab from '../components/trip/WeatherTab';
import { CURRENCIES } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { useTripPatch } from '../hooks/useTripPatch';
import { tripPhase } from '../lib/dates';
import { tripService } from '../services/tripService';

const TABS = [
  { key: 'plan', label: 'Plan & map', icon: Map },
  { key: 'weather', label: 'Weather', icon: CloudSun },
  { key: 'hotels', label: 'Hotels', icon: BedDouble },
  { key: 'photos', label: 'Photos', icon: Camera },
  { key: 'budget', label: 'Checklist & budget', icon: ListChecks },
  { key: 'similar', label: 'Similar', icon: Compass },
];

export default function TripDetail() {
  const { id } = useParams();
  const { data: trip, setData, loading, error, reload } = useAsync(() => tripService.get(id), [id]);

  if (loading) return <Loader />;
  if (error && ![400, 404].includes(error.status)) return <ErrorState message={error.message} onRetry={reload} />;
  if (!trip) return <p className="text-muted">Trip not found. <Link to="/trips" className="text-leaf-700 underline">See all trips</Link></p>;
  return <Trip key={trip.id} trip={trip} setTrip={setData} />;
}

function Trip({ trip, setTrip }) {
  const [params, setParams] = useSearchParams(); // the open tab is in the URL, so Back and links work
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'plan';
  const patch = useTripPatch(trip, setTrip);
  const [editing, setEditing] = useState(false);
  const tabRow = useRef(null);

  // On phones the tab row scrolls sideways, so bring the open tab into view
  useEffect(() => {
    const row = tabRow.current;
    const open = row.querySelector('[aria-selected="true"]');
    row.scrollTo({ left: open.offsetLeft - (row.clientWidth - open.clientWidth) / 2 });
  }, [tab]);

  return (
    <>
      <Link to="/trips" className="mb-3 inline-flex items-center gap-1 py-1 text-sm text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All trips</Link>
      <div className="mb-5">
        <TripBanner trip={trip}>
          <button onClick={() => setEditing(!editing)} className="btn mt-5 bg-white/15 py-2 text-white hover:bg-white/25 focus-visible:outline-white">
            <Pencil className="h-4 w-4" /> {editing ? 'Close' : 'Edit trip'}
          </button>
        </TripBanner>
      </div>
      {editing && <EditTrip trip={trip} onSaved={(t) => { setTrip(t); setEditing(false); }} />}

      <div ref={tabRow} role="tablist" className="no-scrollbar relative -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setParams({ tab: key }, { replace: true })}
            className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${tab === key ? 'bg-leaf-600 text-white' : 'bg-mist text-body hover:bg-leaf-100'}`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === 'plan' && <PlanTab trip={trip} />}
      {tab === 'weather' && <WeatherTab trip={trip} />}
      {tab === 'hotels' && <HotelsTab trip={trip} onPatch={patch} />}
      {tab === 'photos' && <PhotosTab trip={trip} />}
      {tab === 'budget' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <TravelChecklist items={trip.checklist || []} onChange={(checklist) => patch({ checklist })} />
          <ExpenseCalculator expenses={trip.expenses || []} budget={Number(trip.budget) || 0} currency={trip.currency} onChange={(expenses) => patch({ expenses })} />
        </div>
      )}
      {tab === 'similar' && <SimilarTab trip={trip} />}
    </>
  );
}

function EditTrip({ trip, onSaved }) {
  const [form, setForm] = useState({
    destination: trip.destination,
    start_date: trip.start_date,
    end_date: trip.end_date,
    budget: trip.budget ?? '',
    currency: trip.currency,
    status: tripPhase(trip),
  });
  const [saving, setSaving] = useState(false);
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { budget, ...rest } = form;
      onSaved(await tripService.update(trip.id, { ...rest, ...(budget !== '' && { budget: Number(budget) }) }));
      toast.success('Trip updated');
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  const field = (key, label, props) => (
    <div>
      <label className="label" htmlFor={`edit-${key}`}>{label}</label>
      <input id={`edit-${key}`} value={form[key]} onChange={set(key)} className="input" {...props} />
    </div>
  );
  const select = (key, label, options) => (
    <div>
      <label className="label" htmlFor={`edit-${key}`}>{label}</label>
      <select id={`edit-${key}`} value={form[key]} onChange={set(key)} className="input">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
  return (
    <form onSubmit={save} className="card mb-6 grid gap-3 rounded-2xl p-5 sm:grid-cols-2 lg:grid-cols-3">
      <div>
        <label className="label" htmlFor="edit-destination">Destination</label>
        <PlaceSearch id="edit-destination" required minLength={2} maxLength={100} destinationsOnly value={form.destination} onChange={(destination) => setForm((f) => ({ ...f, destination }))} />
      </div>
      {field('start_date', 'Start', { type: 'date', required: true })}
      {field('end_date', 'End', { type: 'date', required: true, min: form.start_date })}
      {field('budget', 'Budget', { type: 'number', min: 0 })}
      {select('currency', 'Currency', CURRENCIES)}
      {select('status', 'Status', ['upcoming', 'ongoing', 'completed', 'cancelled'])}
      <button disabled={saving} className="btn-primary sm:col-span-2 lg:col-span-3">{saving ? 'Saving...' : 'Save changes'}</button>
    </form>
  );
}
