import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp, arrayUnion, arrayRemove,
  increment, getDoc,
} from 'firebase/firestore';
import { db } from '../../firebase.config';

const postsRef = collection(db, 'posts');

export async function createPost(user, { imageUrl, clothIds, description }) {
  const docRef = await addDoc(postsRef, {
    authorId: user.uid,
    authorName: user.displayName || '익명',
    authorPhoto: user.photoURL || null,
    imageUrl,
    clothIds: clothIds || [],
    description: description || '',
    likes: 0,
    likedBy: [],
    commentCount: 0,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getPosts() {
  const q = query(postsRef, orderBy('createdAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function toggleLike(postId, uid) {
  const postRef = doc(db, 'posts', postId);
  const postSnap = await getDoc(postRef);
  const data = postSnap.data();

  if (data.likedBy?.includes(uid)) {
    await updateDoc(postRef, {
      likedBy: arrayRemove(uid),
      likes: increment(-1),
    });
    return false;
  } else {
    await updateDoc(postRef, {
      likedBy: arrayUnion(uid),
      likes: increment(1),
    });
    return true;
  }
}

export async function addComment(postId, user, text) {
  const commentsRef = collection(db, 'posts', postId, 'comments');
  await addDoc(commentsRef, {
    authorId: user.uid,
    authorName: user.displayName || '익명',
    text,
    createdAt: serverTimestamp(),
  });
  const postRef = doc(db, 'posts', postId);
  await updateDoc(postRef, { commentCount: increment(1) });
}

export async function getComments(postId) {
  const commentsRef = collection(db, 'posts', postId, 'comments');
  const q = query(commentsRef, orderBy('createdAt', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deletePost(postId) {
  await deleteDoc(doc(db, 'posts', postId));
}
