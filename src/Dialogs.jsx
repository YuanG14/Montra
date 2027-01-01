import { useEffect, useRef, useState } from 'react';
import { iso, today, money, fmt, onTrial } from './lib/utils.js';
import { CYCW, cap, Icon, Tile, Pill } from './components.jsx';
import { guideFor, safeUrl, GENERIC } from './lib/cancel.js';
import { CATEGORIES, SERVICES } from './lib/data.js';
import { TIMINGS, usualLead } from './lib/reminders.js';
import { calendarFile } from './lib/ics.js';

const reveal = el => { if (el) el.scrollIntoView({ block: 'nearest' }); };

// `problem` is a failed save. It shows in here because the page behind an open dialog is covered.
export function Modal({ onClose, problem, children, ...rest }) {
  const r = useRef();
  // The buttons remove the dialog without closing it, so the browser doesn't hand focus back by itself.
  useEffect(() => {
    const from = document.activeElement;
    r.current.showModal();
    // A deleted row takes its button with it, so focus goes to the page heading instead.
    return () => {
      const heading = document.querySelector('main h1');
      if (heading) heading.tabIndex = -1;
      (from.isConnected ? from : heading)?.focus({ preventScroll: true });
    };
  }, []);
  return <dialog ref={r} onClose={onClose} {...rest}>{children}{problem && <p className="form-error" role="alert" ref={reveal}>{problem}</p>}</dialog>;
}

export const DialogHead = ({ id, heading, onClose, children }) => (
  <header>
    <h2 id={id} ref={heading} tabIndex={-1}>{children}</h2>
    <button type="button" className="ib" aria-label="Close" onClick={onClose}><Icon><path d="M6 6l12 12M18 6L6 18" /></Icon></button>
  </header>
);
const daysBefore = n => `${n} day${n > 1 ? 's' : ''}`;

const blank = () => ({ name: '', cost: '', cycle: 'monthly', nextDate: iso(today()), category: 'Entertainment', trial: false, notes: '', cancelUrl: '', color: '#6C47FF' });

const BRAND_COLORS = [
  ['#6C47FF', 'Purple'], ['#E50914', 'Red'], ['#1DB954', 'Green'], ['#113CCF', 'Dark blue'], ['#00A8E1', 'Sky blue'], ['#FA243C', 'Pinkish red'],
  ['#3693F5', 'Light blue'], ['#4285F4', 'Blue'], ['#D83B01', 'Orange'], ['#7D2AE8', 'Violet'], ['#10A37F', 'Teal'], ['#2B2B2B', 'Black']
];

export function FormDialog({ sub, cur, remind, onSave, onClose, problem }) {
  // A finished trial starts unticked, so moving its date forward does not restart it.
  const [v, setV] = useState(() => (sub ? { ...sub, trial: onTrial(sub) } : blank()));
  const [error, setError] = useState('');
  const title = useRef(), name = useRef(), cost = useRef();
  // With a mouse, typing can start at once. On touch screens that would open the keyboard over the logos.
  const mouse = window.matchMedia('(hover:hover)').matches;
  useEffect(() => (mouse ? name : title).current.focus({ preventScroll: true }), []);
  const on = k => e => {
    setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
    if (error) setError('');
  };
  const choose = (x, e) => {
    setV({ ...v, name: x.name, category: x.category, color: x.color });
    setError('');
    // `detail` is 0 for a key press, where the focus should stay on the logo.
    if (mouse && e.detail) cost.current.focus();
  };
  const submit = e => {
    e.preventDefault();
    const price = Number(v.cost);
    if (!v.name.trim()) return setError('Enter a subscription name to continue.');
    if (v.cost === '' || !Number.isFinite(price) || price < 0) return setError('Enter a valid price of zero or more.');
    if (!v.nextDate) return setError('Choose the next renewal date.');
    onSave({ ...v, name: v.name.trim(), cost: price, notes: (v.notes || '').trim(), color: v.color || '#6C47FF' }, sub && sub.id);
  };
  const trouble = error || problem;
  const symbol = money(0, cur).replace(/[\d.,\s]/g, '');
  const lead = v.remind ?? usualLead(v.trial, v.cycle, remind);
  return (
    <Modal onClose={onClose} className="sub-dialog" aria-labelledby="form-title">
      <form className="sub-form" onSubmit={submit}>
        <DialogHead id="form-title" heading={title} onClose={onClose}>{sub ? 'Edit subscription' : 'Add a subscription'}</DialogHead>
        <div className="form-body">
          {!sub && (
            <div className="logo-pick" role="group" aria-label="Popular services">
              {SERVICES.map(x => <button type="button" key={x.name} aria-label={x.name} title={x.name} aria-pressed={v.name === x.name} onClick={e => choose(x, e)}><Tile s={x} /></button>)}
            </div>
          )}
          <label className="field name-field">{sub ? 'Name' : 'Pick a service above, or type a name'}
            <input ref={name} required maxLength="60" value={v.name} onChange={on('name')} />
            {v.name.trim() && <Tile key={v.name} s={v} />}
          </label>
          <div className="pair">
            <label className="field price-field" style={{ '--symbol': symbol.length }}>Price
              <span aria-hidden="true">{symbol}</span>
              <input ref={cost} type="number" inputMode="decimal" min="0" step="0.01" required placeholder="0.00" value={v.cost} onChange={on('cost')} />
            </label>
            <fieldset className="every">
              <legend>Every</legend>
              <div>{Object.entries(CYCW).map(([k, word]) => <label key={k}><input type="radio" name="cycle" value={k} checked={v.cycle === k} onChange={on('cycle')} /><span>{cap(word)}</span></label>)}</div>
            </fieldset>
          </div>
          <div className="pair">
            <label className="field">{v.trial ? 'Trial ends' : 'Next renewal'}<input type="date" required value={v.nextDate} onChange={on('nextDate')} /></label>
            <label className="field">Category<select value={v.category} onChange={on('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
          </div>
          <label className="check"><input type="checkbox" checked={!!v.trial} onChange={e => setV({ ...v, trial: e.target.checked, remind: undefined })} />This is a free trial</label>
          <fieldset className="every four">
            <legend>Remind me before {v.trial ? 'the trial ends' : 'it renews'}</legend>
            <div>{[0, ...TIMINGS].map(n => <label key={n}><input type="radio" name="remind" checked={lead === n} onChange={() => setV({ ...v, remind: n })} /><span>{n ? daysBefore(n) : 'Off'}</span></label>)}</div>
          </fieldset>
          <details className="more" open={!!sub && !!(sub.notes || sub.cancelUrl)}>
            <summary>Color, notes and cancel link<Icon size={20}><path d="M6 9l6 6 6-6" /></Icon></summary>
            <span className="field-caption">Card color</span>
            <div className="color-options" role="group" aria-label="Card color">
              <div>{BRAND_COLORS.map(([color, label]) => <button key={color} type="button" className={'color-swatch' + (v.color === color ? ' selected' : '')} style={{ '--swatch': color }} aria-label={label} title={label} aria-pressed={v.color === color} onClick={() => setV({ ...v, color })} />)}</div>
              <label>Custom<input type="color" value={v.color || '#6C47FF'} onChange={on('color')} /></label>
            </div>
            <label className="field">Notes<input maxLength="120" value={v.notes || ''} onChange={on('notes')} /></label>
            {/* A browser cannot point at a mistake inside closed details, so the section opens first. */}
            <label className="field">Cancel link<input type="url" placeholder="https://" value={v.cancelUrl || ''} onChange={on('cancelUrl')} onInvalid={e => { e.target.closest('details').open = true; }} /></label>
          </details>
        </div>
        <footer>
          {trouble && <p className="form-error" role="alert">{trouble}</p>}
          <button className="btn" type="submit">{sub ? 'Save changes' : 'Add subscription'}</button>
        </footer>
      </form>
    </Modal>
  );
}

export function SettingsDialog({ set, account, onAccount, onSave, onClose, problem }) {
  const [v, setV] = useState(set);
  const on = k => e => setV({ ...v, [k]: e.target.value });
  const systemDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const darkEnabled = v.theme === 'dark' || ((v.theme || 'system') === 'system' && systemDark);
  const toggleAppearance = () => setV({ ...v, theme: darkEnabled ? 'light' : 'dark' });
  const submit = e => { e.preventDefault(); onSave({ currency: v.currency, budget: parseFloat(v.budget) || 0, remind: +v.remind, theme: v.theme || 'system' }); };
  return (
    <Modal onClose={onClose} problem={problem}>
      <form onSubmit={submit}>
        <h2>Settings</h2>
        <div className="appearance-setting">
          <div><b>Dark mode</b><p className="settings-hint mu sm">Turn on a darker appearance across Montra.</p></div>
          <button type="button" className={'switch-control' + (darkEnabled ? ' is-on' : '')} role="switch" aria-checked={darkEnabled} aria-label="Dark mode" onClick={toggleAppearance}><span /></button>
        </div>
        <label>Currency<select value={v.currency} onChange={on('currency')}>{['PHP', 'USD', 'EUR', 'GBP', 'JPY', 'INR', 'SGD', 'AUD'].map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Monthly budget (0 means no budget)<input type="number" min="0" step="1" value={v.budget} onChange={on('budget')} /></label>
        <label>Usual reminder
          <select value={v.remind} onChange={on('remind')} aria-describedby="remind-hint">{TIMINGS.map(n => <option key={n} value={n}>{daysBefore(n)} before renewal</option>)}</select>
        </label>
        <p id="remind-hint" className="settings-hint mu sm">Free trials and yearly plans get at least 7 days. To change one subscription, edit it.</p>
        {onAccount && <div className="account-setting"><div><b>Account</b><p className="settings-hint mu sm">{account.email ? `Signed in as ${account.email}` : 'Sign in to get your subscriptions back after clearing this browser.'}</p></div><button type="button" className="btn ghost sm-btn" onClick={onAccount}>{account.email ? 'Manage account' : 'Sign in'}</button></div>}
        <div className="acts"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn">Save settings</button></div>
      </form>
    </Modal>
  );
}

const CALENDAR_FILE = 'montra-renewals.ics';

export function RemindersDialog({ items, subs, set, A, onClose, problem }) {
  const [note, setNote] = useState('');
  const title = useRef();
  const active = subs.some(s => s.status === 'active');
  useEffect(() => title.current.focus({ preventScroll: true }), []);
  // The dismissed row takes its button with it, so focus goes to the heading.
  const dismiss = async key => { if (await A.dismiss(key)) title.current?.focus({ preventScroll: true }); };
  const download = () => {
    const url = URL.createObjectURL(new Blob([calendarFile(subs, set)], { type: 'text/calendar;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: CALENDAR_FILE }).click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    setNote(`Open ${CALENDAR_FILE} from your downloads and choose your calendar app.`);
  };
  const groups = [['Today', items.filter(x => x.days === 0)], ['Next 7 days', items.filter(x => x.days > 0)]];
  return (
    <Modal onClose={onClose} className="sub-dialog" aria-labelledby="reminders-title">
      <div className="sub-form">
        <DialogHead id="reminders-title" heading={title} onClose={onClose}>Reminders</DialogHead>
        <div className="form-body">
          {problem && <p className="form-error" role="alert" ref={reveal}>{problem}</p>}
          {groups.map(([name, list]) => list.length > 0 && (
            <section key={name} className="due">
              <h3>{name}</h3>
              <ul>
                {list.map(x => (
                  <li key={x.key}>
                    <Tile s={x.s} />
                    <div><b>{x.s.name}</b><p className="mu">{x.trial ? 'Trial ends' : 'Renews'} {fmt(x.d)}{x.trial ? ', then ' : ', '}{money(x.s.cost, set.currency)}</p></div>
                    {x.days > 0 && <Pill days={x.days} />}
                    <div className="racts">
                      <button className="btn ghost sm-btn" aria-label={`How to cancel ${x.s.name}`} onClick={() => A.cancel(x.s.id)}>How to cancel</button>
                      <button className="btn ghost sm-btn" aria-label={`Dismiss ${x.s.name}`} onClick={() => dismiss(x.key)}>Dismiss</button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!items.length && <p className="due-none">{active ? 'Nothing needs your attention right now.' : 'Add a subscription and its reminders will show up here.'}</p>}
          <p className="usual"><span>Montra usually reminds you {daysBefore(set.remind)} before.</span><button className="btn ghost sm-btn" onClick={A.settings}>Change in Settings</button></p>
        </div>
        {active && (
          <footer className="to-calendar">
            <h3>Get alerts when Montra is closed</h3>
            <p className="mu">Add your renewals to the calendar on your phone or computer. After changing a price, date or subscription, download the file again. Google Calendar may use its own alert times.</p>
            <button className="btn" onClick={download}>Download calendar file</button>
            <p className="saved" role="status">{note}</p>
          </footer>
        )}
      </div>
    </Modal>
  );
}

// The safe button comes first, so it has the focus when the dialog opens.
export function DeleteDialog({ sub, onDelete, onClose, problem }) {
  return (
    <Modal onClose={onClose} problem={problem} aria-labelledby="delete-title" aria-describedby="delete-text">
      <div>
        <h2 id="delete-title">Delete {sub.name}?</h2>
        <p id="delete-text" className="dialog-text">Its price, renewal date and notes will be erased from Montra. This cannot be undone, and it does not cancel the subscription itself.</p>
        <div className="acts"><button className="btn ghost" onClick={onClose}>Keep it</button><button className="btn danger" onClick={() => onDelete(sub.id)}>Delete</button></div>
      </div>
    </Modal>
  );
}

export function CancelDialog({ sub, name, A, onClose, problem }) {
  const n = sub ? sub.name : name, e = guideFor(n);
  const url = safeUrl(sub && sub.cancelUrl) || (e && e.url) || null;
  return (
    <Modal onClose={onClose} problem={problem}>
      <div>
        <h2>How to cancel {n}</h2>
        {!e && <p className="mu sm">No guide for this one yet, so here are the usual steps.</p>}
        <ol className="steps">{(e ? e.steps : GENERIC).map((t, i) => <li key={i}>{t}</li>)}</ol>
        <p className="mu sm">Subscribed through the App Store, Google Play, a mobile wallet or your phone carrier? Cancel there instead, because the service's own page cannot end it. Menus change, so search "{n} cancel" if a step does not match.</p>
        <div className="acts">
          {url && <a className="btn" href={url} target="_blank" rel="noopener noreferrer">Open account page</a>}
          {sub && sub.status !== 'cancelled' && <button className="btn ghost" onClick={async () => { if (await A.status(sub.id, 'cancelled')) onClose(); }}>Mark as cancelled</button>}
          <button className="btn ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </Modal>
  );
}
