# AI Closet App - 개발 환경 셋업 가이드

처음부터 순서대로 따라하면 됩니다. 모르는 부분은 팀에 물어보세요.

---

## 0단계: 터미널 여는 법

이 가이드에서 `터미널`이라고 하면 아래를 말합니다:
- **Mac**: `Cmd + Space` 누르고 "터미널" 입력 → 엔터
- **Windows**: 시작 메뉴에서 "Git Bash" 검색 → 클릭 (Git 설치 후 사용 가능)

터미널에 명령어를 복사/붙여넣기 하고 **엔터**를 누르면 실행됩니다.

---

## 1단계: 프로그램 설치

### A. 안티그래비티가 이미 설치되어 있는 경우

Git, Node.js, 코드 편집기가 이미 포함되어 있습니다.
터미널을 열고 아래 두 명령어로 확인만 해주세요:

```bash
git --version
```
```bash
node --version
```

둘 다 버전 번호가 나오면 → **2단계로 바로 이동**

하나라도 "command not found"가 나오면 → 아래 B를 참고해서 해당 항목만 설치

---

### B. 안티그래비티가 없는 경우 (하나씩 설치)

**1) 코드 편집기 (안티그래비티를  OR VS Code)**
 - 안티그래비티를 설치해주세요

**2) Git 설치**

- **Mac**: 터미널에서 `git --version` 입력 → 설치 팝업이 뜨면 설치
- **Windows**: https://git-scm.com/download/win 에서 다운로드 → 모든 옵션 기본값으로 Next 클릭

**3) Node.js 설치**
- https://nodejs.org/ 에서 **LTS 버전** 다운로드 후 설치
- 설치 확인:
```bash
node --version
```

---

## 2단계: GitHub 계정 만들기

1. https://github.com/ 에서 회원가입
2. 가입 후 **본인 GitHub 아이디를 팀에 공유**해주세요 (레포 접근 권한을 줘야 합니다)
3. 팀에서 초대를 보내면 이메일 또는 GitHub 알림으로 **초대 수락**

---

## 3단계: Git 최초 설정 (처음 한 번만)

터미널에서 아래 두 줄을 본인 정보로 바꿔서 입력:

```bash
git config --global user.name "본인 GitHub 아이디"
```
```bash
git config --global user.email "본인 이메일"
```

예시:
```bash
git config --global user.name "hong-gildong"
git config --global user.email "gildong@gmail.com"
```

---

## 4단계: 프로젝트 가져오기 (클론)

터미널에서 아래 명령어를 **한 줄씩** 복사/붙여넣기 후 엔터:

```bash
cd ~/Desktop
```
```bash
git clone https://github.com/o-jimin/ai-closet-app.git
```
```bash
cd ai-closet-app
```
```bash
npm install
```

완료되면 바탕화면에 `ai-closet-app` 폴더가 생깁니다.

---

## 5단계: Node 버전 맞추기

이 프로젝트는 **Node 22** 이상이 필요합니다.

### 현재 Node 버전 확인
```bash
node --version
```

`v22.x.x`이면 OK → 6단계로 이동

### Node 22가 아닌 경우 (nvm으로 설치)

**nvm이 설치되어 있다면:**
```bash
nvm install 22
```
```bash
nvm use 22
```

**nvm이 없다면:**
- Mac: https://github.com/nvm-sh/nvm 에서 설치
- 또는 https://nodejs.org/ 에서 최신 LTS 버전(22.x) 직접 다운로드

확인:
```bash
node --version
```
`v22.x.x`가 나오면 OK

---

## 6단계: 환경변수 파일 만들기 (.env)

프로젝트에는 API 키 등 비밀 정보가 필요합니다. 이 파일은 보안을 위해 git에 올라가지 않으므로 **직접 만들어야** 합니다.

### 템플릿 복사
```bash
cp .env.example .env
```

### .env 파일 열고 실제 키 입력
코드 편집기(VS Code 등)에서 `.env` 파일을 열면 이런 내용이 있습니다:

```
# Firebase
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
...

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_UPLOAD_PRESET=your_preset

# Weather API
OPENWEATHER_API_KEY=your_key

# remove.bg
REMOVE_BG_API_KEY=your_key
```

> 실제 키 값은 **팀장에게 문의**하세요. 절대 이 파일을 다른 사람에게 공유하거나 GitHub에 올리지 마세요.

---

## 7단계: 앱 실행해보기

```bash
npx expo start --clear
```

- 터미널에 QR코드가 나타남
- 스마트폰에서 **Expo Go** 앱 설치 (앱스토어/플레이스토어)
- Expo Go로 QR코드 스캔 → 앱 확인 가능

종료하려면: `Ctrl + C`

> **만약 에러가 나면?**
> - `npm install`을 다시 실행
> - Node 버전이 22인지 확인 (`node --version`)
> - `.env` 파일이 있는지 확인

---

## 8단계: 최신 코드 받기 (매번 작업 전)

다른 팀원이 코드를 수정했을 수 있으니, **작업 시작 전 항상** 이걸 먼저 합니다:

```bash
git pull
```

만약 에러가 나면:
```bash
git stash
```
```bash
git pull
```
```bash
git stash pop
```

> `git stash`는 내 수정사항을 잠시 보관하고, pull 후 다시 꺼내는 명령어입니다.

---

## 9단계: 코드 수정하고 올리기

### 코드 수정
- 코드 편집기에서 `ai-closet-app` 폴더를 열고 파일 수정

### 수정한 내용 확인
```bash
git status
```
- 수정된 파일이 빨간색으로 표시됨

### 수정한 내용 올리기 (3줄 세트)
```bash
git add .
```
```bash
git commit -m "여기에 뭘 바꿨는지 적기"
```
```bash
git push
```

커밋 메시지 예시:
- `"홈 화면 텍스트 수정"`
- `"여행 탭 디자인 변경"`
- `"버그 수정: 탭 눌러도 안 넘어가는 문제"`

> 처음 push할 때 GitHub 로그인 팝업이 뜰 수 있음 → 본인 계정으로 로그인

---

## 프로젝트 구조 한눈에 보기

```
ai-closet-app/
├── App.js                 ← 앱 시작점
├── firebase.config.js     ← Firebase 연결 설정
├── .env                   ← API 키 (직접 만들어야 함)
│
├── src/
│   ├── screens/           ← 각 화면
│   │   ├── auth/          ← 로그인/회원가입
│   │   ├── home/          ← 홈 (날씨 + 코디 추천)
│   │   ├── closet/        ← 옷장 (등록/조회/상세)
│   │   ├── travel/        ← 여행 (캘린더/코디/체크리스트)
│   │   ├── community/     ← 소통 (피드/공유/댓글)
│   │   └── mypage/        ← 마이페이지
│   │
│   ├── services/          ← 외부 서비스 연동
│   │   ├── authService.js       ← 로그인/회원가입
│   │   ├── clothService.js      ← 옷 등록/조회 + 이미지 업로드
│   │   ├── weatherService.js    ← 날씨 조회
│   │   ├── tripService.js       ← 여행 관리
│   │   ├── postService.js       ← 게시글/댓글/좋아요
│   │   ├── visionService.js     ← AI 옷 자동 분류
│   │   └── removeBgService.js   ← 배경 제거
│   │
│   ├── utils/             ← 도구 모음
│   │   ├── constants.js   ← 색상, 카테고리, 설정값
│   │   ├── theme.js       ← 공통 디자인 스타일
│   │   └── codiEngine.js  ← 코디 추천 로직
│   │
│   ├── context/           ← 전역 상태
│   │   └── AuthContext.js ← 로그인 상태 관리
│   │
│   └── navigation/        ← 화면 이동 설정
│       ├── AppNavigator.js
│       ├── AuthNavigator.js
│       └── MainTabNavigator.js
│
└── docs/                  ← 문서
    ├── DEVELOPMENT_PLAN.md  ← 개발 계획서
    └── CODE_GUIDE.md        ← 코드 설명서
```

---

## 외부 서비스 목록

이 앱은 아래 외부 서비스를 사용합니다. API 키는 `.env` 파일에 넣어야 합니다.

| 서비스 | 용도 | 가입처 |
|--------|------|--------|
| **Firebase** | 회원관리 + 데이터베이스 | console.firebase.google.com |
| **Cloudinary** | 옷/코디 사진 저장 | cloudinary.com |
| **OpenWeatherMap** | 날씨 정보 | openweathermap.org |
| **remove.bg** | 옷 사진 배경 제거 | remove.bg |
| **Google Vision** | AI 옷 자동 분류 (선택) | console.cloud.google.com |

---

## 문제가 생겼을 때

| 상황 | 해결 |
|------|------|
| `npx expo start`가 안 됨 | Node 버전 확인 (`node --version` → 22 필요), `npm install` 다시 실행 |
| 앱이 흰 화면만 나옴 | `.env` 파일이 있는지, Firebase 키가 맞는지 확인 |
| `git push`가 안 됨 | `git pull` 먼저 실행 후 다시 `git push` |
| 충돌(conflict)이 났다고 함 | **직접 해결하지 말고** 팀에 알려주세요 |
| 뭔가 잘못된 것 같음 | `git status`로 현재 상태 확인 후 팀에 공유 |
| `npm install`이 안 됨 | `npm install --legacy-peer-deps` 시도 |
| 사진 업로드 실패 | Cloudinary 키 확인, 이미지 용량이 너무 크면 다른 사진 사용 |
| 날씨가 안 나옴 | OpenWeatherMap 키 확인, 위치 권한 허용했는지 확인 |

---

## 자주 쓰는 명령어 요약

| 할 일 | 명령어 |
|--------|--------|
| 최신 코드 받기 | `git pull` |
| Node 22 사용 | `nvm use 22` |
| 패키지 설치 | `npm install --legacy-peer-deps` |
| 앱 실행 | `npx expo start --clear` |
| 수정 상태 확인 | `git status` |
| 수정 내용 올리기 | `git add .` → `git commit -m "설명"` → `git push` |
| 앱 실행 종료 | `Ctrl + C` |
