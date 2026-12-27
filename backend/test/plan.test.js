import assert from 'node:assert/strict';
import test from 'node:test';
import { schemas } from '../src/routes/schemas.js';
import { cleanPlan } from '../src/services/planParts.js';
import { itineraryPrompt } from '../src/services/prompts.js';

const input = { origin: 'Delhi, India', destination: 'Manali, India', startDate: '2027-01-10', days: 2, budget: 20000, currency: 'INR', travelStyle: 'Family' };

test('odd values from the AI are dropped, not passed on', () => {
  const plan = cleanPlan({
    title: 'T',
    days: [{ day: 1, activities: [{ estimatedCost: 100 }, { estimatedCost: 'free' }], food: [{ estimatedCost: '50' }] }],
    totalEstimatedCost: 1,
    budgetBreakdown: { food: 300, transport: '200', misc: null },
    travel: { recommendedMode: 'Bus', legs: [{ from: 'Delhi', to: 'Manali', mode: 'Bus', estimatedCost: '900' }, 'then walk'], options: null },
    hotels: [{ name: 'A', pricePerNight: null, area: { city: 'x' } }, { area: 'no name' }],
  });
  assert.equal(plan.title, 'T');
  assert.equal(plan.totalEstimatedCost, 500);
  assert.equal(plan.days[0].dailyCost, 150);
  assert.deepEqual(plan.travel.legs, [{ from: 'Delhi', to: 'Manali', mode: 'Bus', departs: '', arrives: '', duration: '', estimatedCost: 900, note: '' }]);
  assert.deepEqual(plan.travel.options, []);
  assert.deepEqual(plan.hotels, [{ name: 'A', area: '', level: '', pricePerNight: 0, reason: '' }]);
  assert.deepEqual([cleanPlan({}).travel, cleanPlan({}).hotels], [null, []]);
});

test('the prompt has the starting point, the drive, the weather and nearby hotels when they are known', () => {
  const day = { kind: 'forecast', description: 'rain', min: 1, max: 6, rainChance: 80, rainMm: 4 };
  const valid = schemas.itineraryInput.parse({ ...input, weather: [day, { ...day, min: null, max: null }] });
  const full = itineraryPrompt(valid, { road: { distanceKm: 540, hours: 11.5 }, hotels: [{ name: 'Hotel One', address: 'Mall Road' }] });
  for (const part of ['starting from Delhi, India on 2027-01-10', '540 km', 'Day 2 = Monday 2027-01-11', 'Day 1: rain, 1 to 6 °C, 80% chance of rain', 'Hotel One, Mall Road']) assert.ok(full.includes(part), part);
  assert.ok(!full.includes('- Day 2:'));
  assert.doesNotMatch(itineraryPrompt(schemas.itineraryInput.parse(input)), /undefined|null|Weather at the destination/);
});

test('a starting point and date are needed to plan, not to save', () => {
  const { origin: _origin, startDate: _startDate, ...old } = input;
  assert.equal(schemas.itineraryInput.safeParse(old).success, false);
  assert.equal(schemas.itinerarySave.safeParse({ ...old, plan: {} }).success, true);
});
