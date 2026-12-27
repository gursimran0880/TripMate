import assert from 'node:assert/strict';
import test from 'node:test';
import { env } from '../src/config/env.js';
import { planContext } from '../src/services/planContext.js';

test('hotels are looked up around a town, not in the middle of a state', async (t) => {
  env.mapboxToken = 'test';
  let type;
  t.mock.method(globalThis, 'fetch', async (url) => {
    const body = url.includes('/directions/')
      ? { routes: [{ distance: 526_000, duration: 36_000 }] }
      : url.includes('/category/')
        ? { features: [{ properties: { name: 'Hotel One', full_address: 'Mall Road' }, geometry: { coordinates: [77, 32] } }] }
        : { features: [{ properties: { name: 'X', feature_type: type }, geometry: { coordinates: [77, 32] } }] };
    return Response.json(body);
  });
  type = 'place';
  const town = await planContext({ origin: 'Delhi', destination: 'Manali' });
  assert.deepEqual(town.road, { distanceKm: 526, hours: 10 });
  assert.equal(town.hotels[0].address, 'Mall Road');
  type = 'region';
  assert.deepEqual((await planContext({ origin: 'Mumbai', destination: 'Goa' })).hotels, []);
});
