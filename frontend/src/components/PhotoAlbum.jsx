import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { photoService } from '../services/photoService';
import PhotoGrid from './PhotoGrid';
import PhotoViewer, { TripSelect } from './PhotoViewer';

/**
 * One or more groups of photos, with viewing, notes, multi-select, move and delete.
 * The parent owns `photos` and says how to group them: groups = [{ key, header, photos }].
 */
export default function PhotoAlbum({ photos, setPhotos, groups, trips }) {
  const [openId, setOpenId] = useState(null);
  const [selected, setSelected] = useState(null); // Set of ids, or null when not selecting
  const ordered = groups.flatMap((g) => g.photos);
  const current = photos.find((p) => p.id === openId);

  const toggle = (id) =>
    setSelected((s) => {
      const next = new Set(s);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const move = async (ids, tripId) => {
    try {
      await photoService.move(ids, tripId);
      setPhotos((list) => list.map((p) => (ids.includes(p.id) ? { ...p, trip_id: tripId } : p)));
      setSelected(null);
      toast.success(tripId ? 'Moved to the trip' : 'Moved to unsorted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const remove = async (ids) => {
    if (!confirm(`Delete ${ids.length === 1 ? 'this photo' : `these ${ids.length} photos`}? This can't be undone.`)) return;
    try {
      await photoService.remove(ids);
      setPhotos((list) => list.filter((p) => !ids.includes(p.id)));
      setSelected(null);
      setOpenId(null);
      toast.success(ids.length === 1 ? 'Photo deleted' : `${ids.length} photos deleted`);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <>
      <div className="mb-4 flex min-h-11 flex-wrap items-center gap-2">
        <button onClick={() => setSelected(selected ? null : new Set())} className="btn-ghost">{selected ? 'Cancel' : 'Select'}</button>
        {selected && <span className="text-sm text-muted">{selected.size} selected</span>}
        {selected?.size > 0 && (
          <>
            <div className="w-44"><TripSelect trips={trips} placeholder="Move to..." onChange={(id) => move([...selected], id)} /></div>
            <button onClick={() => remove([...selected])} className="btn-ghost px-3 text-red-700" aria-label="Delete selected"><Trash2 className="h-4 w-4" /></button>
          </>
        )}
      </div>
      <div className="space-y-8">
        {groups.map((g) => (
          <section key={g.key}>
            {g.header}
            <PhotoGrid photos={g.photos} selected={selected} onToggle={toggle} onOpen={(p) => setOpenId(p.id)} />
          </section>
        ))}
      </div>
      {current && (
        <ViewerFor
          photo={current}
          photos={ordered}
          trips={trips}
          onSelect={(p) => setOpenId(p.id)}
          onClose={() => setOpenId(null)}
          onChange={(updated) => setPhotos((list) => list.map((p) => (p.id === updated.id ? updated : p)))}
          onMove={move}
          onDelete={remove}
        />
      )}
    </>
  );
}

// A fresh viewer per photo, so the note field always starts from that photo's own note.
const ViewerFor = (props) => <PhotoViewer key={props.photo.id} {...props} />;
