import { BedDouble, Bike, Bookmark, Car, ChevronLeft, ChevronRight, Footprints, Fuel, Landmark, LocateFixed, Navigation, UtensilsCrossed } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import { Skeleton } from '../components/Loader';
import MapView from '../components/MapView';
import PageHeader from '../components/PageHeader';
import { PlaceFilters, PlaceList } from '../components/PlaceFinder';
import PlaceSearch from '../components/PlaceSearch';
import RouteCard from '../components/RouteCard';
import { useAsync } from '../hooks/useAsync';
import { filterPlaces, NO_FILTERS } from '../lib/placeFilters';
import { findMe, samePlace, useStartPlace } from '../lib/startPlace';
import { mapService } from '../services/mapService';
import { placeService } from '../services/tripService';

const CATEGORIES = [
  { key: 'attractions', label: 'Attractions', icon: Landmark },
  { key: 'restaurants', label: 'Restaurants', icon: UtensilsCrossed },
  { key: 'hotels', label: 'Hotels', icon: BedDouble },
  { key: 'fuel', label: 'Petrol pumps', icon: Fuel },
];
const SAVE_AS = { fuel: 'destination' }; // bookmarks have no category for petrol pumps
const PROFILES = [
  { key: 'driving-traffic', label: 'Drive', icon: Car },
  { key: 'walking', label: 'Walk', icon: Footprints },
  { key: 'cycling', label: 'Cycle', icon: Bike },
];

export default function MapExplorer() {
  const start = useStartPlace();
  const [destination, setDestination] = useState(null);
  const center = destination || start;
  const [category, setCategory] = useState('attractions');
  const [filters, setFilters] = useState(NO_FILTERS);
  const [estimate, setEstimate] = useState(null); // price level per place, with the list it was made for
  const [levelsLoading, setLevelsLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  // Routing state
  const [from, setFrom] = useState(null);
  const [to, setTo] = useState(null);
  const [profile, setProfile] = useState('driving-traffic');
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(0);
  const [routing, setRouting] = useState(false);
  const [step, setStep] = useState(0); // current navigation step
  const [pickMode, setPickMode] = useState(null); // 'from' | 'to' | null
  const routeCard = useRef(null);

  // One category at a time, so hotels and restaurants never cover each other
  const {
    data: found,
    loading,
    error,
    reload,
  } = useAsync(async () => center && { center, category, places: await mapService.places({ ...center, category }) }, [center?.lat, center?.lng, category], { toastOnError: false });
  const current = samePlace(found?.center, center) && found.category === category ? found.places : null;
  const hasBudget = category === 'hotels' || category === 'restaurants';
  const levels = current && estimate?.list === current ? estimate.levels : null;
  const shownFilters = useMemo(() => (levels ? filters : { ...filters, level: null }), [filters, levels]);
  const places = useMemo(() => filterPlaces(current || [], shownFilters, levels), [current, shownFilters, levels]);

  const showCategory = (key) => {
    setCategory(key);
    setFilters(NO_FILTERS);
    setSelectedId(null);
  };

  const selectDestination = (place) => {
    setDestination(place);
    setFilters(NO_FILTERS);
    setSelectedId(null);
  };

  // Prices are only estimated once someone asks for them, as each estimate uses the AI
  const changeFilters = async (next) => {
    setSelectedId(null);
    if (!next.level || levels) return setFilters(next);
    const list = current;
    setLevelsLoading(true);
    try {
      const estimated = await mapService.priceLevels(category, list);
      setEstimate({ list, levels: estimated }); // not used if another place or category was opened meanwhile
      setFilters((f) => ({ ...f, level: next.level }));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLevelsLoading(false);
    }
  };

  const routeTo = async (place) => {
    setTo({ name: place.name, lng: place.lng, lat: place.lat });
    if (!from) {
      const me = await findMe();
      if (me) setFrom({ ...me, name: 'My location' });
    }
    routeCard.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Use the browser GPS as the route start
  const useMyLocation = async () => {
    const me = await findMe();
    if (!me) return toast.error("Your location isn't available. Check that it is on and allowed for this site.");
    setFrom({ ...me, name: 'My location' });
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

  const bookmark = async (place, savedAs = 'destination') => {
    try {
      await placeService.create({ name: place.name, address: place.fullName || place.address, lat: place.lat, lng: place.lng, category: savedAs });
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
    const list = places.map((p) => ({ ...p, title: p.name, subtitle: p.address, category, size: p.id === selectedId ? undefined : 'small', open: p.id === selectedId }));
    if (from) list.push({ id: 'from', ...from, title: 'Start', subtitle: from.name, category: 'start' });
    if (to) list.push({ id: 'to', ...to, title: 'Destination', subtitle: to.name, category: 'end' });
    return list;
  }, [places, category, selectedId, from, to]);

  const selected = places.find((p) => p.id === selectedId);
  const route = routes.find((r) => r.id === selectedRoute);

  return (
    <>
      <PageHeader icon={Navigation} title="Map Explorer" subtitle="Find places to stay, eat, see and refuel, then get routes between them." />

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <div className="space-y-4">
          {/* -------- Explore -------- */}
          <Card>
            <p className="label">Explore a destination</p>
            <PlaceSearch onSelect={selectDestination} />
            {center && <p className="mt-2 text-sm text-body">Showing places near <span className="font-semibold text-ink">{center.name}</span></p>}
            <div className="mt-3 flex flex-wrap gap-2">
              {CATEGORIES.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => showCategory(key)}
                  aria-pressed={category === key}
                  className={`chip transition ${category === key ? 'border-leaf-600 bg-leaf-50 text-leaf-800' : ''}`}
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

            <div className="mt-4 space-y-4 border-t border-line pt-4">
              {error && !loading ? (
                <p className="text-sm text-body">{error.message} <button onClick={() => reload()} className="text-leaf-700 underline">Try again</button></p>
              ) : !current ? (
                <div className="space-y-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-14" />)}</div>
              ) : current.length === 0 ? (
                <p className="text-sm text-muted">Nothing found within 25 km. Try another place.</p>
              ) : (
                <>
                  <PlaceFilters places={current} filters={shownFilters} onChange={changeFilters} hasBudget={hasBudget} levels={levels} levelsLoading={levelsLoading} />
                  <PlaceList
                    places={places}
                    total={current.length}
                    levels={levels}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    onRoute={routeTo}
                    onSave={(p) => bookmark(p, SAVE_AS[category] || category)}
                    onClear={changeFilters}
                  />
                </>
              )}
            </div>
          </Card>

          {/* -------- Routes -------- */}
          <div ref={routeCard} className="scroll-mt-20" />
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
            {(from || to) && <p className="mt-3 text-sm text-body">From <span className="font-medium text-ink">{from?.name || '...'}</span> to <span className="font-medium text-ink">{to?.name || '...'}</span></p>}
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

        <div className="relative order-first xl:order-none">
          {pickMode && (
            <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2 rounded-full bg-leaf-700 px-4 py-1.5 text-sm text-white shadow-lg">
              Click the map to set the {pickMode === 'from' ? 'start' : 'destination'}
            </div>
          )}
          <MapView
            center={selected || center || undefined}
            zoom={selected ? 15 : 12}
            markers={markers}
            routes={routes}
            selectedRouteId={selectedRoute}
            onMapClick={onMapClick}
            onMarkerClick={(m) => places.some((p) => p.id === m.id) && setSelectedId(m.id)}
            className="h-[40dvh] xl:sticky xl:top-8 xl:h-[calc(100dvh-4rem)]"
          />
        </div>
      </div>
    </>
  );
}
