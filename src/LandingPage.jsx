import { Tile } from './components.jsx';
import { useSeen } from './motion.jsx';

const preview = [
  { name: 'Netflix', detail: 'Renews in 2 days', amount: '₱549', color: '#E50914' },
  { name: 'Spotify', detail: 'Renews in 5 days', amount: '₱149', color: '#168C4A' },
  { name: 'YouTube Premium', detail: 'Renews in 9 days', amount: '₱159', color: '#D71920' }
];

const features = [
  { label: 'Overview', title: 'One clear overview', copy: 'See all your subscriptions in one place, with the details that matter at a glance.' },
  { label: 'Renewals', title: 'Keep renewals in view', copy: 'Keep upcoming billing dates visible with a calendar built around your subscriptions.' },
  { label: 'Spending', title: 'Understand your spending', copy: 'See monthly and yearly estimates so recurring costs are easier to plan for.' },
  { label: 'Control', title: 'Stay in control', copy: 'Update, pause, or mark subscriptions as cancelled as your needs change.' }
];

const steps = [
  { title: 'Add your subscriptions', copy: 'Enter the services you use, how much they cost, and when they renew.' },
  { title: 'See the full picture', copy: 'Review your recurring costs, upcoming renewals, and spending breakdown.' },
  { title: 'Make informed decisions', copy: 'Keep the subscriptions you value and make changes when you need to.' }
];

export default function LandingPage() {
  const [rows, seen] = useSeen();
  return <>
    <header className="site-head" id="top">
      <nav className="site-nav" aria-label="Landing page"><a href="#features">Features</a><a href="#how-it-works">How it works</a></nav>
      <a className="brand" href="#top" aria-label="Montra home">Montra</a>
      <div className="head-acts"><a className="btn" href="#/overview">Open app</a></div>
    </header>

    <main>
      <section className="leaf hero">
        <h1 className="inked">Subscriptions, <span>under control.</span></h1>
        <div className="hero-cols">
          <div>
            <p className="lede">All your subscriptions in one simple place. Keep track of renewals, understand your spending, and make every recurring expense count.</p>
            <div className="acts"><a className="btn" href="#/overview">Start tracking</a><a className="text-action" href="#features">Explore features</a></div>
            <p className="mu">Simple to use. No bank connection required.</p>
          </div>
          <figure className="sheet preview" aria-label="Illustrative preview of the Montra dashboard">
            <p className="preview-hello">Good afternoon.</p>
            <p>Monthly commitment</p>
            <p className="total">₱1,905</p>
            <p className="mu">Across 6 active subscriptions, 76% of budget</p>
            <p className="preview-title"><b>Your subscriptions</b></p>
            <ul ref={rows} className={'ruled settle' + (seen ? ' in' : '')}>{preview.map(s => <li key={s.name}><Tile s={s} /><span className="grow"><b>{s.name}</b><small>{s.detail}</small></span><b>{s.amount}</b></li>)}</ul>
          </figure>
        </div>
      </section>

      <section className="leaving" id="features">
        <div className="leaf">
          <div><h2 className="big">Clarity for the things you pay for regularly.</h2><p>A better way to keep track. Small recurring payments can add up. Montra helps you see them clearly, without adding complexity.</p></div>
          <ul className="ruled features">{features.map(f => <li key={f.title}><span className="mu">{f.label}</span><div><h3>{f.title}</h3><p>{f.copy}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="band" id="how-it-works">
        <div className="leaf">
          <h2 className="big">Less keeping track. More peace of mind.</h2>
          <ol className="how">{steps.map(s => <li key={s.title}><h3>{s.title}</h3><p>{s.copy}</p></li>)}</ol>
        </div>
      </section>

      <section className="leaf closing">
        <h2>Make room for a clearer picture.</h2>
        <p>Bring your recurring expenses together with Montra.</p>
        <a className="btn" href="#/overview">Open Montra</a>
      </section>
    </main>

    <footer className="site-foot"><b>Montra</b><span>Make every subscription count.</span><span>© {new Date().getFullYear()} Montra</span></footer>
  </>;
}
