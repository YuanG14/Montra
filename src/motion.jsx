import { useEffect, useRef, useState } from 'react';
import { money } from './lib/utils.js';

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// True once the element has scrolled into view, and from the start when motion is reduced.
// `bottom` is the strip at the foot of the screen that does not count as in view.
export function useSeen(bottom = '8%') {
  const ref = useRef();
  const [seen, setSeen] = useState(() => calm() || !window.IntersectionObserver);
  useEffect(() => {
    if (seen) return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setSeen(true); }, { rootMargin: `0px 0px -${bottom} 0px` });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen, bottom]);
  return [ref, seen];
}

// Sets --p on the element from 0 to 1 as its top travels from `from` to `to`, both as a share of the screen height.
// Without it, for example when motion is reduced, the CSS falls back to its own value for --p.
export function useScrolled(from = 1, to = .3) {
  const ref = useRef();
  useEffect(() => {
    if (calm()) return;
    const el = ref.current;
    let raf = 0;
    const set = () => {
      raf = 0;
      const h = window.innerHeight, p = (h * from - el.getBoundingClientRect().top) / (h * (from - to));
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    };
    const ask = () => { raf ||= requestAnimationFrame(set); };
    set();
    window.addEventListener('scroll', ask, { passive: true });
    window.addEventListener('resize', ask);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', ask); window.removeEventListener('resize', ask); };
  }, [from, to]);
  return ref;
}

// Rolls the displayed number towards `value` so a change in a total is visible.
export function useRolling(value, ms = 500) {
  const [shown, setShown] = useState(value);
  const current = useRef(value);
  useEffect(() => {
    const from = current.current, start = performance.now();
    const set = v => { current.current = v; setShown(v); };
    if (from === value) return;
    if (calm()) return set(value);
    let raf = requestAnimationFrame(function tick(now) {
      const t = Math.min(1, Math.max(0, now - start) / ms);
      set(t === 1 ? value : Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return shown;
}

// An amount that counts up when it is reached. The final amount holds the space and is what screen readers get.
export function Amount({ value, cur }) {
  const [ref, seen] = useSeen();
  const shown = useRolling(seen ? value : 0, 900);
  const rolling = shown !== value;
  return <span ref={ref} className="roll"><span style={rolling ? { opacity: 0 } : undefined}>{money(value, cur)}</span>{rolling && <span className="roll-live" aria-hidden="true">{money(shown, cur)}</span>}</span>;
}

// Runs `update` as a view transition named by a class on <html>, or directly where that isn't possible.
export function transition(name, update, at) {
  if (!document.startViewTransition || calm()) return update();
  const root = document.documentElement;
  if (at) { root.style.setProperty('--at-x', at.x + 'px'); root.style.setProperty('--at-y', at.y + 'px'); }
  root.dataset.turn = name;
  const t = document.startViewTransition(update);
  root.turning = t;
  t.ready.catch(() => {}); // skipped, for example in a background tab; the update still runs
  t.finished.catch(() => {}).then(() => { if (root.turning === t) delete root.dataset.turn; });
}

// Turns a calendar leaf over its top edge. Going back, the earlier leaf falls onto the old one.
export function turnLeaf(layer, old, fresh, forward) {
  const leaf = (node, cls) => { const el = document.createElement('div'); el.className = 'turn-leaf ' + cls; el.append(node); return el; };
  const moving = leaf(forward ? old : fresh.cloneNode(true), 'moving');
  layer.replaceChildren(...(forward ? [moving] : [leaf(old, ''), moving]));
  const frames = [
    { transform: 'rotateX(0deg)', filter: 'brightness(1)', opacity: 1 },
    { opacity: 1, offset: .8 },
    { transform: 'rotateX(88deg)', filter: 'brightness(.8)', opacity: 0 }
  ];
  const run = moving.animate(frames, { duration: 620, easing: forward ? 'cubic-bezier(.5,0,.75,.4)' : 'cubic-bezier(.3,0,.6,1)', direction: forward ? 'normal' : 'reverse', fill: 'both' });
  run.onfinish = () => { if (moving.parentNode === layer) layer.replaceChildren(); };
}
