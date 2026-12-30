import { money, r2 } from './utils.js';

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const count = (n, one, many = one + 's') => `${WORDS[n] || n} ${n === 1 ? one : many}`;
export const longDay = d => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

// The sentence beside the month's name. `events` are that month's renewals in date order;
// `next` is the next renewal in any month, as { s, d }.
export function monthSummary(events, month, now, next, cur) {
  const current = month.getFullYear() === now.getFullYear() && month.getMonth() === now.getMonth();
  const name = month.toLocaleDateString('en-US', { month: 'long' });
  const total = money(r2(events.reduce((sum, e) => sum + Number(e.sub.cost), 0)), cur);
  const first = events.length
    ? `${count(events.length, 'renewal')} ${current ? 'this month' : 'in ' + name}, ${total} in all.`
    : `Nothing renews ${current ? 'this month' : 'in ' + name}.`;
  return current && next ? `${first} Next is ${next.s.name}, ${next.d.getTime() === now.getTime() ? 'today' : 'on ' + longDay(next.d)}.` : first;
}
