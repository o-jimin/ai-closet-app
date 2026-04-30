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

## 5단계: 앱 실행해보기

```bash
npx expo start
```

- 터미널에 QR코드가 나타남
- 스마트폰에서 **Expo Go** 앱 설치 (앱스토어/플레이스토어)
- Expo Go로 QR코드 스캔 → 앱 확인 가능

종료하려면: `Ctrl + C`

---

## 6단계: 코드 수정하고 올리기

### 작업 시작 전 - 항상 최신 코드 받기
```bash
git pull
```

### 코드 수정
- 안티그래비티 또는 VS Code에서 `ai-closet-app` 폴더를 열고 파일 수정 아무 파일 엔터 하나라도 수정해보세요 ~!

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

## 문제가 생겼을 때

| 상황 | 해결 |
|------|------|
| `git push`가 안 됨 | `git pull` 먼저 실행 후 다시 `git push` |
| 충돌(conflict)이 났다고 함 | **직접 해결하지 말고** 팀에 알려주세요 |
| 뭔가 잘못된 것 같음 | `git status`로 현재 상태 확인 후 팀에 공유 |
| npm install이 안 됨 | Node.js가 설치되어 있는지 `node --version`으로 확인 |
| expo start가 안 됨 | `npm install`을 다시 실행해보기 |

---

## 자주 쓰는 명령어 요약

| 할 일 | 명령어 |
|--------|--------|
| 최신 코드 받기 | `git pull` |
| 앱 실행 | `npx expo start` |
| 수정 상태 확인 | `git status` |
| 수정 내용 올리기 | `git add .` → `git commit -m "설명"` → `git push` |
| 앱 실행 종료 | `Ctrl + C` |
