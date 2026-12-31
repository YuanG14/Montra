import { useEffect, useMemo, useState } from 'react';
import { iso, money, r2, today, yearly } from './lib/utils.js';
import { monthGrid, renewalsInMonth } from './lib/calendar.js';
import { longDay, monthSummary } from './lib/month.js';
import { Tile, info } from './components.jsx';
import { useRolling, useSeen } from './motion.jsx';

// Example subscriptions as [name, cost, colour, day of the month]. Every month has these days.
const EXAMPLES = [
  ['Netflix', 549, '#E50914', 5], ['Spotify', 149, '#1DB954', 9], ['YouTube Premium', 159, '#E62117', 14],
  ['iCloud+', 149, '#3693F5', 18], ['Canva Pro', 299, '#7D2AE8', 23], ['Disney+', 369, '#113CCF', 27]
];
const PHONE = '(max-width:600px)';

// True on small screens, where the laptop's dates are too small to tap and become a picture.
function useSmall() {
  const [small, setSmall] = useState(() => window.matchMedia(PHONE).matches);
  useEffect(() => {
    const q = window.matchMedia(PHONE), h = () => setSmall(q.matches);
    q.addEventListener('change', h);
    return () => q.removeEventListener('change', h);
  }, []);
  return small;
}

// A laptop and a phone sharing one example account. It lives in memory only and never touches saved data.
export default function Showcase() {
  const [off, setOff] = useState(() => new Set());
  const [picked, setPicked] = useState(null); // id of the subscription whose date is selected
  const [ref, seen] = useSeen();
  const small = useSmall();
  const now = today(), y = now.getFullYear(), m = now.getMonth(), month = new Date(y, m, 1);

  const subs = useMemo(() => EXAMPLES.map(([name, cost, color, day]) => (
    { id: name, name, cost, color, cycle: 'monthly', status: 'active', nextDate: iso(new Date(y, m, day)) })), [y, m]);
  const due = useMemo(() => new Map(renewalsInMonth(subs, y, m).map(e => [iso(e.date), e])), [subs, y, m]);
  const days = useMemo(() => {
    const grid = monthGrid(y, m), last = grid.findLastIndex(d => d.inMonth);
    return grid.slice(0, Math.ceil((last + 1) / 7) * 7);
  }, [y, m]);

  const on = subs.filter(s => !off.has(s.id));
  const total = r2(on.reduce((sum, s) => sum + yearly(s), 0)), saved = r2(subs.reduce((sum, s) => sum + yearly(s), 0) - total);
  const shown = useRolling(total);
  const next = on.map(s => ({ s, ...info(s) })).sort((a, b) => a.d - b.d)[0];
  const chosen = [...due.values()].find(e => e.id === picked);

  const flip = id => {
    setOff(o => { const n = new Set(o); if (!n.delete(id)) n.add(id); return n; });
    if (id === picked) setPicked(null);
  };

  return (
    <div className="showcase">
      <p className="try"><b>Try it.</b> Switch a subscription off on the phone{small ? ' and watch the laptop change.' : ', or pick a logo on the laptop’s calendar.'}</p>
      <div ref={ref} className={'devices' + (seen ? ' in' : '')}>
        <div className="laptop" role="group" aria-label="Montra on a laptop, with example subscriptions">
          <div className="lap-lid"><div className="lap-screen">
            <b className="lap-brand" aria-hidden="true">Montra</b>
            <div className="lap-head">
              <p className="lap-month">{month.toLocaleDateString('en-US', { month: 'long' })}</p>
              <p>{chosen ? `${chosen.sub.name} renews on ${longDay(chosen.date)} and charges ${money(chosen.sub.cost)}.` : monthSummary([...due.values()].filter(e => !off.has(e.id)), month, now, next)}</p>
            </div>
            <div className="lap-paper">
              <div className="week" aria-hidden="true">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d}>{d}</span>)}</div>
              <div className="lap-days">
                {days.map(({ date, key, inMonth }) => {
                  const e = due.get(key), gone = !!e && off.has(e.id), Cell = e && !small ? 'button' : 'span';
                  return (
                    <Cell key={key} className={'lap-day' + (inMonth ? '' : ' outside') + (gone ? ' gone' : '') + (e && e.id === picked ? ' picked' : '')}
                      {...(Cell === 'button'
                        ? { type: 'button', disabled: gone, 'aria-pressed': e.id === picked, 'aria-label': `${longDay(date)}, ${e.sub.name} ${gone ? 'is switched off' : 'renews'}`, onClick: () => setPicked(p => p === e.id ? null : e.id) }
                        : { 'aria-hidden': true })}>
                      <span className={key === iso(now) ? 'lap-today' : undefined}>{date.getDate()}</span>
                      {e && <Tile s={e.sub} />}
                    </Cell>
                  );
                })}
              </div>
            </div>
          </div></div>
          <div className="lap-base" aria-hidden="true" />
        </div>

        <div className="phone" role="group" aria-label="Montra on a phone, with example subscriptions">
          <div className="ph-screen">
            <p>Yearly total</p>
            <p className="ph-total" aria-hidden="true">{money(shown)}</p>
            <p className={'ph-saved' + (saved ? ' good' : ' mu')} role="status"><span className="sim-sr">Yearly total {money(total)}. </span>{saved ? `You’d save ${money(saved)} a year` : 'Switch one off to save'}</p>
            <ul className="ph-list">
              {subs.map(s => (
                <li key={s.id}>
                  <button type="button" role="switch" aria-checked={!off.has(s.id)} aria-label={`${s.name}, ${money(s.cost)} a month`} className={s.id === picked ? 'picked' : undefined} onClick={() => flip(s.id)}>
                    <Tile s={s} /><span className="grow"><b>{s.name}</b><small>{money(s.cost)} a month</small></span><i />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="mu sm">Example subscriptions. Nothing you change here is saved.</p>
    </div>
  );
}
