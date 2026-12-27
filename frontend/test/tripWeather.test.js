import assert from 'node:assert/strict';
import test from 'node:test';
import { lastYear, planDays } from '../src/lib/tripWeather.js';

test('each trip day uses the right kind of weather', () => {
  const kinds = (start, end) => planDays(start, end, '2027-01-01').map((d) => d.kind);
  assert.deepEqual(kinds('2026-12-31', '2027-01-01'), ['recorded', 'forecast']);
  assert.deepEqual(kinds('2027-01-15', '2027-01-16'), ['forecast', 'typical']);
  assert.equal(lastYear('2028-02-29'), '2027-02-28');
});
