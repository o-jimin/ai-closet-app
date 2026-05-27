import {
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../../firebase.config';
import { getWeatherByCity } from './weatherService';
import { recommendCodi } from '../utils/codiEngine';

function tripsRef(uid) {
  return collection(db, 'users', uid, 'trips');
}

export async function addTrip(uid, tripData) {
  const docRef = await addDoc(tripsRef(uid), {
    ...tripData,
    codiSets: [],
    checklist: [],
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function getTrips(uid) {
  const q = query(tripsRef(uid), orderBy('startDate', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function deleteTrip(uid, tripId) {
  await deleteDoc(doc(db, 'users', uid, 'trips', tripId));
}

export async function updateTripCodi(uid, tripId, codiSets) {
  const tripRef = doc(db, 'users', uid, 'trips', tripId);
  await updateDoc(tripRef, { codiSets });
}

/**
 * 여행 코디 패키지 자동 생성
 * @param {string} destination - 여행지 (도시명)
 * @param {number} nights - 숙박 일수
 * @param {Array} clothes - 사용자의 전체 옷 목록
 * @param {string} tpo - TPO 태그
 * @returns {Array} 일자별 코디 세트
 */
export async function generateTripCodi(destination, nights, clothes, tpo = '여행') {
  let weather;
  try {
    weather = await getWeatherByCity(destination);
  } catch {
    weather = { temp: 22, rain: 0 };
  }

  const days = nights + 1;
  const dailyCodi = [];

  for (let i = 0; i < days; i++) {
    const sets = recommendCodi(clothes, weather, tpo);
    if (sets.length > 0) {
      // 각 날에 다른 코디 할당 (가능한 범위에서)
      const setIndex = i % sets.length;
      dailyCodi.push({
        day: i + 1,
        label: i === 0 ? '출발일' : i === days - 1 ? '마지막 날' : `${i + 1}일차`,
        codi: sets[setIndex],
        weather: { temp: weather.temp, description: weather.description },
      });
    }
  }

  return dailyCodi;
}

export function generateChecklist(nights) {
  const basics = [
    '여권/신분증', '충전기', '세면도구', '상비약',
    '여행 티켓', '지갑/카드',
  ];
  const items = basics.map((item) => ({ item, checked: false }));

  for (let i = 0; i < nights + 1; i++) {
    items.push({ item: `${i + 1}일차 코디`, checked: false });
  }

  return items;
}
