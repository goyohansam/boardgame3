// 보드게임 영상 놀이터 — 선생님 방 (보드게임과 영상 주소를 추가·고치기·지우기)
(function () {
  var BG = window.BG, esc = BG.esc;
  var $ = function (id) { return document.getElementById(id); };
  var MAX = 5;          // 게임 하나에 넣을 수 있는 영상 수
  var api = null;
  var games = [];
  var editing = null;   // 고치는 중인 게임의 id

  function fail(e) {
    console.error(e);
    $('wait').hidden = false;
    var setup = /configuration-not-found|operation-not-allowed|admin-restricted/.test((e && e.code) || '');
    $('wait').innerHTML = setup
      ? '아직 준비가 덜 됐어요.<br>파이어베이스 콘솔 → Authentication에서<br>「익명」 로그인을 켠 뒤 새로 고침해 주세요.'
      : '열지 못했어요.<br>인터넷 연결을 확인하고 새로 고침해 주세요.';
  }

  // ── 영상 주소 칸 ──
  function addRow(v) {
    var row = document.createElement('div');
    row.className = 'vrow';
    row.innerHTML =
      '<div class="vthumb">▶</div>' +
      '<div class="vin">' +
        '<input class="field vurl" placeholder="유튜브 영상 주소를 붙여 넣으세요" autocomplete="off" aria-label="유튜브 영상 주소">' +
        '<input class="field vtitle" maxlength="20" placeholder="영상 이름 (안 써도 돼요. 예: 기본 규칙)" autocomplete="off" aria-label="영상 이름">' +
        '<div class="vfoot"><span class="vmsg"></span><button type="button" class="btn small vdel">이 영상 빼기</button></div>' +
      '</div>';
    var url = row.querySelector('.vurl'), msg = row.querySelector('.vmsg'), th = row.querySelector('.vthumb');
    function check() {
      var p = BG.parse(url.value);
      msg.className = 'vmsg';
      if (!url.value.trim()) { msg.textContent = ''; th.style.backgroundImage = ''; th.textContent = '▶'; }
      else if (p) { msg.textContent = '✓ 영상을 찾았어요'; msg.classList.add('ok'); th.style.backgroundImage = 'url(' + BG.thumb(p.id) + ')'; th.textContent = ''; }
      else { msg.textContent = '유튜브 주소가 아니에요'; msg.classList.add('bad'); th.style.backgroundImage = ''; th.textContent = '?'; }
    }
    url.oninput = check;
    row.querySelector('.vdel').onclick = function () { row.remove(); if (!$('videos').children.length) addRow(); fresh(); };
    if (v) {
      url.value = 'https://youtu.be/' + v.id + (v.start ? '?t=' + v.start : '');
      row.querySelector('.vtitle').value = v.title || '';
    }
    $('videos').appendChild(row);
    check();
    fresh();
  }
  function fresh() {
    var n = $('videos').children.length;
    $('more').hidden = n >= MAX;
    Array.prototype.forEach.call(document.querySelectorAll('.vdel'), function (b) { b.hidden = n < 2; });
  }

  function resetForm(g) {
    editing = g ? g.id : null;
    $('formTitle').textContent = g ? '「' + g.name + '」 고치기' : '보드게임 추가하기';
    $('save').textContent = g ? '고친 내용 저장하기' : '저장하기';
    $('cancel').hidden = !g;
    $('name').value = g ? g.name : '';
    $('videos').innerHTML = '';
    $('err').hidden = true;
    if (g) g.videos.forEach(addRow); else addRow();
  }

  // ── 목록 ──
  function drawList() {
    $('listTitle').textContent = '보드게임 목록 (' + games.length + '개)';
    if (!games.length) { $('list').innerHTML = '<p class="quiet">아직 없어요. 위에서 첫 보드게임을 추가해 보세요.</p>'; return; }
    $('list').innerHTML = games.map(function (g, i) {
      return '<div class="row">' +
        '<img src="' + BG.thumb(g.videos[0].id) + '" alt="">' +
        '<div><div class="rname">' + esc(g.name) + '</div><div class="rsub">영상 ' + g.videos.length + '개</div></div>' +
        '<div class="rbtn"><button type="button" class="btn small" data-edit="' + i + '">고치기</button>' +
        '<button type="button" class="btn small warn" data-del="' + i + '">지우기</button></div>' +
        '</div>';
    }).join('');
  }
  async function reload() {
    games = (await BG.load()).filter(function (g) { return g.videos && g.videos.length; });
    drawList();
  }

  $('list').onclick = async function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.edit) {
      resetForm(games[+b.dataset.edit]);
      $('formTitle').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('name').focus({ preventScroll: true });
    } else if (b.dataset.del) {
      var g = games[+b.dataset.del];
      if (!confirm('「' + g.name + '」을(를) 지울까요?\n학생 화면에서도 사라져요.')) return;
      b.disabled = true;
      try { await api.remove(g.id); if (editing === g.id) resetForm(); await reload(); }
      catch (err) { console.error(err); alert('지우지 못했어요. 잠시 뒤에 다시 해 주세요.'); b.disabled = false; }
    }
  };

  $('more').onclick = function () { addRow(); };
  $('cancel').onclick = function () { resetForm(); };

  $('form').onsubmit = async function (e) {
    e.preventDefault();
    var say = function (t) { $('err').textContent = t; $('err').hidden = false; };
    var name = $('name').value.trim();
    if (!name) return say('보드게임 이름을 써 주세요.');
    var videos = [], bad = false;
    Array.prototype.forEach.call($('videos').children, function (row) {
      var raw = row.querySelector('.vurl').value.trim();
      if (!raw) return;
      var p = BG.parse(raw);
      if (!p) { bad = true; return; }
      var v = { id: p.id, start: p.start, title: row.querySelector('.vtitle').value.trim() };
      videos.push(v);
    });
    if (bad) return say('유튜브 주소가 아닌 칸이 있어요. 주소를 다시 확인해 주세요.');
    if (!videos.length) return say('유튜브 영상 주소를 하나 넣어 주세요.');
    var same = games.filter(function (g) { return g.name === name && g.id !== editing; })[0];
    if (same && !confirm('「' + name + '」은(는) 이미 있어요. 그래도 하나 더 만들까요?')) return;
    $('err').hidden = true;
    $('save').disabled = true;
    try {
      await api.save({ id: editing, name: name, videos: videos });
      resetForm();
      await reload();
    } catch (err) {
      console.error(err);
      say('저장하지 못했어요. 잠시 뒤에 다시 해 주세요.');
    }
    $('save').disabled = false;
  };

  // ── 선생님 번호 ──
  function gate(kind) {
    $('wait').hidden = true;
    $('room').hidden = true;
    $('gate').hidden = false;
    $('gateErr').hidden = true;
    $('code').value = $('code2').value = '';
    $('gateForm').hidden = kind === 'norules';
    $('code2').hidden = kind !== 'no';
    if (kind === 'norules') {
      $('gateTitle').textContent = '아직 준비가 덜 됐어요';
      $('gateText').textContent = '파이어베이스 콘솔에서 보안 규칙(firestore.rules)을 게시하고, 익명 로그인을 켠 뒤 다시 열어 주세요.';
    } else if (kind === 'no') {
      $('gateTitle').textContent = '선생님 번호 정하기';
      $('gateText').textContent = '처음 한 번만 정해요. 4글자 이상으로, 학생들이 알 수 없는 것으로 정해 주세요.';
    } else {
      $('gateTitle').textContent = '선생님 번호';
      $('gateText').textContent = '선생님 번호를 넣어 주세요.';
    }
    $('gateForm').dataset.kind = kind;
    if (kind !== 'norules') $('code').focus();
  }
  $('gateForm').onsubmit = async function (e) {
    e.preventDefault();
    var kind = this.dataset.kind, code = $('code').value;
    var say = function (t) { $('gateErr').textContent = t; $('gateErr').hidden = false; };
    try {
      if (kind === 'no') {
        if (code.length < 4) return say('4글자 이상으로 정해 주세요.');
        if (code !== $('code2').value) return say('두 칸의 번호가 달라요.');
        await api.setSecret(code);
      }
      if (await api.enter(code)) return room();
      say('번호가 맞지 않아요.');
    } catch (err) { console.error(err); say('잠시 뒤에 다시 해 주세요.'); }
  };
  $('leave').onclick = async function () {
    try { await api.leave(); } catch (e) {}
    gate('yes');
    $('leave').hidden = true;
  };

  async function room() {
    $('gate').hidden = true;
    $('wait').hidden = true;
    $('room').hidden = false;
    $('localTip').hidden = !api.local;
    $('leave').hidden = api.local;
    resetForm();
    await reload();
  }

  (async function () {
    api = await BG.teacher();
    if (await api.isTeacher()) return room();
    gate(await api.ready());
  })().catch(fail);
})();
