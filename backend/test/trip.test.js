import assert from 'node:assert/strict';
import test from 'node:test';
import { schemas } from '../src/routes/schemas.js';
import { tripForPhoto } from '../src/services/photoSort.js';
import { findStop } from '../src/services/tripMapService.js';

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

test('a chat without a conversation starts a new one', () => {
  for (const id of [null, undefined]) assert.equal(schemas.chat.parse({ message: 'hi', conversationId: id }).conversationId ?? null, null);
  assert.throws(() => schemas.chat.parse({ message: 'hi', conversationId: 'x' }));
});

test('a sight that exists in several cities is found in the right one', async () => {
  const jaipur = { lat: 26.92, lng: 75.82 };
  const there = { name: 'Jantar Mantar', lat: 26.925, lng: 75.824 };
  const delhi = { name: 'Jantar Mantar', lat: 28.627, lng: 77.216 };
  assert.equal(await findStop('Jantar Mantar', 'Jaipur', jaipur, async () => [delhi, there]), there);
  const byName = async (query) => (query === 'Jantar Mantar' ? [{ ...there, name: 'Tea Stall' }, there] : [delhi]);
  assert.equal(await findStop('Jantar Mantar, Pink City', 'Jaipur', jaipur, byName), there);
  assert.equal(await findStop('Jantar Mantar', 'Jaipur', jaipur, async () => [delhi]), null);
});
