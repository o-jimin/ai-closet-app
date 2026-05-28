import * as FileSystem from 'expo-file-system';
import { GOOGLE_VISION_API_KEY } from '@env';

// Vision 라벨 → 앱 카테고리 매핑 (소문자 키로 통일)
const CATEGORY_MAP = {
  't-shirt': '상의', 'shirt': '상의', 'top': '상의', 'blouse': '상의',
  'sweater': '상의', 'hoodie': '상의', 'polo shirt': '상의', 'tank top': '상의',
  'sweatshirt': '상의', 'jersey': '상의', 'sleeve': '상의', 'dress shirt': '상의',
  'jacket': '아우터', 'coat': '아우터', 'cardigan': '아우터', 'outerwear': '아우터',
  'blazer': '아우터', 'vest': '아우터', 'parka': '아우터', 'windbreaker': '아우터',
  'down jacket': '아우터',
  'jeans': '하의', 'pants': '하의', 'trousers': '하의', 'shorts': '하의',
  'skirt': '하의', 'denim': '하의', 'leggings': '하의', 'slacks': '하의',
  'shoe': '신발', 'sneakers': '신발', 'boot': '신발', 'sandal': '신발',
  'high heels': '신발', 'slipper': '신발', 'running shoe': '신발', 'footwear': '신발',
  'hat': '액세서리', 'cap': '액세서리', 'bag': '액세서리', 'watch': '액세서리',
  'necklace': '액세서리', 'belt': '액세서리', 'scarf': '액세서리',
  'sunglasses': '액세서리', 'handbag': '액세서리',
};

const SUBCATEGORY_MAP = {
  't-shirt': '티셔츠', 'shirt': '셔츠', 'blouse': '블라우스', 'dress shirt': '셔츠',
  'sweater': '니트', 'hoodie': '후드', 'sweatshirt': '맨투맨',
  'polo shirt': '티셔츠', 'tank top': '티셔츠', 'jersey': '티셔츠', 'sleeve': '티셔츠',
  'jeans': '청바지', 'denim': '청바지', 'pants': '면바지', 'trousers': '슬랙스',
  'shorts': '반바지', 'skirt': '치마', 'slacks': '슬랙스', 'leggings': '면바지',
  'jacket': '자켓', 'coat': '코트', 'blazer': '자켓', 'cardigan': '가디건',
  'parka': '패딩', 'down jacket': '패딩', 'windbreaker': '바람막이', 'vest': '자켓',
  'sneakers': '운동화', 'boot': '부츠', 'sandal': '샌들', 'slipper': '슬리퍼',
  'high heels': '구두', 'running shoe': '운동화', 'shoe': '운동화', 'footwear': '운동화',
  'hat': '모자', 'cap': '모자', 'bag': '가방', 'handbag': '가방',
  'watch': '시계', 'necklace': '목걸이', 'belt': '벨트',
};

// 색상 RGB → 앱 색상 라벨
const COLOR_LABELS = [
  { label: '블랙', r: [0, 60], g: [0, 60], b: [0, 60] },
  { label: '화이트', r: [200, 255], g: [200, 255], b: [200, 255] },
  { label: '그레이', r: [100, 180], g: [100, 180], b: [100, 180] },
  { label: '레드', r: [150, 255], g: [0, 80], b: [0, 80] },
  { label: '오렌지', r: [200, 255], g: [100, 180], b: [0, 80] },
  { label: '옐로우', r: [200, 255], g: [200, 255], b: [0, 100] },
  { label: '그린', r: [0, 100], g: [120, 255], b: [0, 100] },
  { label: '블루', r: [0, 100], g: [0, 150], b: [150, 255] },
  { label: '네이비', r: [0, 50], g: [0, 70], b: [80, 160] },
  { label: '퍼플', r: [80, 180], g: [0, 80], b: [120, 255] },
  { label: '핑크', r: [200, 255], g: [100, 180], b: [150, 220] },
  { label: '브라운', r: [100, 170], g: [50, 120], b: [20, 80] },
  { label: '베이지', r: [180, 230], g: [160, 210], b: [130, 190] },
];

function matchColorLabel(r, g, b) {
  for (const c of COLOR_LABELS) {
    if (r >= c.r[0] && r <= c.r[1] && g >= c.g[0] && g <= c.g[1] && b >= c.b[0] && b <= c.b[1]) {
      return c.label;
    }
  }
  return null;
}

/**
 * 옷 사진을 Vision API로 분석
 * @param {string} imageUri - 로컬 이미지 URI
 * @returns {{ category, subcategory, colors, labels }}
 */
export async function analyzeClothImage(imageUri) {
  console.log('[VISION] 옷 이미지 분석 시작');

  if (!GOOGLE_VISION_API_KEY || GOOGLE_VISION_API_KEY === 'PLACEHOLDER') {
    console.log('[VISION] API 키 없음, 분석 건너뜀');
    throw new Error('Vision API 키가 설정되지 않았습니다');
  }

  try {
    // expo-file-system으로 안정적으로 base64 변환
    const base64 = await FileSystem.readAsStringAsync(imageUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    console.log('[VISION] base64 변환 완료 (길이:', base64.length, '), API 호출 중...');

    // 이미지가 너무 크면 경고 (4MB 이상)
    if (base64.length > 4 * 1024 * 1024) {
      console.log('[VISION] 이미지가 너무 큼, 분석 건너뜀');
      throw new Error('이미지가 너무 커서 AI 분석이 어렵습니다');
    }

    // Vision API 호출 (URL을 함수 내에서 생성 — env 로드 타이밍 보장)
    const url = `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_VISION_API_KEY}`;

    const visionResponse = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [{
          image: { content: base64 },
          features: [
            { type: 'LABEL_DETECTION', maxResults: 20 },
            { type: 'IMAGE_PROPERTIES', maxResults: 5 },
          ],
        }],
      }),
    });

    const data = await visionResponse.json();

    if (!visionResponse.ok) {
      console.log('[VISION] API 응답 에러:', visionResponse.status, data?.error?.message);
      throw new Error(data?.error?.message || `Vision API 에러 (${visionResponse.status})`);
    }

    const result = data.responses?.[0];

    if (!result) {
      console.log('[VISION] 응답 데이터 없음');
      return { category: null, subcategory: null, colors: [], labels: [] };
    }

    // 라벨 분석 → 카테고리/서브카테고리 (소문자로 매칭)
    const labels = (result.labelAnnotations || []).map((l) => l.description);
    console.log('[VISION] 감지된 라벨:', labels.join(', '));

    let category = null;
    let subcategory = null;

    for (const label of labels) {
      const key = label.toLowerCase();
      if (CATEGORY_MAP[key]) {
        category = CATEGORY_MAP[key];
        subcategory = SUBCATEGORY_MAP[key] || null;
        console.log('[VISION] 카테고리 매칭:', label, '→', category, '/', subcategory);
        break;
      }
    }

    // 부분 매칭 시도 (Vision이 "Denim jeans" 등으로 줄 수 있음)
    if (!category) {
      for (const label of labels) {
        const lower = label.toLowerCase();
        for (const [key, cat] of Object.entries(CATEGORY_MAP)) {
          if (lower.includes(key) || key.includes(lower)) {
            category = cat;
            subcategory = SUBCATEGORY_MAP[key] || null;
            console.log('[VISION] 부분 매칭:', label, '→', category, '/', subcategory);
            break;
          }
        }
        if (category) break;
      }
    }

    // 대표 색상 분석
    const dominantColors = result.imagePropertiesAnnotation?.dominantColors?.colors || [];
    const colors = [];
    for (const dc of dominantColors.slice(0, 5)) {
      const { red = 0, green = 0, blue = 0 } = dc.color || {};
      const colorLabel = matchColorLabel(Math.round(red), Math.round(green), Math.round(blue));
      if (colorLabel && !colors.includes(colorLabel)) {
        colors.push(colorLabel);
      }
      if (colors.length >= 3) break;
    }
    console.log('[VISION] 감지된 색상:', colors.join(', ') || '없음');

    console.log('[VISION] 분석 완료 → 카테고리:', category || '미분류', '| 서브:', subcategory || '없음', '| 색상:', colors);

    return { category, subcategory, colors, labels };
  } catch (error) {
    console.log('[VISION] 분석 실패:', error.message);
    throw error;
  }
}
