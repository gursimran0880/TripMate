import { AnimatePresence, motion } from 'framer-motion';
import { AiPlan, Check, Map, RotateCcw, Save, Wand } from '../icons';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AddToTrips from '../components/AddToTrips';
import Card from '../components/Card';
import { ItineraryDetail } from '../components/ItineraryCard';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import { CURRENCIES, TRAVEL_STYLES } from '../data/sample';
import { today, tripLength } from '../lib/dates';
import { completePlace } from '../lib/placeText';
import { itineraryService } from '../services/itineraryService';
import { mapService } from '../services/mapService';
import { tripService } from '../services/tripService';
import { weatherService } from '../services/weatherService';
import { useAuthStore, useHomeCurrency } from '../store/authStore';

const EMPTY_FORM = { origin: '', destination: '', startDate: '', days: '', budget: '', currency: '', travelStyle: '', travelers: '', interests: '' };

// The AI plans around the weather, but a plan without it is better than no plan.
function weatherOrNothing({ destination, startDate, days }) {
  const tooSlow = new Promise((resolve) => setTimeout(resolve, 6000));
  return Promise.race([weatherService.forTrip(destination, startDate, Number(days)), tooSlow]).catch(() => undefined);
}

// The full name of a typed place, or null if it is unclear. Names picked from the list have a comma and are complete.
async function fullPlace(text) {
  if (text.includes(',')) return text;
  const suggestions = await mapService.search(text, { destinationsOnly: true }).catch(() => []);
  return completePlace(text, suggestions);
}

// Opening the planner for another trip or place, or from the menu, starts with a fresh form
export default function PlannerPage() {
  const [params] = useSearchParams();
  return <Planner key={params.toString()} params={params} />;
}

function Planner({ params }) {
  const navigate = useNavigate();
  const tripId = params.get('trip'); // set when planning for a trip that already exists
  const homeCurrency = useHomeCurrency();
  const homeStyle = useAuthStore((s) => s.profile?.travel_style) || 'Adventure';
  const [choices, setForm] = useState({ ...EMPTY_FORM, destination: params.get('destination') || '' });
  // Until something else is picked, use the currency and style from the profile
  const form = { ...choices, currency: choices.currency || homeCurrency, travelStyle: choices.travelStyle || homeStyle };
  const [plan, setPlan] = useState(null);
  const [planned, setPlanned] = useState(null); // what the plan was made from, as the form can change afterwards
  const [saved, setSaved] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | generating | saving

  useEffect(() => {
    if (!tripId) return;
    tripService
      .get(tripId)
      .then((trip) =>
        setForm((f) => ({
          ...f,
          destination: trip.destination,
          startDate: trip.start_date,
          days: Math.min(tripLength(trip), 14),
          budget: Number(trip.budget) || f.budget,
          currency: trip.currency,
        })),
      )
      .catch((err) => toast.error(err.message));
  }, [tripId]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const update = (key) => (e) => set(key, e.target.value);

  const generate = async (e) => {
    e.preventDefault();
    setStatus('generating');
    try {
      const [origin, destination] = await Promise.all([fullPlace(form.origin), fullPlace(form.destination)]);
      if (!origin || !destination) {
        toast.error(`"${origin ? form.destination : form.origin}" looks unfinished. Pick the place from the list.`);
        return;
      }
      const input = { ...form, origin, destination };
      setForm((f) => ({ ...f, origin, destination }));
      setPlan(null);
      setSaved(null);
      setPlanned(input);
      const { plan: result, demo } = await itineraryService.generate({ ...input, weather: await weatherOrNothing(input) });
      setPlan(result);
      toast.success(demo ? 'Showing a demo plan (no Gemini key on the server)' : 'Your itinerary is ready');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setStatus('idle');
    }
  };

  const save = async () => {
    setStatus('saving');
    try {
      const itinerary = await itineraryService.save(planned, plan);
      if (tripId) {
        await tripService.update(tripId, { itinerary_id: itinerary.id });
        toast.success('Plan added to your trip');
        return navigate(`/trips/${tripId}`);
      }
      setSaved(itinerary);
      setForm(EMPTY_FORM); // ready for the next trip
      toast.success('Itinerary saved');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setStatus('idle');
    }
  };

  // Clears the form and the plan
  const startOver = () => {
    if (plan && !saved && !confirm('Start a new plan? This one is not saved.')) return;
    setForm(EMPTY_FORM);
    setPlan(null);
    setSaved(null);
    if (params.size) navigate('/planner', { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <PageHeader icon={AiPlan} title="AI Itinerary Planner" subtitle="Tell us the basics. You get the route, hotels, weather and a day-by-day plan in one place." />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* ---------- Form ---------- */}
        <Card className="h-fit lg:sticky lg:top-8">
          <form onSubmit={generate} autoComplete="off" className="space-y-4">
            <div>
              <label className="label" htmlFor="origin">Starting from</label>
              <PlaceSearch id="origin" required minLength={2} maxLength={100} destinationsOnly value={form.origin} onChange={(origin) => set('origin', origin)} placeholder="e.g. Delhi, India" />
            </div>
            <div>
              <label className="label" htmlFor="destination">Destination</label>
              <PlaceSearch id="destination" required maxLength={100} destinationsOnly value={form.destination} onChange={(destination) => set('destination', destination)} placeholder="e.g. Lisbon, Portugal" />
            </div>
            <div>
              <label className="label" htmlFor="start-date">Leaving on</label>
              <input id="start-date" type="date" required min={tripId ? undefined : today()} value={form.startDate} onChange={update('startDate')} className="input" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label" htmlFor="days">Days, with travel</label>
                <input id="days" type="number" min="1" max="14" required placeholder="e.g. 4" value={form.days} onChange={update('days')} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="travelers">Travellers</label>
                <input id="travelers" type="number" min="1" max="20" required placeholder="e.g. 2" value={form.travelers} onChange={update('travelers')} className="input" />
              </div>
            </div>
            <div className="grid grid-cols-[1fr_100px] gap-3">
              <div>
                <label className="label" htmlFor="budget">Total budget</label>
                <input id="budget" type="number" min="1" step="any" required placeholder="e.g. 20000" value={form.budget} onChange={update('budget')} className="input" />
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
                    onClick={() => set('travelStyle', s.value)}
                    className={`rounded-xl border p-2.5 text-left text-sm transition ${
                      form.travelStyle === s.value ? 'picked border-ocean-600 bg-ocean-50 text-ocean-800' : 'border-line bg-mist text-body hover:bg-ocean-50'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 font-medium"><s.icon className="h-4.5 w-4.5 shrink-0 text-ocean-600" /> {s.value}</span>
                    <span className="block text-xs text-muted">{s.hint}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="interests">Interests (optional)</label>
              <input id="interests" maxLength={300} value={form.interests} onChange={update('interests')} placeholder="street food, museums, hiking..." className="input" />
            </div>

            <button disabled={status === 'generating'} className="btn-primary w-full py-3">
              <Wand className="h-4 w-4" /> {status === 'generating' ? 'Planning your trip...' : 'Generate itinerary'}
            </button>
          </form>
        </Card>

        {/* ---------- Result ---------- */}
        <div>
          <AnimatePresence mode="wait">
            {status === 'generating' && (
              <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="card rounded-2xl">
                <Loader label="Building your trip. This usually takes 20 to 50 seconds, or longer if it has to be reworked to fit your budget." />
              </motion.div>
            )}
            {!plan && status !== 'generating' && (
              <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card grid h-full min-h-80 place-items-center rounded-2xl p-8 text-center">
                <div>
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-ocean-50 text-ocean-600"><Map className="h-7 w-7" /></span>
                  <p className="mt-3 font-semibold text-ink">Your itinerary will appear here</p>
                  <p className="mt-1 text-sm text-muted">Fill in the form and hit generate.</p>
                </div>
              </motion.div>
            )}
            {plan && (
              <motion.div key="plan" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="card mb-4 flex flex-wrap items-center gap-3 rounded-2xl p-4">
                  {!saved ? (
                    <button onClick={save} disabled={status === 'saving'} className="btn-primary">
                      <Save className="h-4 w-4" /> {status === 'saving' ? 'Saving...' : tripId ? 'Add to my trip' : 'Save itinerary'}
                    </button>
                  ) : (
                    <>
                      <span className="flex items-center gap-1.5 text-sm font-medium text-ocean-700"><Check className="h-4 w-4" /> Saved</span>
                      <AddToTrips itinerary={saved} />
                    </>
                  )}
                  <button onClick={startOver} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Plan another trip</button>
                </div>
                <ItineraryDetail plan={plan} destination={planned.destination} travelers={planned.travelers} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
