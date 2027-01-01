import { useEffect, useRef, useState } from 'react';
import { Modal, DialogHead } from './Dialogs.jsx';
import { demo, store } from './lib/store.js';
import { count } from './lib/month.js';

const STATUS = {
  saving: 'Saving to your account…',
  saved: 'Your subscriptions are saved to your account.',
  failed: 'Your latest changes haven’t reached your account yet. They are saved in this browser.',
  expired: 'Google signed you out. Sign in again to keep saving to your account.'
};
export const DEMO = '/app/?demo';

// Signing in, which also creates the account the first time. Used by the dialog and by the app's sign-in page.
function SignIn({ account, busy, onSignIn }) {
  const [waiting, setWaiting] = useState(0); // subscriptions added before accounts were required
  useEffect(() => { if (!demo) store.list().then(l => setWaiting(l.filter(s => !s.sample).length), () => {}); }, []);
  return <>
    {account.error && <p className="form-error" role="alert">{account.error}</p>}
    <p>Use your Google account. If you’re new, this creates your Montra account. Your subscriptions are saved to it, so you can open them on any device.</p>
    {waiting > 0 && <p><b>{count(waiting, 'subscription')} already in this browser will be added to your account.</b></p>}
    <div className="acts"><button className="btn" disabled={busy} onClick={onSignIn}>{busy ? 'Waiting for Google…' : 'Continue with Google'}</button></div>
    <p className="mu">Google shares your name, email address and profile picture with Montra. Your subscriptions, notes and settings are stored with Google Firebase, where the people who run Montra could also open them.</p>
    <p>By continuing, you agree to the <a href="/terms/">terms of use</a> and confirm you have read the <a href="/privacy/">privacy policy</a>.</p>
  </>;
}

// What the app shows to anyone who isn't signed in.
export function SignInPage({ account, left }) {
  const [busy, setBusy] = useState(false), title = useRef();
  useEffect(() => {
    document.title = 'Sign in · Montra';
    account.prepare();
    // After signing out, the button that had focus is gone. The closing dialog moves focus first, so this waits.
    if (left) setTimeout(() => title.current?.focus({ preventScroll: true }));
  }, []);
  return <>
    <header className="wrap gate-head"><a className="brand" href="/">Montra</a></header>
    <main className="wrap gate">
      <h1 ref={title} tabIndex={-1}>Sign in to Montra</h1>
      <SignIn account={account} busy={busy} onSignIn={async () => { setBusy(true); await account.signIn(); setBusy(false); }} />
      <p>Want to look around first? <a className="text-action" href={DEMO}>Try the demo</a></p>
    </main>
  </>;
}

// Signing in, and what a signed-in person can do with their account.
export default function AccountDialog({ account, toast = () => {}, onClose }) {
  const { email, state, error } = account;
  const [busy, setBusy] = useState(false), [asking, setAsking] = useState(false);
  const title = useRef();
  const refocus = () => title.current?.focus({ preventScroll: true });
  useEffect(() => { account.prepare(); refocus(); }, []);
  const run = async (fn, done) => {
    setBusy(true);
    const worked = await fn();
    setBusy(false);
    if (worked) { toast(done); onClose(); } else refocus();
  };
  const ask = on => { setAsking(on); refocus(); };
  const signIn = () => run(account.signIn, 'Signed in');

  return (
    <Modal onClose={onClose} className="sub-dialog" aria-labelledby="account-title">
      <div className="sub-form account">
        <DialogHead id="account-title" heading={title} onClose={onClose}>{asking ? 'Delete your account?' : email ? 'Your account' : 'Sign in to Montra'}</DialogHead>
        <div className="form-body">
          {email && error && <p className="form-error" role="alert">{error}</p>}
          {asking ? <>
            <p>This erases your Montra account and every subscription in it, online and in this browser. It cannot be undone. Google will ask you to sign in once more.</p>
            <div className="acts"><button className="btn ghost" disabled={busy} onClick={() => ask(false)}>Keep my account</button><button className="btn danger" disabled={busy} onClick={() => run(account.remove, 'Account deleted')}>Delete account</button></div>
          </> : email ? <>
            <p>Signed in as <b>{email}</b></p>
            <p role="status">{STATUS[state]}</p>
            {state === 'expired' ? <div className="acts"><button className="btn" disabled={busy} onClick={signIn}>{busy ? 'Waiting for Google…' : 'Continue with Google'}</button></div> : <>
              <div className="acts">
                {state === 'failed' && <button className="btn" disabled={busy} onClick={account.sync}>Save now</button>}
                <button className="btn ghost" disabled={busy} onClick={() => run(account.signOut, 'Signed out')}>Sign out</button>
              </div>
              <p className="mu">Signing out removes your subscriptions from this browser. They come back when you sign in again.</p>
              <button className="text-action bad" disabled={busy} onClick={() => ask(true)}>Delete my account</button>
            </>}
          </> : <SignIn account={account} busy={busy} onSignIn={signIn} />}
        </div>
      </div>
    </Modal>
  );
}
