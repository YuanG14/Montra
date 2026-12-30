import test from 'node:test';
import assert from 'node:assert/strict';
import { simulateYearly } from '../src/lib/insights.js';

const subs = [
  { id: 'a', cost: 549, cycle: 'monthly', status: 'active' },
  { id: 'b', cost: 1200, cycle: 'yearly', status: 'active' },
  { id: 'c', cost: 300, cycle: 'monthly', status: 'paused' }
];

test('switching a card off lowers the yearly total by its yearly cost', () => {
  assert.deepEqual(simulateYearly(subs, new Set()), { now: 7788, after: 7788, saved: 0, off: 0 });
  assert.deepEqual(simulateYearly(subs, new Set(['a'])), { now: 7788, after: 1200, saved: 6588, off: 1 });
  assert.equal(simulateYearly(subs, new Set(['a', 'b'])).after, 0);
});

test('paused subscriptions never count, and the input is not changed', () => {
  const before = structuredClone(subs);
  assert.equal(simulateYearly(subs, new Set(['c'])).saved, 0);
  assert.deepEqual(subs, before);
});
