import assert from 'node:assert/strict';
import test from 'node:test';
import { costPlan } from '../src/services/planCosts.js';

const plan = {
  travel: { legs: [{ estimatedCost: 2400 }, { estimatedCost: 100 }], returnCost: 2400 },
  stay: { nights: 3, rooms: 1 },
  hotels: [{ name: 'Grand', pricePerNight: 9000 }, { name: 'Mid', pricePerNight: 2000 }, { name: 'Small', pricePerNight: 1000 }],
  days: [
    { day: 1, activities: [{ kind: 'journey', estimatedCost: 2400 }], food: null, transportCost: '100' },
    { day: 2, activities: [{ kind: 'sight', estimatedCost: 500 }, { estimatedCost: 'free' }], food: [{ estimatedCost: '400' }] },
  ],
  budgetBreakdown: { transport: 1, activities: 1, misc: 200 }, // the AI's own numbers, only misc is used
};
const input = { days: 4, travelers: 2, budget: 15000 };

test('the total is added up from the prices in the plan', () => {
  const result = costPlan(plan, input);
  assert.deepEqual(result.budgetBreakdown, { accommodation: 6000, transport: 5000, food: 400, activities: 500, misc: 200 });
  assert.equal(result.totalEstimatedCost, 12100);
  assert.deepEqual(result.days.map((d) => d.dailyCost), [100, 900]); // the bus is not counted twice
  assert.deepEqual(costPlan(result, input), result);
});

test('only hotels that fit the budget are shown, or the cheapest ones if none does', () => {
  assert.deepEqual(costPlan(plan, input).hotels.map((h) => [h.name, h.counted]), [['Mid', true], ['Small', undefined]]);
  const unsure = plan.hotels.map((h) => ({ ...h, onMap: h.name !== 'Mid' }));
  assert.deepEqual(costPlan({ ...plan, hotels: unsure }, input).hotels.map((h) => h.name), ['Small', 'Mid']);
  const tight = costPlan(plan, { ...input, budget: 5000 });
  assert.deepEqual(tight.hotels.map((h) => h.name), ['Small', 'Mid']);
  assert.equal(tight.totalEstimatedCost, 9100);
});

test('a group gets enough rooms, and missing parts do not break the sum', () => {
  assert.equal(costPlan(plan, { ...input, travelers: 4 }).stay.rooms, 2);
  assert.equal(costPlan({ days: [{ day: 1 }], travel: null, hotels: [] }, input).totalEstimatedCost, 0);
});

test('check-in is at the hotel that is counted', () => {
  const checkIn = { kind: 'hotel', title: 'Check in at Small (Old Town)', place: 'Small, Old Town' };
  const hotels = [{ name: 'Mid', area: 'Station Road', pricePerNight: 2000 }, { name: 'Small (Old Town)', pricePerNight: 1000 }];
  const sight = { kind: 'sight', title: 'Small (Old Town) museum' };
  const result = costPlan({ ...plan, hotels, days: [{ day: 1, activities: [checkIn, sight] }] }, input);
  assert.deepEqual(result.days[0].activities.map((a) => a.title), ['Check in at Mid', sight.title]);
  assert.equal(result.days[0].activities[0].place, 'Mid, Station Road');
  const place = (text) => costPlan({ ...plan, hotels, days: [{ day: 1, activities: [{ ...checkIn, place: text }] }] }, input).days[0].activities[0].place;
  assert.equal(place('your hotel'), 'Mid, Station Road');
  assert.equal(place('Jaipur Junction'), 'Jaipur Junction'); // checking out and leaving in one step
  assert.deepEqual(costPlan(result, input), result);
});
