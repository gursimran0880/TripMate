import { Check } from 'lucide-react';

// Square thumbnails. In select mode a tap picks the photo instead of opening it.
export default function PhotoGrid({ photos, selected, onOpen, onToggle }) {
  return (
    <ul className="grid grid-cols-3 gap-1.5 sm:grid-cols-4 sm:gap-2 xl:grid-cols-6">
      {photos.map((p) => {
        const picked = selected?.has(p.id);
        return (
          <li key={p.id}>
            <button
              onClick={() => (selected ? onToggle(p.id) : onOpen(p))}
              aria-pressed={selected ? picked : undefined}
              aria-label={p.caption || 'Photo'}
              className={`relative block aspect-square w-full overflow-hidden rounded-lg bg-mist ${picked ? 'ring-2 ring-leaf-600 ring-offset-2' : ''}`}
            >
              <img src={p.thumbUrl} alt="" loading="lazy" className="h-full w-full object-cover" />
              {p.caption && <span className="absolute inset-x-0 bottom-0 truncate bg-black/60 px-2 py-1 text-left text-xs text-white">{p.caption}</span>}
              {selected && (
                <span className={`absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full border-2 border-white ${picked ? 'bg-leaf-600 text-white' : 'bg-black/40'}`}>
                  {picked && <Check className="h-3.5 w-3.5" />}
                </span>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
