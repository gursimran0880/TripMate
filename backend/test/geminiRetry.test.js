import assert from 'node:assert/strict';
import test from 'node:test';
import { withModelFallback } from '../src/services/geminiRetry.js';

// Each model gets [milliseconds, 'ok' or an error status]. Records which models started and which were cancelled.
async function run(plan, options) {
  const started = [];
  const cancelled = [];
  const request = (model, signal) =>
    new Promise((resolve, reject) => {
      started.push(model);
      const [ms, outcome] = plan[model];
      const timer = setTimeout(
        () => (outcome === 'ok' ? resolve(model) : reject(Object.assign(new Error('failed'), { status: outcome }))),
        ms,
      );
      signal.addEventListener('abort', () => {
        clearTimeout(timer);
        cancelled.push(model);
        reject(signal.reason);
      });
    });
  const result = await withModelFallback(Object.keys(plan), request, { headStartMs: 50, deadlineMs: 1000, ...options }).catch((e) => e);
  return { result, started, cancelled };
}

test('a main model that answers in time is the only one used', async () => {
  const { result, started } = await run({ a: [10, 'ok'], b: [10, 'ok'] });
  assert.equal(result, 'a');
  assert.deepEqual(started, ['a']);
});

test('a model that fails is replaced straight away', async () => {
  for (const status of [503, 429, 404]) {
    const { result, started } = await run({ a: [1, status], b: [1, 'ok'] }, { headStartMs: 900 });
    assert.equal(result, 'b');
    assert.deepEqual(started, ['a', 'b']);
  }
});

test('a model that is slow to fail does not hold up the others', async () => {
  const { result, cancelled } = await run({ a: [600, 503], b: [800, 'ok'], c: [20, 'ok'] });
  assert.equal(result, 'c');
  assert.ok(cancelled.includes('a') && cancelled.includes('b'));
});

test('a slow main model can still win', async () => {
  const { result, started } = await run({ a: [80, 'ok'], b: [500, 'ok'] });
  assert.equal(result, 'a');
  assert.deepEqual(started, ['a', 'b']);
});

test('when every model fails, the user gets a readable message', async () => {
  const busy = await run({ a: [1, 503], b: [1, 429] });
  assert.equal(busy.result.statusCode, 503);
  assert.match(busy.result.message, /very busy/);
  assert.deepEqual(busy.started, ['a', 'b', 'a']); // busy gets a second try, over the limit doesn't
  const limit = await run({ a: [1, 429], b: [1, 429] });
  assert.equal(limit.result.statusCode, 429);
});

test('other errors, such as a wrong API key, stop at once', async () => {
  const { result, started } = await run({ a: [1, 400], b: [1, 'ok'] });
  assert.equal(result.status, 400);
  assert.deepEqual(started, ['a']);
});

test('it stops at the deadline', async () => {
  const { result, cancelled } = await run({ a: [900, 'ok'], b: [900, 'ok'] }, { deadlineMs: 100 });
  assert.equal(result.statusCode, 504);
  assert.deepEqual(cancelled, ['a', 'b']);
});
