import Showcase from './Showcase.jsx';
import { Icon, Tile } from './components.jsx';
import { useSeen } from './motion.jsx';
import { SERVICES } from './lib/data.js';

const ICONS = {
  bank: <><path d="M4 10l8-5 8 5M6 10v7M10 10v7M4 20h16" /><path d="M15 14l5 5M20 14l-5 5" /></>,
  person: <><circle cx="10" cy="8" r="4" /><path d="M3 20c0-4 3-6 7-6 1.500 0 2.800.3 3.900.8" /><path d="M16 19l2 2 4-4" /></>,
  lock: <><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  wallet: <><path d="M4 7.500V18a2 2 0 0 0 2 2h14V9H5.500A1.500 1.500 0 0 1 5.500 6H18V4" /><path d="M16 14.500h.01" /></>,
  calendar: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M8 3v4M16 3v4" /><path d="M9 15l2 2 4-4" /></>,
  chart: <><path d="M4 4v16h16" /><path d="M8 16v-4M12 16V8M16 16v-6" /></>,
  sliders: <><path d="M4 8h8M18 8h2M4 16h2M12 16h8" /><circle cx="15" cy="8" r="3" /><circle cx="9" cy="16" r="3" /></>,
  add: <><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M12 9v6M9 12h6" /></>,
  look: <><path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z" /><circle cx="12" cy="12" r="3" /></>,
  decide: <><circle cx="12" cy="12" r="9" /><path d="M8 12.500l3 3 5-6" /></>
};

const points = [['bank', 'No bank connection'], ['person', 'No sign-up'], ['lock', 'Stays in your browser']];
// The HBO Max logo needs a credit beside it, so it is left out here.
const logos = SERVICES.filter(s => s.name !== 'HBO Max');

const features = [
  { icon: 'wallet', title: 'One clear overview', copy: 'See all your subscriptions in one place, with the details that matter at a glance.' },
  { icon: 'calendar', title: 'Keep renewals in view', copy: 'Keep upcoming billing dates visible with a calendar built around your subscriptions.' },
  { icon: 'chart', title: 'Understand your spending', copy: 'See monthly and yearly estimates so recurring costs are easier to plan for.' },
  { icon: 'sliders', title: 'Stay in control', copy: 'Update, pause, or mark subscriptions as cancelled as your needs change.' }
];

const steps = [
  { icon: 'add', title: 'Add your subscriptions', copy: 'Enter the services you use, how much they cost, and when they renew.' },
  { icon: 'look', title: 'See the full picture', copy: 'Review your recurring costs, upcoming renewals, and spending breakdown.' },
  { icon: 'decide', title: 'Make informed decisions', copy: 'Keep the subscriptions you value and make changes when you need to.' }
];

const IconTile = ({ name, i }) => <span className="icon-tile" style={{ '--i': i }}><Icon size={28}>{ICONS[name].props.children}</Icon></span>;

export default function LandingPage() {
  const [list, listSeen] = useSeen(), [how, howSeen] = useSeen(), [wall, wallSeen] = useSeen(), [end, endSeen] = useSeen();
  const reveal = seen => ' reveal' + (seen ? ' in' : '');
  const now = new Date(), part = o => now.toLocaleDateString('en-US', o);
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
          <p className="lede">All your subscriptions in one simple place. Keep track of renewals, understand your spending, and make every recurring expense count.</p>
          <div>
            <div className="acts"><a className="btn" href="#/overview">Start tracking</a><a className="text-action" href="#features">Explore features</a></div>
            <ul className="points">{points.map(([icon, text]) => <li key={icon}><Icon size={20}>{ICONS[icon].props.children}</Icon>{text}</li>)}</ul>
          </div>
        </div>
        <Showcase />
      </section>

      <section className="leaving" id="features">
        <div className="leaf">
          <div><h2 className="big">Clarity for the things you pay for regularly.</h2><p>A better way to keep track. Small recurring payments can add up. Montra helps you see them clearly, without adding complexity.</p></div>
          <ul ref={list} className={'ruled features' + reveal(listSeen)}>{features.map((f, i) => <li key={f.title}><IconTile name={f.icon} i={i} /><div><h3>{f.title}</h3><p>{f.copy}</p></div></li>)}</ul>
        </div>
      </section>

      <section className="band" id="how-it-works">
        <div className="leaf">
          <h2 className="big">Less keeping track. More peace of mind.</h2>
          <ol ref={how} className={'how' + reveal(howSeen)}>{steps.map((s, i) => <li key={s.title} style={{ '--i': i }}><IconTile name={s.icon} i={i} /><h3>{s.title}</h3><p>{s.copy}</p></li>)}</ol>
        </div>
      </section>

      <section className="leaf services">
        <div><h2 className="big">Your services are probably already here.</h2><p>Pick a popular one and its logo, colour and category are filled in for you. You can add anything else by name.</p></div>
        <ul ref={wall} className={'logo-wall' + reveal(wallSeen)}>
          {logos.map((s, i) => <li key={s.name} title={s.name} style={{ '--i': i }}><Tile s={s} /><span className="sim-sr">{s.name}</span></li>)}
          <li className="any" style={{ '--i': logos.length }}><Icon size={28}><path d="M12 5v14M5 12h14" /></Icon><span className="sim-sr">Any other service</span></li>
        </ul>
      </section>

      <section className="closing">
        <div className="leaf">
          <div>
            <h2>Make room for a clearer picture.</h2>
            <p>Bring your recurring expenses together with Montra.</p>
            <a className="btn" href="#/overview">Open Montra</a>
          </div>
          <div ref={end} className={'tear-off' + reveal(endSeen)} aria-hidden="true">
            <div><b>{part({ month: 'long' })}</b><strong>{now.getDate()}</strong><span>{part({ weekday: 'long' })}</span></div>
          </div>
        </div>
      </section>
    </main>

    <footer className="site-foot"><b>Montra</b><span>Make every subscription count.</span><span>Logos are trademarks of their owners.</span><span>© {new Date().getFullYear()} Montra</span></footer>
  </>;
}
