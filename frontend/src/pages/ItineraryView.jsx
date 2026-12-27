import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import AddToTrips from '../components/AddToTrips';
import ErrorState from '../components/ErrorState';
import { ItineraryDetail } from '../components/ItineraryCard';
import Loader from '../components/Loader';
import TravelTips from '../components/TravelTips';
import { useAsync } from '../hooks/useAsync';
import { itineraryService } from '../services/itineraryService';

// Read-only view of a saved itinerary
export default function ItineraryView() {
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(() => itineraryService.get(id), [id]);

  if (loading) return <Loader />;
  if (error && ![400, 404].includes(error.status)) return <ErrorState message={error.message} onRetry={reload} />;
  if (!data) return <p className="text-muted">Itinerary not found.</p>;

  return (
    <>
      <Link to="/trips?tab=itineraries" className="mb-4 inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Back to saved trips
      </Link>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <div className="card mb-4 rounded-2xl p-4"><AddToTrips itinerary={data} /></div>
          <ItineraryDetail plan={data.plan} destination={data.destination} travelers={data.travelers} />
        </div>
        <div className="space-y-6">
          <TravelTips destination={data.destination} />
        </div>
      </div>
    </>
  );
}
