import { useEffect, useRef, useState } from 'react';
import { demo, store, attempt } from './lib/store.js';
import { sampleSubs } from './lib/samples.js';
import { BackToTop, Icon, cap } from './components.jsx';
import { transition } from './motion.jsx';
import { Overview, Cards, GuidePage } from './pages.jsx';
import InsightsPage from './InsightsPage.jsx';
import { useTheme } from './theme.js';
import { dueSoon } from './lib/reminders.js';
import { canSignIn, useAccount } from './account.js';
import AccountDialog, { SignInPage } from './AccountDialog.jsx';
import { FormDialog, SettingsDialog, RemindersDialog, CancelDialog, DeleteDialog } from './Dialogs.jsx';

const viewOf = hash => ({ '#/cards': 'cards', '#/guide': 'guide', '#/insights': 'insights' })[hash] || 'overview';
const TITLES = { overview: 'Overview', cards: 'All subscriptions', guide: 'Cancel guide', insights: 'Spending' };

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
  const page = useRef(), wasIn = useRef(false);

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
  const account = useAccount(refresh, !demo);
  // Montra needs an account, except in the demo and in a copy of the project without Firebase set up.
  const locked = canSignIn && !demo && !account.email;
  // Runs a change, reloads, and reports whether it was saved.
  const change = async (fn, done) => {
    const failed = await attempt(fn);
    setProblem('');
    await refresh();
    if (failed) setProblem(failed); else { account.sync(); if (done) toast(done); }
    return !failed;
  };
  const show = d => { setProblem(''); setDlg(d); };
  useEffect(() => {
    if (demo) store.startDemo(sampleSubs()).then(refresh, refresh); else refresh();
    const h = () => setHash(location.hash);
    window.addEventListener('hashchange', h);
    return () => window.removeEventListener('hashchange', h);
  }, []);
  useTheme(set.theme);
  const view = viewOf(hash);
  useEffect(() => { if (!locked) document.title = `${TITLES[view]} · Montra${demo ? ' demo' : ''}`; }, [view, locked]);
  // The wallet and the month are parts of Overview, so their links scroll to them.
  const goTo = h => {
    const el = document.getElementById({ '#/wallet': 'wallet', '#/calendar': 'month' }[h]);
    if (el) el.scrollIntoView(); else window.scrollTo(0, 0);
  };
  useEffect(() => {
    if (!ready || (page.current === undefined && hash !== '#/wallet')) { if (ready) page.current = hash; return; }
    page.current = hash;
    goTo(hash);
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
    account: canSignIn && !(demo && account.email) ? () => show({ t: 'account' }) : undefined,
    reminders: () => show({ t: 'reminders' }),
    cancel: id => show({ t: 'cancel', id }),
    guide: name => show({ t: 'cancel', name }),
    dismiss: key => change(() => store.dismiss(key)),
    // Dialogs stay open when a save fails, so nothing typed is lost.
    // An edited sample counts as the user's own, so removing the samples leaves it alone.
    save: async (p, id) => { if (await change(() => id ? store.update(id, { ...p, sample: false }) : store.create({ ...p, status: 'active' }), id ? 'Changes saved' : 'Subscription added')) setDlg(null); },
    status: (id, to) => change(() => store.update(id, { status: to }), to === 'active' ? 'Back to active' : cap(to)),
    // Holds the subscription itself, because the list reloads without it before the dialog closes.
    del: id => show({ t: 'delete', sub: subs.find(s => s.id === id) }),
    remove: async id => { if (await change(() => store.remove(id), 'Subscription deleted')) setDlg(null); },
    seed: () => change(() => store.addSamples(sampleSubs())),
    removeSamples: async () => {
      if (!await change(() => store.removeSamples(), 'Sample data removed')) return;
      // The button is gone now, so focus goes to the heading of the page that replaced it.
      setTimeout(() => { const h = document.querySelector('main h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } });
    },
    saveSettings: async p => { if (await change(() => store.setSettings(p), 'Settings saved')) setDlg(null); }
  };

  const items = dueSoon(subs, set.remind, dismissed);
  const close = () => show(null);
  const toaster = <div id="toast" className={msg ? 'on' : ''} role="status" aria-live="polite">{msg}</div>;
  if (!locked) wasIn.current = true;
  if (locked) return <><SignInPage account={account} left={wasIn.current} />{toaster}</>;
  const fetching = canSignIn && !demo && !account.fetched && !subs.length;

  return (
    <>
      {demo && <aside className="top-bar" aria-label="Demo"><div>
        <a className="btn ghost sm-btn" href="/">Exit demo</a>
        {account.email ? <a className="btn sm-btn" href="/app/">Open my account</a> : A.account && <button className="btn sm-btn" onClick={A.account}>Create your account</button>}
      </div></aside>}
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
        {demo && <div className="notice samples"><p><b>You’re in the demo, with sample subscriptions.</b> Add, edit and delete anything. It all goes away when you close this tab.</p></div>}
        {!demo && subs.some(s => s.sample) && <div className="notice samples"><p><b>You’re trying Montra with sample data.</b> Removing it keeps every subscription you added or edited.</p><button className="btn ghost sm-btn" onClick={A.removeSamples}>Remove sample data</button></div>}
        {!demo && account.email && !dlg && (account.state === 'failed' || account.state === 'expired') && <div className="notice" role="status"><p><b>Your latest changes aren’t saved to your account yet.</b> {account.state === 'failed' ? 'They are saved in this browser. Montra tries again when you’re back online.' : 'Google signed you out, so sign in again.'}</p><button className="btn ghost sm-btn" onClick={account.state === 'failed' ? account.sync : A.account}>{account.state === 'failed' ? 'Save now' : 'Sign in'}</button></div>}
        {problem && !dlg && <div className="notice" role="alert"><p>{problem}</p><button className="btn ghost sm-btn" onClick={() => setProblem('')}>Dismiss</button></div>}
      </div>
      <main className={view === 'overview' ? undefined : 'wrap'}>{fetching ? <p className="fetching" role="status">Getting your subscriptions…</p> : ready && (view === 'cards' ? <Cards subs={subs} set={set} f={f} setF={setF} A={A} /> : view === 'guide' ? <GuidePage subs={subs} A={A} /> : view === 'insights' ? <InsightsPage subs={subs} set={set} A={A} /> : <Overview subs={subs} set={set} A={A} />)}</main>
      <footer className="site-foot"><b>Montra</b><span>{demo ? 'Demo' : account.email && `Signed in as ${account.email}`}</span><span>Logos are trademarks of their owners.</span><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a href="/">About Montra</a></footer>
      {dlg && dlg.t === 'form' && <FormDialog key={dlg.id || 'new'} sub={dlg.id ? subs.find(s => s.id === dlg.id) : null} cur={set.currency} remind={set.remind} onSave={A.save} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'settings' && <SettingsDialog set={set} account={account} onAccount={A.account} onSave={A.saveSettings} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'account' && <AccountDialog account={account} toast={toast} onClose={close} />}
      {dlg && dlg.t === 'reminders' && <RemindersDialog items={items} subs={subs} set={set} A={A} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'delete' && <DeleteDialog sub={dlg.sub} onDelete={A.remove} onClose={close} problem={problem} />}
      {dlg && dlg.t === 'cancel' && <CancelDialog key={dlg.id || dlg.name} sub={dlg.id ? subs.find(s => s.id === dlg.id) : null} name={dlg.name} A={A} onClose={close} problem={problem} />}
      <BackToTop after={{ overview: '#wallet', cards: '.sub-list', guide: '.guide-list' }[view]} below={1240} />
      {toaster}
    </>
  );
}
