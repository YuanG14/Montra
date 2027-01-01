import { useEffect, useRef, useState } from 'react';
import { store } from './lib/store.js';
import { firebaseConfig } from './firebase-config.js';

export const canSignIn = !!firebaseConfig.apiKey;
// Remembers the email signed in on this browser, so Firebase is loaded only when it is needed.
const KEY = 'montra.account';
const remembered = () => { try { return canSignIn ? localStorage.getItem(KEY) : null; } catch { return null; } };
const firebase = () => import('./lib/firebase.js');

const REASONS = {
  'auth/popup-blocked': 'Your browser blocked the Google window. Allow pop-ups for Montra, then try again.',
  'auth/network-request-failed': 'Montra couldn’t reach Google. Check your internet connection, then try again.',
  'auth/unauthorized-domain': 'Sign-in isn’t set up for this web address yet.',
  'auth/user-mismatch': 'That is a different Google account. Choose the one you are signed in with.'
};
const closed = e => e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request';

// The signed-in account and its online copy. `state` is 'saving', 'saved', 'failed' or 'expired' (Google sign-in ended).
// `fetched` turns true once the first copy of this visit has finished, whether or not it worked.
// `reload` runs when the online copy brought something new into this browser.
// The landing page and the demo pass `live = false`: they never copy anything, and signing in there opens the app.
export function useAccount(reload, live = true) {
  const [email, setEmail] = useState(remembered);
  const [state, setState] = useState('saving');
  const [error, setError] = useState(''), [fetched, setFetched] = useState(false);
  const queue = useRef(Promise.resolve()), waiting = useRef(false);

  const copyNow = async () => {
    if (!remembered()) return setEmail(null); // signed out in another tab
    setState('saving');
    try {
      const fb = await firebase(), user = await fb.currentUser();
      if (user?.email !== remembered()) { setState('expired'); return false; }
      if (store.adopt(await fb.exchange(user.uid, store.combine))) await reload();
      setState('saved');
      return true;
    } catch (e) { console.error(e); setState('failed'); return false; } finally { setFetched(true); }
  };
  // One at a time. Changes made while a copy waits for its turn are included in it.
  const sync = () => {
    if (!live || !remembered() || waiting.current) return queue.current;
    waiting.current = true;
    return queue.current = queue.current.then(() => { waiting.current = false; return copyNow(); });
  };
  // Runs an account action and returns whether it worked. Closing the Google window is not an error.
  const act = async fn => {
    setError('');
    try { return await fn(await firebase()) !== false; } catch (e) {
      if (!closed(e)) { console.error(e); setError(REASONS[e.code] || 'That didn’t work. Check your internet connection, then try again.'); }
      return false;
    }
  };
  const forget = () => { localStorage.removeItem(KEY); setEmail(null); setFetched(false); };

  useEffect(() => {
    if (!canSignIn || !live) return;
    const seen = () => { if (document.visibilityState === 'visible') sync(); };
    sync();
    window.addEventListener('online', sync);
    document.addEventListener('visibilitychange', seen);
    return () => { window.removeEventListener('online', sync); document.removeEventListener('visibilitychange', seen); };
  }, []);

  return {
    email, state, error, fetched, sync,
    // Loads Firebase early: browsers block the Google window if it opens too long after the click.
    prepare: () => { setError(''); firebase().catch(() => {}); },
    signIn: () => act(async fb => {
      const user = await fb.signIn(), before = remembered();
      // This browser still holds the first account's subscriptions, which must not end up in another one.
      if (before && before !== user.email) { await fb.signOut(); setError(`This browser still holds the subscriptions of ${before}. Sign in with that account.`); return false; }
      localStorage.setItem(KEY, user.email);
      if (!live) return location.assign('/app/');
      setEmail(user.email);
      await sync();
    }),
    signOut: () => act(async fb => {
      if (!await sync()) { setError('Your latest changes aren’t backed up yet, so Montra kept you signed in. Check your internet connection, then try again.'); return false; }
      await fb.signOut();
      forget();
      store.clear();
      await reload();
    }),
    remove: () => act(async fb => { await queue.current; await fb.deleteAccount(); forget(); store.clear(); await reload(); })
  };
}
