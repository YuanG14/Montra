import test from 'node:test';
import assert from 'node:assert/strict';
import { store, attempt } from '../src/lib/store.js';
import { buildInsights, simulateYearly } from '../src/lib/insights.js';
import { yearly, r2, iso, onTrial } from '../src/lib/utils.js';
import { dueSoon } from '../src/lib/reminders.js';
import { renewalsInGrid, monthGrid } from '../src/lib/calendar.js';

const KEY = 'subtrack.v1';

// In-memory localStorage. `refuse(key)` returning true makes that write fail like a full disk.
function fakeStorage(initial = {}, refuse = () => false) {
  const data = new Map(Object.entries(initial));
  const storage = {
    getItem: k => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => { if (refuse(k)) throw new Error('QuotaExceededError'); data.set(k, String(v)); }
  };
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
  globalThis.window = globalThis;
  return data;
}

// Finding 1
test('unreadable saved data is copied before anything overwrites it', async () => {
  for (const raw of ['{"subs":[{"id":"a","na', '[]', '{"subs":"oops"}', '{"subs":[null]}', '{"dismissed":{}}']) {
    const data = fakeStorage({ [KEY]: raw });
    const key = await store.damaged();
    assert.ok(key, `not reported: ${raw}`);
    assert.deepEqual(await store.list(), []);
    await store.create({ name: 'New' });
    assert.equal(data.get(key), raw);
    assert.equal((await store.list()).length, 1);
    assert.equal(await store.damaged(), null);
  }
});

test('a second damaged copy does not replace the first', async () => {
  const data = fakeStorage({ [KEY]: '{first' });
  const one = await store.damaged();
  assert.equal(await store.damaged(), one, 'reading twice makes one copy');
  data.set(KEY, '{second');
  const two = await store.damaged();
  assert.notEqual(one, two);
  assert.equal(data.get(one), '{first');
  assert.equal(data.get(two), '{second');
});

test('damaged data is never overwritten when the copy cannot be made', async () => {
  const data = fakeStorage({ [KEY]: '{broken' }, k => k !== KEY);
  await assert.rejects(store.create({ name: 'New' }));
  assert.equal(data.get(KEY), '{broken');
});

test('healthy and empty storage are not reported as damaged', async () => {
  fakeStorage();
  assert.equal(await store.damaged(), null);
  await store.create({ name: 'Netflix' });
  assert.equal(await store.damaged(), null);
});

// Finding 2
test('a failed save gives a message for the user, a good one gives none', async t => {
  t.mock.method(console, 'error', () => {});
  fakeStorage({}, () => true);
  assert.match(await attempt(() => store.create({ name: 'Netflix' })), /couldn.t save/i);
  fakeStorage();
  assert.equal(await attempt(() => store.create({ name: 'Netflix' })), '');
});

// Finding 3
test('yearly totals are not rounded before they are multiplied', () => {
  const plan = { id: 'y', name: 'Plan', status: 'active', cost: 1000, cycle: 'yearly', category: 'Storage' };
  assert.equal(yearly(plan), 1000);
  assert.equal(yearly({ cost: 100, cycle: 'weekly' }), 5200);
  const data = buildInsights([plan]);
  assert.equal(data.yearlyTotal, 1000);
  assert.equal(data.averageYearly, 1000);
  assert.equal(data.categories[0].yearly, 1000);
  assert.equal(data.topSubscriptions[0].yearlyEquivalent, 1000);
  assert.equal(data.monthlyTotal, 83.33);
  assert.deepEqual(simulateYearly([plan], new Set(['y'])), { now: 1000, after: 0, saved: 1000, off: 1 });
  assert.equal(r2(yearly({ cost: 0.1, cycle: 'monthly' })), 1.2);
});

// Finding 4
test('a trial is over once its end date has passed', t => {
  t.mock.timers.enable({ apis: ['Date'], now: new Date(2026, 5, 1, 12) });
  const trial = { id: 't', name: 'Trial', status: 'active', cost: 10, cycle: 'monthly', trial: true, nextDate: '2026-06-01' };
  assert.equal(onTrial(trial), true, 'still a trial on its last day');
  assert.equal(dueSoon([trial], 3, [])[0].trial, true);

  t.mock.timers.setTime(new Date(2026, 5, 2, 12).getTime());
  assert.equal(onTrial(trial), false);

  t.mock.timers.setTime(new Date(2026, 5, 29, 12).getTime());
  assert.equal(dueSoon([trial], 3, [])[0].trial, false, 'the July renewal is a normal one');
  t.mock.timers.setTime(new Date(2026, 5, 25, 12).getTime());
  assert.equal(dueSoon([trial], 3, []).length, 0, 'and no longer gets the 7 day trial window');
  assert.equal(onTrial({ ...trial, trial: false, nextDate: '2027-01-01' }), false);
});

// Finding 5
test('the calendar grid knows the renewals on days of neighbouring months', () => {
  const subs = [
    { id: 'jan', name: 'January', status: 'active', cost: 10, cycle: 'yearly', nextDate: '2027-01-02' },
    { id: 'nov', name: 'November', status: 'active', cost: 10, cycle: 'yearly', nextDate: '2026-11-30' },
    { id: 'far', name: 'Outside the grid', status: 'active', cost: 10, cycle: 'yearly', nextDate: '2027-01-20' }
  ];
  const cells = monthGrid(2026, 11).map(c => c.key);
  assert.ok(cells.includes('2027-01-02') && cells.includes('2026-11-30'));
  assert.deepEqual(renewalsInGrid(subs, 2026, 11).map(e => iso(e.date)), ['2026-11-30', '2027-01-02']);
});

test('the grid includes its first and last day', () => {
  const cells = monthGrid(2026, 11), keys = [cells[0].key, cells[41].key];
  const subs = keys.map((nextDate, i) => ({ id: String(i), name: String(i), status: 'active', cost: 1, cycle: 'yearly', nextDate }));
  assert.deepEqual(renewalsInGrid(subs, 2026, 11).map(e => iso(e.date)), keys);
});
