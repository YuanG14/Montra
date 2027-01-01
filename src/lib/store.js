// Data layer: this browser's copy of everything. account.js keeps the account's online copy in step with it.
// Each change is stamped with its time, so copies from two devices can be combined (see merge.js).
import { markOldSamples } from './samples.js';
import { merge } from './merge.js';

// The demo at /app/?demo is the same app, but its data lives in this tab only and never mixes with an account's.
export const demo = typeof location !== 'undefined' && location.pathname.startsWith('/app/') && new URLSearchParams(location.search).has('demo');
const box = () => demo ? sessionStorage : localStorage;

const ST = {};
{
  const KEY = 'subtrack.v1';
  const isObject = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const usable = d => isObject(d) && (!d.subs || (Array.isArray(d.subs) && d.subs.every(isObject))) && (!d.dismissed || Array.isArray(d.dismissed)) && [d.deleted, d.settings, d.settingsAt].every(x => !x || isObject(x));
  // Copies unreadable data to a free key and returns that key. Throws if there is no room,
  // which stops the caller before it can overwrite the only copy.
  const keep = raw => {
    for (let n = 1; ; n++) {
      const key = KEY + '.damaged' + (n > 1 ? '-' + n : ''), old = box().getItem(key);
      if (old === null) box().setItem(key, raw);
      if (old === null || old === raw) return key;
    }
  };
  const load = () => {
    const raw = box().getItem(KEY);
    if (raw === null) return { data: {}, damaged: null };
    let data;
    try { data = JSON.parse(raw); } catch (e) { /* handled below */ }
    return usable(data) ? { data, damaged: null } : { data: {}, damaged: raw };
  };
  const read = () => load().data;
  const write = d => {
    const { damaged } = load();
    if (damaged !== null) keep(damaged);
    box().setItem(KEY, JSON.stringify(d));
  };
  const fill = d => ({ subs: markOldSamples(d.subs || []), dismissed: d.dismissed || [], settings: Object.assign({ currency: 'PHP', budget: 0, remind: 3, theme: 'system', offerSamples: true }, d.settings), deleted: d.deleted || {}, settingsAt: d.settingsAt || {} });
  const get = () => fill(read());
  // Never earlier than the change before it, even if the device's clock was moved back.
  const stamp = (before = 0) => Math.max(Date.now(), before + 1);
  const setting = (d, p) => { for (const k in p) if (d.settings[k] !== p[k]) { d.settings[k] = p[k]; d.settingsAt[k] = stamp(d.settingsAt[k]); } };
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  ST.store = {
    // Key holding a copy of the saved data if it could not be read, otherwise null
    async damaged() { const { damaged } = load(); return damaged === null ? null : keep(damaged); },
    async list() { return get().subs; },
    async dismissed() { return get().dismissed; },
    async dismiss(key) { const d = get(); if (!d.dismissed.includes(key)) d.dismissed.push(key); d.dismissed = d.dismissed.slice(-300); write(d); },
    async settings() { return get().settings; },
    async setSettings(p) { const d = get(); setting(d, p); write(d); },
    async create(s) { const d = get(); s.id = uid(); s.at = stamp(); d.subs.push(s); write(d); return s; },
    async update(id, p) { const d = get(); d.subs = d.subs.map(x => x.id === id ? { ...x, ...p, at: stamp(x.at) } : x); write(d); },
    async remove(id) { const d = get(); d.deleted[id] = stamp(d.subs.find(x => x.id === id)?.at); d.subs = d.subs.filter(x => x.id !== id); write(d); },
    // Fills a new demo with samples, in the theme already chosen for Montra.
    async startDemo(list) {
      if (box().getItem(KEY) !== null) return;
      let theme = 'system';
      try { theme = JSON.parse(localStorage.getItem(KEY)).settings.theme || theme; } catch { /* nothing saved, or unreadable */ }
      write({ settings: { theme } });
      await this.addSamples(list);
    },
    // Samples carry `sample: true` until they are edited. Removing them also stops the offer to load them again.
    async addSamples(list) { const d = get(); d.subs.push(...list.map(s => ({ ...s, id: uid(), sample: true }))); write(d); },
    async removeSamples() { const d = get(); d.subs = d.subs.filter(x => !x.sample); setting(d, { offerSamples: false }); write(d); },
    // The online copy is text. Samples stay out of it. Throws if the copy can't be read, so it is never overwritten.
    combine(online) {
      const d = get(), mine = { ...d, subs: d.subs.filter(s => !s.sample) };
      if (online === null) return JSON.stringify(mine);
      const copy = JSON.parse(online);
      if (!usable(copy)) throw new Error('The online copy could not be read.');
      return JSON.stringify(merge(fill(copy), mine));
    },
    // Takes in the combined copy, keeping anything changed here in the meantime. Returns whether anything is new.
    adopt(online) {
      const d = get(), next = merge(fill(JSON.parse(online)), d);
      if (JSON.stringify(next) === JSON.stringify(d)) return false;
      write(next);
      return true;
    },
    // After signing out or deleting the account, this browser keeps only how Montra looks.
    clear() { write({ settings: { theme: get().settings.theme } }); }
  };
}
export const store = ST.store;

// Runs a change and returns a message for the user if it could not be saved, or '' if it was.
export async function attempt(change) {
  try { await change(); return ''; } catch (e) {
    console.error(e);
    return "Montra couldn't save that change. This browser's storage may be full or blocked.";
  }
}
