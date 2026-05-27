# AI Closet App - 개발 계획서 (최종)

## 프로젝트 개요

사진 한 장으로 옷을 등록하고, 날씨/상황에 맞는 코디를 추천받는 AI 옷장 앱.
5대 핵심 기능: AI 디지털 옷장, 날씨/상황별 코디 추천, 여행 일정별 코디, 소셜 코디 공유, 마이프로필

## 기술 스택

| 영역 | 기술 | 비고 |
|------|------|------|
| 프론트엔드 | React Native + Expo (SDK 54) | 크로스 플랫폼 (iOS/Android) |
| 네비게이션 | React Navigation v6 (Bottom Tabs + Native Stack) | 탭 + 스택 중첩 구조 |
| 백엔드/DB | Firebase (Auth, Firestore) | BaaS - 별도 서버 불필요 |
| 이미지 저장 | Cloudinary (unsigned upload) | 무료 25GB |
| 이미지 후처리 | remove.bg API | 옷 배경 자동 제거 |
| 날씨 | OpenWeatherMap API | 국내/해외 통합 |
| 위치 | expo-location | GPS 기반 현재 위치 |
| 캘린더 | react-native-calendars | 여행 일정 달력 |
| 인증 | Firebase Auth (이메일/비밀번호 + 익명) | |
| 상태관리 | React Context (AuthContext) | |
| 디자인 시스템 | 자체 theme.js + constants.js | 모던/미니멀 스타일 |

---

## 프로젝트 구조

```
ai-closet-app/
├── App.js                          # 앱 진입점 (AuthProvider + NavigationContainer)
├── app.json                        # Expo 설정
├── babel.config.js                 # Babel + dotenv 플러그인
├── firebase.config.js              # Firebase 초기화 (Auth + Firestore)
├── .env                            # API 키 (gitignore됨)
├── .env.example                    # API 키 템플릿
├── .nvmrc                          # Node 22 고정
│
├── src/
│   ├── navigation/
│   │   ├── AppNavigator.js         # 인증 상태에 따라 Auth/Main 분기
│   │   ├── AuthNavigator.js        # 로그인 스택
│   │   └── MainTabNavigator.js     # 하단 5탭 + 각 탭별 스택 네비게이터
│   │
│   ├── screens/
│   │   ├── auth/
│   │   │   └── LoginScreen.js      # 이메일/비밀번호 로그인 + 회원가입 + 둘러보기
│   │   ├── home/
│   │   │   └── HomeScreen.js       # 날씨 배너 + TPO 선택 + 코디 추천 Top 3
│   │   ├── closet/
│   │   │   ├── ClosetScreen.js     # 옷장 그리드 + 카테고리 필터 + FAB
│   │   │   ├── AddClothScreen.js   # 옷 등록 (촬영/갤러리 → 배경 제거 → 분류)
│   │   │   └── ClothDetailScreen.js # 옷 상세 (정보 + 삭제)
│   │   ├── travel/
│   │   │   ├── TravelScreen.js     # 여행 캘린더 + 여행 목록
│   │   │   ├── AddTripScreen.js    # 여행 등록 (도시/날짜/목적)
│   │   │   └── TripCodiScreen.js   # 일자별 코디 패키지 + 체크리스트
│   │   ├── community/
│   │   │   ├── CommunityScreen.js  # 코디 피드 (좋아요/댓글)
│   │   │   ├── CreatePostScreen.js # 코디 공유 (사진 + 설명)
│   │   │   └── PostDetailScreen.js # 게시글 상세 + 댓글
│   │   └── mypage/
│   │       ├── MyPageScreen.js     # 프로필 + 옷장 통계 + 메뉴
│   │       ├── EditProfileScreen.js # 닉네임 수정
│   │       └── SettingsScreen.js   # 알림/위치/탈퇴 설정
│   │
│   ├── services/
│   │   ├── authService.js          # 로그인/회원가입/로그아웃/유저 문서 생성
│   │   ├── clothService.js         # 옷 CRUD + Cloudinary 업로드
│   │   ├── weatherService.js       # OpenWeatherMap 날씨 조회
│   │   ├── tripService.js          # 여행 CRUD + 코디 패키지 생성
│   │   ├── postService.js          # 게시글 CRUD + 좋아요/댓글
│   │   └── removeBgService.js      # remove.bg 배경 제거
│   │
│   ├── utils/
│   │   ├── constants.js            # 컬러 팔레트, 카테고리, TPO, 색상 옵션
│   │   ├── theme.js                # 공통 스타일 시스템 (카드/버튼/인풋/칩/타이포)
│   │   └── codiEngine.js           # 코디 추천 룰엔진 (기온/TPO 매칭)
│   │
│   └── context/
│       └── AuthContext.js          # 전역 인증 상태 (onAuthStateChanged)
│
└── docs/
    ├── 개발피피티.pdf
    ├── DEVELOPMENT_PLAN.md          # 이 문서
    └── CODE_GUIDE.md                # 비개발자용 코드 설명서
```

---

## 개발 순서 (Phase별) - 실제 구현 기록

### Phase 0: 프로젝트 기반 세팅 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 0-1 | 폴더 구조 생성 | navigation/, screens/기능별, services/, utils/, context/ |
| 0-2 | 패키지 설치 | firebase, @expo/vector-icons, expo-constants, native-stack, dotenv |
| 0-3 | Firebase config | firebase.config.js + .env 환경변수 분리 |
| 0-4 | 네비게이션 구조 | AppNavigator(Auth/Main 분기) + MainTabNavigator(5탭) |
| 0-5 | 환경변수 | .env + babel dotenv 플러그인 + .gitignore |
| 0-6 | Node 버전 고정 | .nvmrc (Node 22 - Expo SDK 54 호환) |

---

### Phase 1: 인증 시스템 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 1-1 | 로그인 방식 | 이메일/비밀번호 + 익명(둘러보기) - OAuth 대신 간단한 방식 채택 |
| 1-2 | authService.js | register, login, loginAnonymously, logout |
| 1-3 | AuthContext.js | onAuthStateChanged로 전역 인증 상태 관리 |
| 1-4 | 인증 가드 | 비로그인 → LoginScreen, 로그인 → MainTab 자동 전환 |
| 1-5 | Firestore 유저 문서 | 첫 로그인 시 users/{uid} 자동 생성 |
| 1-6 | 에러 처리 | Firebase 에러 코드별 한글 메시지 매핑 |

---

### Phase 2: AI 디지털 옷장 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 2-1 | 이미지 업로드 | expo-image-picker (카메라/갤러리) → Cloudinary unsigned upload |
| 2-2 | 배경 제거 | remove.bg API 연동 |
| 2-3 | 옷 분류 | 사용자 수동 선택 (카테고리/서브카테고리/색상/TPO) |
| 2-4 | 옷장 저장 | Firestore users/{uid}/clothes/{clothId} |
| 2-5 | 옷장 조회 | 카테고리 필터 + 3열 그리드 |
| 2-6 | 옷 상세/삭제 | ClothDetailScreen (정보 + 배지 + 삭제) |

**Firestore 데이터 구조**:
```
users/{uid}/clothes/{clothId}
├── imageUrl: string        # Cloudinary 이미지 URL
├── publicId: string        # Cloudinary public ID
├── category: string        # "상의" | "하의" | "아우터" | "신발" | "액세서리"
├── subcategory: string     # "티셔츠", "청바지" 등
├── colors: string[]        # ["블랙", "화이트"]
├── tags: string[]          # ["캐주얼", "오피스"]
├── wearCount: number
├── lastWornDate: timestamp
├── createdAt: timestamp
└── updatedAt: timestamp
```

---

### Phase 3: 날씨/상황별 코디 추천 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 3-1 | 위치/날씨 | expo-location + OpenWeatherMap API (기상청 대신) |
| 3-2 | 코디 룰엔진 | codiEngine.js - 6단계 기온대 × TPO 조합 매칭 |
| 3-3 | 홈화면 | 날씨 카드 + TPO 칩 선택 + Top 3 코디 카드 |
| 3-4 | 부족 처리 | 상의/하의 없으면 "충분한 옷이 없어 추천 불가" 안내 |

**추천 룰**:
```
28도+ → 반팔, 반바지, 샌들
23~27도 → 티셔츠/셔츠, 청바지/면바지, 운동화
17~22도 → 셔츠/맨투맨, 청바지/슬랙스, 가디건/바람막이
12~16도 → 맨투맨/후드/니트, 청바지/슬랙스, 자켓/가디건
5~11도 → 니트/후드, 청바지/슬랙스, 코트/패딩
5도 미만 → 니트/후드, 청바지/슬랙스, 패딩/코트, 부츠

TPO 오피스 → 셔츠, 슬랙스, 구두 우선 / 반바지, 샌들 제외
TPO 데이트 → 셔츠, 니트, 치마, 구두 우선
```

---

### Phase 4: 여행 일정별 코디 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 4-1 | 여행 캘린더 | react-native-calendars (한글 로케일, 기간 마킹) |
| 4-2 | 여행 등록 | 도시명 + 날짜 범위 선택 + 목적 |
| 4-3 | 도착지 날씨 | OpenWeatherMap 도시별 조회 |
| 4-4 | 코디 패키지 | N박 → N+1세트 자동 생성 (codiEngine 재활용) |
| 4-5 | 체크리스트 | 기본 준비물 + 일자별 코디 항목 자동 생성 |

**Firestore 데이터 구조**:
```
users/{uid}/trips/{tripId}
├── destination: string
├── startDate: string (YYYY-MM-DD)
├── endDate: string (YYYY-MM-DD)
├── nights: number
├── purpose: string
├── codiSets: array
├── checklist: [{item, checked}]
└── createdAt: timestamp
```

---

### Phase 5: 소셜 코디 공유 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 5-1 | 코디 피드 | 전체 게시글 목록 (최신순, pull-to-refresh) |
| 5-2 | 코디 공유 | 사진 + 설명 → Cloudinary + Firestore |
| 5-3 | 좋아요 | 토글 (arrayUnion/arrayRemove) + 즉시 UI 반영 |
| 5-4 | 댓글 | 서브컬렉션 posts/{postId}/comments |
| 5-5 | 게시글 상세 | 좋아요 + 댓글 목록 + 댓글 작성 |

**Firestore 데이터 구조**:
```
posts/{postId}
├── authorId, authorName, authorPhoto
├── imageUrl: string
├── description: string
├── likes: number
├── likedBy: string[]
├── commentCount: number
├── createdAt: timestamp
└── comments (subcollection)
    └── {commentId}: {authorId, authorName, text, createdAt}
```

**Firestore 보안 규칙**:
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.authorId;
    }
    match /posts/{postId}/comments/{commentId} {
      allow read, create: if request.auth != null;
    }
  }
}
```

---

### Phase 6: 마이프로필 + 마무리 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 6-1 | 프로필 표시 | 아바타 + 닉네임 + 이메일 |
| 6-2 | 옷장 통계 | 전체/카테고리별 등록 수 대시보드 |
| 6-3 | 프로필 수정 | 닉네임 변경 (Auth + Firestore 동기화) |
| 6-4 | 설정 | 푸시 알림, 위치 정보 토글, 앱 버전 |
| 6-5 | 로그아웃/탈퇴 | Firebase Auth signOut + deleteUser |

### Phase 7: 디자인 리뉴얼 ✅

| # | 작업 | 실제 구현 |
|---|------|----------|
| 7-1 | 디자인 시스템 | theme.js (카드/버튼/인풋/칩/타이포/FAB 공통 스타일) |
| 7-2 | 컬러 팔레트 확장 | primaryLight, textTertiary, divider, inputBg 등 |
| 7-3 | 전체 14개 화면 리디자인 | 모던/미니멀 스타일 통일 |
| 7-4 | 헤더/탭바 개선 | 흰색 헤더 + 그림자 없는 탭바 |

---

## 외부 서비스 발급 체크리스트

| 서비스 | 발급처 | 용도 | 무료 한도 |
|--------|--------|------|----------|
| Firebase | console.firebase.google.com | Auth + Firestore | Spark 무료 |
| Cloudinary | cloudinary.com | 이미지 저장 | 25GB/월 |
| OpenWeatherMap | openweathermap.org | 날씨 API | 1,000건/일 |
| remove.bg | remove.bg | 배경 제거 | 50건/월 |

---

## 설치된 주요 패키지

```
firebase                             # Auth + Firestore
@react-native-async-storage/async-storage  # Auth 영속성
@react-navigation/native             # 네비게이션 코어
@react-navigation/bottom-tabs        # 하단 탭
@react-navigation/native-stack       # 스택 네비게이터
@expo/vector-icons                   # MaterialCommunityIcons
expo-image-picker                    # 카메라/갤러리
expo-location                        # GPS 위치
expo-web-browser                     # OAuth 관련
react-native-calendars               # 여행 캘린더
react-native-dotenv                  # .env 환경변수
expo-constants                       # 앱 설정 상수
```
