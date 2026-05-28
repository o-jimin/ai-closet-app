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
  console.log('[AUTH] 회원가입 시도:', email);
  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    console.log('[AUTH] 회원가입 성공, uid:', result.user.uid);
    await updateProfile(result.user, { displayName });
    console.log('[AUTH] 프로필 업데이트 완료:', displayName);
    await createUserDoc(result.user, displayName);
    return result.user;
  } catch (error) {
    console.error('[AUTH] 회원가입 실패:', error.code, error.message);
    throw error;
  }
}

export async function login(email, password) {
  console.log('[AUTH] 로그인 시도:', email);
  try {
    const result = await signInWithEmailAndPassword(auth, email, password);
    console.log('[AUTH] 로그인 성공, uid:', result.user.uid);
    return result.user;
  } catch (error) {
    console.error('[AUTH] 로그인 실패:', error.code, error.message);
    throw error;
  }
}

export async function loginAnonymously() {
  console.log('[AUTH] 익명 로그인 시도');
  try {
    const result = await signInAnonymously(auth);
    console.log('[AUTH] 익명 로그인 성공, uid:', result.user.uid);
    await createUserDoc(result.user);
    return result.user;
  } catch (error) {
    console.error('[AUTH] 익명 로그인 실패:', error.code, error.message);
    throw error;
  }
}

export async function logout() {
  console.log('[AUTH] 로그아웃 시도');
  try {
    await signOut(auth);
    console.log('[AUTH] 로그아웃 성공');
  } catch (error) {
    console.error('[AUTH] 로그아웃 실패:', error.code, error.message);
    throw error;
  }
}

async function createUserDoc(user, displayName) {
  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    console.log('[AUTH] 신규 유저 문서 생성:', user.uid);
    await setDoc(userRef, {
      uid: user.uid,
      displayName: displayName || user.displayName || '익명 사용자',
      email: user.email || null,
      isAnonymous: user.isAnonymous,
      stylePreferences: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log('[AUTH] 유저 문서 생성 완료');
  } else {
    console.log('[AUTH] 기존 유저 문서 존재:', user.uid);
  }
}
