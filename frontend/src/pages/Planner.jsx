import { AnimatePresence, motion } from 'framer-motion';
import { CalendarPlus, Map, Save, Sparkles, Wand2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Card from '../components/Card';
import { ItineraryDetail } from '../components/ItineraryCard';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import { CURRENCIES, DEFAULT_CHECKLIST, TRAVEL_STYLES } from '../data/sample';
import { addDays, tripLength } from '../lib/dates';
import { uid } from '../lib/format';
import { itineraryService } from '../services/itineraryService';
import { tripService } from '../services/tripService';

export default function Planner() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const tripId = params.get('trip'); // set when planning for a trip that already exists
  const [form, setForm] = useState({
    destination: params.get('destination') || '',
    days: 3,
    budget: 800,
    currency: 'USD',
    travelStyle: 'Adventure',
    travelers: 1,
    interests: '',
  });
  const [plan, setPlan] = useState(null);
  const [savedId, setSavedId] = useState(null);
  const [startDate, setStartDate] = useState('');
  const [status, setStatus] = useState('idle'); // idle | generating | saving

  useEffect(() => {
    if (!tripId) return;
    tripService
      .get(tripId)
      .then((trip) =>
        setForm((f) => ({
          ...f,
          destination: trip.destination,
          days: Math.min(tripLength(trip), 14),
          budget: Number(trip.budget) || f.budget,
          currency: trip.currency,
        })),
      )
      .catch((err) => toast.error(err.message));
  }, [tripId]);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const generate = async (e) => {
    e.preventDefault();
    setStatus('generating');
    setPlan(null);
    setSavedId(null);
    try {
      const { plan: result, demo } = await itineraryService.generate(form);
      setPlan(result);
      toast.success(demo ? 'Showing a demo plan (no Gemini key on the server)' : 'Your itinerary is ready ✨');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setStatus('idle');
    }
  };

  const save = async () => {
    setStatus('saving');
    try {
      const saved = await itineraryService.save(form, plan);
      if (tripId) {
        await tripService.update(tripId, { itinerary_id: saved.id });
        toast.success('Plan added to your trip');
        return navigate(`/trips/${tripId}`);
      }
      setSavedId(saved.id);
      toast.success('Itinerary saved');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setStatus('idle');
    }
  };

  // Turn the saved itinerary into a dated trip on the "Saved Trips" page.
  const addToTrips = async () => {
    if (!startDate) return toast.error('Pick a start date first');
    try {
      const trip = await tripService.create({
        destination: form.destination,
        start_date: startDate,
        end_date: addDays(startDate, Number(form.days) - 1),
        itinerary_id: savedId,
        budget: Number(form.budget),
        currency: form.currency,
        checklist: DEFAULT_CHECKLIST.map((text) => ({ id: uid(), text, done: false })),
      });
      toast.success('Trip added!');
      navigate(`/trips/${trip.id}`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader icon={Sparkles} title="AI Itinerary Planner" subtitle="Tell us the basics. Gemini builds a day-by-day plan within your budget." />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* ---------- Form ---------- */}
        <Card className="h-fit lg:sticky lg:top-8">
          <form onSubmit={generate} className="space-y-4">
            <div>
              <label className="label" htmlFor="destination">Destination</label>
              <PlaceSearch id="destination" required maxLength={100} destinationsOnly value={form.destination} onChange={(destination) => setForm((f) => ({ ...f, destination }))} placeholder="e.g. Lisbon, Portugal" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="days">Days</label>
                <input id="days" type="number" min="1" max="14" required value={form.days} onChange={update('days')} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="travelers">Travellers</label>
                <input id="travelers" type="number" min="1" max="20" value={form.travelers} onChange={update('travelers')} className="input" />
              </div>
            </div>
            <div className="grid grid-cols-[1fr_100px] gap-3">
              <div>
                <label className="label" htmlFor="budget">Total budget</label>
                <input id="budget" type="number" min="1" required value={form.budget} onChange={update('budget')} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="currency">Currency</label>
                <select id="currency" value={form.currency} onChange={update('currency')} className="input">
                  {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <span className="label">Travel style</span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2">
                {TRAVEL_STYLES.map((s) => (
                  <button
                    type="button"
                    key={s.value}
                    onClick={() => setForm({ ...form, travelStyle: s.value })}
                    className={`rounded-xl border p-2.5 text-left text-sm transition ${
                      form.travelStyle === s.value ? 'picked border-leaf-600 bg-leaf-50 text-leaf-800' : 'border-line bg-mist text-body hover:bg-leaf-50'
                    }`}
                  >
                    <span className="mr-1">{s.emoji}</span> {s.value}
                    <span className="block text-xs text-muted">{s.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="interests">Interests (optional)</label>
              <input id="interests" value={form.interests} onChange={update('interests')} placeholder="street food, museums, hiking..." className="input" />
            </div>

            <button disabled={status === 'generating'} className="btn-primary w-full py-3">
              <Wand2 className="h-4 w-4" /> {status === 'generating' ? 'Planning your trip...' : 'Generate itinerary'}
            </button>
          </form>
        </Card>

        {/* ---------- Result ---------- */}
        <div>
          <AnimatePresence mode="wait">
            {status === 'generating' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card rounded-2xl">
                <Loader label="Gemini is crafting your perfect trip... (10-20s)" />
              </motion.div>
            )}
            {!plan && status !== 'generating' && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card grid h-full min-h-80 place-items-center rounded-2xl p-8 text-center">
                <div>
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-leaf-50 text-leaf-600"><Map className="h-7 w-7" /></span>
                  <p className="mt-3 font-semibold text-ink">Your itinerary will appear here</p>
                  <p className="mt-1 text-sm text-muted">Fill in the form and hit generate.</p>
                </div>
              </motion.div>
            )}
            {plan && (
              <motion.div key="plan" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="card mb-4 flex flex-wrap items-center gap-3 rounded-2xl p-4">
                  {!savedId ? (
                    <button onClick={save} disabled={status === 'saving'} className="btn-primary">
                      <Save className="h-4 w-4" /> {status === 'saving' ? 'Saving...' : tripId ? 'Add to my trip' : 'Save itinerary'}
                    </button>
                  ) : (
                    <>
                      <span className="text-sm text-leaf-700">✓ Saved</span>
                      <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="input w-auto" aria-label="Trip start date" />
                      <button onClick={addToTrips} className="btn-ghost"><CalendarPlus className="h-4 w-4" /> Add to my trips</button>
                    </>
                  )}
                </div>
                <ItineraryDetail plan={plan} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
