# AI Closet App - 실행 가이드

> SETUP_GUIDE.md까지 완료한 상태에서 이어서 진행합니다.
> (Git, Node.js, 프로젝트 clone, npm install 까지 끝난 상태)

---

## 1단계: 최신 코드 받기

다른 팀원이 코드를 업데이트했을 수 있으니 **항상 먼저** 실행합니다:

```bash
cd ~/Desktop/ai-closet-app
```
```bash
git pull
```

---

## 2단계: Node 버전 맞추기

이 프로젝트는 **Node 22 이상**이 필요합니다.

```bash
node --version
```

- `v22.x.x`이면 → 3단계로 이동
- 아니면 아래 실행:

```bash
nvm install 22
```
```bash
nvm use 22
```

> nvm이 없다면 https://nodejs.org/ 에서 22.x LTS 버전을 직접 설치하세요.

---

## 3단계: 패키지 설치

코드가 업데이트되면 새 패키지가 추가됐을 수 있습니다:

```bash
npm install --legacy-peer-deps
```

> `--legacy-peer-deps`를 붙여야 에러 없이 설치됩니다.

---

## 4단계: 환경변수 파일 만들기 (.env)

API 키가 담긴 파일입니다. 보안을 위해 git에 올라가지 않으므로 **직접 만들어야** 합니다.

### 템플릿 복사

```bash
cp .env.example .env
```

### .env 파일 열기

코드 편집기(VS Code, 안티그래비티 등)에서 `.env` 파일을 열면 이런 내용이 있습니다:

```
# Firebase
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_project.appspot.com
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# Google Auth
GOOGLE_WEB_CLIENT_ID=your_google_web_client_id

# Google Cloud Vision
GOOGLE_VISION_API_KEY=your_google_vision_key

# Weather API (OpenWeatherMap)
OPENWEATHER_API_KEY=your_openweather_key

# Cloudinary (이미지 저장소)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_UPLOAD_PRESET=your_preset

# remove.bg (배경 제거)
REMOVE_BG_API_KEY=your_remove_bg_key
```

### 실제 키 값 입력

`your_xxx` 부분을 실제 키로 바꿔주세요.

> **키를 모르겠으면 팀장에게 문의하세요.**
> 이 파일은 절대 다른 사람에게 공유하거나 GitHub에 올리면 안 됩니다.

---

## 5단계: 앱 실행

```bash
npx expo start --clear
```

- 터미널에 QR코드가 나타남
- 스마트폰에서 **Expo Go** 앱 설치 (앱스토어/플레이스토어)
- Expo Go로 QR코드 스캔 → 앱이 폰에서 실행됨

종료하려면: `Ctrl + C`

---

## 6단계: 회원가입 & 로그인

앱이 실행되면 **로그인 화면**이 나타납니다.

1. 처음이면 → 하단 **"계정이 없으신가요? 회원가입"** 탭
2. 닉네임, 이메일, 비밀번호(6자 이상) 입력
3. **회원가입** 버튼 클릭
4. 자동으로 홈 화면 진입

> 이미 가입했다면 이메일/비밀번호로 바로 로그인하면 됩니다.

---

## 7단계: 앱 사용해보기

### 홈 (🏠)
- 현재 위치 기반 **날씨** 확인
- 옷장에 옷이 있으면 **코디 추천** 표시
- "옷 사진 등록하기" 버튼으로 바로 옷 등록 가능

### 옷장 (👗)
1. 오른쪽 하단 📷 버튼 또는 "옷 등록하기" 버튼 클릭
2. 카메라 촬영 또는 갤러리에서 사진 선택
3. (선택) **🤖 AI 분류** 버튼 → 카테고리/색상 자동 입력
4. (선택) **✂️ 배경 제거** 버튼 → 옷 배경 깔끔하게 제거
5. 카테고리, 세부 분류, 색상, TPO 태그 확인/수정
6. **"옷장에 추가"** 버튼 클릭

> AI 분류는 Google Vision API 키가 있어야 동작합니다. 없으면 수동으로 선택하면 됩니다.

### 여행 (✈️)
1. 오른쪽 하단 ✏️ 버튼 클릭
2. 여행지 (도시 이름), 날짜, 목적 입력 후 등록
3. 등록된 여행 카드 클릭 → 여행 코디 화면
4. **"코디 추천받기"** 버튼 → 일자별 코디 + 날씨 표시
5. 패킹 체크리스트 체크 가능
6. 하단 **"🗑️ 이 여행 삭제하기"** 로 삭제 가능

> 한글 도시명 사용 가능 (서울, 부산, 제주, 도쿄, 파리 등)

### 소통 (💬)
1. 오른쪽 하단 ✏️ 버튼 → 코디 사진 + 설명 작성 → 공유
2. 다른 사람 코디에 ♡ 좋아요 / 💬 댓글
3. 게시글 클릭 → 상세 화면에서 댓글 작성
4. 내 글/댓글은 🗑️ 아이콘으로 삭제 가능
5. 위로 당기면 새로고침

### 마이페이지 (👤)
- 프로필 확인 (닉네임, 이메일)
- 옷장 통계 (전체/카테고리별 등록 수)
- 프로필 수정 / 앱 설정
- 로그아웃

---

## 에러가 났을 때

| 상황 | 해결 |
|------|------|
| 앱 실행이 안 됨 | `node --version`이 22인지 확인 → `npm install --legacy-peer-deps` → `npx expo start --clear` |
| 흰 화면만 나옴 | `.env` 파일이 있는지, 키 값이 맞는지 확인 |
| 사진 업로드 실패 | Cloudinary 키 확인. 사진 용량이 크면 다른 사진 사용 |
| 날씨가 안 나옴 | OpenWeatherMap 키 확인. 위치 권한 허용했는지 확인 |
| AI 분류가 안 됨 | Google Vision API 키 확인. 키 없으면 수동 선택으로 사용 |
| 배경 제거 실패 | remove.bg 키 확인. 무료 월 50회 제한 |
| 댓글/좋아요 안 됨 | Firebase 보안 규칙이 설정되었는지 팀장에게 확인 |
| `git pull` 에러 | `git stash` → `git pull` → `git stash pop` |

---

## 매일 작업 루틴 요약

```
1. 터미널 열기
2. cd ~/Desktop/ai-closet-app
3. git pull                          ← 최신 코드 받기
4. nvm use 22                        ← Node 버전 맞추기
5. npm install --legacy-peer-deps    ← 패키지 업데이트 (변경 있을 때만)
6. npx expo start --clear            ← 앱 실행
7. Expo Go로 QR 스캔                  ← 폰에서 확인
```

### 코드 수정 후 올리기
```
git add .
git commit -m "뭘 바꿨는지 한 줄 설명"
git push
```
