import { useEffect, useRef, useState } from 'react';
import { money } from './lib/utils.js';

export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// True once the element has scrolled into view, and from the start when motion is reduced.
export function useSeen() {
  const ref = useRef();
  const [seen, setSeen] = useState(() => calm() || !window.IntersectionObserver);
  useEffect(() => {
    if (seen) return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) setSeen(true); }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen];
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
