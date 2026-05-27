import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../firebase.config';

export async function register(email, password, displayName) {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(result.user, { displayName });
  await createUserDoc(result.user, displayName);
  return result.user;
}

export async function login(email, password) {
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function loginAnonymously() {
  const result = await signInAnonymously(auth);
  await createUserDoc(result.user);
  return result.user;
}

export async function logout() {
  await signOut(auth);
}

async function createUserDoc(user, displayName) {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      displayName: displayName || user.displayName || '익명 사용자',
      email: user.email || null,
      isAnonymous: user.isAnonymous,
      stylePreferences: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
}
