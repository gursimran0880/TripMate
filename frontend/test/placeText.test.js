import assert from 'node:assert/strict';
import test from 'node:test';
import { completePlace } from '../src/lib/placeText.js';

const jaipur = { name: 'Jaipur', fullName: 'Jaipur, Rajasthan, India' };

test('a typed place gets its full name, and a half-typed one is noticed', () => {
  assert.equal(completePlace(' jaipur ', [{ name: 'Jaipur Village', fullName: 'x' }, jaipur]), jaipur.fullName);
  assert.equal(completePlace('jaip', [jaipur]), null);
});

test('free text stays as it is', () => {
  assert.equal(completePlace('Kerala backwaters', [{ name: 'Kerala', fullName: 'Kerala, India' }]), 'Kerala backwaters');
  assert.equal(completePlace('Somewhere', []), 'Somewhere');
});
