import { nextRenewal, daysUntil, iso, onTrial } from './utils.js';
export const TIMINGS = [1, 3, 7];
// The timing used until someone picks one for the subscription. Free trials and yearly plans get at least 7 days.
export const usualLead = (trial, cycle, remind) => (trial || cycle === 'yearly' ? Math.max(remind, 7) : remind);
// Days before renewal to remind, or 0 for off. `s.remind` is only saved when it was picked for that subscription.
export const leadDays = (s, remind, trial = onTrial(s)) => (s.remind === 0 || TIMINGS.includes(s.remind) ? s.remind : usualLead(trial, s.cycle, remind));
// Active subscriptions whose reminder has started and has not been dismissed.
export function dueSoon(subs, remind, dismissed) {
  return subs.filter(s => s.status === 'active').map(s => {
    const d = nextRenewal(s);
    return { s, d, days: daysUntil(d), trial: onTrial(s), key: s.id + ':' + iso(d), win: leadDays(s, remind) };
  }).filter(x => x.win && x.days <= x.win && !dismissed.includes(x.key)).sort((a, b) => a.d - b.d);
}
