import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { formatDate } from '../lib/format';
import { photoService } from '../services/photoService';

// Full-screen photo with its diary note, trip, and previous / next.
export default function PhotoViewer({ photo, photos, trips, onSelect, onClose, onChange, onMove, onDelete }) {
  const [caption, setCaption] = useState(photo.caption);
  const [saving, setSaving] = useState(false);
  const dialog = useRef(null);
  const index = photos.findIndex((p) => p.id === photo.id);
  const go = (step) => photos[index + step] && onSelect(photos[index + step]);

  useEffect(() => {
    dialog.current.showModal(); // the browser then traps focus and handles Escape
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await photoService.caption(photo.id, caption.trim());
      onChange({ ...photo, caption: caption.trim() });
      toast.success('Note saved');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={dialog} onClose={onClose} aria-label="Photo" className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink-950 text-slate-200">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between p-2">
          <span className="px-2 text-sm text-slate-400">{photo.taken_at ? formatDate(photo.taken_at) : 'No date on this photo'}</span>
          <div>
            <button onClick={() => onDelete([photo.id])} className="p-3 text-slate-300 hover:text-red-400" aria-label="Delete photo"><Trash2 className="h-5 w-5" /></button>
            <button onClick={() => dialog.current.close()} className="p-3 text-slate-300 hover:text-white" aria-label="Close"><X className="h-5 w-5" /></button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1">
          <img src={photo.url} alt={photo.caption} className="h-full w-full object-contain" />
          {index > 0 && <button onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3" aria-label="Previous photo"><ChevronLeft className="h-5 w-5" /></button>}
          {index < photos.length - 1 && <button onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-3" aria-label="Next photo"><ChevronRight className="h-5 w-5" /></button>}
        </div>
        <form onSubmit={save} className="mx-auto grid w-full max-w-3xl gap-2 p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:grid-cols-[1fr_200px_auto]">
          <input value={caption} maxLength={1000} onChange={(e) => setCaption(e.target.value)} placeholder="Write a note about this moment..." className="input" aria-label="Diary note" />
          <TripSelect trips={trips} value={photo.trip_id} onChange={(id) => onMove([photo.id], id)} />
          <button disabled={saving || caption.trim() === photo.caption} className="btn-primary">Save note</button>
        </form>
      </div>
    </dialog>
  );
}

export function TripSelect({ trips, value, onChange, placeholder }) {
  return (
    <select value={placeholder ? '' : value || 'none'} onChange={(e) => onChange(e.target.value === 'none' ? null : e.target.value)} className="input" aria-label="Move to trip">
      {placeholder && <option value="" disabled className="bg-ink-900">{placeholder}</option>}
      <option value="none" className="bg-ink-900">Unsorted</option>
      {trips.map((t) => <option key={t.id} value={t.id} className="bg-ink-900">{t.destination} · {formatDate(t.start_date, { month: 'short', year: 'numeric' })}</option>)}
    </select>
  );
}
