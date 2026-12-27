import assert from 'node:assert/strict';
import test from 'node:test';
import { makePlan } from '../src/services/tripPlanner.js';

const input = { origin: 'Delhi', destination: 'Manali', startDate: '2027-01-10', days: 1, budget: 20000, currency: 'INR', travelStyle: 'Family', travelers: 2 };
const costing = (total) => ({ days: [{ day: 1 }], budgetBreakdown: { food: total } });

// Answers with each item in turn; an Error is thrown.
async function run(...answers) {
  const prompts = [];
  const plan = await makePlan(input, {}, async (prompt) => {
    prompts.push(prompt);
    const next = answers.shift();
    if (next instanceof Error) throw next;
    return next;
  });
  return { total: plan.totalEstimatedCost, prompts };
}

test('a plan within the budget is used as it is', async () => {
  const { total, prompts } = await run(costing(20000));
  assert.deepEqual([total, prompts.length], [20000, 1]);
});

test('a plan over the budget is made again, cheaper', async () => {
  const { total, prompts } = await run(costing(35000), costing(19000));
  assert.deepEqual([total, prompts.length], [19000, 2]);
  assert.match(prompts[1], /15000 INR over the budget of 20000 INR/);
});

test('the first plan is kept if the second is no better', async () => {
  for (const second of [costing(36000), { days: [] }, {}, new Error('busy')]) assert.equal((await run(costing(35000), second)).total, 35000);
});
