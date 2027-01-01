import { useEffect, useRef, useState } from 'react';
import { Modal, DialogHead } from './Dialogs.jsx';

const STATUS = {
  saving: 'Backing up your subscriptions…',
  saved: 'Your subscriptions are backed up.',
  failed: 'Your latest changes aren’t backed up yet. They are saved in this browser.',
  expired: 'Google signed you out. Sign in again to keep backing up your changes.'
};

// Signing in, and what a signed-in person can do with their account.
export default function AccountDialog({ account, toast, onClose }) {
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
  const signIn = <button className="btn" disabled={busy} onClick={() => run(account.signIn, 'Signed in')}>{busy ? 'Waiting for Google…' : 'Sign in with Google'}</button>;

  return (
    <Modal onClose={onClose} className="sub-dialog" aria-labelledby="account-title">
      <div className="sub-form account">
        <DialogHead id="account-title" heading={title} onClose={onClose}>{asking ? 'Delete your account?' : email ? 'Your account' : 'Keep your subscriptions'}</DialogHead>
        <div className="form-body">
          {error && <p className="form-error" role="alert">{error}</p>}
          {asking ? <>
            <p>This erases the online copy and your Montra account, and cannot be undone. The subscriptions in this browser stay, until you clear it. Google will ask you to sign in once more.</p>
            <div className="acts"><button className="btn ghost" disabled={busy} onClick={() => ask(false)}>Keep my account</button><button className="btn danger" disabled={busy} onClick={() => run(account.remove, 'Account deleted')}>Delete account</button></div>
          </> : email ? <>
            <p>Signed in as <b>{email}</b></p>
            <p role="status">{STATUS[state]}</p>
            {state === 'expired' ? <div className="acts">{signIn}</div> : <>
              <div className="acts">
                {state === 'failed' && <button className="btn" disabled={busy} onClick={account.sync}>Back up now</button>}
                <button className="btn ghost" disabled={busy} onClick={() => run(account.signOut, 'Signed out')}>Sign out</button>
              </div>
              <p className="mu">Signing out removes your subscriptions from this browser. They come back when you sign in again.</p>
              <button className="text-action bad" disabled={busy} onClick={() => ask(true)}>Delete my account</button>
            </>}
          </> : <>
            <p>Montra will keep a copy of your subscriptions online. If you clear this browser or change devices, sign in again and they come back.</p>
            <div className="acts">{signIn}</div>
            <p className="mu">Google shares your name, email address and profile picture with Montra. Your subscriptions, notes and settings are stored with Google Firebase, where the people who run Montra could also open them.</p>
          </>}
        </div>
      </div>
    </Modal>
  );
}
