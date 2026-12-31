import test from 'node:test';
import assert from 'node:assert/strict';
import { store } from '../src/lib/store.js';
import { sampleSubs, markOldSamples } from '../src/lib/samples.js';

function fakeStorage(refuse = () => false) {
  const data = new Map();
  globalThis.localStorage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => { if (refuse()) throw new Error('QuotaExceededError'); data.set(k, v); } };
  globalThis.window = globalThis;
}
const names = async () => (await store.list()).map(s => s.name);

test('removing samples keeps added and edited subscriptions, and stops the offer', async () => {
  fakeStorage();
  assert.equal((await store.settings()).offerSamples, true);
  await store.addSamples([{ name: 'Netflix' }, { name: 'Spotify' }, { name: 'Disney+' }]);
  await store.create({ name: 'My gym' });
  const list = await store.list();
  await store.update(list[0].id, { cost: 600, sample: false }); // what saving the edit form does
  await store.update(list[1].id, { status: 'paused' });
  await store.removeSamples();
  assert.deepEqual(await names(), ['Netflix', 'My gym']);
  assert.equal((await store.settings()).offerSamples, false);
});

test('a failed save leaves the samples in place', async () => {
  let full = false;
  fakeStorage(() => full);
  await store.addSamples([{ name: 'Netflix' }]);
  full = true;
  await assert.rejects(store.removeSamples());
  assert.deepEqual(await names(), ['Netflix']);
});

test('older samples without a mark are recognised only when all six are untouched', () => {
  const marked = list => markOldSamples(list).filter(s => s.sample).length;
  const old = sampleSubs(new Date(2026, 11, 20)), gym = { name: 'My gym', cost: 900 };
  assert.equal(marked([...old, gym]), 6);
  assert.equal(marked(old.map((s, i) => (i ? s : { ...s, cost: 600 }))), 0);
  assert.equal(marked(old.map((s, i) => (i ? s : { ...s, nextDate: '2027-01-15' }))), 0);
  assert.equal(marked(old.map(s => ({ ...s, cancelUrl: '' }))), 0);
});
