import { BedDouble } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import EmptyState from '../components/EmptyState';
import GlassCard from '../components/GlassCard';
import HotelCard, { DemoNote } from '../components/HotelCard';
import { Skeleton } from '../components/Loader';
import MapView from '../components/MapView';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import { hotelService } from '../services/hotelService';
import { placeService } from '../services/tripService';

export default function Hotels() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState(null); // hotel shown on the map

  const search = async (place) => {
    setLoading(true);
    try {
      setData(await hotelService.search({ lat: place.lat, lng: place.lng }));
      setFocus(null);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const save = async (hotel) => {
    try {
      await placeService.create({ name: hotel.name, address: hotel.address, lat: hotel.lat, lng: hotel.lng, category: 'hotels' });
      toast.success('Hotel bookmarked');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const markers = useMemo(
    () => (data?.hotels || []).map((h) => ({ ...h, title: h.name, subtitle: h.address, category: 'hotels' })),
    [data],
  );

  return (
    <>
      <PageHeader icon={BedDouble} title="Hotel Suggestions" subtitle="Hotels near any destination, closest first. Open Prices for live rates." />

      <GlassCard className="mb-6">
        <p className="label">Destination</p>
        <PlaceSearch onSelect={search} />
      </GlassCard>

      {data?.demo && <DemoNote>These are sample hotels, because the server has no Mapbox key.</DemoNote>}
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <div>
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36" />)}</div>
          ) : data?.hotels?.length ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {data.hotels.map((h) => (
                <HotelCard key={h.id} hotel={h} active={focus?.id === h.id} onSave={save} onShowOnMap={setFocus} />
              ))}
            </div>
          ) : (
            <EmptyState icon={BedDouble} title={data ? 'No hotels found here' : 'Search a destination'} message={data ? 'Try a nearby city.' : 'Type a city above to see hotels.'} />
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
