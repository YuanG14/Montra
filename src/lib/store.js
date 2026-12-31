// Data layer. Everything is async on purpose: in the backend phase (MongoDB),
// only this file changes (to call the API) and the rest of the app stays the same.
import { markOldSamples } from './samples.js';

const ST = {};
{
  const KEY = 'subtrack.v1';
  const isObject = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const usable = d => isObject(d) && (!d.subs || (Array.isArray(d.subs) && d.subs.every(isObject))) && (!d.dismissed || Array.isArray(d.dismissed));
  // Copies unreadable data to a free key and returns that key. Throws if there is no room,
  // which stops the caller before it can overwrite the only copy.
  const keep = raw => {
    for (let n = 1; ; n++) {
      const key = KEY + '.damaged' + (n > 1 ? '-' + n : ''), old = localStorage.getItem(key);
      if (old === null) localStorage.setItem(key, raw);
      if (old === null || old === raw) return key;
    }
  };
  const load = () => {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return { data: {}, damaged: null };
    let data;
    try { data = JSON.parse(raw); } catch (e) { /* handled below */ }
    return usable(data) ? { data, damaged: null } : { data: {}, damaged: raw };
  };
  const read = () => load().data;
  const write = d => {
    const { damaged } = load();
    if (damaged !== null) keep(damaged);
    localStorage.setItem(KEY, JSON.stringify(d));
  };
  const get = () => {
    const d = read();
    return { subs: markOldSamples(d.subs || []), dismissed: d.dismissed || [], settings: Object.assign({ currency: 'PHP', budget: 0, remind: 3, theme: 'system', offerSamples: true }, d.settings) };
  };
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
  ST.store = {
    // Key holding a copy of the saved data if it could not be read, otherwise null
    async damaged() { const { damaged } = load(); return damaged === null ? null : keep(damaged); },
    async list() { return get().subs; },
    async dismissed() { return get().dismissed; },
    async dismiss(key) { const d = get(); if (!d.dismissed.includes(key)) d.dismissed.push(key); d.dismissed = d.dismissed.slice(-300); write(d); },
    async settings() { return get().settings; },
    async setSettings(p) { const d = get(); d.settings = Object.assign(d.settings, p); write(d); },
    async create(s) { const d = get(); s.id = uid(); d.subs.push(s); write(d); return s; },
    async update(id, p) { const d = get(); d.subs = d.subs.map(x => x.id === id ? Object.assign({}, x, p) : x); write(d); },
    async remove(id) { const d = get(); d.subs = d.subs.filter(x => x.id !== id); write(d); },
    // Samples carry `sample: true` until they are edited. Removing them also stops the offer to load them again.
    async addSamples(list) { const d = get(); d.subs.push(...list.map(s => ({ ...s, id: uid(), sample: true }))); write(d); },
    async removeSamples() { const d = get(); d.subs = d.subs.filter(x => !x.sample); d.settings.offerSamples = false; write(d); }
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
