import { BedDouble } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Card from '../components/Card';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { DemoNote } from '../components/HotelCard';
import HotelList, { HotelListSkeleton } from '../components/HotelList';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import { useAsync } from '../hooks/useAsync';
import { samePlace, useStartPlace } from '../lib/startPlace';
import { hotelService } from '../services/hotelService';
import { placeService } from '../services/tripService';

export default function Hotels() {
  const start = useStartPlace();
  const [chosen, setChosen] = useState(null);
  const place = chosen || start;
  const { data, loading, error, reload } = useAsync(
    async () => place && { place, ...(await hotelService.search({ lat: place.lat, lng: place.lng })) },
    [place?.lat, place?.lng],
    { toastOnError: false },
  );
  const current = samePlace(data?.place, place) ? data : null; // ignore the answer for an earlier place

  const save = async (hotel) => {
    try {
      await placeService.create({ name: hotel.name, address: hotel.address, lat: hotel.lat, lng: hotel.lng, category: 'hotels' });
      toast.success('Hotel bookmarked');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <PageHeader icon={BedDouble} title="Hotel Suggestions" subtitle="Hotels near any destination, closest first. Open Prices for live rates." />

      <Card className="mb-6">
        <p className="label">Destination</p>
        <PlaceSearch onSelect={setChosen} />
      </Card>

      {place && <h2 className="mb-4 font-semibold text-ink">Hotels near {place.name}</h2>}
      {current?.demo && <DemoNote>These are sample hotels, because the server has no Mapbox key.</DemoNote>}
      {error && !loading ? (
        <ErrorState message={error.message} onRetry={reload} />
      ) : !current ? (
        <HotelListSkeleton />
      ) : current.hotels.length ? (
        <HotelList key={`${place.lat},${place.lng}`} hotels={current.hotels} onSave={save} />
      ) : (
        <EmptyState icon={BedDouble} title="No hotels found here" message="Try a nearby city." />
      )}
    </>
  );
}
