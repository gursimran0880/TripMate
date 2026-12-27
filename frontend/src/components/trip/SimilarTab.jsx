import toast from 'react-hot-toast';
import { useAsync } from '../../hooks/useAsync';
import { placeService, tripService } from '../../services/tripService';
import Card from '../Card';
import { DemoNote } from '../HotelCard';
import { Skeleton } from '../Loader';
import { RecommendationList } from '../Recommendations';

export default function SimilarTab({ trip }) {
  const { data, loading, reload } = useAsync(() => tripService.similar(trip.id), [trip.id, trip.itinerary_id]);

  const save = async (r) => {
    try {
      await placeService.create({ name: `${r.destination}, ${r.country}`, category: 'destination' });
      toast.success(`${r.destination} bookmarked`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}</div>;
  if (!data) return <button onClick={() => reload()} className="btn-ghost">Try again</button>;
  return (
    <Card>
      <h2 className="mb-3 font-semibold text-ink">If you like {trip.destination}</h2>
      {data.demo && <DemoNote>These are sample ideas, because the server has no Gemini key.</DemoNote>}
      <RecommendationList items={data.recommendations} currency={data.currency} onSave={save} />
    </Card>
  );
}
