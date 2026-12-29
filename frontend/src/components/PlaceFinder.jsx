import { Bookmark, Globe, Navigation, Phone } from '../icons';
import { useEffect, useRef } from 'react';
import { commonTypes, NO_FILTERS } from '../lib/placeFilters';

const DISTANCES = [1, 2, 5, 10, 20];
const LEVELS = [
  { value: 1, label: 'Budget' },
  { value: 2, label: 'Mid-range' },
  { value: 3, label: 'Premium' },
];
export const levelLabel = (level) => LEVELS.find((l) => l.value === level)?.label;

function Chips({ label, options, value, onChange }) {
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium text-muted">{label}</p>
      <div className="flex flex-wrap gap-1.5">
        {[{ value: null, label: 'Any' }, ...options].map((o) => (
          <button key={o.label} onClick={() => onChange(o.value)} aria-pressed={value === o.value} className={`chip first-letter:uppercase ${value === o.value ? 'border-ocean-600 bg-ocean-50 text-ocean-800' : ''}`}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function PlaceFilters({ places, filters, onChange, hasBudget, levels, levelsLoading }) {
  const set = (key) => (value) => onChange({ ...filters, [key]: value });
  const types = commonTypes(places);
  const farthest = Math.max(...places.map((p) => p.distanceKm));
  const distances = DISTANCES.filter((km) => km < farthest); // the others would not leave anything out
  const unknown = filters.level && levels ? places.filter((p) => !levels[p.id]).length : 0;
  return (
    <div className="space-y-3">
      <input value={filters.text} onChange={(e) => set('text')(e.target.value)} placeholder="Filter by name or area" aria-label="Filter by name or area" className="input" />
      {hasBudget && (
        <div>
          <Chips label="Budget" options={LEVELS} value={filters.level} onChange={set('level')} />
          {levelsLoading && <p role="status" className="mt-1.5 text-xs text-muted">Estimating prices...</p>}
          {levels && (
            <p className="mt-1.5 text-xs text-muted">Estimated by AI, not real prices.{unknown > 0 && ` ${unknown} places it doesn't know are hidden.`}</p>
          )}
        </div>
      )}
      {distances.length > 0 && <Chips label="Distance" options={distances.map((km) => ({ value: km, label: `Within ${km} km` }))} value={filters.maxKm} onChange={set('maxKm')} />}
      {types.length > 1 && <Chips label="Type" options={types.map((t) => ({ value: t, label: t }))} value={filters.type} onChange={set('type')} />}
    </div>
  );
}

export function PlaceList({ places, total, levels, selectedId, onSelect, onRoute, onSave, onClear }) {
  const list = useRef(null);
  // A place picked on the map is scrolled into view, without moving the page itself
  useEffect(() => {
    const item = list.current?.querySelector('[data-selected="true"]');
    if (item) list.current.scrollTo({ top: item.offsetTop - 8, behavior: 'smooth' });
  }, [selectedId]);

  return (
    <div>
      <p role="status" className="mb-2 text-sm text-body">
        {places.length === total ? `${total} places, closest first` : `${places.length} of ${total} places`}
        {places.length !== total && <button onClick={() => onClear(NO_FILTERS)} className="ml-2 text-ocean-700 underline">Clear filters</button>}
      </p>
      <ul ref={list} className="relative max-h-96 space-y-2 overflow-y-auto pr-1">
        {places.map((p) => {
          const selected = p.id === selectedId;
          return (
            <li key={p.id} data-selected={selected} className={`rounded-xl border p-3 text-sm ${selected ? 'border-ocean-600 bg-ocean-50' : 'border-line'}`}>
              <button onClick={() => onSelect(selected ? null : p.id)} aria-expanded={selected} className="w-full text-left">
                <span className="block font-medium text-ink">{p.name}</span>
                <span className="block text-xs text-muted">{[`${p.distanceKm} km`, levelLabel(levels?.[p.id]), p.address].filter(Boolean).join(' · ')}</span>
              </button>
              {selected && (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button onClick={() => onRoute(p)} className="btn-primary px-3 py-1.5 text-xs"><Navigation className="h-3.5 w-3.5" /> Route here</button>
                  <button onClick={() => onSave(p)} className="btn-ghost px-3 py-1.5 text-xs"><Bookmark className="h-3.5 w-3.5" /> Save</button>
                  {p.phone && <a href={`tel:${p.phone}`} className="btn-ghost px-3 py-1.5 text-xs"><Phone className="h-3.5 w-3.5" /> Call</a>}
                  {/^https?:\/\//.test(p.website || '') && <a href={p.website} target="_blank" rel="noreferrer" className="btn-ghost px-3 py-1.5 text-xs"><Globe className="h-3.5 w-3.5" /> Website</a>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
