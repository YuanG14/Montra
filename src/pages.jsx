import { useState } from 'react';
import { money, r2, monthly, nextRenewal } from './lib/utils.js';
import { CATEGORIES, SERVICES } from './lib/data.js';
import { buildInsights } from './lib/insights.js';
import { longDay } from './lib/month.js';
import { guideFor, safeUrl, GENERIC } from './lib/cancel.js';
import { SubRow, Tile, info } from './components.jsx';
import { Amount, useSeen } from './motion.jsx';
import Month from './Month.jsx';
import Wallet from './Wallet.jsx';

function tip(act, cur) {
  const g = {};
  act.forEach(s => (g[s.category] = g[s.category] || []).push(s));
  const best = Object.entries(g).filter(([c, l]) => l.length > 1 && c !== 'Other').sort((a, b) => b[1].length - a[1].length)[0];
  if (!best) return 'None of your active subscriptions share a category.';
  const l = best[1].slice().sort((a, b) => monthly(a) - monthly(b));
  return `You have ${l.length} ${best[0].toLowerCase()} subscriptions. Cancelling the cheapest, ${l[0].name}, could save ${money(r2(monthly(l[0])), cur)} a month.`;
}

export function Overview({ subs, set, A }) {
  const cur = set.currency;
  if (!subs.length) {
    return (
      <section className="empty">
        <h1>Start with one subscription</h1>
        <p>Add what you pay for each month. Montra shows what is due next and what it all adds up to.</p>
        <div className="acts"><button className="btn" onClick={A.add}>Add a subscription</button>{set.offerSamples !== false && <button className="btn ghost" onClick={A.seed}>Load sample data</button>}</div>
        {A.signIn && <p className="returning">Used Montra before? <button className="text-action" onClick={A.signIn}>Sign in to bring your subscriptions back</button></p>}
      </section>
    );
  }
  const act = subs.filter(s => s.status === 'active');
  const upcoming = act.map(s => ({ s, ...info(s) })).sort((a, c) => a.d - c.d);
  return (
    <>
      <Month subs={subs} cur={cur} upcoming={upcoming} A={A} />
      {act.length > 0 && <Spending subs={subs} set={set} act={act} A={A} />}
      <Wallet subs={subs} cur={cur} A={A} />
      {act.length > 0 && <Leaving {...upcoming[0]} />}
    </>
  );
}

function Spending({ subs, set, act, A }) {
  const cur = set.currency, x = buildInsights(subs, set.budget);
  const [sums, seen] = useSeen();
  return (
    <section className="band" aria-label="Spending">
      <div className="leaf">
        <div>
          <h2 className="big">A year of these comes to <Amount value={x.yearlyTotal} cur={cur} /></h2>
          <p>{tip(act, cur)}</p>
          {x.budget > 0
            ? <p>You use {x.budgetPercent}% of your {money(x.budget, cur)} monthly budget, {x.budgetRemaining < 0 ? <b className="bad">{money(-x.budgetRemaining, cur)} over</b> : <>with {money(x.budgetRemaining, cur)} left</>}.</p>
            : <p>You have no monthly budget yet. <button className="text-action" onClick={A.settings}>Set a budget</button></p>}
        </div>
        <div>
          <dl ref={sums} className={'sums drawn' + (seen ? ' in' : '')}>
            {x.categories.map((c, i) => <div key={c.name} style={{ '--i': i }}><dt>{c.name}</dt><dd>{money(c.monthly, cur)}</dd></div>)}
            <div><dt>Each month</dt><dd>{money(x.monthlyTotal, cur)}</dd></div>
          </dl>
          <a className="text-action" href="#/insights">See all spending</a>
        </div>
      </div>
    </section>
  );
}

// Cancel steps for the subscription that renews next.
function Leaving({ s, d }) {
  const guide = guideFor(s.name), url = safeUrl(s.cancelUrl) || (guide && guide.url);
  return (
    <section className="leaving" aria-label="Cancel guide">
      <div className="leaf">
        <div><h2 className="big">Cancelling {s.name}</h2><p>It renews next, on {longDay(d)}. {guide ? 'Menus change, so a step may look different.' : 'There is no guide for it yet, so these are the usual steps.'}</p></div>
        <div>
          <ol>{(guide ? guide.steps : GENERIC).map(t => <li key={t}>{t}</li>)}</ol>
          <div className="acts">
            {url && <a className="btn" href={url} target="_blank" rel="noopener noreferrer">Open account page</a>}
            <a className="text-action" href="#/guide">Steps for other services</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Cards({ subs, set, f, setF, A }) {
  const k = { next: s => nextRenewal(s).getTime(), cost: s => -monthly(s), name: s => s.name.toLowerCase() }[f.sort];
  const list = subs
    .filter(s => (f.status === 'all' || s.status === f.status) && (f.cat === 'all' || s.category === f.cat) && s.name.toLowerCase().includes(f.q.toLowerCase()))
    .sort((a, b) => (k(a) < k(b) ? -1 : k(a) > k(b) ? 1 : 0));
  const on = key => e => setF({ ...f, [key]: e.target.value });
  return (
    <>
      <a className="text-action" href="#/overview">← Overview</a>
      <div className="sec"><h1 className="h1s" tabIndex={-1}>All subscriptions</h1></div>
      <div className="tools">
        <label>Search by name<input type="search" value={f.q} onChange={on('q')} /></label>
        <label>Status<select value={f.status} onChange={on('status')}>
          <option value="active">Active</option><option value="paused">Paused</option><option value="cancelled">Cancelled</option><option value="all">All</option>
        </select></label>
        <label>Category<select value={f.cat} onChange={on('cat')}>
          <option value="all">All categories</option>{CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select></label>
        <label>Sort by<select value={f.sort} onChange={on('sort')}>
          <option value="next">Next renewal</option><option value="cost">Highest cost</option><option value="name">Name</option>
        </select></label>
      </div>
      {list.length > 0 ? (
        <ul className="sheet ruled sub-list">{list.map(s => <SubRow key={s.id} s={s} cur={set.currency} A={A} />)}</ul>
      ) : (
        <div className="sheet nothing">
          <p>{subs.length ? 'No subscriptions match these filters.' : 'You have no subscriptions yet.'}</p>
          {subs.length > 0 && <button className="btn ghost" onClick={() => setF({ ...f, q: '', status: 'all', cat: 'all' })}>Show all subscriptions</button>}
        </div>
      )}
      <button className="text-action page-note" onClick={A.add}>Add subscription</button>
    </>
  );
}

export function GuidePage({ subs, A }) {
  const [q, setQ] = useState('');
  const mine = new Set(subs.map(s => s.name.toLowerCase()));
  const list = SERVICES.filter(x => x.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <h1 className="h1s">Cancel guide</h1>
      <p className="intro">Short steps for popular services. Menus change, so treat these as a map, not a promise.</p>
      <div className="tools"><label>Search by service name<input type="search" value={q} onChange={e => setQ(e.target.value)} /></label></div>
      {list.length > 0 ? (
        <ul className="sheet ruled guide-list">
          {list.map(x => (
            <li key={x.name}>
              <Tile s={x} />
              <div className="grow"><h2>{x.name}</h2><small>{x.category}</small></div>
              {mine.has(x.name.toLowerCase()) && <span className="pill">You have this</span>}
              <button className="text-action" onClick={() => A.guide(x.name)} aria-label={`How to cancel ${x.name}`}>How to cancel</button>
            </li>
          ))}
        </ul>
      ) : <div className="sheet nothing"><p>Not in the guide yet. Add the subscription and paste its cancel link in the form.</p></div>}
      <p className="mu sm page-note">HBO Max logo from <a href="https://selfh.st/icons/" target="_blank" rel="noopener noreferrer">selfh.st/icons</a>, unmodified, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. All logos are trademarks of their owners.</p>
    </>
  );
}
