import { BedDouble } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAsync } from '../../hooks/useAsync';
import { tripService } from '../../services/tripService';
import EmptyState from '../EmptyState';
import HotelCard, { DemoNote } from '../HotelCard';
import { Skeleton } from '../Loader';
import MapView from '../MapView';

export default function HotelsTab({ trip, onPatch }) {
  const { data, loading } = useAsync(() => tripService.hotels(trip.id), [trip.id]);
  const [focus, setFocus] = useState(null);

  const choose = (hotel) => {
    const { id, name, address, lat, lng } = hotel || {};
    onPatch({ stay: hotel ? { id, name, address, lat, lng } : null });
  };

  const markers = useMemo(
    () => (data?.hotels || []).map((h) => ({ ...h, title: h.name, subtitle: h.address, category: h.id === trip.stay?.id ? 'stay' : 'hotels' })),
    [data, trip.stay],
  );

  if (loading) return <div className="grid gap-4 sm:grid-cols-2">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-36" />)}</div>;
  if (!data?.hotels.length) return <EmptyState icon={BedDouble} title="No hotels found" message="Try a more specific destination, such as a city name." />;

  return (
    <>
      {data.demo && <DemoNote>These are sample hotels, because the server has no Mapbox key.</DemoNote>}
      {trip.stay && <p className="mb-4 text-sm text-slate-300">Staying at <span className="font-semibold text-white">{trip.stay.name}</span></p>}
      <div className="grid gap-6 xl:grid-cols-[1fr_420px]">
        <MapView
          center={focus ? { lng: focus.lng, lat: focus.lat } : data.center}
          zoom={focus ? 15 : 12}
          markers={markers}
          className="h-[35dvh] xl:sticky xl:top-24 xl:order-2 xl:h-[calc(100dvh-12rem)]"
        />
        <div className="grid h-fit gap-4 sm:grid-cols-2">
          {data.hotels.map((h) => (
            <HotelCard key={h.id} hotel={h} active={focus?.id === h.id} chosen={trip.stay?.id === h.id} onChoose={choose} onShowOnMap={setFocus} />
          ))}
        </div>
      </div>
    </>
  );
}
