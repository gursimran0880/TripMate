import { BedDouble, Bookmark, Check, ExternalLink, MapPin } from 'lucide-react';

// A real hotel. Prices and reviews open on the sites that have them.
export default function HotelCard({ hotel, onShowOnMap, onSave, onChoose, chosen = false, active = false }) {
  return (
    <div className={`glass flex flex-col rounded-2xl p-4 ${active || chosen ? 'neon-glow' : ''}`}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-600/20 text-violet-300"><BedDouble className="h-5 w-5" /></span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-white">{hotel.name}</p>
          <p className="mt-0.5 line-clamp-2 text-xs text-slate-400">{hotel.address}</p>
          <p className="mt-1 text-xs text-slate-400">{hotel.distanceKm} km from the centre</p>
        </div>
        {onSave && (
          <button onClick={() => onSave(hotel)} className="p-1.5 text-slate-400 hover:text-violet-300" aria-label={`Bookmark ${hotel.name}`}><Bookmark className="h-4 w-4" /></button>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={hotel.bookingUrl} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-xs">Prices <ExternalLink className="h-3.5 w-3.5" /></a>
        <a href={hotel.reviewsUrl} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-2 text-xs">Reviews <ExternalLink className="h-3.5 w-3.5" /></a>
        {onShowOnMap && <button onClick={() => onShowOnMap(hotel)} className="btn-ghost px-3 py-2 text-xs"><MapPin className="h-3.5 w-3.5" /> Map</button>}
        {onChoose && (
          <button onClick={() => onChoose(chosen ? null : hotel)} className={`${chosen ? 'btn-ghost' : 'btn-primary'} px-3 py-2 text-xs`}>
            {chosen ? <><Check className="h-3.5 w-3.5" /> My stay · remove</> : 'Choose for trip'}
          </button>
        )}
      </div>
    </div>
  );
}

export const DemoNote = ({ children }) => (
  <p className="mb-4 rounded-xl border border-amber-400/30 bg-amber-400/10 px-4 py-2 text-sm text-amber-200">{children}</p>
);
