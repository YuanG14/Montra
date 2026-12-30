import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { store, attempt } from './lib/store.js';
import { SERVICES } from './lib/data.js';
import { iso, today } from './lib/utils.js';
import { cap } from './components.jsx';
import { transition } from './motion.jsx';
import { Overview, Cards, GuidePage } from './pages.jsx';
import InsightsPage from './InsightsPage.jsx';
import LandingPage from './LandingPage.jsx';
import { dueSoon } from './lib/reminders.js';
import { FormDialog, SettingsDialog, RemindersDialog, CancelDialog } from './Dialogs.jsx';

async function seed() {
  const t = today(), d = n => iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() + n));
  const S = (n, c, days) => { const v = SERVICES.find(x => x.name === n); return { name: n, cost: c, cycle: 'monthly', nextDate: d(days), category: v.category, color: v.color, status: 'active', trial: false, notes: '' }; };
  for (const s of [S('Netflix', 549, 2), S('Spotify', 149, 5), S('YouTube Premium', 159, 9), S('iCloud+', 179, 12), S('Disney+', 369, 21), S('Canva Pro', 500, 25)]) await store.create(s);
}

const Icon = ({ children }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>;

const viewOf = hash => !hash || ['#/home', '#top', '#features', '#how-it-works'].includes(hash) ? 'landing' : { '#/cards': 'cards', '#/guide': 'guide', '#/insights': 'insights' }[hash] || 'overview';

export default function App() {
  const [subs, setSubs] = useState([]);
  const [set, setSet] = useState({ currency: 'PHP', budget: 0, remind: 3 });
  const [ready, setReady] = useState(false);
  const [dismissed, setDismissed] = useState([]);
  const [hash, setHash] = useState(location.hash);
  const [f, setF] = useState({ q: '', status: 'active', cat: 'all', sort: 'next' });
  const [dlg, setDlg] = useState(null);
  const [msg, setMsg] = useState('');
  const [problem, setProblem] = useState(''); // storage failure, shown until dismissed or a later save works
  const [damaged, setDamaged] = useState(null); // key of the copy kept when saved data was unreadable
  const timer = useRef();
  const page = useRef();

  const refresh = async () => {
    try {
      setSubs(await store.list()); setSet(await store.settings()); setDismissed(await store.dismissed());
      const key = await store.damaged();
      if (key) setDamaged(key);
    } catch (e) {
      console.error(e);
      setProblem("Montra can't use this browser's storage. It may be full or blocked, so changes may not be saved.");
    }
    setReady(true);
  };
  // Runs a change, reloads, and reports whether it was saved.
  const change = async (fn, done) => {
    const failed = await attempt(fn);
    setProblem('');
    await refresh();
    if (failed) setProblem(failed); else if (done) toast(done);
    return !failed;
  };
  const show = d => { setProblem(''); setDlg(d); };
  useEffect(() => {
    refresh();
    let last = viewOf(location.hash);
    const h = () => {
      const to = location.hash, view = viewOf(to);
      if (view === last) return setHash(to);
      last = view;
      transition('page', () => flushSync(() => setHash(to)));
    };
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const preference = set.theme || 'system';
      const dark = preference === 'dark' || (preference === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.dataset.theme = dark ? 'dark' : 'light';
      root.style.colorScheme = dark ? 'dark' : 'light';
    };
    apply();
    const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (media && media.addEventListener) media.addEventListener('change', apply);
    return () => { if (media && media.removeEventListener) media.removeEventListener('change', apply); };
  }, [set.theme]);
  // The wallet and the month are parts of Overview, so their links scroll to them.
  const goTo = h => {
    const el = document.getElementById({ '#/wallet': 'wallet', '#/calendar': 'month' }[h]);
    if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!ready || (page.current === undefined && hash !== '#/wallet')) { if (ready) page.current = hash; return; }
    page.current = hash;
    if (!['#top', '#features', '#how-it-works'].includes(hash)) goTo(hash);
  }, [hash, ready]);
  const toast = m => { setMsg(m); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(''), 2200); };
  const systemDark = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = set.theme === 'dark' || ((set.theme || 'system') === 'system' && systemDark);
  const toggleTheme = e => {
    const theme = isDark ? 'light' : 'dark', box = e.currentTarget.getBoundingClientRect();
    transition('theme', async () => {
      const saved = await change(() => store.setSettings({ theme }), `${theme === 'dark' ? 'Dark' : 'Light'} mode enabled`);
      if (saved) document.documentElement.dataset.theme = theme;
      await new Promise(done => setTimeout(done)); // lets React draw the new icon before the picture is taken
    }, { x: box.x + box.width / 2, y: box.y + box.height / 2 });
  };

  const A = {
    add: () => show({ t: 'form' }),
    edit: id => show({ t: 'form', id }),
    settings: () => show({ t: 'settings' }),
    reminders: () => show({ t: 'reminders' }),
    cancel: id => show({ t: 'cancel', id }),
    guide: name => show({ t: 'cancel', name }),
    dismiss: key => change(() => store.dismiss(key)),
    // Dialogs stay open when a save fails, so nothing typed is lost.
    save: async (p, id) => { if (await change(() => id ? store.update(id, p) : store.create({ ...p, status: 'active' }), id ? 'Changes saved' : 'Subscription added')) setDlg(null); },
    status: (id, to) => change(() => store.update(id, { status: to }), to === 'active' ? 'Back to active' : cap(to)),
    del: id => { if (confirm('Delete this subscription? This cannot be undone.')) return change(() => store.remove(id), 'Subscription deleted'); },
    seed: () => change(seed),
    saveSettings: async p => { if (await change(() => store.setSettings(p), 'Settings saved')) setDlg(null); },
    remind: n => change(() => store.setSettings({ remind: n }), 'Reminder timing saved')
  };

  const view = viewOf(hash);
  const items = dueSoon(subs, set.remind, dismissed);
  const close = () => show(null);
  if (view === 'landing') return <LandingPage />;

  return (
    <>
      <header className="site-head">
        <nav className="site-nav" aria-label="Main">
          <a href="#/insights" aria-current={view === 'insights' ? 'page' : undefined}>Spending</a>
          <a href="#/wallet" onClick={() => goTo('#/wallet')}>Wallet</a>
          <a href="#/guide" aria-current={view === 'guide' ? 'page' : undefined}>Cancel guide</a>
        </nav>
        <a className="brand" href="#/overview" aria-current={view === 'overview' ? 'page' : undefined} onClick={() => goTo('#/overview')}>Montra</a>
        <div className="head-acts">
          <button className="ib" onClick={toggleTheme} aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`} title={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
            <Icon>{isDark ? <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}</Icon>
          </button>
          <button className="ib" onClick={A.reminders} aria-label={`Reminders, ${items.length} due`} title="Reminders">
            <Icon><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z" /><path d="M10 21h4" /></Icon>
            {items.length > 0 && <span className="badge">{items.length}</span>}
          </button>
          <button className="ib" onClick={A.settings} aria-label="Settings" title="Settings">
            <Icon><path d="M4 8h8M18 8h2M4 16h2M12 16h8" /><circle cx="15" cy="8" r="3" /><circle cx="9" cy="16" r="3" /></Icon>
          </button>
          <button className="btn" onClick={A.add} aria-label="Add subscription">Add<span className="wide">&nbsp;subscription</span></button>
        </div>
      </header>
      <div className="wrap notices">
        {damaged && <div className="notice" role="alert"><p><b>Your saved data couldn’t be read, so Montra started empty.</b> Nothing was erased: a copy is kept in this browser’s storage as “{damaged}”.</p><button className="btn ghost sm-btn" onClick={() => setDamaged(null)}>Dismiss</button></div>}
        {problem && !dlg && <div className="notice" role="alert"><p>{problem}</p><button className="btn ghost sm-btn" onClick={() => setProblem('')}>Dismiss</button></div>}
      </div>
      <main className={view === 'overview' ? undefined : 'wrap'}>{ready && (view === 'cards' ? <Cards subs={subs} set={set} f={f} setF={setF} A={A} /> : view === 'guide' ? <GuidePage subs={subs} A={A} /> : view === 'insights' ? <InsightsPage subs={subs} set={set} A={A} /> : <Overview subs={subs} set={set} A={A} />)}</main>
      <footer className="site-foot"><b>Montra</b><span>Your data stays in this browser.</span><span>Logos are trademarks of their owners.</span><a href="#/home">About Montra</a></footer>
      {dlg && dlg.t === 'form' && <FormDialog key={dlg.id || 'new'} sub={dlg.id ? subs.find(s => s.id === dlg.id) : null} onSave={A.save} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'settings' && <SettingsDialog set={set} onSave={A.saveSettings} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'reminders' && <RemindersDialog items={items} remind={set.remind} cur={set.currency} A={A} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'cancel' && <CancelDialog key={dlg.id || dlg.name} sub={dlg.id ? subs.find(s => s.id === dlg.id) : null} name={dlg.name} A={A} onClose={close} problem={problem} />}
      <div id="toast" className={msg ? 'on' : ''} role="status" aria-live="polite">{msg}</div>
    </>
  );
}
