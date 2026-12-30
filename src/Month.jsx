import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { money, iso, today } from './lib/utils.js';
import { monthGrid, renewalsInGrid, renewalsInMonth } from './lib/calendar.js';
import { longDay, monthSummary } from './lib/month.js';
import { Tile, Pill, CYCW } from './components.jsx';
import { calm, turnLeaf } from './motion.jsx';

const monthName = d => d.toLocaleDateString('en-US', { month: 'long' });

// `upcoming` is every active subscription as { s, d, days }, soonest first.
export default function Month({ subs, cur, upcoming, A }) {
  const now = today();
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [selected, setSelected] = useState(now);
  const y = month.getFullYear(), m = month.getMonth();
  const events = useMemo(() => renewalsInMonth(subs, y, m), [subs, y, m]);
  const grid = useMemo(() => monthGrid(y, m), [y, m]);
  const byDay = useMemo(() => {
    const map = new Map();
    renewalsInGrid(subs, y, m).forEach(e => map.set(iso(e.date), [...(map.get(iso(e.date)) || []), e]));
    return map;
  }, [subs, y, m]);
  const due = byDay.get(iso(selected)) || [];
  const away = y !== now.getFullYear() || m !== now.getMonth();

  const sheet = useRef(), layer = useRef(), turning = useRef(null);
  const go = date => {
    const to = new Date(date.getFullYear(), date.getMonth(), 1);
    if (+to !== +month && !calm()) turning.current = { old: sheet.current.cloneNode(true), forward: to > month };
    setMonth(to);
    setSelected(date);
  };
  useLayoutEffect(() => {
    if (!turning.current) return;
    const { old, forward } = turning.current;
    turning.current = null;
    turnLeaf(layer.current, old, sheet.current, forward);
  }, [y, m]);
  const prev = new Date(y, m - 1, 1), next = new Date(y, m + 1, 1);

  return (
    <section id="month" className="leaf month">
      <div className="month-head">
        <h1 key={`${y}-${m}`} className="inked">{monthName(month)}{y !== now.getFullYear() && <small>{y}</small>}</h1>
        <p aria-live="polite">{monthSummary(events, month, now, upcoming[0], cur)}</p>
      </div>
      <div className="month-nav">
        <button className="text-action" onClick={() => go(prev)} aria-label={`Previous month, ${monthName(prev)}`}>‹ {monthName(prev)}</button>
        {(away || iso(selected) !== iso(now)) && <button className="text-action" onClick={() => go(now)}>Today</button>}
        <button className="text-action" onClick={() => go(next)} aria-label={`Next month, ${monthName(next)}`}>{monthName(next)} ›</button>
      </div>
      <div className="paper">
        <div className="month-stage">
        <div className="month-sheet" ref={sheet}>
          <div className="week" aria-hidden="true">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d}>{d}</span>)}</div>
          <div className="days">
            {grid.map(({ date, key, inMonth }, i) => {
              const list = byDay.get(key) || [];
              return (
                <button key={key} type="button" className={'day' + (inMonth ? '' : ' outside')} onClick={() => setSelected(date)}
                  aria-pressed={key === iso(selected)} aria-current={key === iso(now) ? 'date' : undefined}
                  aria-label={`${date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}, ${list.length ? list.map(e => e.sub.name).join(', ') + (list.length > 1 ? ' renew' : ' renews') : 'no renewals'}`}>
                  <span className="day-n">{date.getDate()}</span>
                  {list.length > 0 && <span className="day-due" style={{ '--i': i }}><Tile s={list[0].sub} />{list.length > 1 ? <span>+{list.length - 1}</span> : <span className="day-cost">{money(list[0].sub.cost, cur)}</span>}</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div className="turn" ref={layer} aria-hidden="true" inert="" />
        </div>
        <div className="day-page">
          <div aria-live="polite">
            <div key={iso(selected)} className="day-entry">
            <h2>{selected.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
            {due.length ? (
              <ul className="day-list">
                {due.map(({ key, sub }) => (
                  <li key={key}>
                    <p><b>{sub.name}</b> renews and charges {money(sub.cost, cur)}. It comes back every {CYCW[sub.cycle] || 'month'}.</p>
                    <div>
                      <button className="text-action" onClick={() => A.edit(sub.id)} aria-label={`Edit ${sub.name}`}>Edit</button>
                      <button className="text-action" onClick={() => A.cancel(sub.id)} aria-label={`How to cancel ${sub.name}`}>How to cancel</button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="day-none">Nothing renews on this day.</p>}
            </div>
          </div>
          {upcoming.length > 0 && <>
            <h3>Coming up</h3>
            <ul className="next-list">
              {upcoming.slice(0, 4).map(({ s, d, days }) => <li key={s.id}><span><b>{s.name}</b><small>{longDay(d)}, {money(s.cost, cur)}</small></span><Pill days={days} /></li>)}
            </ul>
          </>}
        </div>
      </div>
    </section>
  );
}
