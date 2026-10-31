import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ItineraryDetail } from '../components/ItineraryCard';
import Loader from '../components/Loader';
import TravelTips from '../components/TravelTips';
import { useAsync } from '../hooks/useAsync';
import { itineraryService } from '../services/itineraryService';

// Read-only view of a saved itinerary
export default function ItineraryView() {
  const { id } = useParams();
  const { data, loading } = useAsync(() => itineraryService.get(id), [id]);

  if (loading) return <Loader />;
  if (!data) return <p className="text-slate-400">Itinerary not found.</p>;

  return (
    <>
      <Link to="/trips" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to saved trips
      </Link>
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <ItineraryDetail plan={data.plan} />
        <div className="space-y-6">
          <TravelTips destination={data.destination} />
        </div>
      </div>
    </>
  );
}
