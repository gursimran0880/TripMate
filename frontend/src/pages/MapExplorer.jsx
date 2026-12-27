import { BedDouble, Bike, Bookmark, Car, ChevronLeft, ChevronRight, Footprints, Landmark, LocateFixed, Navigation, UtensilsCrossed } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import MapView from '../components/MapView';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import RouteCard from '../components/RouteCard';
import { mapService } from '../services/mapService';
import { placeService } from '../services/tripService';

const CATEGORIES = [
  { key: 'attractions', label: 'Attractions', icon: Landmark },
  { key: 'restaurants', label: 'Restaurants', icon: UtensilsCrossed },
  { key: 'hotels', label: 'Hotels', icon: BedDouble },
];
const PROFILES = [
  { key: 'driving-traffic', label: 'Drive', icon: Car },
  { key: 'walking', label: 'Walk', icon: Footprints },
  { key: 'cycling', label: 'Cycle', icon: Bike },
];

export default function MapExplorer() {
  const [center, setCenter] = useState(null);
  const [destination, setDestination] = useState(null);
  const [active, setActive] = useState(['attractions']);
  const [places, setPlaces] = useState({}); // { attractions: [...], hotels: [...] }

  // Routing state
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [profile, setProfile] = useState('driving-traffic');
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [routing, setRouting] = useState(false);
  const [step, setStep] = useState(0); // current navigation step
  const [pickMode, setPickMode] = useState(null); // 'from' | 'to' | null

  // Load POIs for each active category whenever the destination changes
  useEffect(() => {
    if (!center) return;
    active.forEach(async (category) => {
      try {
        const list = await mapService.places({ ...center, category });
        setPlaces((p) => ({ ...p, [category]: list }));
      } catch (err) {
        toast.error(err.message);
      }
    });
  }, [center, active]);

  const toggleCategory = (key) =>
    setActive((a) => (a.includes(key) ? a.filter((k) => k !== key) : [...a, key]));

  const selectDestination = (place) => {
    setDestination(place);
    setCenter({ lng: place.lng, lat: place.lat });
    setPlaces({});
  };

  // Use the browser GPS as the route start
  const useMyLocation = () => {
    if (!navigator.geolocation) return toast.error('Geolocation not supported');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFrom({ name: 'My location', lng: pos.coords.longitude, lat: pos.coords.latitude });
        toast.success('Start set to your location');
      },
      () => toast.error('Location permission denied'),
    );
  };

  const getRoutes = async () => {
    if (!from || !to) return toast.error('Choose a start and end point');
    setRouting(true);
    try {
      const result = await mapService.directions(from, to, profile);
      setRoutes(result);
      setSelectedRoute(result.find((r) => r.isFastest)?.id ?? 0);
      setStep(0);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setRouting(false);
    }
  };

  const bookmark = async (place, category = 'destination') => {
    try {
      await placeService.create({ name: place.name, address: place.fullName || place.address, lat: place.lat, lng: place.lng, category });
      toast.success(`${place.name} bookmarked`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  // Clicking the map sets the start/end point when "pick on map" is active
  const onMapClick = ({ lng, lat }) => {
    if (!pickMode) return;
    const point = { name: `Pinned (${lat.toFixed(3)}, ${lng.toFixed(3)})`, lng, lat };
    if (pickMode === 'from') setFrom(point);
    else setTo(point);
    setPickMode(null);
  };

  // Build marker list for the map (memoized so markers don't flicker on every render)
  const markers = useMemo(() => {
    const list = active.flatMap((c) =>
      (places[c] || []).map((p) => ({ ...p, title: p.name, subtitle: p.address, category: c })),
    );
    if (from) list.push({ id: 'from', ...from, title: 'Start', subtitle: from.name, category: 'start' });
    if (to) list.push({ id: 'to', ...to, title: 'Destination', subtitle: to.name, category: 'end' });
    return list;
  }, [places, active, from, to]);

  const route = routes.find((r) => r.id === selectedRoute);

  return (
    <>
      <PageHeader icon={Navigation} title="Map Explorer" subtitle="Find places to stay, eat and see, then get routes between them." />

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          {/* -------- Explore -------- */}
          <Card>
            <p className="label">Explore a destination</p>
            <PlaceSearch onSelect={selectDestination} />
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => toggleCategory(key)}
                  className={`chip transition ${active.includes(key) ? 'border-leaf-600 bg-leaf-50 text-leaf-800' : ''}`}
                >
                  <Icon className="h-3.5 w-3.5" /> {label}
                </button>
              ))}
            </div>
            {destination && (
              <button onClick={() => bookmark(destination)} className="btn-ghost mt-3 w-full text-xs">
                <Bookmark className="h-3.5 w-3.5" /> Bookmark {destination.name}
              </button>
            )}
          </Card>

          {/* -------- Routes -------- */}
          <Card>
            <p className="label">Route planner</p>
            <div className="space-y-2">
              <PlaceSearch placeholder="Start point" onSelect={setFrom} />
              <div className="flex gap-2">
                <button onClick={useMyLocation} className="btn-ghost flex-1 px-2 text-xs"><LocateFixed className="h-3.5 w-3.5" /> My location</button>
                <button onClick={() => setPickMode('from')} className={`btn-ghost flex-1 px-2 text-xs ${pickMode === 'from' ? 'picked' : ''}`}>Pick start on map</button>
              </div>
              <PlaceSearch placeholder="Destination" onSelect={setTo} />
              <button onClick={() => setPickMode('to')} className={`btn-ghost w-full text-xs ${pickMode === 'to' ? 'picked' : ''}`}>Pick destination on map</button>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {PROFILES.map((p) => (
                <button key={p.key} onClick={() => setProfile(p.key)} className={`chip justify-center py-1.5 ${profile === p.key ? 'border-leaf-600 bg-leaf-50 text-leaf-800' : ''}`}>
                  <p.icon className="h-3.5 w-3.5" /> {p.label}
                </button>
              ))}
            </div>
            <button onClick={getRoutes} disabled={routing} className="btn-primary mt-3 w-full"><Navigation className="h-4 w-4" /> {routing ? 'Finding routes...' : 'Get routes'}</button>

            {routes.length > 0 && (
              <div className="mt-4 space-y-2">
                {routes.map((r) => (
                  <RouteCard key={r.id} route={r} selected={r.id === selectedRoute} onSelect={(id) => { setSelectedRoute(id); setStep(0); }} />
                ))}
              </div>
            )}
          </Card>

          {/* -------- Turn-by-turn navigation panel -------- */}
          {route && (
            <Card>
              <div className="flex items-center justify-between">
                <p className="label mb-0">Navigation</p>
                <span className="chip">Step {step + 1}/{route.steps.length}</span>
              </div>
              <p className="mt-3 text-lg font-semibold text-ink">{route.steps[step]?.instruction}</p>
              <p className="text-sm text-muted">for {route.steps[step]?.distanceM} m</p>
              <div className="mt-3 flex gap-2">
                <button disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="btn-ghost flex-1"><ChevronLeft className="h-4 w-4" /> Prev</button>
                <button disabled={step >= route.steps.length - 1} onClick={() => setStep((s) => s + 1)} className="btn-primary flex-1">Next <ChevronRight className="h-4 w-4" /></button>
              </div>
              <ol className="mt-4 max-h-56 space-y-1 overflow-y-auto text-sm">
                {route.steps.map((s, i) => (
                  <li key={i}>
                    <button onClick={() => setStep(i)} className={`w-full rounded-lg px-2 py-1.5 text-left ${i === step ? 'bg-leaf-100 text-leaf-800' : 'text-muted hover:bg-mist'}`}>
                      {i + 1}. {s.instruction}
                    </button>
                  </li>
                ))}
              </ol>
            </Card>
          )}
        </div>

        <div className="relative">
          {pickMode && (
            <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full bg-leaf-700 px-4 py-1.5 text-sm text-white shadow-lg">
              Click the map to set the {pickMode === 'from' ? 'start' : 'destination'}
            </div>
          )}
          <MapView
            center={center}
            markers={markers}
            routes={routes}
            selectedRouteId={selectedRoute}
            onMapClick={onMapClick}
            className="h-[60dvh] xl:sticky xl:top-8 xl:h-[calc(100dvh-4rem)]"
          />
        </div>
      </div>
    </>
  );
}
