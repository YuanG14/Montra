import { Children, cloneElement, useEffect, useRef, useState } from 'react';
import { money, fmt, nextRenewal, daysUntil, ink, slug, onTrial } from './lib/utils.js';
import { calm, transition } from './motion.jsx';

export const CYC = { weekly: 'wk', monthly: 'mo', yearly: 'yr' };
export const CYCW = { weekly: 'week', monthly: 'month', yearly: 'year' };
export const cap = s => s[0].toUpperCase() + s.slice(1);
export const info = s => { const d = nextRenewal(s); return { d, days: daysUntil(d) }; };

// Line icon. Every shape gets a length of 1 so the stylesheet can draw it in, whatever its real size.
export const Icon = ({ size = 22, children }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{Children.map(children, c => c && (typeof c.type === 'string' ? cloneElement(c, { pathLength: 1 }) : c))}</svg>;

// Appears once the page has been scrolled about a screen down and, with `after`, once that element is clear of the button.
// `below` limits that wait to narrower screens, where the button sits over the page instead of in its margin.
// The sun and moon button. `save` stores the theme and returns whether that worked.
// Until `theme` is known, the button follows what public/start.js put on the page.
export function ThemeButton({ theme, save }) {
  const root = document.documentElement;
  const dark = theme ? theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches) : root.dataset.theme === 'dark';
  const next = dark ? 'light' : 'dark', label = `Switch to ${next} mode`;
  const toggle = e => {
    const box = e.currentTarget.getBoundingClientRect();
    transition('theme', async () => {
      if (await save(next)) root.dataset.theme = next;
      await new Promise(done => setTimeout(done)); // lets React draw the new icon before the picture is taken
    }, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  };
  return (
    <button type="button" className="ib" onClick={toggle} aria-label={label} title={label}>
      <Icon>{dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}</Icon>
    </button>
  );
}

export function BackToTop({ after, below = Infinity }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const h = () => {
      const el = after && window.innerWidth < below && document.querySelector(after);
      setOn(window.scrollY > 500 && (!el || el.getBoundingClientRect().bottom < window.innerHeight - 80));
    };
    h();
    window.addEventListener('scroll', h, { passive: true });
    window.addEventListener('resize', h);
    return () => { window.removeEventListener('scroll', h); window.removeEventListener('resize', h); };
  }, [after, below]);
  const up = () => {
    // The button hides at the top, so keyboard focus moves to the header with the page.
    document.querySelector('.brand').focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
  };
  return <button type="button" className={'to-top' + (on ? ' on' : '')} onClick={up} aria-label="Back to top" title="Back to top"><Icon><path d="M12 20V5M5 12l7-7 7 7" /></Icon></button>;
}

export function Pill({ days }) {
  const c = days <= 3 ? 'red' : days <= 7 ? 'amb' : days <= 30 ? 'grn' : 'pur';
  return <span className={'pill ' + c}>{days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`}</span>;
}

// Brand-colored initial. A logo at public/logos/<name>.svg replaces it automatically.
export function Tile({ s }) {
  const [logo, setLogo] = useState(false);
  const [bad, setBad] = useState(false);
  return (
    <span aria-hidden="true" className={'tile' + (logo ? ' logo' : '')} style={{ background: s.color || '#6C47FF', color: ink(s.color || '#6C47FF') }}>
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
  const go = fn => () => { r.current.open = false; r.current.querySelector('summary').focus(); fn(); };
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
