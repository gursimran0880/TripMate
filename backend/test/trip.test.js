import assert from 'node:assert/strict';
import test from 'node:test';
import { schemas } from '../src/routes/schemas.js';
import { tripForPhoto } from '../src/services/photoSort.js';

test('updating one field leaves the others out, so saved values are not reset', () => {
  assert.deepEqual(schemas.tripUpdate.parse({ checklist: [] }), { checklist: [] });
  assert.deepEqual(schemas.placeUpdate.parse({ notes: 'x' }), { notes: 'x' });
});

test('photos go to the trip whose dates include them', () => {
  const trips = [
    { id: 'long', start_date: '2026-06-01', end_date: '2026-06-30', status: 'completed' },
    { id: 'weekend', start_date: '2026-06-10', end_date: '2026-06-12', status: 'completed' },
    { id: 'cancelled', start_date: '2026-08-01', end_date: '2026-08-05', status: 'cancelled' },
  ];
  assert.equal(tripForPhoto('2026-06-12T23:59:00', trips), 'weekend'); // the shorter of two matches, last day included
  assert.equal(tripForPhoto('2026-06-13T00:01:00', trips), 'long');
  assert.equal(tripForPhoto('2026-08-02T10:00:00', trips), null);
  assert.equal(tripForPhoto(null, trips), null);
});
