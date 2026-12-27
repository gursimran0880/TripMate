import { ImagePlus } from 'lucide-react';
import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { photoService } from '../services/photoService';

// "Add photos" button: opens the phone's photo picker or the computer's file window.
export default function PhotoUploader({ tripId, onUploaded }) {
  const input = useRef(null);
  const [progress, setProgress] = useState(null); // { done, total } while uploading

  const upload = async (e) => {
    const files = [...e.target.files];
    e.target.value = ''; // so picking the same photo again still triggers a change
    if (!files.length) return;
    setProgress({ done: 0, total: files.length });
    const { photos, failed } = await photoService.upload(files, { tripId, onProgress: (done) => setProgress({ done, total: files.length }) });
    setProgress(null);
    if (photos.length) {
      const unsorted = photos.filter((p) => !p.trip_id).length;
      toast.success(`${photos.length} photo${photos.length === 1 ? '' : 's'} added${unsorted ? `, ${unsorted} not matched to a trip` : ''}`);
      onUploaded(photos);
    }
    if (failed) toast.error(`${failed} photo${failed === 1 ? '' : 's'} couldn't be added. Try again, or save as JPEG first.`);
  };

  return (
    <>
      <input ref={input} type="file" accept="image/*" multiple onChange={upload} className="hidden" aria-label="Choose photos" />
      <button onClick={() => input.current.click()} disabled={!!progress} className="btn-primary">
        <ImagePlus className="h-4 w-4" /> {progress ? `Uploading ${progress.done}/${progress.total}` : 'Add photos'}
      </button>
    </>
  );
}
