import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { store } from '../src/lib/store.js';

// Each browser has its own storage; `use` switches the store to one of them.
const browser = () => new Map();
function use(data) {
  globalThis.localStorage = { getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
  globalThis.window = globalThis;
}
let online;
const sync = () => { online = store.combine(online); store.adopt(online); };
const names = async () => (await store.list()).map(s => s.name).sort();
const wait = () => new Promise(done => setTimeout(done, 3));

test('subscriptions and settings come back after the browser is cleared', async () => {
  online = null;
  use(browser());
  await store.create({ name: 'Netflix', cost: 549 });
  await store.setSettings({ currency: 'USD', budget: 50 });
  sync();
  await wait();
  use(browser()); // cleared
  await store.setSettings({ theme: 'dark' }); // changed before signing in again
  await store.addSamples([{ name: 'Sample' }]);
  sync();
  assert.deepEqual(await names(), ['Netflix', 'Sample']);
  const { currency, budget, theme } = await store.settings();
  assert.deepEqual({ currency, budget, theme }, { currency: 'USD', budget: 50, theme: 'dark' });
  assert.doesNotMatch(online, /"name":"Sample"/);
});

test('two devices keep each other’s changes, and deletions stay deleted', async () => {
  online = null;
  const laptop = browser(), phone = browser();
  use(laptop);
  const netflix = await store.create({ name: 'Netflix', cost: 549 }), gym = await store.create({ name: 'Gym', cost: 900 });
  sync();
  use(phone); sync();
  await wait();
  await store.remove(gym.id);
  await store.create({ name: 'Canva', cost: 500 });
  use(laptop);
  await store.update(netflix.id, { cost: 600 });
  sync();
  use(phone); sync();
  use(laptop); sync();
  for (const device of [laptop, phone]) {
    use(device);
    assert.deepEqual(await names(), ['Canva', 'Netflix']);
    assert.equal((await store.list()).find(s => s.name === 'Netflix').cost, 600);
  }
  const before = online;
  sync();
  assert.equal(online, before); // nothing changed, so nothing is written
});

test('an unreadable online copy is refused instead of overwritten', () => {
  use(browser());
  assert.throws(() => store.combine('{"subs":5}'));
  assert.throws(() => store.combine('not json'));
});

test('signing out leaves only the theme behind', async () => {
  const data = browser();
  use(data);
  await store.create({ name: 'Netflix' });
  await store.setSettings({ theme: 'dark', currency: 'USD' });
  store.clear();
  assert.deepEqual(JSON.parse(data.get('subtrack.v1')), { settings: { theme: 'dark' } });
});

test('only the owner can open a document, and the site allows the addresses sign-in needs', () => {
  const rules = readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8');
  for (const line of rules.match(/allow [^;]+;/g)) assert.match(line, /request\.auth\.uid == uid/);
  const csp = readFileSync(new URL('../vercel.json', import.meta.url), 'utf8');
  for (const host of ['apis.google.com', 'identitytoolkit.googleapis.com', 'securetoken.googleapis.com', 'firestore.googleapis.com', '*.firebaseapp.com']) assert.ok(csp.includes('https://' + host), host);
});

test('the demo keeps its samples out of the browser’s saved subscriptions', async () => {
  const mine = browser(), tab = browser(), box = m => ({ getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) });
  use(mine);
  await store.create({ name: 'Mine', cost: 1 });
  await store.setSettings({ theme: 'dark' });
  const before = mine.get('subtrack.v1');
  globalThis.sessionStorage = box(tab);
  globalThis.location = { pathname: '/app/', search: '?demo' };
  const { store: demo } = await import('../src/lib/store.js?demo');
  delete globalThis.location;
  await demo.startDemo([{ name: 'Sample' }]);
  await demo.create({ name: 'Tried', cost: 2 });
  await demo.startDemo([{ name: 'Sample' }]); // a reload keeps what was tried
  assert.deepEqual((await demo.list()).map(s => s.name), ['Sample', 'Tried']);
  assert.equal((await demo.settings()).theme, 'dark');
  assert.equal(mine.get('subtrack.v1'), before);
});
