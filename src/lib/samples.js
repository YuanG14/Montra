import { SERVICES } from './data.js';
import { iso, today } from './utils.js';

// Name, monthly price, and days until the first renewal.
const SAMPLES = [['Netflix', 549, 2], ['Spotify', 149, 5], ['YouTube Premium', 159, 9], ['iCloud+', 179, 12], ['Disney+', 369, 21], ['Canva Pro', 500, 25]];

export function sampleSubs(t = today()) {
  return SAMPLES.map(([name, cost, days]) => {
    const { category, color } = SERVICES.find(x => x.name === name);
    return { name, cost, cycle: 'monthly', nextDate: iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() + days)), category, color, status: 'active', trial: false, notes: '' };
  });
}

// Samples loaded before 2027 have no `sample` mark. They are marked only when all six are there with their
// original prices and dates; subscriptions from the form always have `cancelUrl`, so they never match.
export function markOldSamples(subs) {
  const old = SAMPLES.map(([name, cost]) => subs.find(s => s.name === name && s.cost === cost && !('sample' in s) && !('cancelUrl' in s)));
  if (old.includes(undefined)) return subs;
  const loaded = old.map((s, i) => Date.parse(s.nextDate) / 864e5 - SAMPLES[i][2]);
  return loaded.every(day => day === loaded[0]) ? subs.map(s => old.includes(s) ? { ...s, sample: true } : s) : subs;
}
