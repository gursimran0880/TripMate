import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { mapService } from '../services/mapService';

/**
 * Search box with autocomplete (Mapbox geocoding through our backend).
 * onSelect receives { name, fullName, lng, lat }.
 */
export default function PlaceSearch({ onSelect, placeholder = 'Search a city or place...', defaultValue = '' }) {
  const [query, setQuery] = useState(defaultValue);
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(query);

  useEffect(() => {
    if (debounced.trim().length < 2) return setResults([]);
    let cancelled = false;
    mapService
      .search(debounced)
      .then((r) => !cancelled && setResults(r))
      .catch(() => !cancelled && setResults([]));
    return () => {
      cancelled = true; // ignore stale responses if the user keeps typing
    };
  }, [debounced]);

  const choose = (place) => {
    setQuery(place.name);
    setOpen(false);
    onSelect(place);
  };

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={placeholder}
        className="input pl-10"
      />
      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="card absolute shadow-lg shadow-leaf-900/10 z-30 mt-2 w-full overflow-hidden rounded-xl bg-white"
          >
            {results.map((r) => (
              <li key={r.id}>
                <button
                  onMouseDown={() => choose(r)}
                  className="flex w-full items-start gap-2 px-4 py-2.5 text-left text-sm hover:bg-mist"
                >
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-leaf-700" />
                  <span>
                    <span className="text-ink">{r.name}</span>
                    <span className="block text-xs text-muted">{r.fullName}</span>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
