// 의류 카테고리
export const CLOTH_CATEGORIES = {
  TOP: '상의',
  BOTTOM: '하의',
  OUTER: '아우터',
  SHOES: '신발',
  ACCESSORY: '액세서리',
};

export const CATEGORY_LIST = ['전체', '상의', '하의', '아우터', '신발', '액세서리'];

// 서브 카테고리
export const SUBCATEGORIES = {
  '상의': ['티셔츠', '셔츠', '니트', '맨투맨', '후드', '블라우스', '기타'],
  '하의': ['청바지', '슬랙스', '반바지', '치마', '면바지', '기타'],
  '아우터': ['자켓', '코트', '패딩', '가디건', '바람막이', '기타'],
  '신발': ['운동화', '구두', '부츠', '샌들', '슬리퍼', '기타'],
  '액세서리': ['모자', '가방', '목걸이', '시계', '벨트', '기타'],
};

// 색상 선택지
export const COLOR_OPTIONS = [
  { label: '블랙', value: '#000000' },
  { label: '화이트', value: '#FFFFFF' },
  { label: '그레이', value: '#888888' },
  { label: '네이비', value: '#1B2838' },
  { label: '베이지', value: '#D4C5A9' },
  { label: '브라운', value: '#6B4226' },
  { label: '레드', value: '#D32F2F' },
  { label: '핑크', value: '#E91E8C' },
  { label: '오렌지', value: '#FF6B35' },
  { label: '옐로우', value: '#FDD835' },
  { label: '그린', value: '#388E3C' },
  { label: '블루', value: '#1976D2' },
  { label: '퍼플', value: '#7B1FA2' },
];

// TPO 태그
export const TPO_TAGS = {
  CASUAL: '캐주얼',
  OFFICE: '오피스',
  DATE: '데이트',
  TRAVEL: '여행',
  EXERCISE: '운동',
  FORMAL: '포멀',
};

// 앱 테마 컬러
export const COLORS = {
  primary: '#FF6B35',
  primaryLight: '#FFF0E8',
  primaryDark: '#E55A2B',
  secondary: '#2E4057',
  secondaryLight: '#3D5470',
  background: '#F8F9FA',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  text: '#1A1D1F',
  textSecondary: '#6F767E',
  textTertiary: '#9A9FA5',
  border: '#EFEFEF',
  divider: '#F4F4F4',
  inputBg: '#F4F5F6',
  placeholder: '#F0F0F0',
  overlay: 'rgba(0,0,0,0.04)',
  error: '#EF4444',
  errorLight: '#FEF2F2',
  success: '#22C55E',
  successLight: '#F0FDF4',
  like: '#EF4444',
};
