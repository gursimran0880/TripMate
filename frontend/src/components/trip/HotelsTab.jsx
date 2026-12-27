import { BedDouble } from 'lucide-react';
import { useAsync } from '../../hooks/useAsync';
import { tripService } from '../../services/tripService';
import EmptyState from '../EmptyState';
import { DemoNote } from '../HotelCard';
import HotelList, { HotelListSkeleton } from '../HotelList';

export default function HotelsTab({ trip, onPatch }) {
  const { data, loading } = useAsync(() => tripService.hotels(trip.id), [trip.id]);

  const choose = (hotel) => {
    const { id, name, address, lat, lng } = hotel || {};
    onPatch({ stay: hotel ? { id, name, address, lat, lng } : null });
  };

  if (loading) return <HotelListSkeleton />;
  if (!data?.hotels.length) return <EmptyState icon={BedDouble} title="No hotels found" message="Try a more specific destination, such as a city name." />;

  return (
    <>
      {data.demo && <DemoNote>These are sample hotels, because the server has no Mapbox key.</DemoNote>}
      {trip.stay && <p className="mb-4 text-sm text-body">Staying at <span className="font-semibold text-ink">{trip.stay.name}</span></p>}
      <HotelList hotels={data.hotels} chosenId={trip.stay?.id} onChoose={choose} />
    </>
  );
}
