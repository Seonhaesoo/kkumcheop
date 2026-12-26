/* 꿈첩 — 꿈 합쳐 보기 (/mix/, 2026-12-26). mix.json(상징 뜻)과 index.json(장면 길흉)만 읽어 이 화면에서 센다.
 * 고른 것은 주소·통계·저장소 어디에도 남기지 않는다.
 * 세는 법: 고른 것마다 좋은 쪽 / 조심할 쪽 / 장면 따라. 장면을 고르면 그 장면의 길흉, 안 고르면 그 꿈의 장면 가운데 한쪽이 절반 이상이고 반대쪽의 두 배 이상일 때만 그쪽 */
(function () {
  'use strict';
  var root = document.getElementById('mix');
  if (!root) return;
  var MAX = 3, picks = [], feel = '', shown = false, data = null, scenes = {}, loading = null;
  function $(s) { return root.querySelector(s); }
  var tray = $('.mx-tray'), chips = $('.mx-chips'), inp = $('#mx-q'), sug = $('.mx-sug'), feels = $('.mx-feel'), go = $('#mx-go'), out = $('.mx-out'), note = $('.mx-note');
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function load() {
    if (loading) return loading;
    var get = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); };
    loading = Promise.all([get('/mix.json'), get('/index.json')]).then(function (r) {
      data = r[0];
      r[1].forEach(function (it) { if (!it.l) return; var k = it.u.split('/')[2]; (scenes[k] = scenes[k] || []).push(it); });
    });
    loading.catch(function () { loading = null; });
    return loading;
  }
  /* 받침 — 은/는, 을/를 */
  function josa(w, a, b) { var c = w.replace(/\([^)]*\)$/, '').slice(-1).charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 ? a : b; }
  function label(s) { return /는$/.test(s) ? s + ' 꿈' : s; }
  function lean(p) {
    if (p.sc) return p.sc.l;
    var c = data[p.k].c, n = c[0] + c[1] + c[2];
    return c[0] * 2 >= n && c[0] >= c[1] * 2 ? 'good' : c[1] * 2 >= n && c[1] >= c[0] * 2 ? 'bad' : 'mixed';
  }
  var SOFT = { good: '좋은 쪽', bad: '조심할 쪽', mixed: '장면 따라' }, HARD = { good: '길몽', bad: '흉몽', mixed: '반반' };
  var NUM = { 2: '둘 다', 3: '셋 다' };
  function total() {
    var n = { good: 0, bad: 0, mixed: 0 }, N = picks.length;
    picks.forEach(function (p) { n[lean(p)]++; });
    var k = n.good > n.bad ? 'good' : n.bad > n.good ? 'bad' : 'mixed', t;
    if (n.good === N) t = NUM[N] + ' 좋은 쪽이에요';
    else if (n.bad === N) t = NUM[N] + ' 조심할 쪽이에요';
    else if (k === 'good') t = '좋은 쪽이 더 많아요';
    else if (k === 'bad') t = '조심할 쪽이 더 많아요';
    else if (n.good) t = '좋은 쪽과 조심할 쪽이 같아요';
    else t = '장면에 따라 갈리는 꿈이에요';
    return { k: k, t: t, n: n, c: ['good', 'bad', 'mixed'].filter(function (x) { return n[x]; }).map(function (x) { return SOFT[x] + ' ' + n[x]; }).join(' · ') };
  }
  /* 기분 — 길흉을 바꾸지 않는다. 반반일 때 어느 쪽에 무게를 둘지만 말한다 */
  var SAY = {
    good: { glad: '기분까지 좋았으니 마음 편히 좋은 꿈으로 보세요.', calm: '덤덤했다면 크게 의미를 두기보다 반가운 신호 정도로 보세요.', fear: '무서웠어도 꿈에 나온 것들은 좋은 쪽이에요. 놀란 마음은 흘려보내세요.', sad: '슬펐어도 꿈에 나온 것들은 좋은 쪽이에요. 마음에 걸리는 일이 있는지만 살펴보세요.' },
    bad: { glad: '그래도 기분이 좋았다면 걱정은 덜어도 돼요. 챙길 것만 한 번 확인하세요.', calm: '덤덤했다면 겁낼 일은 아니에요. 요즘 미뤄 둔 일이 있는지 보세요.', fear: '무서웠던 만큼 요즘 마음 쓰이는 일이 있는지 살펴보세요. 나쁜 일이 생긴다는 뜻은 아니에요.', sad: '슬펐다면 요즘 지친 마음이 비쳤을 수 있어요. 나쁜 일이 생긴다는 뜻은 아니에요.' },
    mixed: { glad: '기분이 좋았으니 좋은 쪽에 조금 더 무게를 두고 보세요.', calm: '아래에서 내가 꾼 장면을 고르면 더 또렷해져요.', fear: '무서웠으니 조심할 쪽을 먼저 챙겨 보세요.', sad: '슬펐으니 조심할 쪽을 먼저 챙겨 보세요.' }
  };
  function sentence() {
    return picks.map(function (p, i) {
      var d = data[p.k], nm = label(d.n), last = i === picks.length - 1;
      return nm + josa(nm, '은', '는') + ' ' + d.w.replace(/, /g, '·') + josa(d.w, '을', '를') + (last ? ' 뜻해요.' : ', ');
    }).join('');
  }
  function drawTray() {
    var h = '';
    for (var i = 0; i < MAX; i++) h += picks[i] ? '<button type="button" class="on" data-rm="' + i + '" aria-label="' + esc(label(data[picks[i].k].n)) + ' 빼기">' + esc(label(data[picks[i].k].n)) + '<i aria-hidden="true">×</i></button>' : '<span>' + (i + 1) + (i === 2 ? ' (선택)' : '') + '</span>';
    tray.innerHTML = h;
    Array.prototype.forEach.call(chips.querySelectorAll('button'), function (b) {
      var on = picks.some(function (p) { return p.k === b.getAttribute('data-k'); });
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    go.disabled = picks.length < 2;
    go.textContent = picks.length < 2 ? (picks.length ? '하나 더 골라 주세요' : '두 개부터 합쳐 볼 수 있어요') : '합쳐 보기';
  }
  function draw() {
    if (picks.length < 2) shown = false;
    out.hidden = !shown;
    if (!shown) { out.innerHTML = ''; return; }
    var t = total();
    out.innerHTML = '<div class="verdict ' + t.k + '"><div class="vd-h"><b>' + t.t + '</b></div><p>' + esc(sentence()) + (feel ? ' ' + SAY[t.k][feel] : '') + '</p><span class="mx-cnt">' + t.c + '</span></div>' +
      picks.map(function (p, i) {
        var d = data[p.k], L = lean(p), u = '/d/' + p.k + '/', c = d.c, n = c[0] + c[1] + c[2];
        return '<article class="mx-card"><h3><a href="' + u + '">' + esc(d.q) + '</a><span class="luck ' + L + '">' + (p.sc ? HARD : SOFT)[L] + '</span></h3><p>' + esc(d.l) + '</p>' +
          '<p class="mx-ask">어떤 장면이었나요? <small>' + n + '가지 중 ' + [['길몽', c[0]], ['흉몽', c[1]], ['반반', c[2]]].filter(function (x) { return x[1]; }).map(function (x) { return x[0] + ' ' + x[1]; }).join(' · ') + '</small></p>' +
          '<div class="mx-sc" role="group" aria-label="' + esc(d.q) + ' 장면">' + (scenes[p.k] || []).map(function (s, j) { var on = p.sc === s; return '<button type="button" data-p="' + i + '" data-j="' + j + '" aria-pressed="' + on + '">' + esc(s.t.replace(/\s*꿈$/, '')) + '</button>'; }).join('') + '</div>' +
          '<a class="mx-more" href="' + (p.sc ? p.sc.u : u) + '">' + esc(p.sc ? p.sc.t : d.q) + ' 풀이 보기 →</a></article>';
      }).join('') +
      '<div class="mx-end"><button type="button" id="mx-copy">결과 복사하기</button><button type="button" id="mx-new">다른 꿈 고르기</button><span role="status"></span></div>';
  }
  function add(k, sc) {
    var at = -1; picks.forEach(function (p, i) { if (p.k === k) at = i; });
    if (at >= 0) { if (sc) picks[at].sc = sc; else picks.splice(at, 1); }
    else if (picks.length >= MAX) { note.textContent = '세 개까지 고를 수 있어요. 하나를 빼고 골라 주세요.'; return; }
    else picks.push({ k: k, sc: sc || null });
    note.textContent = ''; drawTray(); draw();
  }
  function fail() { note.textContent = '꿈 목록을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.'; }
  chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) load().then(function () { add(b.getAttribute('data-k')); }, fail); });
  tray.addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (!b) return; picks.splice(+b.getAttribute('data-rm'), 1); note.textContent = ''; drawTray(); draw(); });
  feels.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    feel = feel === b.getAttribute('data-f') ? '' : b.getAttribute('data-f');
    Array.prototype.forEach.call(feels.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-f') === feel ? 'true' : 'false'); });
    draw();
  });
  go.addEventListener('click', function () { shown = true; draw(); out.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); });
  /* 찾아서 넣기 — 첫 화면 검색과 같은 찾기(app.js). 친 말은 통계에 보내지 않는다 */
  var timer = null, hits = [], sure = false;
  function look() {
    var v = inp.value.trim();
    if (!v) { sug.hidden = true; sug.innerHTML = ''; hits = []; sure = false; return Promise.resolve(); }
    return load().then(function () { return window.kkumFind(v); }).then(function (r) {
      if (inp.value.trim() !== v) return;
      sure = !!r.sure && r[0].u.indexOf('/d/') === 0;
      hits = r.filter(function (h) { return h.u.indexOf('/d/') === 0; }).slice(0, 5);
      sug.innerHTML = hits.length ? hits.map(function (h, i) { return '<button type="button" data-h="' + i + '">' + esc(h.t) + '<small>' + (h.l ? '장면' : '넣기') + '</small></button>'; }).join('') : '<p>아직 없는 말이에요. 비슷한 말로 찾아보세요.</p>';
      sug.hidden = false;
    }, fail);
  }
  function take(i) {
    var h = hits[i]; if (!h) return;
    var k = h.u.split('/')[2], sc = h.l ? scenes[k].filter(function (s) { return s.u === h.u; })[0] : null;
    if (sc || !picks.some(function (p) { return p.k === k; })) add(k, sc);
    inp.value = ''; look();
  }
  inp.addEventListener('focus', function () { load().catch(function () {}); });
  inp.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(look, 120); });
  inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); clearTimeout(timer); look().then(function () { if (sure) take(0); }); } });
  sug.addEventListener('click', function (e) { var b = e.target.closest('[data-h]'); if (b) take(+b.getAttribute('data-h')); });
  out.addEventListener('click', function (e) {
    var b = e.target.closest('.mx-sc button'), msg = out.querySelector('[role=status]');
    if (b) {
      var i = +b.getAttribute('data-p'), j = +b.getAttribute('data-j'), p = picks[i], s = scenes[p.k][j];
      var left = Array.prototype.map.call(out.querySelectorAll('.mx-sc'), function (x) { return x.scrollLeft; });
      p.sc = p.sc === s ? null : s; draw();
      Array.prototype.forEach.call(out.querySelectorAll('.mx-sc'), function (x, n) { x.scrollLeft = left[n]; });
      out.querySelector('[data-p="' + i + '"][data-j="' + j + '"]').focus({ preventScroll: true });
    } else if (e.target.closest('#mx-new')) {
      picks = []; feel = ''; shown = false; Array.prototype.forEach.call(feels.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); });
      drawTray(); draw(); root.scrollIntoView({ block: 'start' });
    } else if (e.target.closest('#mx-copy')) {
      var t = total(), text = picks.map(function (p) { return p.sc ? p.sc.t : data[p.k].q; }).join(' + ') + '\n' + t.t + ' (' + t.c + ')\n' + sentence() + (feel ? ' ' + SAY[t.k][feel] : '') + '\n꿈첩 https://dream.sajucheop.com/mix/';
      var bad = function () { msg.textContent = '복사가 막혀 있어요.'; };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { msg.textContent = '복사했어요.'; }, bad); else bad();
    }
  });
  drawTray();
  root.classList.add('ready');
  setTimeout(function () { load().catch(function () {}); }, 1200);
})();
