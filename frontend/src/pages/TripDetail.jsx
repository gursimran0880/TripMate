import { ArrowLeft, BedDouble, Camera, CloudSun, Compass, ListChecks, Map } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import ExpenseCalculator from '../components/ExpenseCalculator';
import Loader from '../components/Loader';
import TravelChecklist from '../components/TravelChecklist';
import HotelsTab from '../components/trip/HotelsTab';
import PhotosTab from '../components/trip/PhotosTab';
import PlanTab from '../components/trip/PlanTab';
import SimilarTab from '../components/trip/SimilarTab';
import WeatherTab from '../components/trip/WeatherTab';
import { CURRENCIES } from '../data/sample';
import { useAsync } from '../hooks/useAsync';
import { useTripPatch } from '../hooks/useTripPatch';
import { daysUntil, tripLength, tripPhase } from '../lib/dates';
import { formatDate } from '../lib/format';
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
  const { data: trip, setData, loading } = useAsync(() => tripService.get(id), [id]);

  if (loading) return <Loader />;
  if (!trip) return <p className="text-slate-400">Trip not found. <Link to="/trips" className="text-violet-300 underline">See all trips</Link></p>;
  return <Trip key={trip.id} trip={trip} setTrip={setData} />;
}

function Trip({ trip, setTrip }) {
  const [params, setParams] = useSearchParams(); // the open tab is in the URL, so Back and links work
  const tab = TABS.some((t) => t.key === params.get('tab')) ? params.get('tab') : 'plan';
  const patch = useTripPatch(trip, setTrip);
  const [editing, setEditing] = useState(false);
  const phase = tripPhase(trip);
  const until = daysUntil(trip.start_date);

  return (
    <>
      <Link to="/trips" className="mb-3 inline-flex items-center gap-1 py-1 text-sm text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4" /> All trips</Link>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">{trip.destination}</h1>
          <p className="mt-1 text-sm text-slate-400">
            {formatDate(trip.start_date)} – {formatDate(trip.end_date)} · {tripLength(trip)} day{tripLength(trip) === 1 ? '' : 's'}
            {phase === 'upcoming' && <span className="text-violet-300"> · in {until} day{until === 1 ? '' : 's'}</span>}
            {phase !== 'upcoming' && <span className="capitalize"> · {phase}</span>}
          </p>
        </div>
        <button onClick={() => setEditing(!editing)} className="btn-ghost">{editing ? 'Close' : 'Edit trip'}</button>
      </div>
      {editing && <EditTrip trip={trip} onSaved={(t) => { setTrip(t); setEditing(false); }} />}

      <div role="tablist" className="no-scrollbar -mx-4 mb-6 flex gap-1 overflow-x-auto border-b border-white/10 px-4 sm:mx-0 sm:px-0">
        {TABS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setParams({ tab: key }, { replace: true })}
            className={`flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-sm ${tab === key ? 'border-violet-400 text-white' : 'border-transparent text-slate-400 hover:text-white'}`}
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
        {options.map((o) => <option key={o} className="bg-ink-900">{o}</option>)}
      </select>
    </div>
  );
  return (
    <form onSubmit={save} className="glass mb-6 grid gap-3 rounded-2xl p-5 sm:grid-cols-2 lg:grid-cols-3">
      {field('destination', 'Destination', { required: true, minLength: 2 })}
      {field('start_date', 'Start', { type: 'date', required: true })}
      {field('end_date', 'End', { type: 'date', required: true, min: form.start_date })}
      {field('budget', 'Budget', { type: 'number', min: 0 })}
      {select('currency', 'Currency', CURRENCIES)}
      {select('status', 'Status', ['upcoming', 'ongoing', 'completed', 'cancelled'])}
      <button disabled={saving} className="btn-primary sm:col-span-2 lg:col-span-3">{saving ? 'Saving...' : 'Save changes'}</button>
    </form>
  );
}
