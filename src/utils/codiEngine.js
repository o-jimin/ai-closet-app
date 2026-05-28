/**
 * 코디 추천 룰엔진
 * 기온/강수/TPO 기반으로 옷장에서 코디 세트를 추천
 */

// 기온대별 추천 카테고리
const TEMP_RULES = [
  { min: 28, categories: { '상의': ['티셔츠', '블라우스'], '하의': ['반바지', '치마'], '신발': ['샌들', '슬리퍼', '운동화'] } },
  { min: 23, categories: { '상의': ['티셔츠', '셔츠', '블라우스'], '하의': ['긴바지', '반바지', '치마', '면바지', '청바지'], '신발': ['운동화', '샌들'] } },
  { min: 17, categories: { '상의': ['셔츠', '맨투맨', '니트', '블라우스'], '하의': ['청바지', '슬랙스', '면바지'], '아우터': ['가디건', '바람막이'], '신발': ['운동화', '구두'] } },
  { min: 12, categories: { '상의': ['맨투맨', '후드', '니트'], '하의': ['청바지', '슬랙스', '면바지'], '아우터': ['자켓', '가디건'], '신발': ['운동화', '구두', '부츠'] } },
  { min: 5, categories: { '상의': ['니트', '후드', '맨투맨'], '하의': ['청바지', '슬랙스'], '아우터': ['코트', '패딩', '자켓'], '신발': ['부츠', '운동화'] } },
  { min: -Infinity, categories: { '상의': ['니트', '후드'], '하의': ['청바지', '슬랙스'], '아우터': ['패딩', '코트'], '신발': ['부츠'] } },
];

// TPO별 우선 서브카테고리
const TPO_PREFERENCES = {
  '오피스': { prefer: ['셔츠', '블라우스', '슬랙스', '구두'], avoid: ['반바지', '샌들', '슬리퍼', '후드'] },
  '데이트': { prefer: ['셔츠', '블라우스', '니트', '치마', '구두'], avoid: ['슬리퍼'] },
  '캐주얼': { prefer: ['티셔츠', '맨투맨', '청바지', '운동화'], avoid: [] },
  '운동': { prefer: ['티셔츠', '반바지', '운동화'], avoid: ['구두', '슬랙스', '셔츠'] },
  '여행': { prefer: ['티셔츠', '맨투맨', '청바지', '운동화'], avoid: ['구두', '슬랙스'] },
  '포멀': { prefer: ['셔츠', '블라우스', '슬랙스', '구두'], avoid: ['티셔츠', '반바지', '운동화', '샌들'] },
};

/**
 * 코디 추천 메인 함수
 * @param {Array} clothes - 사용자의 전체 옷 목록
 * @param {Object} weather - { temp, rain }
 * @param {string} tpo - TPO 태그 (캐주얼, 오피스 등)
 * @returns {Array} 추천 코디 세트 (최대 3세트)
 */
export function recommendCodi(clothes, weather, tpo = '캐주얼') {
  console.log('[CODI] 코디 추천 시작 | 옷:', clothes?.length + '벌 | 기온:', weather?.temp + '°C | TPO:', tpo);

  if (!clothes || clothes.length === 0) {
    console.log('[CODI] 옷 없음 → 추천 불가');
    return [];
  }

  const { temp, rain } = weather;

  // 1. 기온에 맞는 룰 찾기
  const tempRule = TEMP_RULES.find((r) => temp >= r.min);
  const recommended = tempRule.categories;
  console.log('[CODI] 기온 룰 적용:', temp + '°C → min', tempRule.min, '| 카테고리:', Object.keys(recommended).join(', '));

  // 2. TPO 필터
  const tpoPref = TPO_PREFERENCES[tpo] || TPO_PREFERENCES['캐주얼'];

  // 3. 각 카테고리에서 후보 필터링
  const candidates = {};
  const categoryKeys = ['상의', '하의', '아우터', '신발'];

  for (const cat of categoryKeys) {
    const allowedSubs = recommended[cat] || [];
    let filtered = clothes.filter(
      (c) => c.category === cat && allowedSubs.includes(c.subcategory)
    );

    // TPO avoid 제거
    filtered = filtered.filter((c) => !tpoPref.avoid.includes(c.subcategory));

    // TPO prefer 우선 정렬
    filtered.sort((a, b) => {
      const aPrefer = tpoPref.prefer.includes(a.subcategory) ? -1 : 0;
      const bPrefer = tpoPref.prefer.includes(b.subcategory) ? -1 : 0;
      return aPrefer - bPrefer;
    });

    candidates[cat] = filtered;
    console.log('[CODI] ', cat, '후보:', filtered.length + '벌', filtered.map(c => c.subcategory).join(', ') || '없음');
  }

  // 4. 상의/하의 최소 조건 체크 — 부족하면 추천 불가
  if (!candidates['상의']?.length || !candidates['하의']?.length) {
    console.log('[CODI] 상의/하의 부족 → 추천 불가 (상의:', candidates['상의']?.length || 0, '하의:', candidates['하의']?.length || 0, ')');
    return [];
  }

  // 5. 비 올 때 아우터 강제
  if (rain > 0 && (!candidates['아우터'] || candidates['아우터'].length === 0)) {
    const anyOuter = clothes.filter((c) => c.category === '아우터');
    if (anyOuter.length > 0) candidates['아우터'] = anyOuter;
  }

  // 5. 코디 세트 3개 생성
  const codiSets = [];
  for (let i = 0; i < 3; i++) {
    const set = {};
    let hasItem = false;

    for (const cat of categoryKeys) {
      const pool = candidates[cat] || [];
      if (pool.length > 0) {
        set[cat] = pool[i % pool.length];
        hasItem = true;
      }
    }

    if (hasItem) {
      // 추천 사유 생성
      set.reason = buildReason(temp, rain, tpo);
      codiSets.push(set);
    }
  }

  // 중복 제거 (동일 세트 방지)
  const result = deduplicateSets(codiSets);
  console.log('[CODI] 추천 완료:', result.length + '세트 생성');
  return result;
}

function buildReason(temp, rain, tpo) {
  let reason = `${temp}°C`;
  if (rain > 0) reason += ` · 비 예상`;
  const tpoLabel = { '오피스': '출근룩', '데이트': '데이트룩', '캐주얼': '편한 외출', '운동': '운동룩', '여행': '여행룩', '포멀': '격식룩' };
  reason += ` · ${tpoLabel[tpo] || tpo}`;
  return reason;
}

function deduplicateSets(sets) {
  const seen = new Set();
  return sets.filter((set) => {
    const key = ['상의', '하의', '아우터', '신발']
      .map((c) => set[c]?.id || 'none')
      .join('-');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
