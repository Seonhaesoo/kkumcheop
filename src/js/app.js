/* 꿈첩 — 검색 (index.json 을 브라우저에서만 읽는다) · 메뉴 닫기 · 글자를 치는 동안 아래 메뉴 숨김
 * 검색창은 여러 개일 수 있다(머리글·첫 화면·페이지 아래) */
(function () {
  'use strict';
  var forms = document.querySelectorAll('form.search');
  var index = null, loading = null, tms = [];   /* tms: 태몽 쪽. '태몽'을 같이 쳤을 때만 앞에 세운다 */
  var LUCK = { good: '길몽', bad: '흉몽', mixed: '반반' };
  function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, '').replace(/꿈$/, ''); }
  function load() {
    if (index || loading) return loading || Promise.resolve(index);
    loading = fetch('/index.json').then(function (r) { return r.json(); }).then(function (j) { tms = j.filter(function (it) { return /^\/taemong\/./.test(it.u); }); index = j.filter(function (it) { return tms.indexOf(it) < 0; }); return index; }).catch(function () { index = []; return index; });
    return loading;
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  /* 2026-12-16 오타 손질 — 'ㅁ모르는', '과속ㅇ'의 낱자모를 지우고, '닭꿍·쫓아낸끔·오소리 뀸'의 끝을 꿈으로 */
  /* 2026-12-26 자주 틀리는 말 — 찾기 전에 바른 말로. 특히 '주은·줏은'(줍다)을 '주는'(주다)으로 읽지 않게 */
  var TYPO = [[/엘[레리래]?베[이에]?[터타]|엘베/g, '엘리베이터'], [/연[애에얘]인/g, '연예인'], [/벌래/g, '벌레'], [/[주줏줍]은(?=꿈|거|것|돈|\s|$)/g, '주운'], [/[주줏줍]으/g, '주우'], [/줏었/g, '주웠'], [/주[웟윗](?=[는던어다])/g, '주웠'],
    [/일어버/g, '잃어버'], [/([쌋햇갓왓됏봣탓삿잣엇졋렷겻럿켯쳣])(?=[는던어다네])/g, function (m, c) { return String.fromCharCode(c.charCodeAt(0) + 1); }], [/(전쟁|도박|싸움|시합|경주|경기|게임|내기)(에서|에|을|도)?(이[기겼긴길])/g, '$1$2 $3']];
  /* '이가 빠졌어요'는 썩은 이가 아니라 이빨 꿈으로, '죽은 사람이 나왔어요'는 돌아가신 분 꿈으로 (2026-12-26) */
  function fixq(s) { s = String(s || '').replace(/^\s*이[가는]?\s*(?=빠[지져졌진]|부러|흔들|깨[지져졌진])/, '이빨이 ').replace(/^\s*죽은\s*(?:사람|분)(?:이|을|과|이랑)?\s*(?=$|꿈|나오|나온|나왔|보[는이인]|본|봤|만나|만났)/, '돌아가신 분 '); TYPO.forEach(function (t) { s = s.replace(t[0], t[1]); }); return s.replace(/[ㄱ-ㅎㅏ-ㅣ\u1100-\u11ff\u318d]/g, '').replace(/(꿍|끔|뀸)(?=[\s,.!?~]|$)/g, '꿈').replace(/말[을이]?\s*(못\s*하|안\s*나오)/, '소리 안 나오'); }
  /* 2026-12-20 치다 만 말 — '꿀단짘·꿀닩·꿀단지쿠'처럼 마지막 글자에 받침이나 다음 글자가 붙은 채 멈춘 검색.
   * 못 찾으면 마지막 글자의 받침을 떼고, 그래도 없으면 마지막 글자를 빼고 한 번 더 찾는다.
   * 2026-12-24 '사장→사자꿈', '살인→살이 찌는 꿈'처럼 멀쩡한 말이 엉뚱한 꿈으로 가서 — 받침은 말끝에 거의 안 오는 것(ㅋ·ㅈ·겹받침 등)만 떼고,
   * 다시 찾은 것은 제목·찾는 말의 낱말 첫머리에 맞을 때만 보여 준다 */
  var ODD = { 2: 1, 3: 1, 5: 1, 6: 1, 9: 1, 10: 1, 11: 1, 12: 1, 13: 1, 14: 1, 15: 1, 18: 1, 22: 1, 23: 1, 24: 1, 25: 1, 26: 1, 27: 1 };
  function heads(it, w) { return (String(it.t) + ' ' + String(it.k || '')).toLowerCase().split(/[\s·,/()]+/).some(function (x) { return x.indexOf(w) === 0; }); }
  /* 2026-12-26 뜻이 거꾸로인 짝 — 받다/주다, 이기다/지다, 사다/팔다, 죽다/죽이다처럼 한쪽을 쳤는데 반대쪽 장면이 앞에 서지 않게.
   * 셋째 칸이 1이면 반대쪽 장면을 아예 빼고, 0이면 뒤로 미룬다. 띄어쓰기를 없앤 말로 견준다 */
  var OPP = [
    [/줍|주운|주웠|주워|받[는은았아고거]|얻/, /(^|[^아어여와워려해러])(주[는고거셨시신었며면]|줬|준(다|거|것|$))|건네/, 1],
    [/이[기겼긴](?!는?척)|승리/, /(에서|한테|에게|싸워서?|싸움에?|전쟁에?|도박에?|경주에?|시합에?|경기에?|게임에?|내기에?)(지[는고거]|졌|진)|패배/, 1],
    [/사[는거]|샀|구입|구매/, /파는|팔[고았리려]|판$/, 1],
    [/죽[는은었어]|돌아가[시셨신]|사망/, /죽[이인였일]|죽여|살인/, 0],
    [/맞[는은았아고]/, /때[리려렸린]/, 0],
    [/잡[는은았거고](?!아먹)|잡아(?!먹)/, /놓[치쳤친]|놓아주|놔주|잡[히혀혔힌]/, 1],
    [/들어[오와왔온]/, /(^|[^지])나[가갔간]|달아나|쫓아[내낸냈]/, 1],
    [/찾[는은았아]/, /잃[어는은었]/, 0],
    [/(^|[^불])합격/, /불합격|탈락|낙방|시험.*(떨어|망)/, 1],
    [/빌려[주준줬]/, /빌[리린렸]|빌려(?![주준줬달])/, 1],
    [/쫓[기겨긴겼]|쫓아[오와왔온]/, /쫓[는은았]|쫓아[내낸냈가갔간]/, 1],
    [/살이?[찌쪄쪘찐]/, /살이?빠/, 1],
    [/오르|올라/, /내려/, 1]
  ];
  function side(text, i) {
    var x = norm(text).replace(/쫒/g, '쫓'), a = OPP[i][0].test(x), b = OPP[i][1].test(x);
    if (!i && b && /(^|[^내제])[이가]/.test(x.split(/주[는고거셨시신었며면]|줬|준|건네/)[0].replace(/[이가](?=[나락])/g, ''))) a = true;   /* '할머니가 음식을 주는' 꿈은 내가 받는 꿈이기도 하다 */
    return a === b ? (a ? 2 : 0) : a ? 1 : -1;
  }
  /* 2026-12-27 '지네 꿈 로또 번호'·'벼에 관한 꿈'처럼 뒤에 붙는 말을 떼고, 찾은 첫 줄에 친 이름이 없으면 그 이름의 꿈을 앞에 놓는다
   * ('하얀 소' → 소금, '검은 물' → 물고기, '큰 꽃게' → 꽃, '새 우산' → 새 로 가던 것) */
  function tidy(s) {
    var x = String(s || '').replace(/^\s*꿈\s*에(?:서)?\s+/, ''), y = x.replace(/(꿈)\s*(?:로또|복권|태몽|상징|해석|의미|길몽|흉몽|번호|풀이|해몽|자주|꾸는|반복|색깔).*$/, '$1').replace(/\s*에\s*(?:관한|대한)\s*/, ' ');
    return norm(y) ? y : x;
  }
  function names(it) { return it.nm || (it.nm = String(it.t).replace(/\(.*?\)/g, '').replace(/꿈$/, '').split('·').map(norm).filter(Boolean)); }
  function tmOf(qs) {
    if (!/태몽/.test(qs)) return null;
    var whole = norm(qs), ws = String(qs).replace(/태몽|해몽|풀이|성별|꿈/g, ' ').split(/\s+/).filter(Boolean).map(function (w) { return [w, w.replace(/[이가을를은는의과와도]$/, '')]; }), best = null, bs = 0; if (!ws.length) return null;
    tms.forEach(function (it) {
      var sc = whole && String(it.k).split('꿈').map(norm).indexOf(whole) >= 0 ? 50 : 0;
      it.t.replace(/ 태몽$/, '').split('·').forEach(function (n) { n = n.trim().split(' ').pop(); ws.forEach(function (w) { if (w[0] === n || w[1] === n) sc += 10 + n.length; else if (n.length > 1 && w[0].indexOf(n) >= 0) sc += 4 + n.length; }); });
      if (sc > bs) { bs = sc; best = it; }
    });
    return best;
  }
  function find(qs) {
    var tm = tmOf(qs);
    if (!tm) {
      if (!/태몽/.test(qs)) return find4(qs);
      if (/^\s*태몽\s*(꿈|해몽|풀이|종류|뜻|해석|모음|목록)?\s*$/.test(qs)) { var a = [{ it: { t: '태몽 모음', u: '/taemong/', k: '태몽', l: '' }, s: 99 }].concat(find4(qs)); a.sure = true; return a; }
      return /아들|딸|성별|언제|시기|종류|없는|대신|여러|유산|이유|말해|말하/.test(qs) ? find4(qs) : find4(String(qs).replace(/태몽/g, '꿈'));
    }
    var h = find4(String(qs).replace(/태몽/g, '꿈')); h = [{ it: tm, s: 99 }].concat(h).slice(0, 12); h.sure = true; return h;
  }
  function find4(qs) {
    var q = tidy(qs), hits = find3(q), n0 = norm(qs), n1 = norm(q);
    var same = [n0, n1].map(function (n) { return n.length < 2 ? [] : index.filter(function (it) { return norm(it.t) === n || ((it.l || /^\/ask\//.test(it.u)) && String(it.k || '').replace(it.l ? /^\S+\s/ : /^$/, '').split('꿈').concat(/^\/ask\//.test(it.u) ? [it.k.replace(/\s/g, '').indexOf(n0) >= 0 ? n0 : ''] : []).map(norm).indexOf(n) >= 0); }); }).filter(function (x) { return x.length; })[0];
    var h0 = hits[0] && hits[0].it, own = h0 && (norm(h0.t) === n0 || (!h0.l && (h0.k || '').replace(/\s+/g, '').split('꿈').indexOf(n0) >= 0));
    if (same && !own && !(hits[0] && same.indexOf(hits[0].it) >= 0)) { hits = [{ it: same[0], s: 9 }].concat(hits.filter(function (h) { return h.it !== same[0]; })).slice(0, 12); hits.sure = false; return hits; }   /* 찾는 말과 꼭 같은 장면·궁금증이 있으면 맨 앞에 */
    var nm = n1.replace(/꿈$/, ''), sy = nm.length > 1 && index.filter(function (it) { return !it.l && /^\/d\//.test(it.u) && names(it).indexOf(nm) >= 0; })[0];
    if (sy && hits[0] && hits[0].it !== sy) { hits = [{ it: sy, s: 9 }].concat(hits.filter(function (h) { return h.it !== sy; })).slice(0, 12); hits.sure = true; return hits; }   /* '회사 꿈' → 지각이 아니라 직장·회사 */
    var sure = hits.sure;
    if (sure || !norm(q) || (/돌아가신|죽은 ?(분|사람)/.test(q) && hits[0] && /\/ancestor\//.test(hits[0].it.u))) return hits;
    var ws = fixq(q).split(/[\s,.]+/).map(function (w) { return w.replace(/꿈$/, ''); }).filter(Boolean), pick = [];
    ws = ws.filter(function (w, i) { return !(w === '새' && ws[i + 1] && !/[는은한]$/.test(ws[i + 1])); });
    ws.forEach(function (w) {
      var f = [w]; if (w.length > 1 && /[이가을를은는의과와도]$/.test(w)) f.push(w.slice(0, -1));
      f.some(function (x) {
        var s = index.filter(function (it) { return !it.l && (names(it).indexOf(x) >= 0 || (x.length > 1 && (it.k + '').split(/[,]|꿈 /).map(norm).indexOf(x) >= 0)); }).sort(function (a, b) { return (names(b).indexOf(x) >= 0) - (names(a).indexOf(x) >= 0); });
        if (!s.length && x.length > 1 && !SKIP[x]) s = index.filter(function (it) { return it.l && String(it.k || '').replace(/^\S+\s/, '').split('꿈').map(norm).indexOf(x) >= 0; });
        if (s.length) pick.push([x, s]); return s.length;
      });
    });
    if (!pick.length) return hits;
    function mine(it) { return pick.some(function (p) { return p[1].some(function (s) { return it.u.indexOf(s.u) === 0; }) || (p[0].length > 1 ? norm(it.t).replace(p[0] === '파리' ? /해파리/g : /$^/, '').indexOf(p[0]) >= 0 : new RegExp('(^|[\\s·,])' + p[0] + '([이가을를은는에의과와랑]|$|[\\s·,])').test(it.t)); }); }
    if (hits[0] && mine(hits[0].it)) return hits;
    var top = hits.filter(function (h) { return mine(h.it); }).slice(0, 3), seen = {};
    if (!top.some(function (h) { return !h.it.l; })) top[names(pick[0][1][0]).indexOf(pick[0][0]) >= 0 ? 'unshift' : 'push']({ it: pick[0][1][0], s: 1 });
    hits = top.concat(hits).filter(function (h) { return seen[h.it.u] ? false : (seen[h.it.u] = 1); }).slice(0, 12);
    hits.sure = false;
    return hits;
  }
  /* 말이 딱 맞을 때만 sure. 아니면 엔터를 눌러도 바로 넘어가지 않고 목록에서 고르게 한다 */
  function find3(qs) {
    var q = fixq(qs), nq = norm(q), hits = find9(qs), clash = {}, vague = /주었/.test(nq);   /* '돈 주었어요'는 준 것인지 주운 것인지 모른다 */
    if (!nq) return hits;
    if (vague) { var up = find9(q.replace(/주었/g, '주웠')).slice(0, 1).filter(function (h) { return !hits[0] || h.it !== hits[0].it; }); hits = hits.slice(0, 1).concat(up, hits.slice(1).filter(function (h) { return !up[0] || h.it !== up[0].it; })); }
    var was = hits;
    OPP.forEach(function (o, i) {
      var a = side(q, i); if (!a || (vague && !i)) return;
      hits = hits.filter(function (h) {
        var b = h.it.l ? side(h.it.t, i) : 0;
        if (b !== a) clash[h.it.u] = 1;
        return !(o[2] && a * b === -1);
      });
      if (o[2]) return;
      var back = hits.filter(function (h) { return h.it.l && a * side(h.it.t, i) === -1; });   /* 가까운 말 둘 다음에 */
      if (back.length) { hits = hits.filter(function (h) { return back.indexOf(h) < 0; }); hits = hits.slice(0, 2).concat(back, hits.slice(2)); }
    });
    var ti = {}; hits = hits.filter(function (h) { var n = norm(h.it.t); return ti[n] && h.it.l ? false : (ti[n] = 1); });   /* 제목이 같은 장면은 하나만 ('남편·아내가 바람피우는 꿈' 두 쪽) */
    var guess = !hits.length;
    if (guess) hits = near(q);
    if (!hits.length) hits = index.filter(function (it) { return !it.l && was.slice(0, 3).some(function (h) { return h.s >= 3 && h.it.u.indexOf(it.u) === 0; }); }).map(function (it) { return { it: it, s: 0.1 }; });   /* 반대쪽 장면뿐이면 그 상징 쪽으로 — '싸워서 지는' → 싸우는 꿈 */
    function hit(h) { return h && !clash[h.it.u] && (norm(h.it.t) === nq || h.full || (!h.it.l && (' ' + h.it.k).replace(/\s+/g, '').split('꿈').concat(String(h.it.k).split(' ')).indexOf(nq) >= 0)); }
    var a0 = hits[0], a1 = hits[1];
    hits.sure = !guess && !vague && (a0 && norm(a0.it.t) === nq || hit(a0)) && !(a1 && a0.it.l && a1.it.l && a0.it.l !== a1.it.l && (norm(a0.it.t) === norm(a1.it.t) || (norm(a0.it.t) !== nq && hit(a1) && Math.abs(a0.s - a1.s) < 0.05)));
    return hits;
  }
  /* 하나도 없을 때 — 자모 하나만 다른 상징 이름(배개→베개, 임심→임신). 늘 고르게만 한다 */
  function jamo(w) { var o = ''; for (var i = 0; i < w.length; i++) { var c = w.charCodeAt(i) - 0xac00; o += c < 0 || c >= 11172 ? w[i] : String.fromCharCode(0x1100 + Math.floor(c / 588), 0x1161 + Math.floor(c / 28) % 21) + (c % 28 ? String.fromCharCode(0x11a7 + c % 28) : ''); } return o; }
  function off1(a, b) { if (Math.abs(a.length - b.length) > 1) return false; for (var i = 0; i < a.length && a[i] === b[i];) i++; return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1); }
  function near(q) {
    var ts = [], w = norm(q), pick = function (f) { return index.filter(function (it) { return !it.l && (it.t + ' ' + it.k).split(/[·\s]+/).map(norm).some(f); }).slice(0, 4).map(function (it) { return { it: it, s: 0.1 }; }); };
    words(q).forEach(function (x) { if (NOUN[x]) ts.push(x); else if ((x.charCodeAt(x.length - 1) - 0xac00) % 28 === 4 || /[어아]요$/.test(x)) cut(x, ts); });   /* '양말'에서 '말'을 떼지 않게, 풀이말(ㄴ 받침)일 때만 끊는다 */
    ts = ts.filter(function (x) { return NOUN[x] && !SKIP[x]; });
    var a = ts.length ? pick(function (x) { return ts.indexOf(x) >= 0; }) : [];   /* '떡 파는 꿈' → 떡 */
    if (a.length || w.length < 2 || /\s/.test(q.trim())) return a;
    var c = canon(w), j = jamo(w);
    a = pick(function (x) { return x.length > 1 && canon(x) === c; });
    return a.length ? a : pick(function (x) { return x.length > 1 && !/[는은가이]$/.test(x) && off1(j, jamo(x)); });
  }
  function find9(qs) {
    var sc = sceneHits(qs), old = find0(sc.q), seen = {};   /* 장면까지 다 맞는 것 먼저, 그 뒤에 예전 방식 */
    if (!sc.hits.length) {
      if (!old.length && sc.alt) old = find0(sc.alt);
      if (sc.one) old.forEach(function (h) { if (!h.it.l && words(h.it.t + ' ' + h.it.k).indexOf(sc.one) >= 0) h.full = 1; });   /* '뱀이 나왔어요' */
      return old;
    }
    var nq = norm(fixq(qs)), al = index.filter(function (it) { return !it.l && (' ' + it.k).replace(/\s+/g, '').split('꿈').indexOf(nq) >= 0; });
    if (al.length) { sc.hits.forEach(function (h) { h.s += al.indexOf(h.it) >= 0 ? 0.3 : al.some(function (a) { return h.it.u.indexOf(a.u) === 0; }) ? 0 : -1.5; }); sc.hits.sort(function (a, b) { return b.s - a.s; }); }   /* 다른 상징의 찾는 말과 꼭 같으면 그쪽을 먼저 */
    index.forEach(function (it) { if (norm(it.t) === nq) sc.hits.unshift({ it: it, s: 99 }); });
    return sc.hits.concat(old).filter(function (h) { return seen[h.it.u] ? false : (seen[h.it.u] = 1); }).slice(0, 12);
  }
  function find0(qs) {
    var hits = find1(qs), q = fixq(qs).trim();
    if (hits.length || q.length < 2) return hits;
    var last = q.charCodeAt(q.length - 1), tries = [];
    if (last >= 0xac00 && last <= 0xd7a3 && ODD[(last - 0xac00) % 28]) {
      tries.push(q.slice(0, -1) + String.fromCharCode(last - (last - 0xac00) % 28));
      if (q.length === 2) tries.push(q.slice(0, 1));
    }
    if (q.length >= 3) tries.push(q.slice(0, -1));
    for (var i = 0; i < tries.length && !hits.length; i++) {
      var w = norm(tries[i]);
      hits = w ? find1(tries[i]).filter(function (h) { return heads(h.it, w) || (SYN[w] && heads(h.it, SYN[w])); }) : [];
    }
    return hits;
  }
  function find1(qs) {
    qs = fixq(qs);
    if (/^[\d\s,.·]+$/.test(qs) && /\d/.test(qs)) qs = '숫자';   /* '701', '2,4,6' */
    var nq = norm(qs), hits = [];
    if (!nq) return hits;
    for (var i = 0; i < index.length; i++) {
      var it = index[i], t = norm(it.t), k = norm(it.k);
      var score = !it.l && t !== nq && (' ' + it.k + ' ').replace(/\s+/g, '').split('꿈').indexOf(nq) >= 0 ? (t.indexOf(nq) >= 0 ? 3.2 : 2.9) : t === nq ? 4 : t.indexOf(nq) === 0 ? 3 : t.indexOf(nq) >= 0 ? 2 : k.indexOf(nq) >= 0 ? 1 : 0;
      if (score) hits.push({ it: it, s: score + (it.l ? 0 : 0.5) });
    }
    hits.sort(function (a, b) { return b.s - a.s; });
    if (hits[0] && !hits[0].it.l && norm(hits[0].it.t).indexOf(nq) < 0) for (i = 1; i < hits.length; i++) if (hits[i].it.u.indexOf(hits[0].it.u) === 0 && norm(hits[i].it.t).indexOf(nq) >= 0) { hits.unshift(hits.splice(i, 1)[0]); break; }   /* '쓰나미' — 바다꿈보다 쓰나미 장면 먼저 */
    if (hits.length < 3) {   /* 문장으로 친 검색 — 낱말로 나눠 다시 찾는다 */
      var seen = {}; hits.forEach(function (h) { seen[h.it.u] = 1; });
      wordHits(qs).forEach(function (h) { if (!seen[h.it.u]) hits.push(h); });
    }
    return hits.slice(0, 12);
  }
  /* 2026-12-14 낱말 검색 — '하얗고 긴 벌레가 몸속으로', '남친과 싸우는', '육회'처럼 문장·다른 말로 친 것.
   * 띄어쓰기로 나누고 끝의 조사·어미를 떼고(꿈·과·가·는·으로…), 비슷한 말(남친→남자친구, 육회→고기, 하얗→흰)을 더해
   * 제목에 들어 있으면 2점, 찾는 말(k)에 있으면 1점. 앞 두 글자만 맞으면 반만. 여러 낱말이 맞을수록 위로 */
  var SYN = { '남친': '남자친구', '남자친': '남자친구', '여친': '여자친구', '여자친': '여자친구', '자기': '애인', '육회': '고기', '삼겹살': '고기', '소고기': '고기', '돼지고기': '고기', '스테이크': '고기',
    '하얗': '흰', '하얀': '흰', '새하얀': '흰', '하얀색': '흰', '흰색': '흰', '파랑': '파란', '파란색': '파란', '빨강': '빨간', '빨간색': '빨간', '까만': '검은', '검정': '검은', '검은색': '검은', '노란색': '누런',
    '묘': '무덤', '산소': '무덤', '시신': '시체', '송장': '시체', '애기': '아기', '아가': '아기', '신랑': '남편', '와이프': '아내', '마누라': '아내', '치아': '이빨', '이가': '이빨', '지폐': '돈', '돈다발': '돈', '현금': '돈',
    '구렁이': '뱀', '바퀴벌레': '벌레', '구더기': '벌레', '거미': '벌레', '지네': '벌레', '강아지': '개', '고양': '고양이', '몸속': '몸', '몸안': '몸', '똥꿈': '똥', '대변': '똥', '소변': '오줌', '쉬': '오줌', '엄마': '부모', '아빠': '부모', '어머니': '부모', '아버지': '부모',
    '과속': '자동차', '운전': '자동차', '차사고': '교통사고', '침실': '침대', '이불': '침대',
    '어금니': '이빨', '앞니': '이빨', '윗니': '이빨', '아랫니': '이빨', '꿀단지': '꿀', '돌멩이': '바위', '자갈': '바위', '친척': '친척', '친척들': '친척', '손님': '손님', '제압': '싸우', '웅덩이': '물', '엿날': '옛날', '낯선': '모르는', '낮선': '모르는', '여자분': '여자', '남자분': '남자', '흰옷': '흰', '핪격': '합격',
    '연애': '사귀', '연애하': '사귀', '새산소': '무덤', '시비': '싸우', '스토커': '스토킹', '미행': '스토킹', '유리병': '유리', '유리창': '유리', '애무': '키스', '유재석': '연예인', '아이돌': '연예인', '가수': '연예인', '배우': '연예인',   /* 2026-12-26 검색 기록에서 비었던 말 */
    '총맞': '총에맞', '피격': '총에맞', '삵': '고양이', '삵쾡': '고양이', '살쾡': '고양이', '삵쾡이': '고양이', '살쾡이': '고양이', '회충': '벌레', '기생충': '벌레', '삼성': '회사', '전철': '지하철', '주': '선물', '토스': '돈', '성당': '교회', '하느님': '예수님', '하나님': '예수님',
    '자살': '내가죽', '살인': '사람을죽이', '사장': '상사', '사장님': '상사', '장인': '부모', '장모': '부모', '시어머니': '부모', '시아버지': '부모',
    '딸': '자식', '아들': '자식', '자녀': '자식', '쌀': '쌀', '빵꾸': '구멍', '포옹': '안기는', '껴안': '안기는', '핏격': '총에맞',
    '김치': '음식', '라면': '음식', '국수': '음식', '반찬': '음식', '수박': '과일', '딸기': '과일', '포도': '과일', '참외': '과일', '바나나': '과일', '알몸': '벌거벗', '호랭이': '호랑이', '관': '관을보', '죽': '죽는', '우': '우는', '차': '자동차', '1등': '당첨', '구두': '신발', '운동화': '신발', '슬리퍼': '신발', '개똥': '강아지똥', '오즘': '오줌', '오짐': '오줌' };
  var TAIL = ['태몽', '으로부터', '에게서', '한테서', '당하는', '당했다', '이랑', '에서', '에게', '한테', '으로', '하고', '처럼', '까지', '부터', '하는', '되는', '했던', '하던', '했다', '한다', '하다', '했는데', '는데', '었다', '았다',
    '것', '꿈', '은', '는', '이', '가', '을', '를', '과', '와', '랑', '의', '도', '만', '로', '에', '고', '던', '게', '한', '된'];
  function strip(w) {
    for (var n = 0; n < 3; n++) {
      var cut = false;
      for (var i = 0; i < TAIL.length; i++) { var t = TAIL[i]; if (w.length - t.length >= 1 && w.slice(-t.length) === t) { w = w.slice(0, -t.length); cut = true; break; } }
      if (!cut) break;
    }
    return w;
  }
  var STOP = { '보이는': 1, '보이': 1, '나오는': 1, '나오': 1, '있는': 1, '하는': 1, '같은': 1, '그리고': 1, '어떤': 1, '내가': 1, '나를': 1, '우리': 1, '곳에': 1, '곳': 1, '것': 1, '꿈': 1, '해몽': 1, '뜻': 1 };
  var NAMES = null;   /* 한 글자 상징(곰·뱀·개·똥·피·돈…)은 한 글자라도 찾는다 */
  var VOCAB = null;   /* 띄어 쓰지 않은 말('문어무침', '집안의할아버지가…') 안에서 찾을 상징 이름 토막 + 비슷한 말 */
  function wordHits(qs) {
    if (!NAMES) {
      NAMES = {}; var vs = {};
      index.forEach(function (it) {
        if (it.l) return;
        NAMES[norm(it.t)] = 1;
        String(it.t).split(/[·\s,]+/).forEach(function (x) { x = x.replace(/꿈$/, ''); if (x.length >= 2 && strip(x) === x && !STOP[x]) vs[x] = 1; });
      });
      Object.keys(SYN).forEach(function (x) { if (x.length >= 2) vs[x] = 1; });
      VOCAB = Object.keys(vs).sort(function (a, b) { return b.length - a.length; });
    }
    var words = String(qs || '').toLowerCase().split(/[\s,.!?~·]+/).filter(function (w) { var st = strip(w.replace(/꿈$/, '')); return !STOP[w] && !STOP[st] && (st.length >= 2 || SYN[st] || NAMES[st]); });
    words.slice().forEach(function (w) {   /* 4글자 넘게 붙여 쓴 말은 안에 든 상징 이름을 따로 낱말로 */
      var st = strip(w.replace(/꿈$/, ''));
      if (st.length < 4) return;
      var c1 = st.slice(-1), pv = st.charCodeAt(st.length - 2);   /* '큰검은개·건강한말·뜨거운밥'처럼 꾸미는 말(ㄴ 받침)에 붙은 한 글자 */
      if ((NAMES[c1] || c1 === '밥') && pv >= 0xac00 && pv <= 0xd7a3 && (pv - 0xac00) % 28 === 4 && words.indexOf(c1) < 0) words.push(c1);
      var got = [];
      VOCAB.forEach(function (v) { if (v !== st && st.indexOf(v) >= 0 && !got.some(function (g) { return g.indexOf(v) >= 0; })) got.push(v); });
      got.forEach(function (v) { if (words.indexOf(v) < 0) words.push(v); });
    });
    if (!words.length) return [];
    var forms = words.map(function (w) {
      var raw = w.replace(/꿈$/, ''), st = strip(raw), f = [[raw, 1]];
      if (st.length >= 2 || NAMES[st]) f.push([st, 1]);
      [raw, st].forEach(function (x) { if (SYN[x]) f.push([SYN[x], 1]); });
      if (st.length >= 3) f.push([st.slice(0, 2), 0.5]);
      return f;
    });
    var out = [];
    for (var i = 0; i < index.length; i++) {
      var it = index[i], t = norm(it.t), k = norm(it.k), sc = 0, n = 0;
      for (var j = 0; j < forms.length; j++) {
        var best = 0;
        for (var q = 0; q < forms[j].length; q++) { var w = forms[j][q][0], fw = forms[j][q][1]; var v = t.indexOf(w) === 0 ? 2.6 * fw : t.indexOf(w) >= 0 ? 2 * fw : k.indexOf(w) >= 0 ? fw : 0; if (v > best) best = v; }
        if (best) { sc += best; n++; }
      }
      if (sc >= 2 || (sc && words.length === 1)) out.push({ it: it, s: sc + n * 0.5 + (it.l ? 0 : 0.3) });
    }
    out.sort(function (a, b) { return b.s - a.s; });
    return out.slice(0, 12);
  }
  /* 2026-12-26 장면 찾기 — '고기굽는꿈·뱀 물린꿈·쫒기는꿈'이 상징 쪽이나 엉뚱한 꿈으로 먼저 가던 것.
   * 붙여 쓴 말은 상징 이름에서 끊고, 조사와 어미를 떼어 낱말 뿌리끼리 견준다(물린·물리는 → 물리). 낱말이 모두 맞는 꿈만 앞에 세운다.
   * 맞춤법이 헷갈리는 글자(ㅐ/ㅔ, 받침 ㅈ/ㅅ/ㅊ …)는 아는 낱말이 아닐 때만 같게 본다 */
  var KEEP = {}, TOKS = null, NOUN = null, CANON = null, PRE = null;
  '돌아가신 사고 교통사고 아버지 어머니 할아버지 할머니 엄마 아빠 언니 오빠 누나 형 동생 남자 여자 사람 아이 바지 반지 휴지 편지 강아지 송아지 먼지 가지 거지 휴대폰 핸드폰 지갑 가방 우산 계단 시험 손 발 문 돈 산 눈 신 관 옷 비 배 알 이 피 뼈 색 밥 국 떡 빵 절 별 달 해 땅 길 방 벽 창문 화장실 현관문 모르는 낯선 한짝 없는'.split(' ').forEach(function (w) { KEEP[w] = 1; });
  var ENDS = ['으로부터', '에게서', '한테서', '하면서', '에게', '한테', '께서', '이랑', '에서', '으로', '까지', '부터', '처럼', '이나', '거나', '다가', '면서', '는데', '은데', '어요', '아요', '습니다', '는', '은', '던', '이', '가', '을', '를', '과', '와', '랑', '의', '도', '만', '로', '에', '께', '고', '다', '요', '며', '지', '님', '어', '아'];
  var ROOT = { '구워': '굽', '구우': '굽', '구워먹': '굽', '주워': '줍', '주우': '줍', '줏': '줍', '줍': '줍', '바람피': '바람피우', '도망치': '도망가', '몽땅': '모두', '전부': '모두', '다시': '다시', '또': '다시', '주시': '주', '떨어트리': '떨어뜨리', '떨어뜨리': '떨어뜨리', '들어가': '들어가', '잃': '잃어버리', '구하': '구하', '무섭': '무서',
    '희': '하야', '흰': '하야', '하얗': '하야', '흰색': '하야', '하얀색': '하야', '백색': '하야', '붉': '빨가', '붉으': '빨가', '빨간색': '빨가', '까마': '검', '검으': '검', '검정': '검', '검은색': '검', '검정색': '검', '까만색': '검', '누러': '노라', '노란색': '노라', '푸르': '파라', '파란색': '파라', '초록색': '초록', '핑크색': '분홍', '핑크': '분홍', '분홍색': '분홍' };
  var ALT = { '차': ['자동차'], '자동차': ['차'], '승용차': ['차'], '애기': ['아기'], '아이': ['아기', '자식'], '소변': ['오줌'], '대변': ['똥'], '낯선': ['모르는'], '모르는': ['낯선'], '전남친': ['애인'], '전여친': ['애인'], '전남자친구': ['애인'], '전여자친구': ['애인'], '강아지': ['개'], '차사고': ['교통사고'], '현관문': ['문'], '폭발하': ['터지'], '아빠': ['아버지', '부모'], '아버지': ['부모'], '엄마': ['어머니', '부모'], '어머니': ['엄마', '부모'], '할머니': ['할아버지'], '남편': ['배우자'], '더럽': ['더러우'], '더러우': ['더럽'], '남자': ['사람'], '여자': ['사람'], '부수': ['깨지'], '돌아가시': ['죽'], '죽': ['돌아가시'], '뽀뽀하': ['키스하'], '뽀뽀': ['키스'], '이': ['이빨'], '아들': ['자식', '아이'], '딸': ['자식', '아이'], '자식': ['아이'], '불에': ['불'], '핸드폰': ['휴대폰'], '변기': ['화장실'], '동생': ['형제', '자매'], '언니': ['자매'], '오빠': ['형제'], '누나': ['자매'], '형': ['형제'], '손가락': ['손'], '발가락': ['발'], '맞': ['찔리'], '짤리': ['해고', '잘리'], '날아오': ['날아들'], '알몸': ['벌거벗'], '비오': ['비'], '웃': ['웃으시'], '뽑': ['빠지'], '뽑히': ['빠지'], '물에': ['물'] };
  var SKIP = {}; '나오 보이 보 하 되 있 나 내 내가 나 제가 꾸 같 엄청 많이 자꾸 계속 막 너무 해몽 뜻 의미 태몽 누가 누군가 어떤 우리 저 분 것 로또 풀이 무슨 갑자기 진짜 그냥'.split(' ').forEach(function (w) { SKIP[w] = 1; });
  function root(w) {   /* 낱말 뿌리 — 정확한 품사 분석이 아니라 양쪽에 똑같이 하는 어림 */
    if (KEEP[w]) return w;
    for (var n = 0; n < 2; n++) for (var i = 0; i < ENDS.length; i++) {
      var e = ENDS[i];
      if (w.length > e.length && w.slice(-e.length) === e) { w = w.slice(0, -e.length); if (KEEP[w]) return w; break; }
    }
    var c = w.charCodeAt(w.length - 1) - 0xac00;
    if (c >= 0 && c < 11172) {
      var co = c % 28, v = Math.floor(c / 28) % 21, l = Math.floor(c / 588), co0 = co, cut = co === 4 || co === 20;   /* 받침 ㄴ(물린)·ㅆ(빠졌) */
      if (cut) co = 0;
      if (!co) { if (v === 6 && w.length > 1) v = 20; else if (v === 9 && cut) v = 8; }   /* 져 → 지, 왔 → 오 */
      if (co0 === 20 && l === 11 && (v === 0 || v === 4) && w.length > 1) w = w.slice(0, -1);   /* 먹었 → 먹 */
      else w = w.slice(0, -1) + String.fromCharCode(0xac00 + l * 588 + v * 28 + co);
    }
    return ROOT[w] || w;
  }
  function canon(w) {
    var o = '';
    for (var i = 0; i < w.length; i++) {
      var c = w.charCodeAt(i) - 0xac00;
      if (c < 0 || c >= 11172) { o += w[i]; continue; }
      var l = Math.floor(c / 588), v = Math.floor(c / 28) % 21, t = c % 28;
      v = { 5: 1, 7: 3, 10: 11, 15: 11 }[v] || v;                                  /* ㅔ=ㅐ, ㅖ=ㅒ, ㅙ=ㅞ=ㅚ */
      t = { 22: 19, 23: 19, 25: 19, 20: 19, 2: 1, 24: 1, 26: 17, 6: 4, 5: 4 }[t] || t;   /* ㅈㅊㅌㅆ=ㅅ, ㄲㅋ=ㄱ, ㅍ=ㅂ, ㄶㄵ=ㄴ */
      o += String.fromCharCode(0xac00 + l * 588 + v * 28 + t);
    }
    return o;
  }
  function words(s) { return String(s || '').toLowerCase().replace(/고\s*있(는|던|었던)/g, '는').replace(/([어아여려]) (버[리린렸])/g, '$1$2').replace(/불(나|난|났)/g, '불 $1').split(/[\s·,/()~.!?'"‘’]+/).map(function (w) { return w.replace(/꿈(을|이|은|에|에서|에서는)?$/, ''); }).filter(Boolean); }
  function prep() {
    TOKS = {}; NOUN = {}; CANON = {};
    index.forEach(function (it) { if (!it.l) words(it.t).concat(words(String(it.k).split(' ')[0])).forEach(function (w) { if (!/[는은던]$/.test(w)) { NOUN[w] = 1; KEEP[w] = 1; } }); });
    Object.keys(SYN).concat(Object.keys(ALT)).forEach(function (w) { if (w.length > 1 && !/[하리시]$/.test(w)) { NOUN[w] = 1; } });
    delete NOUN['총맞'];
    '흰 하얀 하얗 검은 검정 까만 빨간 붉은 노란 누런 파란 초록 분홍 흰색 하얀색 검은색 빨간색 노란색 파란색'.split(' ').forEach(function (w) { delete NOUN[w]; delete KEEP[w]; });   /* 색 이름은 이름씨로 보지 않는다 */
    '머리 구두 운동화 고기 사과 복숭아 사람 남자 여자 문 현관문 신발 번호 음식 과일 엄마 아빠 할머니 할아버지 동생 언니 오빠 누나 물 불 집 차 손 발 옷 밥 침대 천장 지붕 바다 하늘 숫자 이빨 앞니 아랫니 교통사고 사고 선물 시체 아들 딸 남편 아내 친구 이 전남친 전여친'.split(' ').forEach(function (w) { NOUN[w] = 1; });
    Object.keys(NOUN).forEach(function (w) { KEEP[w] = 1; });
    var par = {}, pt = {};
    PRE = index.map(function (it) {
      var t = {}, k = {}; words(it.t).forEach(function (w) { t[root(w)] = 1; }); words(it.k).forEach(function (w) { k[root(w)] = 1; });
      Object.keys(t).concat(Object.keys(k)).forEach(function (w) { TOKS[w] = 1; });
      if (!it.l) { par = k; pt = t; }   /* 색인은 상징 바로 뒤에 그 장면들이 온다 */
      return { it: it, t: t, k: k, pk: par, pt: pt, nt: norm(it.t), nk: norm(it.k), n: Object.keys(t).filter(function (w) { return !SKIP[w]; }).length };
    });
    Object.keys(TOKS).concat(Object.keys(NOUN)).forEach(function (w) { var c = canon(w); if (!CANON[c]) CANON[c] = w; });
  }
  function cut(w, out) {
    if (w === '안' || w === '못') { out.push('-'); return out; }   /* 붙여 쓴 말 끊기 — '고기굽는' → 고기·굽 */
    var r = root(w);
    if (TOKS[r] || NOUN[r] || SKIP[r]) { out.push(r); return out; }
    for (var n = Math.min(6, w.length - 1); n > 0; n--) {
      var h = w.slice(0, n);
      if (!NOUN[h] && !(n > 1 && KEEP[h])) continue;
      out.push(h);
      var rest = w.slice(n), b = rest.replace(/^(에게|한테|이랑|에서|으로|이|가|을|를|은|는|과|와|랑|에|도|의)(?=.)/, '');
      if (b !== rest && !TOKS[root(b)] && TOKS[root(rest)]) b = rest;
      if (b.length === 1 && /[이가을를은는과와랑에도의]/.test(b)) return out;
      return cut(b, out);
    }
    if (/^[안못]./.test(w) && TOKS[root(w.slice(1))]) { out.push('-', root(w.slice(1))); return out; }
    for (n = 1; n < w.length; n++) if (NOUN[w.slice(n)] && TOKS[root(w.slice(0, n))]) { out.push(root(w.slice(0, n)), w.slice(n)); return out; }   /* '큰뱀·하얀뱀' */
    out.push(CANON[canon(r)] || r);
    return out;
  }
  function sceneHits(qs) {
    if (String(qs).length > 60) return { q: qs, hits: [], alt: '' };
    if (!PRE) prep();
    var fixed = fixq(qs), ts = [], sw = false;
    words(fixed).forEach(function (w) { var a = cut(w, []); if (a.length === 1 && a[0] !== '-' && a[0] !== root(w)) sw = true; ts = ts.concat(a); });
    var res = { q: sw ? ts.join(' ') : fixed, hits: [], alt: '' };
    ts = ts.filter(function (w, i) { return w && ts.indexOf(w) === i; });
    if (ts.indexOf('오줌') >= 0 || ts.indexOf('소변') >= 0) ts = ts.map(function (w) { return w === '싸' || w === '보' ? '누' : w; });
    var need = ts.filter(function (w) { return !SKIP[w] && w !== '-'; });
    var neg = ts.indexOf('-') >= 0 || /않|못하/.test(fixed);
    if (need.length === 1 && !neg) res.one = need[0];
    if (need.length === 1 && ts.length > 1) res.alt = need[0];   /* '똥꾸는꿈·뱀나왔어요' */
    if (need.length < 2) return res;
    var run = function (miss) { PRE.forEach(function (p) {
      var sc = 0, got = 0, left = miss, all = !miss;
      for (var i = 0; i < need.length; i++) {
        var w = need[i], best = 0, f = [[w, 1]].concat((ALT[w] || []).map(function (x) { return [x, 0.8]; }), SYN[w] ? [[SYN[w], 0.75]] : []);
        f.forEach(function (x) {
          var y = x[0], v = p.t[y] ? 3 : y.length > 1 && p.nt.indexOf(y) >= 0 ? 2.4 : p.k[y] && !(p.it.l && p.pt[y]) ? 2 : y.length > 1 && p.nk.indexOf(y) >= 0 ? 1.7 : p.pk[y] ? 0.8 : 0;
          if (v * x[1] > best) best = v * x[1];
        });
        if (!best) { if (left-- > 0 && !(i === 0 && NOUN[w])) { sc -= 1; continue; } return; }
        if (best >= 1.5) got++; else all = false;
        sc += best;
      }
      if (got < 2) return;
      var tn = /않|못|안 |없/.test(p.it.t);
      if (neg !== tn) sc -= p.it.l ? 2 : 0;
      sc -= Math.max(0, p.n - need.length) * 0.25;
      res.hits.push({ it: p.it, s: sc + (p.it.l ? 0.2 : miss), full: all && (!p.it.l || neg === tn) });
    }); };
    run(0);
    if (!res.hits.length && need.length > 2) run(1);   /* 셋 넘게 쳤는데 다 맞는 게 없으면 하나는 빼고 */
    res.hits.sort(function (a, b) { return b.s - a.s; });
        return res;
  }
  window.kkumFind = function (qs) { return load().then(function () { if (!norm(qs)) return []; var h = find(qs), r = h.map(function (x) { return x.it; }); r.sure = h.sure; return r; }); };   /* /mix/ 의 찾아서 넣기 */
  Array.prototype.forEach.call(forms, function (form) {
    var input = form.querySelector('input'), box = form.querySelector('.res'), timer = null;
    if (!input || !box) return;
    function render(qs, ask) {
      if (!norm(qs)) { box.hidden = true; box.innerHTML = ''; return []; }
      var hits = find(qs);
      box.innerHTML = hits.length
        ? (ask && !hits.sure ? '<p class="res-ask" role="status">꼭 맞는 말은 못 찾았어요. 이 중에 있나요?</p>' : '') + hits.map(function (h) { return '<a href="' + h.it.u + '"><span>' + esc(h.it.t) + '</span>' + (h.it.l ? '<span class="luck ' + h.it.l + '">' + LUCK[h.it.l] + '</span>' : '<small>전체 풀이</small>') + '</a>'; }).join('')
        : '<div class="none">아직 없는 꿈이에요. 비슷한 말로 다시 찾아보세요. 예: 뱀, 이빨, 돈, 죽음</div>';
      box.hidden = false;
      return hits;
    }
    form._render = render;
    input.addEventListener('focus', function () { load(); document.body.classList.add('typing'); });
    input.addEventListener('blur', function () { document.body.classList.remove('typing'); });
    input.addEventListener('input', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { load().then(function () { render(input.value); }); }, 80);
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(timer);
      load().then(function () {
        var hits = render(input.value, true);
        if (hits.length && hits.sure) location.href = hits[0].it.u;
        else if (hits.length) input.blur();   /* 글자판을 내려 목록이 보이게 */
      });
    });
    document.addEventListener('click', function (e) { if (!form.contains(e.target)) box.hidden = true; });
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.hidden = true; });
  });
  /* /?q=뱀 으로 들어온 경우 — 큰 검색창에 채운다 */
  try {
    var m = location.search.match(/[?&]q=([^&]+)/), f = document.querySelector('form.search.big') || forms[0];
    if (m && f && f._render) { var inp = f.querySelector('input'); inp.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); load().then(function () { f._render(inp.value); inp.focus(); }); }
  } catch (err) { /* 무시 */ }
  /* 메뉴 — 바깥을 누르거나 Esc 로 닫기 */
  var menu = document.querySelector('details.menu');
  if (menu) {
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); } });
  }
  /* 2026-12-13 상징 페이지 길흉 거르기 탭 */
  var ft = document.querySelector('.ftabs');
  if (ft) {
    var lis = document.querySelectorAll('.vlist li[data-luck]');
    ft.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-f]');
      if (!b || b.disabled) return;
      var f = b.getAttribute('data-f');
      Array.prototype.forEach.call(ft.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      Array.prototype.forEach.call(lis, function (li) { li.hidden = f !== 'all' && li.getAttribute('data-luck') !== f; });
    });
  }
  /* 상황 페이지 '이 꿈의 뜻' — 처음엔 몇 줄만, '더 읽기'로 펼친다(글은 HTML에 그대로) */
  var fold = document.querySelector('.fold-txt');
  if (fold && fold.scrollHeight > 260) {
    fold.classList.add('folded');
    var mb = document.createElement('button');
    mb.type = 'button'; mb.className = 'fold-more'; mb.textContent = '더 읽기 ⌄';
    mb.addEventListener('click', function () { fold.classList.remove('folded'); mb.remove(); });
    fold.parentNode.insertBefore(mb, fold.nextSibling);
  }
  /* 장면 목록 — 하나를 펼치면 나머지는 닫는다 */
  Array.prototype.forEach.call(document.querySelectorAll('.acc'), function (acc) {
    acc.addEventListener('toggle', function (e) {
      if (!e.target.open) return;
      Array.prototype.forEach.call(acc.querySelectorAll('details[open]'), function (d) { if (d !== e.target) d.open = false; });
    }, true);
  });
})();

/* 2026-12-13 다시 오게 — ① 꿈 기록장: '이 꿈 기록해 두기' → 이 기기 localStorage(kkumcheop.journal.v1), /journal/ 에서 날짜별로.
 * ② '이 꿈 꾼 오늘, 내 운세는?': 생일을 받아 사주첩 첫 화면 '#go=today&b=…' 로 보낸다. # 뒤는 서버로 가지 않고,
 *    사주첩(app.js)이 읽자마자 주소에서 지운다. 생일은 다음에 다시 쓰도록 이 기기(kkumcheop.birth.v1)에만 둔다. */
(function () {
  'use strict';
  var KEY = 'kkumcheop.journal.v1', BKEY = 'kkumcheop.birth.v1';
  var LUCK = { good: '길몽', bad: '흉몽', mixed: '반반' };
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function ev(name, p) { try { if (window.gtag) window.gtag('event', name, p || {}); } catch (e) { /* 무시 */ } }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var TODAY = ymd(new Date());
  function load() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function save(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(0, 500))); return true; } catch (e) { return false; } }
  function dlabel(s) { var p = s.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return (+p[1]) + '월 ' + (+p[2]) + '일 (' + WD[d.getDay()] + ')' + (s === TODAY ? ' · 오늘' : ''); }

  /* ① 기록 버튼 */
  Array.prototype.forEach.call(document.querySelectorAll('.dj'), function (box) {
    var btn = box.querySelector('.dj-btn'), link = box.querySelector('.dj-link'), u = box.getAttribute('data-u');
    function paint() {
      var a = load(), done = a.some(function (x) { return x.u === u && x.d === TODAY; });
      btn.classList.toggle('on', done);
      btn.querySelector('span').textContent = done ? '오늘 꾼 꿈으로 기록했어요' : '이 꿈 기록해 두기';
      link.textContent = a.length ? '내 꿈 기록 ' + a.length + '개 →' : '내 꿈 기록';
    }
    btn.addEventListener('click', function () {
      var a = load();
      if (a.some(function (x) { return x.u === u && x.d === TODAY; })) { location.href = '/journal/'; return; }
      a.unshift({ u: u, t: box.getAttribute('data-t'), s: box.getAttribute('data-s'), l: box.getAttribute('data-l') || '', d: TODAY, ts: Date.now(), memo: '' });
      if (!save(a)) { btn.querySelector('span').textContent = '이 브라우저는 기록을 저장할 수 없어요'; return; }
      ev('dream_journal_add', { luck: box.getAttribute('data-l') || 'symbol', n: a.length });
      paint();
    });
    paint();
    box.hidden = false;
  });

  /* 첫 화면 — 기록이 있으면 검색창 아래 한 줄 */
  var home = document.querySelector('.dj-home');
  if (home) {
    var a0 = load();
    if (a0.length) {
      var last = a0[0], p = last.d.split('-');
      home.innerHTML = '<b>내 꿈 기록 ' + a0.length + '개</b><span>' + (last.d === TODAY ? '오늘 ' + esc(last.t) + ' 기록함' : '마지막 ' + (+p[1]) + '/' + (+p[2]) + ' ' + esc(last.t) + ' · 오늘 꿈도 기록해 보세요') + '</span><i aria-hidden="true">→</i>';
      home.hidden = false;
      home.addEventListener('click', function () { ev('dream_journal_home'); });
    }
  }

  /* /journal/ */
  var listEl = document.getElementById('dj-list');
  if (listEl) {
    var sumEl = document.getElementById('dj-sum'), emptyEl = document.getElementById('dj-empty');
    var render = function () {
      var a = load();
      emptyEl.hidden = a.length > 0; sumEl.hidden = !a.length;
      if (!a.length) { listEl.innerHTML = ''; return; }
      /* 2026-12-14 이달의 꿈 리포트 — 길몽·흉몽 비율 막대, 많이 꾼 꿈 3개, 지난달과 비교, 한 줄 풀이 */
      var ym = TODAY.slice(0, 7), pd = new Date(+ym.slice(0, 4), +ym.slice(5) - 2, 1), pym = pd.getFullYear() + '-' + pad(pd.getMonth() + 1);
      var mon = a.filter(function (x) { return x.d.slice(0, 7) === ym; }), prev = a.filter(function (x) { return x.d.slice(0, 7) === pym; });
      var showM = mon.length ? mon : prev, showYm = mon.length ? ym : pym;
      var c = { good: 0, bad: 0, mixed: 0, none: 0 }; showM.forEach(function (x) { c[c[x.l] != null ? x.l : 'none']++; });
      var bySym = {}; a.forEach(function (x) { bySym[x.s] = (bySym[x.s] || 0) + 1; });
      var top = Object.keys(bySym).sort(function (x, y) { return bySym[y] - bySym[x]; })[0];
      var mSym = {}, mUrl = {}; showM.forEach(function (x) { mSym[x.s] = (mSym[x.s] || 0) + 1; if (!mUrl[x.s]) mUrl[x.s] = x.u.split('/').slice(0, 3).join('/') + '/'; });
      var top3 = Object.keys(mSym).sort(function (x, y) { return mSym[y] - mSym[x]; }).slice(0, 3);
      var days = {}; a.forEach(function (x) { days[x.d] = 1; });
      var mdays = {}; showM.forEach(function (x) { mdays[x.d] = 1; });
      var n = showM.length, judged = c.good + c.bad + c.mixed;
      var pct = function (k) { return judged ? Math.round(c[k] / judged * 100) : 0; };
      var line = !judged ? '' : c.good / judged >= 0.6 ? '좋은 꿈이 많은 달이에요. 미뤄 둔 일을 시작해 보기 좋은 흐름으로 읽어요.'
        : c.bad / judged >= 0.5 ? '조심하라는 꿈이 많았어요. 흉몽은 대개 쌓인 불안을 털어 내는 꿈이라, 잠깐 쉬어 가라는 신호로 읽어요.'
        : '길몽과 흉몽이 고루 섞인 달이에요. 마음속 일들이 하나씩 정리되는 중이라는 뜻으로 읽어요.';
      var cmp = mon.length && prev.length ? ' · 지난달 ' + prev.length + '개' : '';
      var rpt = '<div class="dj-rpt"><p class="dj-rpt-h"><b>' + (+showYm.slice(5)) + '월 꿈 리포트</b>' + (mon.length ? '' : '<small>이번 달 기록이 아직 없어 지난달을 보여 드려요</small>') + '</p>' +
        '<div class="dj-rpt-n"><span><b>' + n + '</b>개 기록</span><span><b>' + Object.keys(mdays).length + '</b>일</span><span class="dj-rpt-all">전체 ' + a.length + '개 · ' + Object.keys(days).length + '일' + cmp + '</span></div>' +
        (judged ? '<div class="dj-bar" role="img" aria-label="길몽 ' + pct('good') + '%, 반반 ' + pct('mixed') + '%, 흉몽 ' + pct('bad') + '%"><i class="g" style="width:' + pct('good') + '%"></i><i class="m" style="width:' + pct('mixed') + '%"></i><i class="b" style="width:' + pct('bad') + '%"></i></div>' +
          '<p class="dj-legend"><span class="g">길몽 ' + c.good + '</span><span class="m">반반 ' + c.mixed + '</span><span class="b">흉몽 ' + c.bad + '</span></p>' : '') +
        (top3.length ? '<p class="dj-top3"><b>많이 꾼 꿈</b>' + top3.map(function (k, i) { return '<a href="' + esc(mUrl[k]) + '">' + (i + 1) + '. ' + esc(k) + ' <small>' + mSym[k] + '번</small></a>'; }).join('') + '</p>' : '') +
        (line ? '<p class="dj-rpt-line">' + line + '</p>' : '') + '</div>';
      sumEl.innerHTML = rpt +
        (bySym[top] >= 2 ? '<p class="dj-rep">' + esc(top) + ' 꿈을 ' + bySym[top] + '번 꿨어요. 같은 꿈이 반복되면 마음이 아직 붙들고 있는 일이 있다는 신호로 읽어요.</p>' : '');
      if (!render.seen) { render.seen = 1; ev('dream_report_view', { n: n, month: mon.length ? 'cur' : 'prev' }); }
      var html = '', cur = '';
      a.forEach(function (x, i) {
        if (x.d !== cur) { if (cur) html += '</ul>'; cur = x.d; html += '<h2 class="dj-day">' + dlabel(x.d) + '</h2><ul class="dj-ul">'; }
        html += '<li><div class="dj-top">' + (x.l ? '<span class="luck ' + x.l + '">' + LUCK[x.l] + '</span>' : '<span class="luck none">꿈</span>') +
          '<a href="' + esc(x.u) + '">' + esc(x.t) + '</a><button type="button" class="dj-del" data-i="' + i + '" aria-label="이 기록 지우기">×</button></div>' +
          '<input class="dj-memo" data-i="' + i + '" maxlength="80" placeholder="한 줄 메모 (선택) — 예: 누런 뱀, 집 안" value="' + esc(x.memo) + '"></li>';
      });
      listEl.innerHTML = html + '</ul>';
    };
    listEl.addEventListener('click', function (e) {
      var b = e.target.closest('.dj-del'); if (!b) return;
      var a = load(), i = +b.getAttribute('data-i');
      if (!a[i] || !confirm('‘' + a[i].t + '’ 기록을 지울까요?')) return;
      a.splice(i, 1); save(a); render();
    });
    listEl.addEventListener('change', function (e) {
      if (!e.target.classList.contains('dj-memo')) return;
      var a = load(), i = +e.target.getAttribute('data-i');
      if (a[i]) { a[i].memo = e.target.value.slice(0, 80); save(a); }
    });
    render();
    ev('dream_journal_view', { n: load().length });
  }

  /* ② 이 꿈 꾼 오늘, 내 운세는? */
  var TIMES = [['', '시간 모름'], ['0030', '자시 23:30~01:29'], ['0230', '축시 01:30~03:29'], ['0430', '인시 03:30~05:29'],
    ['0630', '묘시 05:30~07:29'], ['0830', '진시 07:30~09:29'], ['1030', '사시 09:30~11:29'], ['1230', '오시 11:30~13:29'],
    ['1430', '미시 13:30~15:29'], ['1630', '신시 15:30~17:29'], ['1830', '유시 17:30~19:29'], ['2030', '술시 19:30~21:29'], ['2230', '해시 21:30~23:29']];
  function opts(sel, list, val) { sel.innerHTML = list.map(function (o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join(''); }
  function range(a, b, suf, desc) { var o = []; for (var i = a; i <= b; i++) o.push([i, i + suf]); return desc ? o.reverse() : o; }
  var saved = null; try { saved = JSON.parse(localStorage.getItem(BKEY) || 'null'); } catch (e) { /* 무시 */ }
  var thisYear = new Date().getFullYear();
  Array.prototype.forEach.call(document.querySelectorAll('.sjb'), function (box) {
    var f = box.querySelector('form'), b = saved || {};
    opts(f.elements.y, range(1930, thisYear, '년', true), b.y || 1990);
    opts(f.elements.m, range(1, 12, '월'), b.m || 1);
    opts(f.elements.d, range(1, 31, '일'), b.d || 1);
    opts(f.elements.t, TIMES, b.t || '');
    if (b.c === 'l') f.querySelector('[name=c][value=l]').checked = true;
    if (b.g === 'M') f.querySelector('[name=g][value=M]').checked = true;
    /* 2026-12-20 버튼 둘 — 오늘 운세(#go=today) · 사주 풀이(#go=result, 사주첩 결과 화면으로 바로) */
    var goTo = 'today', btn = f.querySelector('.sjb-btn');
    Array.prototype.forEach.call(f.querySelectorAll('.sjb-btn'), function (x) { x.addEventListener('click', function () { goTo = x.getAttribute('data-go') || 'today'; btn = x; }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var label = btn.textContent;
      var y = +f.elements.y.value, m = +f.elements.m.value, d = +f.elements.d.value, t = f.elements.t.value;
      var c = f.querySelector('[name=c]:checked').value, g = f.querySelector('[name=g]:checked').value;
      if (c === 's') { var dt = new Date(y, m - 1, d); if (dt.getMonth() !== m - 1) { btn.textContent = m + '월에는 ' + d + '일이 없어요'; setTimeout(function () { btn.textContent = label; }, 1800); return; } }
      else if (d > 30) { btn.textContent = '음력은 30일까지예요'; setTimeout(function () { btn.textContent = label; }, 1800); return; }
      try { localStorage.setItem(BKEY, JSON.stringify({ y: y, m: m, d: d, t: t, c: c, g: g })); } catch (err) { /* 무시 */ }
      var url = 'https://sajucheop.com/#go=' + goTo + '&b=' + y + pad(m) + pad(d) + '&c=' + c + '&g=' + g + (t ? '&t=' + t : '') + '&from=dream';
      var went = false, go = function () { if (!went) { went = true; location.href = url; } };
      btn.disabled = true; btn.textContent = '사주첩으로 가는 중…';
      try { if (window.gtag) { window.gtag('event', 'saju_bridge', { page: location.pathname, go: goTo, event_callback: go }); setTimeout(go, 700); } else go(); } catch (err) { go(); }
    });
    box.hidden = false;
  });
})();

/* 2026-12-13 ① 해몽 보내기: 휴대폰 공유 창(카톡·문자 등, navigator.share). 공유 창이 없는 브라우저는 링크 복사.
 *   보내는 주소에 ?utm_source=share 를 붙여, 받은 사람이 얼마나 들어오는지 GA4에서 본다.
 * ② 검색어 기록: 검색창에 친 말을 GA4 'search'(search_term, hits)로, 맞는 꿈이 없으면 'search_miss'도 함께.
 *   치는 중간 글자는 빼려고 2초 멈췄을 때·찾기를 눌렀을 때·결과를 눌렀을 때만, 한 페이지에서 같은 말은 한 번. */
(function () {
  'use strict';
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'share-toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }
  Array.prototype.forEach.call(document.querySelectorAll('.dj-share'), function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.dj'), t = box.getAttribute('data-t') || document.title;
      var url = location.origin + box.getAttribute('data-u') + '?utm_source=share&utm_medium=web';
      var d = document.querySelector('meta[name="description"]'), text = t + ' — ' + ((d && d.content) || '').slice(0, 70);
      if (navigator.share) {
        navigator.share({ title: t + ' | 꿈첩', text: text, url: url }).then(function () { ev('share', { method: 'sheet', content_type: 'dream', item_id: box.getAttribute('data-u') }); }).catch(function () { /* 닫음 */ });
        return;
      }
      var done = function () { toast('링크를 복사했어요. 카톡이나 문자에 붙여 넣어 보내세요.'); ev('share', { method: 'copy', content_type: 'dream', item_id: box.getAttribute('data-u') }); };
      var ask = function () { window.prompt('이 링크를 복사해 보내세요', url); ev('share', { method: 'prompt', content_type: 'dream', item_id: box.getAttribute('data-u') }); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text + '\n' + url).then(done, ask);
      else ask();
    });
  });
  /* 2026-12-26 해몽을 그림 한 장으로 — 이 기기 안에서 그린다. 누를 때만 그리고 광고·추적은 없다 */
  var LUCK = { good: ['길몽', '#1F6B45', '#E4F1E8'], bad: ['조심할 꿈', '#A3302A', '#F8E6E3'], mixed: ['장면 따라 달라요', '#7A5A12', '#F6EDD6'] };
  function lines(x, t, w, max) {
    var out = [], cur = '';
    t.split(' ').forEach(function (word) {
      if (cur && x.measureText(cur + ' ' + word).width > w) { out.push(cur); cur = word; } else cur = cur ? cur + ' ' + word : word;
    });
    if (cur) out.push(cur);
    if (out.length > max) { out = out.slice(0, max); out[max - 1] = out[max - 1].replace(/[.,]?$/, '…'); }
    return out;
  }
  function drawCard(t, l, body) {
    var S = 1080, c = document.createElement('canvas'), x, L = LUCK[l] || LUCK.mixed; c.width = c.height = S; x = c.getContext('2d');
    var serif = '"Noto Serif KR", "Nanum Myeongjo", serif', sans = '"Noto Sans KR", "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';
    x.fillStyle = '#FBF7EF'; x.fillRect(0, 0, S, S); x.strokeStyle = '#D9CDB8'; x.lineWidth = 3; x.strokeRect(48, 48, S - 96, S - 96);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '700 78px ' + serif; var T = lines(x, t, S - 220, 3);
    x.font = '500 44px ' + sans; var B = lines(x, body, S - 240, 6);
    var y = Math.max(110, (S - 60 - (76 + 102 + T.length * 104 + 24 + B.length * 68)) / 2);   /* 글 길이에 맞춰 가운데 */
    x.font = '700 40px ' + sans; var bw = x.measureText(L[0]).width + 72;
    x.fillStyle = L[2]; x.fillRect((S - bw) / 2, y, bw, 76); x.fillStyle = L[1]; x.fillText(L[0], S / 2, y + 40); y += 178;
    x.fillStyle = '#1F1A14'; x.font = '700 78px ' + serif;
    T.forEach(function (s) { x.fillText(s, S / 2, y); y += 104; });
    x.fillStyle = '#4A4238'; x.font = '500 44px ' + sans; y += 24;
    B.forEach(function (s) { x.fillText(s, S / 2, y); y += 68; });
    x.fillStyle = '#8A7E6C'; x.font = '500 32px ' + sans; x.fillText('꿈첩 · dream.sajucheop.com', S / 2, S - 104);
    return c;
  }
  Array.prototype.forEach.call(document.querySelectorAll('.dj-card'), function (b) {
    b.addEventListener('click', function () {
      var box = b.closest('.dj'), old = box.nextElementSibling;
      if (old && old.className === 'dj-pic') { old.remove(); return; }
      var t = box.getAttribute('data-t') || '', u = box.getAttribute('data-u'), d = document.querySelector('meta[name="description"]');
      var body = ((d && d.content) || '').replace(/^[^.]*\.\s*/, '');
      var go = function () {
        var c = drawCard(t, box.getAttribute('data-l'), body), pic = document.createElement('div'), img = new Image(), row = document.createElement('p'), a = document.createElement('a'), name = t.replace(/[\\/:*?"<>|]/g, '') + '.png';
        pic.className = 'dj-pic'; img.src = c.toDataURL('image/png'); img.alt = t + ' 해몽 그림'; img.width = img.height = 1080;
        a.href = img.src; a.download = name; a.textContent = '저장'; row.appendChild(a);
        a.addEventListener('click', function () { ev('card_save', { item_id: u }); });
        c.toBlob(function (bl) {
          var f = null; try { f = bl && new File([bl], name, { type: 'image/png' }); } catch (e) { /* 옛 브라우저 */ }
          if (!f || !navigator.canShare || !navigator.canShare({ files: [f] })) return;
          var s = document.createElement('button'); s.type = 'button'; s.textContent = '그림 보내기'; row.appendChild(s);
          s.addEventListener('click', function () { navigator.share({ files: [f], title: t }).then(function () { ev('card_share', { item_id: u }); }).catch(function () { /* 닫음 */ }); });
        }, 'image/png');
        pic.appendChild(img); pic.appendChild(row); box.parentNode.insertBefore(pic, box.nextSibling);
        ev('card_make', { item_id: u });
      };
      if (document.fonts && document.fonts.load) Promise.all([document.fonts.load('700 78px "Noto Serif KR"', t), document.fonts.load('500 44px "Noto Sans KR"', body)]).then(go, go); else go();
    });
  });
  var sent = {};
  Array.prototype.forEach.call(document.querySelectorAll('form.search'), function (form) {
    var input = form.querySelector('input'), box = form.querySelector('.res'), timer = null;
    if (!input || !box) return;
    function log(how) {
      var q = String(input.value || '').trim().replace(/\s+/g, ' ').slice(0, 40);
      if (!q || sent[q]) return;
      sent[q] = 1;
      var hits = box.querySelectorAll('a').length;
      ev('search', { search_term: q, hits: hits, how: how });
      if (!hits) ev('search_miss', { search_term: q });
    }
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(function () { log('pause'); }, 2000); });
    form.addEventListener('submit', function () { clearTimeout(timer); log('submit'); });
    box.addEventListener('click', function (e) { if (e.target.closest('a')) { clearTimeout(timer); log('pick'); } });
  });
})();

/* 2026-12-13 아침 빠른 찾기 · 또 꾼 꿈
 * ① 첫 화면을 아침 5~10시에 열면 인사말로 바꾼다(꿈첩은 6~9시에 가장 많이 온다). 글 자체는 HTML 그대로라 검색엔진에는 그대로 보인다.
 * ② 꿈 기록장(kkumcheop.journal.v1)에 같은 상징이 있으면 '이 꿈, ○월 ○일에도 기록했어요'를 기록 버튼 아래에. */
(function () {
  'use strict';
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  var h = new Date().getHours();
  var h1 = document.querySelector('body.home .hero h1');
  if (h1 && h >= 5 && h < 10) {
    h1.innerHTML = '좋은 아침이에요.<br> 어젯밤 무슨 꿈을 꾸셨나요?';
    var hot = document.querySelector('.hot-h');
    if (hot) hot.textContent = '아침에 많이 찾는 꿈';
    ev('morning_home', { hour: h });
  }
  var box = document.querySelector('.dj');
  if (!box) return;
  var list = [];
  try { list = JSON.parse(localStorage.getItem('kkumcheop.journal.v1') || '[]') || []; } catch (e) { list = []; }
  var sym = box.getAttribute('data-s'), now = new Date();
  var today = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
  var same = list.filter(function (x) { return x && x.s === sym && x.d && x.d !== today; });
  if (!same.length) return;
  var last = same[0].d.split('-');
  var p = document.createElement('p');
  p.className = 'dj-again';
  p.innerHTML = '🌙 ' + sym + ' 꿈, <b>' + (+last[1]) + '월 ' + (+last[2]) + '일</b>에도 기록했어요' + (same.length >= 2 ? ' · 지금까지 ' + same.length + '번' : '') + '. <a href="/journal/">내 꿈 기록 보기 →</a>';
  box.parentNode.insertBefore(p, box.nextSibling);
  ev('dream_again', { n: same.length });
})();

/* 2027-01-02 '오늘 꾼 꿈이라면' — 날이 바뀌었는데 아직 새로 빌드되지 않은 새벽에는 <template> 에 넣어 둔 다음 날 글로 바꾼다 (한국 시각) */
(function () {
  'use strict';
  var kst = new Date(Date.now() + 324e5).toISOString().slice(0, 10);
  [].forEach.call(document.querySelectorAll('[data-next]'), function (el) {
    var t = el.querySelector('template');
    if (t && el.getAttribute('data-next') === kst) el.innerHTML = t.innerHTML;
  });
})();
