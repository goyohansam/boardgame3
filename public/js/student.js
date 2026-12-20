// 보드게임 영상 놀이터 — 학생 화면
(function () {
  var BG = window.BG, esc = BG.esc;
  var $ = function (id) { return document.getElementById(id); };
  var games = [];
  var loaded = false;

  // ── 첫 화면 ──
  function drawGrid() {
    var q = $('q').value.trim().toLowerCase();
    var list = games.filter(function (g) { return !q || g.name.toLowerCase().indexOf(q) >= 0; });
    $('searchBox').hidden = games.length < 9;
    $('grid').innerHTML = list.map(function (g) {
      var n = games.indexOf(g) % 6;
      var v = g.videos[0];
      return '<a class="card c' + n + '" href="#' + encodeURIComponent(g.id) + '">' +
        '<span class="pic"><img src="' + BG.thumb(v.id) + '" alt="" loading="lazy"><span class="play" aria-hidden="true">▶</span></span>' +
        '<span class="name">' + esc(g.name) + '</span>' +
        (g.videos.length > 1 ? '<span class="count">영상 ' + g.videos.length + '개</span>' : '') +
        '</a>';
    }).join('');
    var note = '';
    if (!games.length) note = loaded ? '아직 보드게임 영상이 없어요.<br>선생님께 말씀드려 보세요!' : '불러오는 중이에요…';
    else if (!list.length) note = '그런 이름의 게임이 없어요.';
    $('note').innerHTML = note;
    $('note').hidden = !note;
  }

  // ── 영상 화면 ──
  function play(g, i) {
    var v = g.videos[i];
    $('yt').src = 'https://www.youtube-nocookie.com/embed/' + v.id +
      '?autoplay=1&rel=0&playsinline=1' + (v.start ? '&start=' + v.start : '');
    $('out').href = 'https://www.youtube.com/watch?v=' + v.id + (v.start ? '&t=' + v.start + 's' : '');
    Array.prototype.forEach.call($('tabs').children, function (b, k) { b.classList.toggle('on', k === i); });
  }
  function show() {
    var id = decodeURIComponent(location.hash.slice(1));
    var g = games.filter(function (x) { return x.id === id; })[0];
    if (!g) {
      $('yt').src = 'about:blank';
      $('player').hidden = true;
      $('home').hidden = false;
      document.title = '보드게임 영상 놀이터';
      return;
    }
    $('pname').textContent = g.name;
    $('tabs').hidden = g.videos.length < 2;
    $('tabs').innerHTML = g.videos.map(function (v, i) {
      return '<button type="button" class="btn tab">' + esc(v.title || '영상 ' + (i + 1)) + '</button>';
    }).join('');
    Array.prototype.forEach.call($('tabs').children, function (b, i) {
      b.onclick = function () { play(g, i); };
    });
    $('home').hidden = true;
    $('player').hidden = false;
    document.title = g.name + ' — 보드게임 영상 놀이터';
    window.scrollTo(0, 0);
    play(g, 0);
  }
  function goHome() { location.hash = ''; }

  $('back').onclick = goHome;
  $('q').oninput = drawGrid;
  window.addEventListener('hashchange', show);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('player').hidden) goHome(); });

  function set(list) {
    games = list.filter(function (g) { return g.videos && g.videos.length; });
    drawGrid();
    if (location.hash.length > 1 && $('player').hidden) show();
  }

  set(BG.quick());
  BG.load().then(function (list) { loaded = true; set(list); }).catch(function () {
    loaded = true;
    drawGrid();
    if (!games.length) {
      $('note').innerHTML = '인터넷 연결을 확인하고<br>다시 열어 주세요.';
      $('note').hidden = false;
    }
  });
})();
