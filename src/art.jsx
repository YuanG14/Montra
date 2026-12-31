// Montra's own drawings for the landing page. The moving parts are separate so CSS can turn them,
// and the colours come from the .art rules so they follow the theme.
const Art = ({ name, box, children }) => {
  const [w, h] = box;
  return <svg className={'art art-' + name} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">{children}</svg>;
};

export function Clock({ time }) {
  const min = time.getMinutes(), hour = (time.getHours() % 12) * 30 + min / 2;
  return (
    <Art name="clock" box={[160, 220]}>
      <path className="line" d="M52 176L42 208H16M108 176l10 32h26" />
      <g className="bells"><path className="peach" d="M14 66A36 36 0 0 1 72 28Z" /><path className="peach" d="M146 66A36 36 0 0 0 88 28Z" /><path className="line" d="M80 48V14M66 12h28" /></g>
      <circle className="orange" cx="80" cy="118" r="68" /><circle className="white" cx="80" cy="118" r="48" />
      <path d="M80 80v6M80 150v6M42 118h6M112 118h6" />
      <path className="hand" style={{ '--to': hour + 'deg' }} strokeWidth="8" d="M80 118V97" />
      <path className="hand" style={{ '--to': 360 + min * 6 + 'deg' }} d="M80 118V88" />
      <path strokeWidth="4" d="M22 104q-3 14 1 28M31 88q3-7 8-12M138 132q-3 14-10 24" />
    </Art>
  );
}

export const Scissors = ({ card = true }) => (
  <Art name="scissors" box={[280, 200]}>
    {card && <><path className="blue" d="M10 62h96v76H10Z" /><path strokeWidth="12" d="M10 82h96" /><path strokeWidth="5" d="M24 118h26" /><path d="M106 100H70" /></>}
    <g className="blade up"><path className="white" d="M160 88L50 40q-14 4-10 18l110 56Z" /><path className="orange" d="M150 88l62 32-10 20-60-28Z" /><path className="orange" fillRule="evenodd" d="M236 114a34 30 0 1 1-1 0ZM236 130a17 14 0 1 0 1 0Z" /></g>
    <g className="blade down"><path className="white" d="M160 112L50 160q-14-4-10-18L150 86Z" /><path className="orange" d="M150 112l62-32-10-20-60 28Z" /><path className="orange" fillRule="evenodd" d="M236 26a34 30 0 1 1-1 0ZM236 42a17 14 0 1 0 1 0Z" /></g>
    <circle className="peach" cx="152" cy="100" r="7" />
  </Art>
);

export const MothWallet = () => (
  <Art name="wallet" box={[260, 250]}>
    <g className="moth">
      <path className="line" strokeDasharray="1 12" d="M112 104q-14-20 4-30t2-22" />
      <g className="wings"><path className="blue" d="M128 36Q96-4 78 14t42 34ZM136 36q32-40 50-22t-42 34Z" /><path className="peach" d="M126 46q-28 4-26 20t28-6ZM138 46q28 4 26 20t-28-6Z" /></g>
      <path className="line" strokeWidth="11" d="M132 32v34" /><path className="line" strokeWidth="4" d="M130 28l-8-14M134 28l8-14" />
    </g>
    <path className="tan" d="M22 122l30-34h166l18 34Z" /><path className="white" d="M62 122V102h62v20M134 122V96h62v26" />
    <path className="orange" d="M22 122h198q16 0 16 16v86q0 16-16 16H38q-16 0-16-16Z" /><path strokeWidth="4" strokeDasharray="10 9" d="M38 138h164M38 224h164" />
    <path className="peach" d="M186 160h48q18 0 18 21t-18 21h-48q-18 0-18-21t18-21Z" /><circle className="white" cx="190" cy="181" r="7" />
  </Art>
);
