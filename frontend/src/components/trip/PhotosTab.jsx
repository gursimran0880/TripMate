import { Camera } from 'lucide-react';
import { useMemo } from 'react';
import { useAsync } from '../../hooks/useAsync';
import { formatDate } from '../../lib/format';
import { photoService } from '../../services/photoService';
import { tripService } from '../../services/tripService';
import EmptyState from '../EmptyState';
import Loader from '../Loader';
import PhotoAlbum from '../PhotoAlbum';
import PhotoUploader from '../PhotoUploader';

// This trip's photos, day by day.
export default function PhotosTab({ trip }) {
  const photos = useAsync(() => photoService.list(trip.id), [trip.id]);
  const trips = useAsync(() => tripService.list(), []);
  const here = useMemo(() => (photos.data || []).filter((p) => p.trip_id === trip.id), [photos.data, trip.id]);

  const groups = useMemo(() => {
    const byDay = {};
    for (const p of here) (byDay[p.taken_at?.slice(0, 10) || ''] ||= []).push(p);
    return Object.keys(byDay)
      .sort((a, b) => (a || '9999').localeCompare(b || '9999')) // undated last
      .map((day) => ({
        key: day || 'undated',
        photos: byDay[day],
        header: <h3 className="mb-3 text-sm font-semibold text-white">{day ? formatDate(day, { weekday: 'long', month: 'long', day: 'numeric' }) : 'No date'}</h3>,
      }));
  }, [here]);

  if (photos.loading) return <Loader />;
  return (
    <>
      <div className="mb-4"><PhotoUploader tripId={trip.id} onUploaded={(added) => photos.setData((list) => [...(list || []), ...added])} /></div>
      {here.length ? (
        <PhotoAlbum photos={here} setPhotos={photos.setData} groups={groups} trips={trips.data || []} />
      ) : (
        <EmptyState icon={Camera} title="No photos from this trip yet" message="Photos you add here go straight into this trip." />
      )}
    </>
  );
}
