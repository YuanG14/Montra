import { useMemo, useState } from 'react';
import AccountDialog, { DEMO } from './AccountDialog.jsx';
import Showcase from './Showcase.jsx';
import { Clock, MothWallet, Scissors } from './art.jsx';
import { canSignIn, useAccount } from './account.js';
import { Icon, Tile } from './components.jsx';
import { useRolling, useScrolled, useSeen } from './motion.jsx';
import { CANCEL, guideFor } from './lib/cancel.js';
import { cardColor } from './lib/card-color.js';
import { SERVICES } from './lib/data.js';
import { exampleSubs } from './lib/examples.js';
import { simulateYearly } from './lib/insights.js';
import { count, longDay } from './lib/month.js';
import { money, today } from './lib/utils.js';

const APP = '/app/';
const points = [
  ['No bank connection', <><path d="M4 10l8-5 8 5M6 10v7M10 10v7M4 20h16" /><path d="M15 14l5 5M20 14l-5 5" /></>],
  ['Saved to your account', <><circle cx="10" cy="8" r="4" /><path d="M3 20c0-4 3-6 7-6 1.500 0 2.800.3 3.900.8" /><path d="M16 19l2 2 4-4" /></>],
  ['Opens on your phone and computer', <><path d="M13 17H3V5h16v3" /><path d="M8 20h5" /><rect x="15" y="10" width="6" height="10" rx="1" /></>]
];
// The HBO Max logo needs a credit beside it, so it is left out here.
const logos = SERVICES.filter(s => s.name !== 'HBO Max');
const reveal = seen => ' reveal' + (seen ? ' in' : '');

function MonthSection({ subs, now }) {
  const [picked, setPicked] = useState(subs[0]);
  const [list, seen] = useSeen(), head = useScrolled(1, .25);
  const total = subs.reduce((sum, s) => sum + s.cost, 0), date = new Date(now.getFullYear(), now.getMonth(), picked.day);
  return (
    <section className="lp-month" id="month">
      <div className="lp">
        <div className="lp-month-head" ref={head}>
          <h2>{now.toLocaleDateString('en-US', { month: 'long' })}</h2>
          <p role="status">{picked.name} renews on {date.toLocaleDateString('en-US', { weekday: 'long' })}, {longDay(date)} for {money(picked.cost)}. {count(subs.length, 'renewal')} this month, {money(total)} in all.</p>
        </div>
        <ul ref={list} className={'dates' + reveal(seen)}>
          {subs.map((s, i) => (
            <li key={s.id} style={{ '--i': i }}>
              <button type="button" aria-pressed={s === picked} onClick={() => setPicked(s)}>
                <b>{s.day}</b><Tile s={s} /><span>{s.name}</span><span>{money(s.cost)}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function WalletSection({ subs }) {
  const [off, setOff] = useState(() => new Set());
  const [ref, seen] = useSeen();
  const { after, saved } = simulateYearly(subs, off);
  const shown = useRolling(seen ? after : 0, 900);
  const flip = id => setOff(o => { const n = new Set(o); if (!n.delete(id)) n.add(id); return n; });
  return (
    <section className="band" id="wallet">
      <div className="lp lp-wallet" ref={ref}>
        <div>
          <h2>What if you dropped a few?</h2>
          <p className="huge" aria-hidden="true">{money(shown)}</p>
          <p role="status"><span className="sim-sr">Yearly total {money(after)}. </span>{saved ? `That is ${money(saved)} less a year. Nothing is cancelled for real.` : 'That is a year of these six. Tap a card to leave it out.'}</p>
        </div>
        <ul className={'pocket-cards' + reveal(seen)} aria-label="Subscriptions counted in the total">
          {subs.map((s, i) => {
            const out = off.has(s.id);
            return (
              <li key={s.id} style={{ '--i': subs.length - 1 - i }}>
                <button type="button" aria-pressed={!out} aria-label={`${s.name}, ${money(s.cost)} a month`} style={out ? undefined : { background: cardColor(s.color) }} onClick={() => flip(s.id)}>
                  <Tile s={s} /><span>{s.name}</span><span>{out ? 'Left out' : money(s.cost)}</span>
                </button>
              </li>
            );
          })}
          <li className="pocket" aria-hidden="true" />
        </ul>
      </div>
    </section>
  );
}

function CancelSection({ subs, app }) {
  const [picked, setPicked] = useState(subs[0]);
  const cut = useScrolled(.8, .22);
  const bill = <><span>{picked.name}</span><span>{money(picked.cost)}</span></>;
  return (
    <section className="lp-cancel" id="cancel">
      <div className="lp">
        <div className="cut" ref={cut} style={{ '--n': picked.name.length + money(picked.cost).length }} aria-hidden="true">
          <div className="bill whole">{bill}</div><div className="bill top">{bill}</div><div className="bill bottom">{bill}</div>
          <div className="cutter"><Scissors card={false} /></div>
        </div>
        <div className="cancel-cols">
          <div>
            <h2>How to leave {picked.name}</h2>
            <div className="leave-picks" role="group" aria-label="Choose a service">
              {subs.map(s => <button key={s.id} type="button" aria-pressed={s === picked} onClick={() => setPicked(s)}><Tile s={s} />{s.name}</button>)}
            </div>
          </div>
          <div>
            <ol key={picked.id}>{guideFor(picked.name).steps.map((step, i) => <li key={step} style={{ '--i': i }}>{step}</li>)}</ol>
            <p>Montra has steps like these for {Object.keys(CANCEL).length} services. <a href={app + '#/guide'}>Open the cancel guide</a></p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage({ themeButton }) {
  const now = today(), [clock] = useState(() => new Date());
  const subs = useMemo(() => exampleSubs(now.getFullYear(), now.getMonth()), [now.getFullYear(), now.getMonth()]);
  const [wall, wallSeen] = useSeen(), [end, endSeen] = useSeen();
  const account = useAccount(() => {}, false), [signingIn, setSigningIn] = useState(false);
  const inside = !canSignIn || !!account.email;
  const enter = label => inside ? <a className="btn" href={APP}>Open Montra</a> : <button type="button" className="btn" onClick={() => setSigningIn(true)}>{label}</button>;
  const part = o => now.toLocaleDateString('en-US', o);
  return <>
    <header className="lp-head" id="top">
      <div className="lp">
        <a className="brand" href="#top" aria-label="Montra, top of the page">Montra</a>
        <nav aria-label="On this page"><a href="#month">Month</a><a href="#wallet">Wallet</a><a href="#cancel">Cancel</a></nav>
        {themeButton}
        {enter('Sign in')}
      </div>
    </header>

    <main>
      <section className="lp lp-hero">
        <h1 aria-label="Subscriptions, under control.">
          <span aria-hidden="true">Subscripti<Clock time={clock} />ns,</span>
          <span aria-hidden="true">under<Scissors /></span>
          <span aria-hidden="true">control.<MothWallet /></span>
        </h1>
        <div className="lp-intro">
          <p>See what renews, when, and what it adds up to in a year.</p>
          <div>
            <div className="lp-acts">{enter('Create your account')}<a className="btn ghost" href={DEMO}>Try the demo</a></div>
            <ul className="points">{points.map(([text, icon]) => <li key={text}><Icon size={20}>{icon.props.children}</Icon>{text}</li>)}</ul>
          </div>
        </div>
        <Showcase />
      </section>

      <MonthSection subs={subs} now={now} />
      <WalletSection subs={subs} />
      <CancelSection subs={subs} app={inside ? APP : DEMO} />

      <section className="services">
        <div className="lp">
          <div><h2>Your services are probably already here.</h2><p>Pick a popular one and its logo, colour and category are filled in for you. You can add anything else by name.</p></div>
          <ul ref={wall} className={'logo-wall' + reveal(wallSeen)}>
            {logos.map((s, i) => <li key={s.name} title={s.name} style={{ '--i': i }}><Tile s={s} /><span className="sim-sr">{s.name}</span></li>)}
            <li className="any" style={{ '--i': logos.length }}><Icon size={28}><path d="M12 5v14M5 12h14" /></Icon><span className="sim-sr">Any other service</span></li>
          </ul>
        </div>
      </section>

      <section className="closing">
        <div className="lp">
          <div>
            <h2>Fill in your own {part({ month: 'long' })}.</h2>
            <p>All you need is a name, a price and a renewal date.</p>
            {enter('Create your account')}
          </div>
          <div ref={end} className={'tear-off' + reveal(endSeen)} aria-hidden="true">
            <div><b>{part({ month: 'long' })}</b><strong>{now.getDate()}</strong><span>{part({ weekday: 'long' })}</span></div>
          </div>
        </div>
      </section>
    </main>

    <footer className="lp-foot"><div className="lp"><b>Montra</b><span>Example subscriptions. Logos are trademarks of their owners.</span><span>© {now.getFullYear()} Montra</span><a className="text-action" href="/privacy/">Privacy</a><a className="text-action" href="/terms/">Terms</a></div></footer>
    {signingIn && <AccountDialog account={account} onClose={() => setSigningIn(false)} />}
  </>;
}
