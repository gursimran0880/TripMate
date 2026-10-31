import { BedDouble } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';
import GlassCard from '../components/GlassCard';
import HotelCard from '../components/HotelCard';
import { Skeleton } from '../components/Loader';
import MapView from '../components/MapView';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import { hotelService } from '../services/hotelService';
import { placeService } from '../services/tripService';

export default function Hotels() {
  const [place, setPlace] = useState(null);
  const [filters, setFilters] = useState({ maxPrice: 250, minRating: 0 });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState(null); // hotel shown on the map

  const search = async (target = place, f = filters) => {
    if (!target) return toast.error('Choose a destination first');
    setLoading(true);
    try {
      setData(
        await hotelService.search({
          lat: target.lat,
          lng: target.lng,
          maxPrice: f.maxPrice,
          minRating: f.minRating || undefined,
        }),
      );
      setFocus(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const save = async (hotel) => {
    try {
      await placeService.create({ name: hotel.name, address: hotel.address, lat: hotel.lat, lng: hotel.lng, category: 'hotels', image_url: hotel.image });
      toast.success('Hotel bookmarked');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const markers = useMemo(
    () => (data?.hotels || []).map((h) => ({ ...h, title: h.name, subtitle: `$${h.pricePerNight}/night · ★ ${h.rating}`, category: 'hotels' })),
    [data],
  );

  return (
    <>
      <PageHeader icon={BedDouble} title="Hotel Suggestions" subtitle="Real hotels near your destination. Prices are estimates for budgeting." />

      <GlassCard className="mb-6">
        <div className="grid gap-4 md:grid-cols-[1fr_200px_160px_auto] md:items-end">
          <div>
            <p className="label">Destination</p>
            <PlaceSearch
              onSelect={(p) => {
                setPlace(p);
                search(p);
              }}
            />
          </div>
          <div>
            <label className="label" htmlFor="price">Max price / night: ${filters.maxPrice}</label>
            <input id="price" type="range" min="20" max="500" step="10" value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: Number(e.target.value) })} className="w-full accent-violet-500" />
          </div>
          <div>
            <label className="label" htmlFor="rating">Min rating</label>
            <select id="rating" value={filters.minRating} onChange={(e) => setFilters({ ...filters, minRating: Number(e.target.value) })} className="input">
              {[0, 3.5, 4, 4.5].map((r) => <option key={r} value={r} className="bg-ink-900">{r ? `${r}+ ★` : 'Any'}</option>)}
            </select>
          </div>
          <button onClick={() => search()} className="btn-primary">Apply</button>
        </div>
      </GlassCard>

      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-72" />)}</div>
          ) : data?.hotels?.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.hotels.map((h, i) => (
                <HotelCard key={h.id} hotel={h} index={i} active={focus?.id === h.id} onSave={save} onShowOnMap={setFocus} />
              ))}
            </div>
          ) : (
            <EmptyState icon={BedDouble} title={data ? 'No hotels match your filters' : 'Search a destination'} message={data ? 'Try a higher budget or lower rating.' : 'Type a city above to see hotels.'} />
          )}
        </div>
        <MapView
          center={focus ? { lng: focus.lng, lat: focus.lat } : data?.center}
          zoom={focus ? 15 : 12}
          markers={markers}
          className="h-[50dvh] xl:sticky xl:top-24 xl:h-[calc(100dvh-8rem)]"
        />
      </div>
    </>
  );
}
