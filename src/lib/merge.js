// Combines the online copy with this browser's. For each subscription and each setting the latest change wins,
// and a deletion wins over older edits. On a tie `a` wins, so pass the online copy first: a cleared browser
// holds only default settings, which must never replace saved ones.
export function merge(a, b) {
  const deleted = { ...a.deleted };
  for (const [id, at] of Object.entries(b.deleted)) deleted[id] = Math.max(deleted[id] || 0, at);

  const subs = new Map();
  for (const s of [...a.subs, ...b.subs]) {
    const at = s.at || 0, seen = subs.get(s.id);
    if (!(at <= deleted[s.id]) && (!seen || at > (seen.at || 0))) subs.set(s.id, s);
  }

  const settings = { ...b.settings, ...a.settings }, settingsAt = { ...a.settingsAt };
  for (const [key, at] of Object.entries(b.settingsAt)) {
    if (at > (settingsAt[key] || 0)) { settings[key] = b.settings[key]; settingsAt[key] = at; }
  }
  return { subs: [...subs.values()], deleted, dismissed: [...new Set([...a.dismissed, ...b.dismissed])].slice(-300), settings, settingsAt };
}
