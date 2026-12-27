import assert from 'node:assert/strict';
import test from 'node:test';
import { commonTypes, filterPlaces, NO_FILTERS } from '../src/lib/placeFilters.js';

const places = [
  { id: 'a', name: 'Taj', address: 'Colaba', distanceKm: 0.5, types: ['Hotel', 'resort'] },
  { id: 'b', name: 'Zostel', address: 'Bandra', distanceKm: 3, types: ['hotel', 'hostel'] },
  { id: 'c', name: 'Backpackers', address: 'Bandra', distanceKm: 6, types: ['hostel'] },
];
const ids = (filters, levels) => filterPlaces(places, { ...NO_FILTERS, ...filters }, levels).map((p) => p.id).join('');

test('filters narrow the places down, and work together', () => {
  assert.equal(ids({}), 'abc');
  assert.equal(ids({ text: ' bandra ' }), 'bc');
  assert.equal(ids({ maxKm: 5 }), 'ab');
  assert.equal(ids({ type: 'hostel', maxKm: 5 }), 'b');
  assert.equal(ids({ level: 1 }, { a: 3, b: 1, c: null }), 'b'); // unknown prices are left out
  assert.deepEqual(commonTypes(places), ['hostel']);
});
