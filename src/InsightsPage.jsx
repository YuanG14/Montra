import { useMemo, useState } from 'react';
import { buildInsights } from './lib/insights.js';
import { money } from './lib/utils.js';
import { Tile } from './components.jsx';
import { Amount, useSeen } from './motion.jsx';

const cycleLabels = { weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly' };

function Bar({ percent, over }) {
  const [ref, seen] = useSeen();
  return <div className="bar" ref={ref}><i className={over ? 'over' : undefined} style={{ width: `${seen ? Math.min(percent, 100) : 0}%` }} /></div>;
}

export default function InsightsPage({ subs, set, A }) {
  const [period, setPeriod] = useState('monthly');
  const data = useMemo(() => buildInsights(subs, set.budget), [subs, set.budget]);
  const cur = set.currency, isYear = period === 'yearly';
  const total = isYear ? data.yearlyTotal : data.monthlyTotal;

  if (!data.activeCount) {
    return <section className="empty">
      <h1>Spending starts with your subscriptions</h1>
      <p>Add your subscriptions to see spending breakdowns, annual projections, category comparisons and upcoming payment commitments.</p>
      <div className="acts"><button className="btn" onClick={A.add}>Add a subscription</button><a className="btn ghost" href="#/cards">All subscriptions</a></div>
    </section>;
  }

  return <>
    <div className="sec">
      <h1 className="h1s">Spending</h1>
      <div className="period-switch" role="group" aria-label="Spending display period">
        <button aria-pressed={!isYear} onClick={() => setPeriod('monthly')}>Monthly</button>
        <button aria-pressed={isYear} onClick={() => setPeriod('yearly')}>Yearly</button>
      </div>
    </div>

    <div className="sheet spending">
      <section>
        <div aria-live="polite">
          <h2>{isYear ? 'Annual' : 'Monthly'} recurring spend</h2>
          <p className="total"><Amount value={total} cur={cur} /></p>
          <p className="mu">Based on active subscriptions</p>
        </div>
        <dl className="sums">
          <div><dt>Active subscriptions<small>{data.pausedCount} paused, {data.cancelledCount} cancelled</small></dt><dd>{data.activeCount}</dd></div>
          <div><dt>Average per subscription</dt><dd>{money(isYear ? data.averageYearly : data.averageMonthly, cur)}</dd></div>
          <div><dt>Next 30 days<small>Expected renewals</small></dt><dd>{money(data.upcoming30Days, cur)}</dd></div>
        </dl>
      </section>

      <section>
        <div><h2>Spending by category</h2><p className="mu">Where your recurring costs are concentrated.</p></div>
        <ul className="ruled">{data.categories.map(c => <li key={c.name}>
          <b className="grow">{c.name}</b><span className="mu">{Math.round(c.share)}%</span><b>{money(isYear ? c.yearly : c.monthly, cur)}</b>
          <Bar percent={Math.max(c.share, 1)} />
        </li>)}</ul>
      </section>

      <section>
        <div><h2>Budget</h2><p className="mu">{data.budget > 0
          ? 'Your budget is compared with monthly-equivalent subscription costs, even when a plan bills weekly or yearly.'
          : 'Set a monthly budget to see how your recurring subscriptions compare with your spending limit.'}</p></div>
        {data.budget > 0 ? <div>
          <p className="budget-line"><b>{data.budgetPercent}%</b> of your {money(data.budget, cur)} monthly budget used</p>
          <Bar percent={data.budgetPercent} over={data.budgetPercent > 100} />
          <p className="budget-foot"><span>Monthly spend: {money(data.monthlyTotal, cur)}</span><b className={data.budgetRemaining < 0 ? 'bad' : 'good'}>{money(Math.abs(data.budgetRemaining), cur)} {data.budgetRemaining < 0 ? 'over' : 'left'}</b></p>
        </div> : <div><button className="btn ghost" onClick={A.settings}>Set monthly budget</button></div>}
      </section>

      <section>
        <div><h2>Highest recurring costs</h2><p className="mu">Ranked by monthly-equivalent price.</p><a className="text-action" href="#/cards">Manage subscriptions</a></div>
        <ol className="ruled">{data.topSubscriptions.map((s, i) => <li key={s.id || `${s.name}-${i}`}>
          <span className="rank">{i + 1}</span><Tile s={s} /><span className="grow"><b>{s.name}</b><small>{s.category}</small></span>
          <b>{money(isYear ? s.yearlyEquivalent : s.monthlyEquivalent, cur)}<span className="mu">/{isYear ? 'yr' : 'mo'}</span></b>
        </li>)}</ol>
      </section>

      <section>
        <div><h2>Billing frequency</h2><p className="mu">{data.activeCount} active {data.activeCount === 1 ? 'plan' : 'plans'} across {data.cycles.length} billing {data.cycles.length === 1 ? 'frequency' : 'frequencies'}.</p></div>
        <ul className="ruled">{data.cycles.map(c => <li key={c.name}><b className="grow">{cycleLabels[c.name] || c.name}</b><b>{c.count}</b><Bar percent={c.count / data.activeCount * 100} /></li>)}</ul>
      </section>
    </div>

    <p className="mu sm page-note">These are estimates based on the prices and billing cycles you entered. They are not actual bank transactions or a record of payments made. Yearly and monthly figures are normalized projections.</p>
  </>;
}
