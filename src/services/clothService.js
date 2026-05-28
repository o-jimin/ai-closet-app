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
  console.log('[CLOTH] 이미지 업로드 시작 → Cloudinary');
  console.log('[CLOTH] Cloud Name:', CLOUDINARY_CLOUD_NAME, '| Preset:', CLOUDINARY_UPLOAD_PRESET);
  try {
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
      console.log('[CLOTH] Cloudinary 업로드 실패:', response.status);
      if (response.status === 413 || data?.error?.message?.includes('too large')) {
        throw new Error('이미지 용량이 너무 커요. 다른 사진을 선택해주세요.');
      }
      throw new Error(`이미지 업로드에 실패했어요. 다시 시도해주세요.`);
    }

    console.log('[CLOTH] 이미지 업로드 성공:', data.secure_url.substring(0, 60) + '...');
    return { downloadURL: data.secure_url, publicId: data.public_id };
  } catch (error) {
    console.error('[CLOTH] 이미지 업로드 에러:', error.message);
    throw error;
  }
}

export async function addCloth(uid, clothData) {
  console.log('[CLOTH] 옷 등록 시작:', clothData.category, '/', clothData.subcategory);
  try {
    const docRef = await addDoc(clothesRef(uid), {
      ...clothData,
      wearCount: 0,
      lastWornDate: null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    console.log('[CLOTH] 옷 등록 완료, docId:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('[CLOTH] 옷 등록 실패:', error.code, error.message);
    throw error;
  }
}

export async function getClothes(uid, category) {
  const filterLabel = category && category !== '전체' ? category : '전체';
  console.log('[CLOTH] 옷 목록 조회:', filterLabel);
  try {
    let q;
    if (category && category !== '전체') {
      q = query(clothesRef(uid), where('category', '==', category), orderBy('createdAt', 'desc'));
    } else {
      q = query(clothesRef(uid), orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    const clothes = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    console.log('[CLOTH] 옷 목록 조회 완료:', clothes.length, '개');
    return clothes;
  } catch (error) {
    console.error('[CLOTH] 옷 목록 조회 실패:', error.code, error.message);
    throw error;
  }
}

export async function updateCloth(uid, clothId, updates) {
  console.log('[CLOTH] 옷 정보 수정:', clothId);
  const clothRef = doc(db, 'users', uid, 'clothes', clothId);
  await updateDoc(clothRef, { ...updates, updatedAt: serverTimestamp() });
  console.log('[CLOTH] 옷 정보 수정 완료');
}

export async function deleteCloth(uid, clothId) {
  console.log('[CLOTH] 옷 삭제:', clothId);
  try {
    const clothRef = doc(db, 'users', uid, 'clothes', clothId);
    await deleteDoc(clothRef);
    console.log('[CLOTH] 옷 삭제 완료');
  } catch (error) {
    console.error('[CLOTH] 옷 삭제 실패:', error.code, error.message);
    throw error;
  }
}

export async function recordWear(uid, clothId) {
  console.log('[CLOTH] 착용 기록:', clothId);
  const clothRef = doc(db, 'users', uid, 'clothes', clothId);
  await updateDoc(clothRef, {
    wearCount: increment(1),
    lastWornDate: serverTimestamp(),
  });
  console.log('[CLOTH] 착용 기록 완료');
}
