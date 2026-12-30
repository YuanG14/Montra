import test from 'node:test';
import assert from 'node:assert/strict';
import { count, monthSummary } from '../src/lib/month.js';

const now = new Date(2027, 0, 5), jan = new Date(2027, 0, 1), feb = new Date(2027, 1, 1);
const events = [{ sub: { cost: 549 } }, { sub: { cost: 149.5 } }];
const next = { s: { name: 'Netflix' }, d: new Date(2027, 0, 9) };

test('the current month names its total and what renews next', () => {
  assert.equal(monthSummary(events, jan, now, next, 'PHP'), 'Two renewals this month, ₱698.50 in all. Next is Netflix, on January 9.');
});
test('a renewal due today says so', () => {
  assert.match(monthSummary(events, jan, now, { ...next, d: now }, 'PHP'), /Next is Netflix, today\.$/);
});
test('other months leave out what is next', () => {
  assert.equal(monthSummary(events.slice(1), feb, now, next, 'PHP'), 'One renewal in February, ₱149.50 in all.');
});
test('a month without renewals', () => {
  assert.equal(monthSummary([], jan, now, undefined, 'PHP'), 'Nothing renews this month.');
  assert.equal(monthSummary([], feb, now, next, 'PHP'), 'Nothing renews in February.');
});
test('counts use words up to ten', () => {
  assert.equal(count(1, 'card'), 'One card');
  assert.equal(count(12, 'card'), '12 cards');
});
