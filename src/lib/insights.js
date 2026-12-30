import { monthly, yearly, r2, nextRenewal, addCycle, today } from './utils.js';

const activeOnly = subs => (subs || []).filter(s => s && s.status === 'active' && Number.isFinite(Number(s.cost)) && Number(s.cost) >= 0);

export function buildInsights(subs, budget = 0, now = today()) {
  const active = activeOnly(subs).map(s => ({ ...s, cost: Number(s.cost) }));
  const monthlySum = active.reduce((sum, s) => sum + monthly(s), 0);
  const yearlySum = active.reduce((sum, s) => sum + yearly(s), 0);
  const monthlyTotal = r2(monthlySum);
  const yearlyTotal = r2(yearlySum);
  const categoriesMap = new Map();
  const cyclesMap = new Map();

  for (const sub of active) {
    const category = sub.category || 'Other';
    const sums = categoriesMap.get(category) || { monthly: 0, yearly: 0 };
    categoriesMap.set(category, { monthly: sums.monthly + monthly(sub), yearly: sums.yearly + yearly(sub) });
    const cycle = sub.cycle || 'monthly';
    cyclesMap.set(cycle, (cyclesMap.get(cycle) || 0) + 1);
  }

  const categories = [...categoriesMap.entries()]
    .map(([name, sums]) => ({ name, monthly: r2(sums.monthly), yearly: r2(sums.yearly), share: monthlySum ? sums.monthly / monthlySum * 100 : 0 }))
    .sort((a, b) => b.monthly - a.monthly);

  const cycles = [...cyclesMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const topSubscriptions = active
    .map(sub => ({ ...sub, color: sub.color || '#6C47FF', category: sub.category || 'Other', monthlyEquivalent: r2(monthly(sub)), yearlyEquivalent: r2(yearly(sub)) }))
    .sort((a, b) => b.monthlyEquivalent - a.monthlyEquivalent)
    .slice(0, 5);

  const horizon = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 30);
  const upcoming30Days = active.reduce((sum, sub) => {
    if (!sub.nextDate) return sum;
    let date;
    try { date = nextRenewal(sub); } catch { return sum; }
    let iterations = 0;
    while (date <= horizon && iterations < 60) {
      sum += sub.cost;
      date = addCycle(date, sub.cycle || 'monthly');
      iterations += 1;
    }
    return sum;
  }, 0);

  const safeBudget = Number(budget) > 0 ? Number(budget) : 0;
  return {
    activeCount: active.length,
    pausedCount: (subs || []).filter(s => s?.status === 'paused').length,
    cancelledCount: (subs || []).filter(s => s?.status === 'cancelled').length,
    monthlyTotal,
    yearlyTotal,
    averageMonthly: active.length ? r2(monthlySum / active.length) : 0,
    averageYearly: active.length ? r2(yearlySum / active.length) : 0,
    budget: safeBudget,
    budgetPercent: safeBudget ? Math.round(monthlyTotal / safeBudget * 100) : 0,
    budgetRemaining: safeBudget ? r2(safeBudget - monthlyTotal) : 0,
    upcoming30Days: r2(upcoming30Days),
    categories,
    cycles,
    topSubscriptions
  };
}

// What a year would cost with some subscriptions switched off. Read-only: never changes `subs`.
export function simulateYearly(subs, offIds) {
  const total = list => r2(list.reduce((sum, s) => sum + yearly({ ...s, cost: Number(s.cost) }), 0));
  const active = activeOnly(subs), now = total(active), after = total(active.filter(s => !offIds.has(s.id)));
  return { now, after, saved: r2(now - after), off: active.filter(s => offIds.has(s.id)).length };
}
