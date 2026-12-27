import { Camera, Wand2 } from 'lucide-react';
import { useMemo } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import Loader from '../components/Loader';
import PageHeader from '../components/PageHeader';
import PhotoAlbum from '../components/PhotoAlbum';
import PhotoUploader from '../components/PhotoUploader';
import { useAsync } from '../hooks/useAsync';
import { formatDate } from '../lib/format';
import { photoService } from '../services/photoService';
import { tripService } from '../services/tripService';

// Every photo, grouped by trip (newest trip first), with unsorted ones on top.
export default function PhotoDiary() {
  const photos = useAsync(() => photoService.list(), []);
  const trips = useAsync(() => tripService.list(), []);

  const groups = useMemo(() => {
    const byTrip = {};
    for (const p of photos.data || []) (byTrip[p.trip_id || 'none'] ||= []).push(p);
    const newestFirst = [...(trips.data || [])].sort((a, b) => b.start_date.localeCompare(a.start_date));
    return [
      { key: 'none', photos: byTrip.none, header: <h2 className="mb-3 font-semibold text-ink">Unsorted <span className="text-sm font-normal text-muted">· {byTrip.none?.length}</span></h2> },
      ...newestFirst.map((t) => ({
        key: t.id,
        photos: byTrip[t.id],
        header: (
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h2 className="min-w-0 truncate font-semibold text-ink">
              {t.destination} <span className="text-sm font-normal text-muted">· {formatDate(t.start_date)} · {byTrip[t.id]?.length}</span>
            </h2>
            <Link to={`/trips/${t.id}?tab=photos`} className="shrink-0 text-sm text-leaf-700 hover:underline">Open trip</Link>
          </div>
        ),
      })),
    ].filter((g) => g.photos);
  }, [photos.data, trips.data]);

  const autoSort = async () => {
    try {
      const count = await photoService.autoSort();
      toast.success(count ? `${count} sorted into trips` : 'No photo dates match your trips');
      if (count) photos.reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const hasUnsorted = photos.data?.some((p) => !p.trip_id);
  return (
    <>
      <PageHeader
        icon={Camera}
        title="Photo Diary"
        subtitle="Add photos and they're sorted into your trips by the date they were taken"
        actions={
          <>
            {hasUnsorted && <button onClick={autoSort} className="btn-ghost"><Wand2 className="h-4 w-4" /> Sort by date</button>}
            <PhotoUploader onUploaded={(added) => photos.setData((list) => [...(list || []), ...added])} />
          </>
        }
      />
      {(photos.loading && !photos.data) || trips.loading ? (
        <Loader />
      ) : photos.error ? (
        <ErrorState message={photos.error.message} onRetry={photos.reload} />
      ) : photos.data?.length ? (
        <PhotoAlbum photos={photos.data} setPhotos={photos.setData} groups={groups} trips={trips.data || []} />
      ) : (
        <EmptyState icon={Camera} title="No photos yet" message="Pick photos from your phone or computer. Ones without a date go to Unsorted, and you can move any photo to another trip." />
      )}
    </>
  );
}
