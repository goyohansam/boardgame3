# 보드게임 영상 놀이터

교실 보드게임의 "하는 방법" 유튜브 영상을 모아 둔 사이트입니다.
학생은 보드게임 이름을 누르면 바로 영상을 보고, 선생님은 선생님 방에서 보드게임과 영상 주소를 추가합니다.

## 화면

| 화면 | 파일 | 하는 일 |
|---|---|---|
| 학생 화면 | `public/index.html` | 보드게임 카드 고르기 → 영상 보기 (게임이 9개 이상이면 이름 찾기 칸이 생김) |
| 선생님 방 | `public/teacher.html` | 보드게임 추가·고치기·지우기 (게임 하나에 영상 5개까지) |

## 폴더

| 파일 | 하는 일 |
|---|---|
| `public/css/app.css` | 디자인(색·글자 크기·배치) |
| `public/js/common.js` | 유튜브 주소 읽기, 목록 저장·불러오기 |
| `public/js/student.js` · `teacher.js` | 학생 화면 · 선생님 방 동작 |
| `public/js/config.js` | 파이어베이스 연결 값 (비우면 그 컴퓨터에만 저장하는 체험판) |
| `firestore.rules` | 서버 보안 규칙(파이어베이스 콘솔에 붙여 넣어 게시) |
| `.github/workflows/deploy.yml` | 깃허브에 올리면 `public/`을 저절로 배포 |

## 주소

- 학생 화면: https://goyohansam.github.io/boardgame3/
- 선생님 방: https://goyohansam.github.io/boardgame3/teacher.html
- 저장소: `goyohansam/boardgame3` (main 브랜치에 올리면 1~2분 뒤 저절로 배포)
- 서버: 파이어베이스 `boardgame3-b187a`

## 파이어베이스 콘솔에서 한 번 해 둘 일

1. (끝남) 연결 값을 `public/js/config.js`에 넣기
2. **Firestore Database** → 데이터베이스 만들기 → 위치 `asia-northeast3 (서울)` → 프로덕션 모드
3. Firestore → **규칙** 탭 → `firestore.rules` 내용을 통째로 붙여 넣고 **게시**
4. **Authentication** → 시작하기 → 로그인 방법 → **익명** 사용 설정 (선생님 방에서만 씀)
5. Authentication → 설정 → **승인된 도메인** → `goyohansam.github.io` 추가
6. **선생님 번호 정하기**: 규칙을 게시한 뒤 바로 `…/teacher.html`을 열어 번호(4글자 이상)를 정합니다.
   맨 처음 여는 사람이 번호를 정하게 되어 있으니 **게시하자마자 선생님이 먼저** 정해 주세요.
   번호를 잊었으면 콘솔에서 `admin` 모음의 문서 2개(`secret`, `ready`)와 `teachers` 모음을 지우고 다시 정합니다.

## 고칠 때

파일을 고친 뒤 `git add -A && git commit -m "고친 내용" && git push` → 1~2분 뒤 반영됩니다.

## 알아 둘 점

- 학생은 로그인 없이 목록을 읽기만 합니다. 추가·고치기·지우기는 선생님 번호를 맞힌 기기만 할 수 있습니다.
- 영상을 올린 사람이 "다른 사이트에서 재생"을 막아 둔 영상은 사이트 안에서 안 나옵니다.
  그럴 때는 영상 아래 "영상이 안 나오면 여기를 눌러요"를 누르면 유튜브에서 열립니다.
- 주소에 시작 시간이 들어 있으면(`?t=65` 등) 그 시간부터 재생됩니다.
- 학교 기기에서 유튜브가 막혀 있으면 영상이 나오지 않습니다.
