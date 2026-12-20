// ─────────────────────────────────────────────────────────────
// Firebase 연결 정보
// Firebase 콘솔 → 프로젝트 설정(톱니바퀴) → 내 앱(웹) → "SDK 설정 및 구성"에 나오는 값을 넣습니다.
// (이 값은 공개되어도 괜찮은 값입니다. 자료를 지키는 것은 firestore.rules 입니다.)
//
// 비워 두면 "체험판"으로 돌아갑니다: 보드게임 목록이 그 컴퓨터 한 대에만 저장됩니다.
// 값을 넣으면 선생님이 추가한 보드게임이 모든 학생 기기에 보입니다.
// ─────────────────────────────────────────────────────────────
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyDjMywZc5w1mb6-Nb36uUrimPTAoOUYp7A",
  authDomain: "boardgame3-b187a.firebaseapp.com",
  projectId: "boardgame3-b187a",
  storageBucket: "boardgame3-b187a.firebasestorage.app",
  messagingSenderId: "634301404471",
  appId: "1:634301404471:web:70f2caae76825eda5c36b2"
};
