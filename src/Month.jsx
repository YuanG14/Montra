import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { money, iso, today } from './lib/utils.js';
import { monthGrid, renewalsInGrid, renewalsInMonth } from './lib/calendar.js';
import { longDay, monthSummary } from './lib/month.js';
import { Tile, Pill, CYCW } from './components.jsx';
import { calm, turnLeaf } from './motion.jsx';

const monthName = d => d.toLocaleDateString('en-US', { month: 'long' });

// What renews on one day, beside its square. On phones the stylesheet turns it into a sheet at the bottom.
function DayPopup({ date, due, cur, A, day, onClose }) {
  const box = useRef();
  const [at, setAt] = useState(null);
  useLayoutEffect(() => {
    const place = () => {
      const cell = day(), W = box.current.parentElement.clientWidth, H = box.current.parentElement.clientHeight, w = box.current.offsetWidth;
      const mid = cell.offsetLeft + cell.offsetWidth / 2, x = Math.max(12, Math.min(W - w - 12, mid - w / 2));
      // Towards the middle of the calendar, unless only the other side has room on screen.
      const r = cell.getBoundingClientRect(), room = { up: r.top, down: window.innerHeight - r.bottom }, need = box.current.offsetHeight + 12;
      const first = cell.offsetTop > H / 2 ? 'up' : 'down', other = first === 'up' ? 'down' : 'up';
      const above = (room[first] < need && room[other] > room[first] ? other : first) === 'up';
      setAt({ above, style: { '--x': x + 'px', '--tip': mid - x + 'px', [above ? '--up' : '--down']: (above ? H - cell.offsetTop : cell.offsetTop + cell.offsetHeight) + 12 + 'px' } });
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, []);
  // This runs before the popup is in place, so letting focus scroll would jump the page to the bottom of the calendar.
  useEffect(() => { box.current.focus({ preventScroll: true }); }, []);
  // Days handle their own clicks, and Edit or How to cancel opens a dialog on top; neither counts as leaving.
  const left = el => el && !box.current.contains(el) && !el.closest('.day, .day-shade, dialog');
  useEffect(() => {
    const h = e => { if (left(e.target)) onClose(false); };
    const esc = e => { if (e.key === 'Escape' && !document.querySelector('dialog[open]')) onClose(true); };
    document.addEventListener('pointerdown', h);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', h); document.removeEventListener('keydown', esc); };
  }, []);
  return <>
    <div className="day-shade" onClick={() => onClose(true)} />
    <div ref={box} className={'day-pop' + (at && at.above ? ' above' : '')} style={at ? at.style : undefined} role="dialog" aria-labelledby="day-title" tabIndex={-1}
      onBlur={e => { if (left(e.relatedTarget)) onClose(false); }}>
      <div className="day-top">
        <h2 id="day-title">{date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
        <button className="ib" onClick={() => onClose(true)} aria-label="Close"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
      </div>
      {due.length ? (
        <ul className="day-list">
          {due.map(({ key, sub }) => (
            <li key={key}>
              <Tile s={sub} />
              <div className="grow">
                <p><b>{sub.name}</b> renews and charges {money(sub.cost, cur)}. It comes back every {CYCW[sub.cycle] || 'month'}.</p>
                <div className="day-acts">
                  <button className="text-action" onClick={() => A.edit(sub.id)} aria-label={`Edit ${sub.name}`}>Edit</button>
                  <button className="text-action" onClick={() => A.cancel(sub.id)} aria-label={`How to cancel ${sub.name}`}>How to cancel</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : <p className="day-none">Nothing renews on this day.</p>}
    </div>
  </>;
}

// `upcoming` is every active subscription as { s, d, days }, soonest first.
export default function Month({ subs, cur, upcoming, A }) {
  const now = today();
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [picked, setPicked] = useState(null); // the date whose popup is open
  const y = month.getFullYear(), m = month.getMonth();
  const events = useMemo(() => renewalsInMonth(subs, y, m), [subs, y, m]);
  const grid = useMemo(() => monthGrid(y, m), [y, m]);
  const byDay = useMemo(() => {
    const map = new Map();
    renewalsInGrid(subs, y, m).forEach(e => map.set(iso(e.date), [...(map.get(iso(e.date)) || []), e]));
    return map;
  }, [subs, y, m]);
  const away = y !== now.getFullYear() || m !== now.getMonth();

  const sheet = useRef(), layer = useRef(), turning = useRef(null);
  const go = date => {
    const to = new Date(date.getFullYear(), date.getMonth(), 1);
    if (+to !== +month && !calm()) turning.current = { old: sheet.current.cloneNode(true), forward: to > month };
    setMonth(to);
    setPicked(null);
  };
  const dayButton = key => sheet.current.querySelector(`[data-day="${key}"]`);
  const closeDay = refocus => { if (refocus && picked) dayButton(iso(picked)).focus(); setPicked(null); };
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
        {away && <button className="text-action" onClick={() => go(now)}>Today</button>}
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
                <button key={key} type="button" className={'day' + (inMonth ? '' : ' outside')} data-day={key} onClick={() => setPicked(p => p && iso(p) === key ? null : date)}
                  aria-haspopup="dialog" aria-expanded={!!picked && key === iso(picked)} aria-current={key === iso(now) ? 'date' : undefined}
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
        {upcoming.length > 0 && (
          <div className="next">
            <h2>Coming up</h2>
            <ul className="next-list">
              {upcoming.slice(0, 4).map(({ s, d, days }) => <li key={s.id}><b>{s.name}</b><small>{longDay(d)}, {money(s.cost, cur)}</small><Pill days={days} /></li>)}
            </ul>
          </div>
        )}
        {picked && <DayPopup key={iso(picked)} date={picked} due={byDay.get(iso(picked)) || []} cur={cur} A={A} day={() => dayButton(iso(picked))} onClose={closeDay} />}
      </div>
    </section>
  );
}
