import assert from 'node:assert/strict';
import test from 'node:test';
import { withModelFallback } from '../src/services/geminiRetry.js';

const fail = (status) => Object.assign(new Error(`status ${status}`), { status });

// Runs the request against a list of outcomes (an error status, or 'ok') and records the models used.
async function run(outcomes, options) {
  const used = [];
  const result = withModelFallback(['a', 'b'], async (model) => {
    used.push(model);
    const outcome = outcomes.shift();
    if (outcome !== 'ok') throw fail(outcome);
    return model;
  }, { delayMs: 1, ...options });
  return { used, result: await result.catch((err) => err) };
}

test('a busy model is retried once, then the next model is used', async () => {
  assert.deepEqual(await run([503, 'ok']), { used: ['a', 'a'], result: 'a' });
  assert.deepEqual(await run([503, 503, 'ok']), { used: ['a', 'a', 'b'], result: 'b' });
});

test('a model that is over its limit or missing is skipped straight away', async () => {
  assert.deepEqual(await run([429, 'ok']), { used: ['a', 'b'], result: 'b' });
  assert.deepEqual(await run([404, 'ok']), { used: ['a', 'b'], result: 'b' });
});

test('when every model is busy, the user gets a readable message', async () => {
  const { used, result } = await run([503, 503, 503, 503]);
  assert.deepEqual(used, ['a', 'a', 'b', 'b']);
  assert.equal(result.statusCode, 503);
  assert.match(result.message, /very busy/);
});

test('other errors, such as a wrong API key, are not retried', async () => {
  const { used, result } = await run([400]);
  assert.deepEqual(used, ['a']);
  assert.equal(result.status, 400);
});

test('it stops at the deadline', async () => {
  const hang = (_model, signal) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)));
  const keepAlive = setTimeout(() => {}, 1000);
  await assert.rejects(withModelFallback(['a', 'b'], hang, { deadlineMs: 20 }), { statusCode: 504 });
  clearTimeout(keepAlive);
});
