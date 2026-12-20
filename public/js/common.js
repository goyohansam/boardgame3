// 보드게임 영상 놀이터 — 학생 화면과 선생님 화면이 함께 쓰는 부분
// · 유튜브 주소에서 영상 번호 꺼내기
// · 보드게임 목록 읽기·쓰기 (Firebase 연결 값이 없으면 이 컴퓨터에만 저장)
(function () {
  var CFG = window.FIREBASE_CONFIG || {};
  var online = !!CFG.projectId;
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  var LOCAL = 'bgv.local';   // 체험판: 여기가 곧 저장소
  var CACHE = 'bgv.cache';   // 서버 연결 때: 빨리 보여 주려고 적어 두는 사본

  // ── 유튜브 주소 → { id: 영상 번호, start: 시작 초 } (유튜브 주소가 아니면 null) ──
  function seconds(t) {
    if (!t) return 0;
    if (/^\d+$/.test(t)) return +t;
    var m = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(t);
    return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0;
  }
  function parse(text) {
    var s = String(text || '').trim();
    if (!s) return null;
    var ok = /^[\w-]{11}$/;
    if (ok.test(s)) return { id: s, start: 0 };
    var u;
    try { u = new URL(/^https?:\/\//i.test(s) ? s : 'https://' + s); } catch (e) { return null; }
    var host = u.hostname.replace(/^(www|m|music)\./, '');
    var parts = u.pathname.split('/').filter(Boolean);
    var id = null;
    if (host === 'youtu.be') id = parts[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.searchParams.get('v')) id = u.searchParams.get('v');
      else if (['shorts', 'embed', 'live', 'v'].indexOf(parts[0]) >= 0) id = parts[1];
    }
    if (!id || !ok.test(id)) return null;
    return { id: id, start: seconds(u.searchParams.get('t') || u.searchParams.get('start')) };
  }

  // ── 저장소 ──
  function read(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function sort(list) { return list.sort(function (a, b) { return a.name.localeCompare(b.name, 'ko'); }); }

  var fb = null;
  function connect() {
    if (!fb) {
      fb = Promise.all([import(SDK + 'firebase-app.js'), import(SDK + 'firebase-firestore.js')]).then(function (m) {
        var app = m[0].initializeApp(CFG);
        return { app: app, fs: m[1], db: m[1].getFirestore(app) };
      });
    }
    return fb;
  }

  // 지난번에 본 목록(바로 보여 주기용)
  function quick() { return sort(read(online ? CACHE : LOCAL)); }

  // 지금 목록
  async function load() {
    if (!online) return sort(read(LOCAL));
    var c = await connect();
    var ss = await c.fs.getDocs(c.fs.collection(c.db, 'games'));
    var list = sort(ss.docs.map(function (d) {
      var x = d.data();
      return { id: d.id, name: x.name || '', videos: x.videos || [] };
    }));
    write(CACHE, list);
    return list;
  }

  async function hash(code) {
    var buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('boardgame-teacher|' + code));
    return Array.from(new Uint8Array(buf)).map(function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  }

  // 선생님 화면이 쓰는 기능 묶음
  async function teacher() {
    if (!online) {
      return {
        local: true,
        isTeacher: async function () { return true; },
        ready: async function () { return 'yes'; },
        save: async function (g) {
          var list = read(LOCAL);
          if (g.id) list = list.map(function (x) { return x.id === g.id ? g : x; });
          else { g.id = 'g' + Date.now(); list.push(g); }
          write(LOCAL, list);
        },
        remove: async function (id) { write(LOCAL, read(LOCAL).filter(function (x) { return x.id !== id; })); },
      };
    }
    var c = await connect();
    var au = await import(SDK + 'firebase-auth.js');
    var auth = au.getAuth(c.app);
    await new Promise(function (res) { var un = au.onAuthStateChanged(auth, function (u) { un(); res(u); }); });
    if (!auth.currentUser) await au.signInAnonymously(auth);
    var uid = auth.currentUser.uid, fs = c.fs, db = c.db;
    var denied = function (e) { return e && e.code === 'permission-denied'; };
    return {
      local: false,
      async isTeacher() {
        try { return (await fs.getDocFromServer(fs.doc(db, 'teachers', uid))).exists(); }
        catch (e) { if (denied(e)) return false; throw e; }
      },
      // 선생님 번호가 정해져 있는가: 'yes' | 'no' | 'norules'(보안 규칙을 아직 게시하지 않음)
      async ready() {
        try { return (await fs.getDocFromServer(fs.doc(db, 'admin', 'ready'))).exists() ? 'yes' : 'no'; }
        catch (e) { if (denied(e)) return 'norules'; throw e; }
      },
      async setSecret(code) {
        var b = fs.writeBatch(db);
        b.set(fs.doc(db, 'admin', 'secret'), { hash: await hash(code) });
        b.set(fs.doc(db, 'admin', 'ready'), { at: fs.serverTimestamp() });
        await b.commit();
      },
      async enter(code) {
        try { await fs.setDoc(fs.doc(db, 'teachers', uid), { codeHash: await hash(code), at: fs.serverTimestamp() }); return true; }
        catch (e) { if (denied(e)) return false; throw e; }
      },
      async leave() { await fs.deleteDoc(fs.doc(db, 'teachers', uid)); },
      async save(g) {
        var ref = g.id ? fs.doc(db, 'games', g.id) : fs.doc(fs.collection(db, 'games'));
        await fs.setDoc(ref, { name: g.name, videos: g.videos, at: fs.serverTimestamp() });
      },
      async remove(id) { await fs.deleteDoc(fs.doc(db, 'games', id)); },
    };
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }
  function thumb(id) { return 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg'; }

  window.BG = { online: online, parse: parse, quick: quick, load: load, teacher: teacher, esc: esc, thumb: thumb };
})();
