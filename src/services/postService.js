import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp, arrayUnion, arrayRemove,
  increment, getDoc,
} from 'firebase/firestore';
import { db } from '../../firebase.config';

const postsRef = collection(db, 'posts');

export async function createPost(user, { imageUrl, clothIds, description }) {
  console.log('[POST] 게시글 작성 시작, 작성자:', user.displayName || user.uid);
  try {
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
    console.log('[POST] 게시글 작성 완료, postId:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('[POST] 게시글 작성 실패:', error.code, error.message);
    throw error;
  }
}

export async function getPosts() {
  console.log('[POST] 피드 목록 조회 시작');
  try {
    const q = query(postsRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    const posts = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    console.log('[POST] 피드 목록 조회 완료:', posts.length, '개');
    return posts;
  } catch (error) {
    console.error('[POST] 피드 목록 조회 실패:', error.code, error.message);
    throw error;
  }
}

export async function toggleLike(postId, uid) {
  try {
    const postRef = doc(db, 'posts', postId);
    const postSnap = await getDoc(postRef);
    const data = postSnap.data();

    if (data.likedBy?.includes(uid)) {
      await updateDoc(postRef, { likedBy: arrayRemove(uid), likes: increment(-1) });
      console.log('[POST] 좋아요 취소:', postId);
      return false;
    } else {
      await updateDoc(postRef, { likedBy: arrayUnion(uid), likes: increment(1) });
      console.log('[POST] 좋아요:', postId);
      return true;
    }
  } catch (error) {
    console.error('[POST] 좋아요 처리 실패:', error.code, error.message);
    throw error;
  }
}

export async function addComment(postId, user, text) {
  console.log('[POST] 댓글 작성:', postId, '|', text.substring(0, 20));
  try {
    const commentsRef = collection(db, 'posts', postId, 'comments');
    await addDoc(commentsRef, {
      authorId: user.uid,
      authorName: user.displayName || '익명',
      text,
      createdAt: serverTimestamp(),
    });
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, { commentCount: increment(1) });
    console.log('[POST] 댓글 작성 완료');
  } catch (error) {
    console.error('[POST] 댓글 작성 실패:', error.code, error.message);
    throw error;
  }
}

export async function getComments(postId) {
  console.log('[POST] 댓글 목록 조회:', postId);
  try {
    const commentsRef = collection(db, 'posts', postId, 'comments');
    const q = query(commentsRef, orderBy('createdAt', 'asc'));
    const snapshot = await getDocs(q);
    const comments = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    console.log('[POST] 댓글 조회 완료:', comments.length, '개');
    return comments;
  } catch (error) {
    console.error('[POST] 댓글 조회 실패:', error.code, error.message);
    throw error;
  }
}

export async function deleteComment(postId, commentId) {
  console.log('[POST] 댓글 삭제:', postId, commentId);
  try {
    await deleteDoc(doc(db, 'posts', postId, 'comments', commentId));
    // 삭제 후 실제 남은 댓글 수로 동기화
    const remaining = await getDocs(collection(db, 'posts', postId, 'comments'));
    await updateDoc(doc(db, 'posts', postId), { commentCount: remaining.size });
    console.log('[POST] 댓글 삭제 완료, 남은 댓글:', remaining.size);
  } catch (error) {
    console.error('[POST] 댓글 삭제 실패:', error.code, error.message);
    throw error;
  }
}

export async function deletePost(postId) {
  console.log('[POST] 게시글 삭제:', postId);
  try {
    await deleteDoc(doc(db, 'posts', postId));
    console.log('[POST] 게시글 삭제 완료');
  } catch (error) {
    console.error('[POST] 게시글 삭제 실패:', error.code, error.message);
    throw error;
  }
}
