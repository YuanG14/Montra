import { useEffect, useRef, useState } from 'react';
import { iso, today, money, fmt, onTrial } from './lib/utils.js';
import { Tile, Pill } from './components.jsx';
import { guideFor, safeUrl, GENERIC } from './lib/cancel.js';
import { CATEGORIES, SERVICES } from './lib/data.js';

const reveal = el => { if (el) el.scrollIntoView({ block: 'nearest' }); };

// `problem` is a failed save. It shows in here because the page behind an open dialog is covered.
function Modal({ onClose, problem, children, ...rest }) {
  const r = useRef();
  // The buttons remove the dialog without closing it, so the browser doesn't hand focus back by itself.
  useEffect(() => {
    const from = document.activeElement;
    r.current.showModal();
    // A deleted row takes its button with it, so focus goes to the page heading instead.
    return () => (from.isConnected ? from : document.querySelector('main h1'))?.focus({ preventScroll: true });
  }, []);
  return <dialog ref={r} onClose={onClose} {...rest}>{children}{problem && <p className="form-error" role="alert" ref={reveal}>{problem}</p>}</dialog>;
}

const blank = () => ({ name: '', cost: '', cycle: 'monthly', nextDate: iso(today()), category: 'Entertainment', trial: false, notes: '', cancelUrl: '', color: '#6C47FF' });

const BRAND_COLORS = [
  ['#6C47FF', 'Purple'], ['#E50914', 'Red'], ['#1DB954', 'Green'], ['#113CCF', 'Dark blue'], ['#00A8E1', 'Sky blue'], ['#FA243C', 'Pinkish red'],
  ['#3693F5', 'Light blue'], ['#4285F4', 'Blue'], ['#D83B01', 'Orange'], ['#7D2AE8', 'Violet'], ['#10A37F', 'Teal'], ['#2B2B2B', 'Black']
];

export function FormDialog({ sub, onSave, onClose, problem }) {
  // A finished trial starts unticked, so moving its date forward does not restart it.
  const [v, setV] = useState(() => (sub ? { ...sub, trial: onTrial(sub) } : blank()));
  const [error, setError] = useState('');
  const on = k => e => {
    setV({ ...v, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });
    if (error) setError('');
  };
  const choose = x => { setV({ ...v, name: x.name, category: x.category, color: x.color }); setError(''); };
  const submit = e => {
    e.preventDefault();
    const cost = Number(v.cost);
    if (!v.name.trim()) return setError('Enter a subscription name to continue.');
    if (v.cost === '' || !Number.isFinite(cost) || cost < 0) return setError('Enter a valid cost of zero or more.');
    if (!v.nextDate) return setError('Choose the next renewal date.');
    onSave({ ...v, name: v.name.trim(), cost, notes: (v.notes || '').trim(), color: v.color || '#6C47FF' }, sub && sub.id);
  };
  return (
    <Modal onClose={onClose} problem={problem}>
      <form className="subscription-form" onSubmit={submit}>
        <div className="dialog-heading">
          <div className="dialog-heading-copy">
            <h2>{sub ? 'Edit subscription' : 'Add a subscription'}</h2>
            <p className="mu sm">{sub ? 'Update the details you want Montra to track.' : 'Keep the price and renewal date in one place.'}</p>
          </div>
          <div className="form-preview"><Tile s={{ name: v.name || '?', color: v.color }} size="large" /></div>
        </div>
        {!sub && (
          <section className="form-section service-picker">
            <div className="form-section-title"><b>Quick add</b><span className="mu sm">Popular services</span></div>
            <div className="chipbox">
              {SERVICES.map(x => <button type="button" className={'chip service-chip' + (v.name === x.name ? ' selected' : '')} key={x.name} aria-pressed={v.name === x.name} onClick={() => choose(x)}><span className="service-chip-dot" style={{ background: x.color }} />{x.name}</button>)}
            </div>
          </section>
        )}
        <section className="form-section">
          <div className="form-section-title"><b>Basic information</b><span className="mu sm">Required</span></div>
          <label>Subscription name<input autoFocus required maxLength="60" placeholder="e.g. Netflix" value={v.name} onChange={on('name')} /></label>
          <div className="row">
            <label>Cost<input type="number" min="0" step="0.01" required placeholder="0.00" value={v.cost} onChange={on('cost')} /></label>
            <label>Billing cycle<select value={v.cycle} onChange={on('cycle')}><option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="yearly">Yearly</option></select></label>
          </div>
          <div className="row">
            <label>Next renewal<input type="date" required value={v.nextDate} onChange={on('nextDate')} /></label>
            <label>Category<select value={v.category} onChange={on('category')}>{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select></label>
          </div>
          <div className="brand-color-field">
            <span className="field-caption">Brand color</span>
            <div className="color-options" role="group" aria-label="Choose subscription color">
              {BRAND_COLORS.map(([color, label]) => <button key={color} type="button" className={'color-swatch' + (v.color === color ? ' selected' : '')} style={{ '--swatch': color }} aria-label={label} aria-pressed={v.color === color} onClick={() => setV({ ...v, color })} />)}
              <label className="custom-color"><span>Custom</span><input type="color" aria-label="Custom brand color" value={v.color || '#6C47FF'} onChange={on('color')} /></label>
            </div>
          </div>
        </section>
        <section className="form-section optional-section">
          <div className="form-section-title"><b>Extra details</b><span className="mu sm">Optional</span></div>
          <label className="trial-toggle"><input type="checkbox" checked={!!v.trial} onChange={on('trial')} /><span><b>Free trial</b><small className="mu">Mark this if the next date is when your trial ends.</small></span></label>
          <label>Notes<input maxLength="120" placeholder="Anything you want to remember" value={v.notes || ''} onChange={on('notes')} /></label>
          <label>Cancellation link<input type="url" placeholder="https://" value={v.cancelUrl || ''} onChange={on('cancelUrl')} /></label>
        </section>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="acts form-actions"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn" type="submit">{sub ? 'Save changes' : 'Add subscription'}</button></div>
      </form>
    </Modal>
  );
}

export function SettingsDialog({ set, onSave, onClose, problem }) {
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
        <label>Remind me
          <select value={v.remind} onChange={on('remind')}>{[1, 3, 7].map(n => <option key={n} value={n}>{n} day{n > 1 ? 's' : ''} before renewal</option>)}</select>
        </label>
        <div className="acts"><button type="button" className="btn ghost" onClick={onClose}>Cancel</button><button className="btn">Save settings</button></div>
      </form>
    </Modal>
  );
}

export function RemindersDialog({ items, remind, cur, A, onClose, problem }) {
  return (
    <Modal onClose={onClose} problem={problem}>
      <div>
        <h2>Reminders</h2>
        {items.length ? (
          <ul className="rl">
            {items.map(x => (
              <li key={x.key}>
                <Tile s={x.s} />
                <div>
                  <b>{x.s.name}</b>
                  {x.trial && <span className="pill">Trial ends</span>}
                  {!x.trial && x.s.cycle === 'yearly' && <span className="pill">Yearly</span>}
                  <div className="mu sm">{money(x.s.cost, cur)} on {fmt(x.d)}</div>
                </div>
                <div className="racts">
                  <Pill days={x.days} />
                  <button className="btn ghost sm-btn" onClick={() => A.cancel(x.s.id)}>How to cancel</button>
                  <button className="btn ghost sm-btn" onClick={() => A.dismiss(x.key)}>Dismiss</button>
                </div>
              </li>
            ))}
          </ul>
        ) : <p className="all-clear">All clear. Nothing is due in the next {remind} day{remind > 1 ? 's' : ''}.</p>}
        <label>Remind me
          <select value={remind} onChange={e => A.remind(+e.target.value)}>{[1, 3, 7].map(n => <option key={n} value={n}>{n} day{n > 1 ? 's' : ''} before renewal</option>)}</select>
        </label>
        <p className="mu sm">Free trials and yearly plans get at least 7 days.</p>
        <div className="acts"><button className="btn" onClick={onClose}>Close</button></div>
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
