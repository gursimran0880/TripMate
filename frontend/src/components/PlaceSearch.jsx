import { AnimatePresence, motion } from 'framer-motion';
import { MapPin, Search } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import { mapService } from '../services/mapService';

/**
 * Search box with autocomplete (Mapbox geocoding through our backend).
 * Arrow keys, Enter and Escape work in the list.
 *
 * To search for a place, pass onSelect: it receives { name, area, fullName, lng, lat }.
 * To use it as a form field, pass value and onChange (called with text): free text is allowed,
 * and picking a suggestion fills in its full name, such as "Manali, Himachal Pradesh, India".
 * destinationsOnly leaves out streets and addresses. Other props go to the <input>.
 */
export default function PlaceSearch({ onSelect, value, onChange, destinationsOnly = false, placeholder = 'Search a city or place...', ...inputProps }) {
  const [text, setText] = useState('');
  const isField = value !== undefined;
  const query = isField ? value : text;
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | searching | done | failed
  const [failure, setFailure] = useState('');
  const [open, setOpen] = useState(false); // opens on typing, so a filled-in field stays quiet
  const [active, setActive] = useState(-1); // suggestion picked with the arrow keys
  const debounced = useDebounce(query, 300);
  const listId = useId();
  const showList = open && results.length > 0;
  const message = {
    searching: 'Searching...',
    done: isField ? 'No matching place. You can still use what you typed.' : 'No matching place found.',
    failed: `Suggestions aren't available: ${failure.replace(/[.?!]$/, '')}.${isField ? ' You can still type a place.' : ''}`,
  }[status];

  useEffect(() => {
    if (!open) return;
    setActive(-1);
    if (debounced.trim().length < 2) {
      setResults([]);
      setStatus('idle');
      return;
    }
    let cancelled = false;
    const finish = (list, nextStatus) => {
      if (cancelled) return;
      setResults(list);
      setStatus(nextStatus);
    };
    setStatus('searching');
    mapService
      .search(debounced, { destinationsOnly })
      .then((list) => finish(list, 'done'))
      .catch((err) => {
        setFailure(err.message);
        finish([], 'failed');
      });
    return () => {
      cancelled = true; // ignore stale responses if the user keeps typing
    };
  }, [debounced, open, destinationsOnly]);

  const setQuery = (next) => (isField ? onChange(next) : setText(next));

  const choose = (place) => {
    setQuery(isField ? place.fullName : place.name);
    setOpen(false);
    onSelect?.(place);
  };

  const onKeyDown = (e) => {
    if (!showList) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (i < 0 && step < 0 ? results.length - 1 : (i + step + results.length) % results.length));
    } else if (e.key === 'Enter' && results[active]) {
      e.preventDefault(); // pick the suggestion instead of submitting the form
      choose(results[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        {...inputProps}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onKeyDown={onKeyDown}
        onBlur={() => setOpen(false)}
        placeholder={placeholder}
        autoComplete="off"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        className="input pl-10"
      />
      <AnimatePresence>
        {showList && (
          <motion.ul
            id={listId}
            role="listbox"
            aria-label="Suggestions"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, pointerEvents: 'none' }} // a fading list must not catch the next click
            onMouseDown={(e) => e.preventDefault()} // keep the focus, so the list stays open until the click lands
            className="card absolute shadow-lg shadow-leaf-900/10 z-30 mt-2 w-full overflow-hidden rounded-xl bg-white"
          >
            {results.map((r, i) => (
              <li
                key={r.id}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === active}
                onClick={() => choose(r)}
                className={`flex cursor-pointer items-start gap-2 px-4 py-2.5 text-left text-sm hover:bg-mist ${i === active ? 'bg-mist' : ''}`}
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-leaf-700" />
                <span className="min-w-0">
                  <span className="text-ink">{r.name}</span>
                  {r.area && <span className="block text-xs text-muted">{r.area}</span>}
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      {open && !showList && message && (
        <p role="status" className="card absolute z-30 mt-2 w-full rounded-xl px-4 py-3 text-sm text-muted shadow-lg shadow-leaf-900/10">{message}</p>
      )}
    </div>
  );
}
