import { useEffect, useRef, useState } from 'react';
import { money, fmt, nextRenewal, daysUntil, ink, slug, onTrial } from './lib/utils.js';

export const CYC = { weekly: 'wk', monthly: 'mo', yearly: 'yr' };
export const CYCW = { weekly: 'week', monthly: 'month', yearly: 'year' };
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const info = s => { const d = nextRenewal(s); return { d, days: daysUntil(d) }; };

export function Pill({ days }) {
  const c = days <= 3 ? 'red' : days <= 7 ? 'amb' : days <= 30 ? 'grn' : 'pur';
  return <span className={'pill ' + c}>{days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}</span>;
}

// Brand-colored initial. A logo at public/logos/<name>.svg replaces it automatically.
export function Tile({ s, size = 'normal' }) {
  const [logo, setLogo] = useState(false);
  const [bad, setBad] = useState(false);
  return (
    <span aria-hidden="true" className={'tile' + (logo ? ' logo' : '') + (size === 'large' ? ' tile-large' : '')} style={{ background: s.color || '#6C47FF', color: ink(s.color || '#6C47FF') }}>
      {(s.name || '?')[0].toUpperCase()}
      {!bad && <img src={`/logos/${slug(s.name || '')}.svg`} alt="" onLoad={() => setLogo(true)} onError={() => setBad(true)} />}
    </span>
  );
}

function Menu({ s, A }) {
  const r = useRef();
  useEffect(() => {
    const h = e => { if (r.current && !r.current.contains(e.target)) r.current.open = false; };
    document.addEventListener('click', h);
    return () => document.removeEventListener('click', h);
  }, []);
  const esc = e => { if (e.key === 'Escape' && r.current.open) { r.current.open = false; r.current.querySelector('summary').focus(); } };
  const go = fn => () => { r.current.open = false; fn(); };
  return (
    <details className="menu" ref={r} onKeyDown={esc}>
      <summary aria-label={`Options for ${s.name}`}>&#8943;</summary>
      <div className="mi">
        <button onClick={go(() => A.edit(s.id))}>Edit</button>
        <button onClick={go(() => A.cancel(s.id))}>How to cancel</button>
        <button onClick={go(() => A.status(s.id, s.status === 'paused' ? 'active' : 'paused'))}>{s.status === 'paused' ? 'Resume' : 'Pause'}</button>
        <button onClick={go(() => A.status(s.id, s.status === 'cancelled' ? 'active' : 'cancelled'))}>{s.status === 'cancelled' ? 'Reactivate' : 'Mark as cancelled'}</button>
        <button className="danger" onClick={go(() => A.del(s.id))}>Delete</button>
      </div>
    </details>
  );
}

// One line of the ruled list on All subscriptions.
export function SubRow({ s, cur, A }) {
  const on = s.status === 'active';
  const { d, days } = info(s);
  return (
    <li className="sub-row">
      <Tile s={s} />
      <div className="grow">
        <h2>{s.name}</h2>
        <small className="sub-category">{s.category || 'Other'}</small>
        {s.notes && <p className="note">{s.notes}</p>}
      </div>
      <div className="sub-when">
        {on ? <><span>{onTrial(s) ? 'Trial ends' : 'Renews'} {fmt(d)}</span><Pill days={days} /></> : <span key={s.status} className={'pill stamped ' + (s.status === 'cancelled' ? 'red' : 'amb')}>{cap(s.status || 'active')}</span>}
        {onTrial(s) && <span className="pill">Trial</span>}
      </div>
      <div className="sub-price"><b>{money(s.cost, cur)}</b><small>{on ? 'every' : 'was every'} {CYCW[s.cycle] || 'month'}</small></div>
      <Menu s={s} A={A} />
    </li>
  );
}
