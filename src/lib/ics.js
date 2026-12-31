import { addCycle, iso, money, nextRenewal, onTrial, parse } from './utils.js';
import { leadDays } from './reminders.js';

const EVERY = { weekly: 'week', monthly: 'month', yearly: 'year' };
const day = d => iso(d).replaceAll('-', '');
const text = s => String(s).replace(/\\/g, '\\\\').replace(/\r\n|\r|\n/g, '\\n').replace(/[;,]/g, '\\$&');

// The format allows 75 bytes a line. Longer lines continue on the next one after a space.
function fold(line) {
  const bytes = new TextEncoder();
  let out = '', size = 0;
  for (const c of line) {
    const n = bytes.encode(c).length;
    if (size + n > 75) { out += '\r\n '; size = 1; }
    out += c; size += n;
  }
  return out;
}

// Plain "monthly" skips months without a 29th, 30th or 31st, while Montra moves those renewals to the month's last day.
function rule(cycle, anchor) {
  const date = anchor.getDate();
  if (cycle === 'weekly') return 'FREQ=WEEKLY';
  if (cycle === 'yearly') return date === 29 && anchor.getMonth() === 1 ? 'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1' : 'FREQ=YEARLY';
  return date > 28 ? `FREQ=MONTHLY;BYMONTHDAY=${[28, 29, 30, 31].filter(n => n <= date).join(',')};BYSETPOS=-1` : 'FREQ=MONTHLY';
}

function event({ uid, start, title, about, repeat, lead, now }) {
  return [
    'BEGIN:VEVENT', `UID:${uid}@montra`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`,
    // A higher number tells calendars that support updates that this copy is newer.
    `SEQUENCE:${Math.floor(now / 1000)}`,
    `DTSTART;VALUE=DATE:${day(start)}`,
    `DTEND;VALUE=DATE:${day(new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1))}`,
    ...(repeat ? [`RRULE:${repeat}`] : []),
    `SUMMARY:${text(title)}`, `DESCRIPTION:${text(about)}`, 'TRANSP:TRANSPARENT',
    // An all-day event starts at midnight, so this lands at 9 in the morning, `lead` days before.
    ...(lead ? ['BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:-PT${lead * 24 - 9}H`, `DESCRIPTION:${text(title)}`, 'END:VALARM'] : []),
    'END:VEVENT'
  ];
}

// A calendar file with every active subscription. Notes and cancel links are left out.
export function calendarFile(subs, { currency, remind }, now = new Date()) {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Montra//Renewals//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  for (const s of subs) {
    if (s.status !== 'active' || !s.nextDate) continue;
    const anchor = parse(s.nextDate), trial = onTrial(s), price = money(s.cost, currency), about = `${price} every ${EVERY[s.cycle] || 'month'}`;
    if (trial) lines.push(...event({ uid: s.id + '-trial', start: anchor, title: `${s.name} trial ends`, about: `Then ${about}`, lead: leadDays(s, remind, true), now }));
    lines.push(...event({
      uid: s.id, start: trial ? addCycle(anchor, s.cycle) : nextRenewal(s), title: `${s.name} renews, ${price}`, about,
      repeat: rule(s.cycle, anchor), lead: leadDays(s, remind, false), now
    }));
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
