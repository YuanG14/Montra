import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { money, fmt, monthly, r2 } from './lib/utils.js';
import { CYC, Tile, info } from './components.jsx';

// Black or white, whichever has the higher contrast on the card colour.
const cardInk = hex => {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b > .179 ? '#111' : '#fff';
};

// Pure geometry: where the wallet and every card sit, in stage pixels.
// Closed: cards lie face down inside the bifold. Open: they are dealt into a grid below it.
function layout(W, n, open, sel) {
  const ww = Math.min(340, W - 16), wh = ww * .6;
  const cols = Math.max(2, Math.floor((W + 16) / 256));
  const cw = Math.min(290, (W - 16 * (cols - 1)) / cols), ch = cw < 200 ? cw * .72 : cw / 1.6;

  if (!open) {
    const wallet = { ww, wh, x: (W - ww) / 2, y: 24, s: 1, ry: 0 }, s = Math.min(1, (ww - 28) / cw);
    const card = { x: (W - cw) / 2, y: wallet.y + (wh - ch) / 2, ry: 180, s };
    return { cw, ch, wallet, cards: Array.from({ length: n }, (_, i) => ({ ...card, z: 10 + i })), h: wallet.y + wh + 20 };
  }

  const s = Math.min(.6, (W - 8) / (ww * 2));
  const wallet = { ww, wh, x: W / 2, y: 12, s, ry: -180 };
  const top = wallet.y + wh * s + 26, used = Math.min(cols, n), left = (W - used * cw - (used - 1) * 16) / 2;
  const cards = Array.from({ length: n }, (_, i) => ({
    x: left + (i % cols) * (cw + 16), y: top + Math.floor(i / cols) * (ch + 16), ry: 0, s: i === sel ? 1.03 : 1, z: i === sel ? 90 : 10 + i
  }));
  return { cw, ch, wallet, cards, h: top + Math.ceil(n / cols) * (ch + 16) };
}

// Cards wait for the cover to swing open, then leave one by one; they return in reverse.
function delay(open, n, i) {
  const gap = Math.min(75, 480 / n); // keep long lists quick
  return open ? 300 + i * gap : (n - 1 - i) * gap * .5;
}

export default function Wallet({ subs, cur, A }) {
  const [open, setOpen] = useState(false);
  const [selId, setSelId] = useState(null);
  const [settled, setSettled] = useState(false); // true once the opening stagger is over
  const [W, setW] = useState(0);
  const stage = useRef();

  const list = subs.filter(s => s.status !== 'cancelled').map(s => ({ s, ...info(s) }))
    .sort((a, b) => (a.s.status === 'paused') - (b.s.status === 'paused') || a.d - b.d);
  const n = list.length, sel = list.findIndex(x => x.s.id === selId), picked = list[sel];
  const total = r2(subs.filter(s => s.status === 'active').reduce((a, s) => a + monthly(s), 0));

  useLayoutEffect(() => {
    const measure = () => setW(stage.current.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    setSettled(false);
    if (!open) return;
    const t = setTimeout(() => setSettled(true), 1000);
    return () => clearTimeout(t);
  }, [open]);

  const toggle = () => {
    if (!n) return A.add();
    setSelId(null);
    setOpen(o => !o);
  };
  const onKey = e => {
    if (e.key !== 'Escape' || !open) return;
    if (picked) setSelId(null);
    else { setOpen(false); stage.current.querySelector('.w-front button').focus(); }
  };

  const L = W ? layout(W, n, open && n > 0, sel) : null;
  const w = L && L.wallet;
  const place = ry => ({ width: w.ww, height: w.wh, transform: `translate(${w.x}px,${w.y}px) scale(${w.s}) perspective(1200px) rotateY(${ry}deg)` });
  const closeWait = open ? 0 : 380; // cards return before the cover shuts

  return (
    <section className="panel wallet-panel" aria-label="Your wallet" onKeyDown={onKey}>
      <div className="wallet-head">
        <div><h2>Your wallet</h2><p className="mu sm">{n} {n === 1 ? 'card' : 'cards'}, {money(total, cur)} a month</p></div>
        <a className="text-action" href="#/cards">Manage all →</a>
      </div>

      <div ref={stage} className={`wallet-stage ${open ? 'is-open' : 'is-closed'}`} style={{ height: L ? L.h : 248, '--close-wait': closeWait + 'ms' }}>
        {L && <>
          <div className="w-back" style={place(0)} onClick={toggle} aria-hidden="true" />
          <div id="wallet-cards" className="wallet-cards" {...(open ? {} : { inert: '' })}>
            {list.map(({ s, d }, i) => {
              const c = L.cards[i], color = s.color || '#6C47FF', paused = s.status === 'paused';
              return (
                <div key={s.id} className="wc" style={{
                  width: L.cw, height: L.ch, zIndex: c.z, transitionDelay: (settled ? 0 : delay(open, n, i)) + 'ms',
                  transform: `translate(${c.x}px,${c.y}px) perspective(900px) rotateY(${c.ry}deg) scale(${c.s})`
                }}>
                  <button className="wc-in" aria-pressed={i === sel} onClick={() => setSelId(i === sel ? null : s.id)}
                    aria-label={`${s.name}, ${money(s.cost, cur)} per ${CYC[s.cycle] || 'mo'}, ${paused ? 'paused' : 'renews ' + fmt(d)}`}>
                    <span className={'wc-face' + (L.cw < 200 ? ' compact' : '') + (paused ? ' paused' : '')} style={{ background: color, color: cardInk(color) }}>
                      <Tile s={{ ...s, color: '#ffffff' }} />
                      <b className="wc-name">{s.name}</b>
                      <span className="wc-price">{money(s.cost, cur)}<small>/{CYC[s.cycle] || 'mo'}</small></span>
                      <span className="wc-renew">{paused ? 'Paused' : `Renews ${fmt(d)}`}</span>
                      <span className="wc-cat">{s.category || 'Other'}</span>
                    </span>
                    <span className="wc-reverse" aria-hidden="true">M</span>
                  </button>
                </div>
              );
            })}
          </div>
          <div className="w-front" style={place(w.ry)}>
            <button onClick={toggle} aria-expanded={open} aria-controls="wallet-cards" aria-label={n ? (open ? 'Close wallet' : `Open wallet, ${n} ${n === 1 ? 'card' : 'cards'}`) : 'Add your first card'}>
              <span className="w-leather"><i>M</i><span>{!n ? 'Add a card' : open ? 'Close' : 'Open wallet'}</span></span>
              <span className="w-lining" aria-hidden="true" />
            </button>
          </div>
        </>}
      </div>

      {open && n > 0 && (picked ? (
        <div className="wallet-detail" key={picked.s.id}>
          <div><b>{picked.s.name}</b><p className="mu sm">{money(picked.s.cost, cur)}/{CYC[picked.s.cycle] || 'mo'}, {picked.s.status === 'paused' ? 'paused' : `renews ${fmt(picked.d)}`}</p></div>
          <div className="wallet-actions">
            <button className="btn ghost" onClick={() => A.edit(picked.s.id)}>Edit</button>
            <button className="btn ghost" onClick={() => A.status(picked.s.id, picked.s.status === 'paused' ? 'active' : 'paused')}>{picked.s.status === 'paused' ? 'Resume' : 'Pause'}</button>
            <button className="btn ghost" onClick={() => A.cancel(picked.s.id)}>How to cancel</button>
          </div>
        </div>
      ) : <p className="mu sm wallet-hint">Select a card to edit, pause or cancel it.</p>)}
    </section>
  );
}
