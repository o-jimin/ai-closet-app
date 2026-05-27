import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  query, where, orderBy, serverTimestamp, increment,
} from 'firebase/firestore';
import { db } from '../../firebase.config';
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '@env';

function clothesRef(uid) {
  return collection(db, 'users', uid, 'clothes');
}

export async function uploadClothImage(uid, imageUri) {
  const formData = new FormData();
  formData.append('file', {
    uri: imageUri,
    type: 'image/jpeg',
    name: `${uid}_${Date.now()}.jpg`,
  });
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('folder', `clothes/${uid}`);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(`이미지 업로드 실패: ${data?.error?.message || response.status}`);
  }

  return { downloadURL: data.secure_url, publicId: data.public_id };
}

export async function addCloth(uid, clothData) {
  const docRef = await addDoc(clothesRef(uid), {
    ...clothData,
    wearCount: 0,
    lastWornDate: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getClothes(uid, category) {
  let q;
  if (category && category !== '전체') {
    q = query(
      clothesRef(uid),
      where('category', '==', category),
      orderBy('createdAt', 'desc'),
    );
  } else {
    q = query(clothesRef(uid), orderBy('createdAt', 'desc'));
  }

  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function updateCloth(uid, clothId, updates) {
  const clothRef = doc(db, 'users', uid, 'clothes', clothId);
  await updateDoc(clothRef, { ...updates, updatedAt: serverTimestamp() });
}

export async function deleteCloth(uid, clothId) {
  const clothRef = doc(db, 'users', uid, 'clothes', clothId);
  await deleteDoc(clothRef);
}

export async function recordWear(uid, clothId) {
  const clothRef = doc(db, 'users', uid, 'clothes', clothId);
  await updateDoc(clothRef, {
    wearCount: increment(1),
    lastWornDate: serverTimestamp(),
  });
}
