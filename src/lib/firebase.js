// The only file that talks to Firebase. It is loaded on demand, so people who never sign in don't download it.
import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, deleteUser, getAuth, reauthenticateWithPopup, signInWithPopup, signOut as leave } from 'firebase/auth';
import { deleteDoc, doc, getFirestore, runTransaction, serverTimestamp } from 'firebase/firestore/lite';
import { firebaseConfig } from '../firebase-config.js';

const app = initializeApp(firebaseConfig), auth = getAuth(app), db = getFirestore(app);
const google = new GoogleAuthProvider();
google.setCustomParameters({ prompt: 'select_account' });
const copy = uid => doc(db, 'users', uid);

export async function currentUser() { await auth.authStateReady(); return auth.currentUser; }
export const signIn = async () => (await signInWithPopup(auth, google)).user;
export const signOut = () => leave(auth);

// `combine` gets the online copy (text, or null) and returns the new one. If another device saves meanwhile, it runs again.
export const exchange = (uid, combine) => runTransaction(db, async t => {
  const saved = await t.get(copy(uid)), old = saved.exists() ? saved.data().json : null, next = combine(old);
  if (next !== old) t.set(copy(uid), { json: next, updatedAt: serverTimestamp() });
  return next;
});

// Firebase only deletes an account right after a sign-in, so Google asks again first.
export async function deleteAccount() {
  const user = await currentUser();
  await reauthenticateWithPopup(user, google);
  await deleteDoc(copy(user.uid));
  await deleteUser(user);
}
