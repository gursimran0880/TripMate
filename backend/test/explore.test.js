import assert from 'node:assert/strict';
import test from 'node:test';
import { env } from '../src/config/env.js';
import { withHomeCurrency } from '../src/controllers/authController.js';
import { looksRight, placesAround, priceLevels, quarters } from '../src/services/exploreService.js';

const place = (id, name, lng, lat) => ({ properties: { mapbox_id: id, name }, geometry: { coordinates: [lng, lat] } });

test('the four boxes meet in the middle and cover the square', () => {
  const boxes = quarters({ lat: 0, lng: 77 }, 111);
  assert.deepEqual(boxes.map((b) => b.map((n) => Math.round(n))), [[76, 0, 77, 1], [77, 0, 78, 1], [76, -1, 77, 0], [77, -1, 78, 0]]);
});

test('places from all boxes are joined, closest first, even if one box fails', async (t) => {
  env.mapboxToken = 'test';
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    const n = calls++ % 4;
    if (n === 3) return new Response('busy', { status: 429 });
    const own = Array.from({ length: 10 }, (_, i) => place(`${n}-${i}`, `Pump ${n}-${i}`, 77 + n / 100, 28));
    return Response.json({ features: [...own, place('same', 'Shared pump', 77, 28), place(`ev${n}`, 'EV charging point', 77, 28)] });
  });
  const found = await placesAround({ lat: 28, lng: 77, category: 'fuel' });
  assert.equal(found.length, 31);
  assert.equal(calls, 4);
  assert.ok(found.every((p, i) => !i || p.distanceKm >= found[i - 1].distanceKm));
  await placesAround({ lat: 28, lng: 77, category: 'fuel' });
  assert.equal(calls, 4); // the second time comes from memory
});

test('map entries that are not hotels or petrol pumps are left out', () => {
  const fits = (category, names, extra) => names.filter((name) => looksRight({ name, ...extra }, category));
  const pumps = ['IndianOil', 'Bharat Petroleum', 'Modern Service Station', 'IGL', 'single nozal cng station', 'Shell'];
  assert.deepEqual(fits('fuel', [...pumps, 'Snow Dress Shop', 'Bharat Gas', 'Indane Gas Agency', 'Car Parking', 'EV charging Point', 'Auto Stand', 'Government Booster Pump Station']), pumps);
  const hotels = ['Hotel Samrat', 'New Jharkhand Bhawan', 'Zostel Hostel', 'YMCA', 'Ginger Suites'];
  assert.deepEqual(fits('hotels', [...hotels, 'Ramesh Kumar', 'Sharma Medical Store', 'The Imperial Spa and Salon']), hotels);
  assert.deepEqual(fits('hotels', ['The Imperial', 'City Medical'], { phone: '+91 11' }), ['The Imperial']);
});

test('price levels are asked once per place, and odd answers count as unknown', async () => {
  let asked = 0;
  const ask = async () => (asked++, { levels: { 1: 3, 2: 'cheap', 3: 9 } });
  const places = ['x', 'y', 'z'].map((id) => ({ id, name: id, address: '' }));
  const expected = { x: 3, y: null, z: null };
  assert.deepEqual(await priceLevels({ category: 'hotels', places }, ask), expected);
  assert.deepEqual(await priceLevels({ category: 'hotels', places }, ask), expected);
  assert.equal(asked, 1);
});

test('INR is the default currency until a profile is saved with another one', () => {
  const at = '2026-12-01T00:00:00+00:00';
  assert.equal(withHomeCurrency({ home_currency: 'USD', created_at: at, updated_at: at }).home_currency, 'INR');
  assert.equal(withHomeCurrency({ home_currency: 'USD', created_at: at, updated_at: '2026-12-02T00:00:00+00:00' }).home_currency, 'USD');
  assert.equal(withHomeCurrency(null), null);
});
