import test from 'node:test';
import assert from 'node:assert/strict';
import { dueSoon, leadDays } from '../src/lib/reminders.js';
import { calendarFile } from '../src/lib/ics.js';
import { iso, today } from '../src/lib/utils.js';

const inDays = n => { const t = today(); return iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n)); };
const sub = p => ({ id: 'a', name: 'Netflix', cost: 549, cycle: 'monthly', status: 'active', trial: false, nextDate: inDays(5), ...p });
const set = { currency: 'PHP', remind: 3 };
const unfold = s => s.replace(/\r\n /g, '');

test('a subscription follows the usual timing until one is picked for it', () => {
  assert.equal(leadDays(sub(), 3), 3);
  assert.equal(leadDays(sub({ cycle: 'yearly' }), 3), 7);
  assert.equal(leadDays(sub({ trial: true }), 1), 7);
  assert.equal(leadDays(sub({ trial: true, remind: 1 }), 3), 1);
  assert.equal(leadDays(sub({ remind: 0 }), 3), 0);
  assert.equal(leadDays(sub({ remind: 'soon' }), 3), 3);
});

test('picked timing decides what is due, and off is never due', () => {
  const due = p => dueSoon([sub(p)], 3, []).length;
  assert.equal(due(), 0);
  assert.equal(due({ remind: 7 }), 1);
  assert.equal(due({ nextDate: inDays(0) }), 1);
  assert.equal(due({ nextDate: inDays(0), remind: 0 }), 0);
});

test('calendar file has one repeating event per active subscription', () => {
  const file = calendarFile([sub(), sub({ id: 'b', status: 'paused' }), sub({ id: 'c', status: 'cancelled' })], set);
  assert.equal(file.match(/BEGIN:VEVENT/g).length, 1);
  assert.match(file, new RegExp(`DTSTART;VALUE=DATE:${inDays(5).replaceAll('-', '')}\r\n`));
  assert.match(file, /SUMMARY:Netflix renews\\, ₱549\r\n/);
  assert.match(file, /TRIGGER:-PT63H\r\n/); // 9 in the morning, three days before
  assert.match(file, /^BEGIN:VCALENDAR\r\n[^]*END:VCALENDAR\r\n$/);
});

test('calendar file leaves the alert out when reminders are off', () => {
  assert.doesNotMatch(calendarFile([sub({ remind: 0 })], set), /VALARM/);
});

test('a trial gets its own event, and paid renewals start one cycle later', () => {
  const file = calendarFile([sub({ trial: true, cycle: 'weekly' })], set);
  assert.equal(file.match(/BEGIN:VEVENT/g).length, 2);
  assert.match(file, /SUMMARY:Netflix trial ends/);
  assert.match(file, new RegExp(`DTSTART;VALUE=DATE:${inDays(12).replaceAll('-', '')}`));
  assert.deepEqual(file.match(/-PT\d+H/g), ['-PT159H', '-PT63H']);
});

test('month-end renewals do not skip short months', () => {
  const rule = p => calendarFile([sub(p)], set).match(/RRULE:(.*)\r/)[1];
  assert.equal(rule({ nextDate: '2024-01-31' }), 'FREQ=MONTHLY;BYMONTHDAY=28,29,30,31;BYSETPOS=-1');
  assert.equal(rule({ nextDate: '2024-01-30' }), 'FREQ=MONTHLY;BYMONTHDAY=28,29,30;BYSETPOS=-1');
  assert.equal(rule({ nextDate: '2024-01-15' }), 'FREQ=MONTHLY');
  assert.equal(rule({ nextDate: '2024-02-29', cycle: 'yearly' }), 'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=28,29;BYSETPOS=-1');
});

test('names cannot break the file, lines stay within 75 bytes, and notes stay private', () => {
  const name = 'Ünï; code, \\ \r\nEND:VCALENDAR ' + '日本'.repeat(20);
  const file = calendarFile([sub({ name, notes: 'secret', cancelUrl: 'https://private.example' })], set);
  for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.equal(file.split('\r\n').filter(l => l === 'END:VCALENDAR').length, 1);
  assert.ok(unfold(file).includes('SUMMARY:Ünï\\; code\\, \\\\ \\nEND:VCALENDAR 日本'));
  assert.doesNotMatch(file, /secret|private/);
});
