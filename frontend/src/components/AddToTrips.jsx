import { CalendarPlus } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { DEFAULT_CHECKLIST } from '../data/sample';
import { addDays, today } from '../lib/dates';
import { uid } from '../lib/format';
import { tripService } from '../services/tripService';

// Turns a saved itinerary into a trip with dates, then opens it.
export default function AddToTrips({ itinerary }) {
  const [startDate, setStartDate] = useState(itinerary.plan?.startDate >= today() ? itinerary.plan.startDate : '');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  const add = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const trip = await tripService.create({
        destination: itinerary.destination,
        start_date: startDate,
        end_date: addDays(startDate, Number(itinerary.days) - 1),
        itinerary_id: itinerary.id,
        budget: Number(itinerary.budget),
        currency: itinerary.currency,
        checklist: DEFAULT_CHECKLIST.map((text) => ({ id: uid(), text, done: false })),
      });
      toast.success('Trip added!');
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      toast.error(err.message);
      setSaving(false);
    }
  };

  return (
    <form onSubmit={add} className="flex flex-wrap items-center gap-2">
      <label className="text-sm text-body" htmlFor="trip-start">Starts on</label>
      <input id="trip-start" type="date" required min={today()} value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input w-auto" />
      <button disabled={saving} className="btn-primary"><CalendarPlus className="h-4 w-4" /> {saving ? 'Adding...' : 'Add to my trips'}</button>
    </form>
  );
}
