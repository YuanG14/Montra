import { iso } from './utils.js';

// The landing page's example subscriptions as [name, cost, colour, day of the month]. Every month has these days.
const EXAMPLES = [
  ['Netflix', 549, '#E50914', 5], ['Spotify', 149, '#1DB954', 9], ['YouTube Premium', 159, '#E62117', 14],
  ['iCloud+', 149, '#3693F5', 18], ['Canva Pro', 299, '#7D2AE8', 23], ['Disney+', 369, '#113CCF', 27]
];
export const exampleSubs = (year, month) => EXAMPLES.map(([name, cost, color, day]) => (
  { id: name, name, cost, color, day, cycle: 'monthly', status: 'active', nextDate: iso(new Date(year, month, day)) }));
