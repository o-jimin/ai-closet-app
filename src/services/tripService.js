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
  console.log('[TRIP] 여행 등록 시작:', tripData.destination, tripData.startDate, '~', tripData.endDate);
  try {
    const docRef = await addDoc(tripsRef(uid), {
      ...tripData,
      codiSets: [],
      checklist: [],
      createdAt: serverTimestamp(),
    });
    console.log('[TRIP] 여행 등록 완료, tripId:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('[TRIP] 여행 등록 실패:', error.code, error.message);
    throw error;
  }
}

export async function getTrips(uid) {
  console.log('[TRIP] 여행 목록 조회');
  try {
    const q = query(tripsRef(uid), orderBy('startDate', 'asc'));
    const snapshot = await getDocs(q);
    const trips = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    console.log('[TRIP] 여행 목록 조회 완료:', trips.length, '개');
    return trips;
  } catch (error) {
    console.error('[TRIP] 여행 목록 조회 실패:', error.code, error.message);
    throw error;
  }
}

export async function deleteTrip(uid, tripId) {
  console.log('[TRIP] 여행 삭제:', tripId);
  try {
    await deleteDoc(doc(db, 'users', uid, 'trips', tripId));
    console.log('[TRIP] 여행 삭제 완료');
  } catch (error) {
    console.error('[TRIP] 여행 삭제 실패:', error.code, error.message);
    throw error;
  }
}

export async function updateTripCodi(uid, tripId, codiSets) {
  console.log('[TRIP] 여행 코디 저장:', tripId, '|', codiSets.length, '일치 코디');
  const tripRef = doc(db, 'users', uid, 'trips', tripId);
  await updateDoc(tripRef, { codiSets });
  console.log('[TRIP] 여행 코디 저장 완료');
}

// 한글 도시명 → 영어 매핑
const CITY_MAP = {
  '서울': 'Seoul', '부산': 'Busan', '인천': 'Incheon', '대구': 'Daegu',
  '대전': 'Daejeon', '광주': 'Gwangju', '울산': 'Ulsan', '수원': 'Suwon',
  '제주': 'Jeju', '제주도': 'Jeju', '강릉': 'Gangneung', '전주': 'Jeonju',
  '경주': 'Gyeongju', '여수': 'Yeosu', '속초': 'Sokcho', '춘천': 'Chuncheon',
  '세종': 'Sejong', '포항': 'Pohang', '창원': 'Changwon', '천안': 'Cheonan',
  '도쿄': 'Tokyo', '오사카': 'Osaka', '교토': 'Kyoto', '후쿠오카': 'Fukuoka',
  '삿포로': 'Sapporo', '나고야': 'Nagoya', '오키나와': 'Okinawa',
  '방콕': 'Bangkok', '파리': 'Paris', '런던': 'London', '뉴욕': 'New York',
  '로마': 'Rome', '바르셀로나': 'Barcelona', '시드니': 'Sydney',
  '싱가포르': 'Singapore', '호치민': 'Ho Chi Minh', '하노이': 'Hanoi',
  '세부': 'Cebu', '발리': 'Bali', '다낭': 'Da Nang', '괌': 'Guam',
  '하와이': 'Honolulu', '라스베가스': 'Las Vegas', '상하이': 'Shanghai',
  '베이징': 'Beijing', '홍콩': 'Hong Kong', '타이베이': 'Taipei',
};

function resolveCity(input) {
  const trimmed = input.trim();
  return CITY_MAP[trimmed] || trimmed;
}

export async function generateTripCodi(destination, nights, clothes, tpo = '여행') {
  const days = nights + 1;
  const cityQuery = resolveCity(destination);
  console.log('[TRIP] 여행 코디 생성 시작:', destination, '→', cityQuery, '|', nights, '박', days, '일 |', clothes.length, '벌 보유');

  let weather;
  try {
    weather = await getWeatherByCity(cityQuery);
    console.log('[TRIP] 도착지 날씨:', weather.temp + '°C', weather.description);
  } catch (e) {
    console.warn('[TRIP] 도착지 날씨 조회 실패, 기본값(22°C) 사용:', e.message);
    weather = { temp: 22, rain: 0 };
  }

  const dailyCodi = [];
  for (let i = 0; i < days; i++) {
    const sets = recommendCodi(clothes, weather, tpo);
    if (sets.length > 0) {
      const setIndex = i % sets.length;
      dailyCodi.push({
        day: i + 1,
        label: i === 0 ? '출발일' : i === days - 1 ? '마지막 날' : `${i + 1}일차`,
        codi: sets[setIndex],
        weather: { temp: weather.temp, description: weather.description },
      });
      console.log('[TRIP] ', dailyCodi[dailyCodi.length - 1].label, '코디 생성 완료');
    } else {
      console.warn('[TRIP] ', `${i + 1}일차 코디 생성 불가 (옷 부족)`);
    }
  }

  console.log('[TRIP] 여행 코디 생성 완료:', dailyCodi.length + '/' + days, '일');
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
  console.log('[TRIP] 체크리스트 생성:', items.length, '개 항목');
  return items;
}
