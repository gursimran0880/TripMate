import { motion } from 'framer-motion';
import { Bookmark, MapPin, Star } from 'lucide-react';
import { formatMoney } from '../lib/format';

// Hotel tile with image, rating, price and actions.
export default function HotelCard({ hotel, onShowOnMap, onSave, index = 0, active = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      className={`glass overflow-hidden rounded-2xl transition ${active ? 'neon-glow' : 'hover:border-violet-500/40'}`}
    >
      <div className="relative h-40">
        <img
          src={hotel.image}
          alt={hotel.name}
          loading="lazy"
          className="h-full w-full object-cover"
          onError={(e) => (e.currentTarget.src = `https://picsum.photos/seed/${hotel.id}/600/400`)}
        />
        <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 text-xs font-semibold text-amber-300 backdrop-blur">
          <Star className="h-3.5 w-3.5 fill-amber-300" /> {hotel.rating}
        </span>
        {onSave && (
          <button
            onClick={() => onSave(hotel)}
            className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white backdrop-blur hover:text-violet-300"
            aria-label="Bookmark hotel"
          >
            <Bookmark className="h-4 w-4" />
          </button>
        )}
      </div>
      <div className="p-4">
        <p className="font-semibold text-white">{hotel.name}</p>
        <p className="mt-1 line-clamp-1 text-xs text-slate-400">{hotel.address}</p>
        <div className="mt-3 flex items-end justify-between">
          <p>
            <span className="text-lg font-bold text-white">{formatMoney(hotel.pricePerNight)}</span>
            <span className="text-xs text-slate-400"> / night{hotel.estimated && ' (est.)'}</span>
          </p>
          {onShowOnMap && (
            <button onClick={() => onShowOnMap(hotel)} className="btn-ghost px-2.5 py-1.5 text-xs">
              <MapPin className="h-3.5 w-3.5" /> Map
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
