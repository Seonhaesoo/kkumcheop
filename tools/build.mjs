/* 꿈첩 정적 사이트 생성기
 *  /d/{symbol}/            상징 페이지 (개요·상황별 요약·태몽·오늘의 일진)
 *  /d/{symbol}/{variant}/  상황 페이지 (본문·조언·형제 상황)
 *  /c/{cat}/               분류 페이지
 *  /gilmong/ /hyungmong/ /taemong/  모음 페이지
 *  /mix/                   꿈 합쳐 보기 — 두세 가지를 골라 함께 (mix.json · src/js/mix.js)
 *  index.json              검색 색인
 * 사용: node tools/build.mjs */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { DREAMS, CATS } from '../data/dreams/index.mjs';
import { EXTRA_VARIANTS_C } from '../data/dreams/extra-1226.mjs';
import { EXTRA_VARIANTS_D } from '../data/dreams/extra-1226b.mjs';
import { EXTRA_VARIANTS_E } from '../data/dreams/extra-1227.mjs';
import { EXTRA_VARIANTS_F } from '../data/dreams/extra-1227b.mjs';
import { coupangBox, hasCoupang, dynBanner, AD_TURN } from '../data/coupang.mjs';
import { DEEP, SYMDEEP, SITDEEP, DEEP_DATE } from '../data/deep.mjs';
import { ASK } from '../data/ask.mjs';
import { TAEMONG, TM_GROUPS, tmUrl } from '../data/taemong/index.mjs';
import { SITDEEP_1227 } from '../data/sitdeep-1227.mjs';
import { SYMDEEP_1227 } from '../data/symdeep-1227.mjs';
import { SYMDEEP_1227B } from '../data/symdeep-1227b.mjs';
import { ICONS, variantPic, heroPic, iconSvg } from './pics.mjs';
import { CORE, PICKS } from '../data/mix.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'dist');
const SRC = path.join(ROOT, 'src');
const SITE = 'https://dream.sajucheop.com';
const SAJU = 'https://sajucheop.com';
const SAENGIL = 'https://saengil.sajucheop.com';
const TAROT = 'https://tarot.sajucheop.com';

/* ---------- 엔진 (오늘의 일진) ---------- */
const w = {};
const ctx = { window: w, self: w, globalThis: w, console, Date, Math, JSON };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'engine/manseryeok.js'), 'utf8'), ctx, { filename: 'manseryeok.js' });
const M = w.Manseryeok;
const t = new Date(Date.now() + 9 * 3600e3);
const today = { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
const pad = (n) => String(n).padStart(2, '0');
const BUILD_ISO = `${today.y}-${pad(today.m)}-${pad(today.d)}`;
const CONTENT_DATE = '2026-10-03';   /* 해몽 글을 마지막으로 고친 날 — 사이트맵 lastmod·Article 날짜. 글을 고칠 때만 바꾼다(매 빌드 날짜로 두면 구글이 lastmod 를 믿지 않는다) */
const FIRST_PUBLISHED = '2026-09-03';   /* 꿈첩을 처음 올린 무렵 */
const tp = M.dayPillarOf(today.y, today.m, today.d);
const tg = M.ganjiName(tp.stem, tp.branch);
const tel = M.STEMS[tp.stem].el;
const WD = ['일요일', '월요일', '화요일', '수요일', '목요일', '금요일', '토요일'];
const wd = WD[new Date(Date.UTC(today.y, today.m - 1, today.d)).getUTCDay()];
const TODAY_LINE = {
  '목': '목(木), 나무 기운의 날입니다. 꿈에 새싹이나 나무, 처음 보는 사람이 나왔으면 조금 더 반갑게 여기셔도 됩니다.',
  '화': '화(火), 불 기운의 날입니다. 꿈에서 크게 화를 냈거나 남들 앞에 섰다면 그 장면부터 찾아보세요.',
  '토': '토(土), 흙 기운의 날입니다. 집이나 돈, 식구가 나온 꿈을 다른 날보다 눈여겨봅니다.',
  '금': '금(金), 쇠 기운의 날입니다. 헤어지거나 자르거나 버리는 장면이 있었는지 떠올려 보세요.',
  '수': '수(水), 물 기운의 날입니다. 물이나 비, 우는 꿈을 꾸셨다면 물이 맑았는지부터 떠올려 보세요.'
};
/* 매일 01:30 에 걸어 둔 빌드가 아침 7시쯤에야 도는 날이 많다 — 새벽에 꿈을 찾는 사람에게 어제 날짜가 '오늘'로 보이지 않게,
 * 다음 날 글을 <template> 에 같이 넣어 두고 날이 바뀌면 src/js/app.js 가 바꿔 끼운다 (2027-01-02) */
const dayInfo = (add) => {
  const x = new Date(Date.UTC(today.y, today.m - 1, today.d + add));
  const o = { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate(), wd: WD[x.getUTCDay()], iso: x.toISOString().slice(0, 10) };
  const p = M.dayPillarOf(o.y, o.m, o.d);
  return { ...o, g: M.ganjiName(p.stem, p.branch), line: TODAY_LINE[M.STEMS[p.stem].el] };
};
const DAY0 = dayInfo(0), DAY1 = dayInfo(1);
const homeDay = (o) => `<p class="ta-h">오늘 꾼 꿈이라면</p><p class="ta-date">${o.m}월 ${o.d}일 ${o.wd} · ${o.g.kor}(${o.g.han})일</p><p class="ta-line">${o.line}</p><a class="ta-more" href="${SAJU}/day/${o.iso}/">오늘의 일진 풀이 보기 →</a><a class="ta-more" href="${SAJU}/2027/ddi/">2027 띠별 신년운세 →</a>`;
const homeToday = () => `<section class="today-a hg-d" id="today" data-next="${DAY1.iso}">${homeDay(DAY0)}<template>${homeDay(DAY1)}</template></section>`;
const boxDay = (o) => `오늘 <b>${o.y}년 ${o.m}월 ${o.d}일 ${o.wd}</b>은 <b>${o.g.kor}(${o.g.han})일</b>, ${o.line}`;
const todayBox = () => `<div class="today" data-next="${DAY1.iso}">${boxDay(DAY0)}<template>${boxDay(DAY1)}</template></div>`;   /* 사주첩 일진 딥링크는 뺐다 — 사이트 전체 상호 링크 줄이기 (2026-10-24 감사) */

/* ---------- 유틸 ---------- */
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const paras = (s) => (Array.isArray(s) ? s : String(s).split(/\n\s*\n/)).map((p) => `<p>${p.trim()}</p>`).join('\n');
const LUCK = { good: '길몽', bad: '흉몽', mixed: '반반' };
const badge = (l, big) => `<span class="luck ${l}${big ? ' big' : ''}">${LUCK[l]}</span>`;
/* 새 디자인(2026-10-16) — 제목 밑 판정 상자, 아이콘(휴대폰 아래 메뉴·첫 화면) */
const VERDICT = { good: '좋은 꿈', bad: '조심할 꿈', mixed: '장면 따라 달라요' };
const ICON = {
  home: '<path d="M4 11l8-6 8 6v8a1 1 0 0 1-1 1h-4v-5h-6v5H5a1 1 0 0 1-1-1z"/>',
  cats: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/>',
  good: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7L16 9.6"/>',
  bad: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.8v5"/><path d="M12 16.2h.01"/>',
  taemong: '<path d="M12 20v-7"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<path d="M12 6.5v7"/><path d="M12 17.5h.01"/>',
  wave: '<path d="M4.5 13c2.5-3.5 5-3.5 7.5 0s5 3.5 7.5 0"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
};
const ico = (k, size = 24, color = 'currentColor', sw = 2) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
const VD_ICON = { good: 'check', bad: 'alert', mixed: 'wave' };
const verdict = (v) => `<div class="verdict ${v.luck}"><div class="vd-h"><span class="vd-ic">${ico(VD_ICON[v.luck], 20, '#FFFFFF', 2.6)}</span><b>${VERDICT[v.luck]}</b><span>${LUCK[v.luck]}</span></div><p>${esc(v.summary)}</p></div>`;
const crumbNav = (items) => `<nav class="overline" aria-label="현재 위치">${items.map(([n, u]) => `<a href="${u}">${esc(n)}</a>`).join(' › ')}</nav>`;
/* 2026-12-13 다시 오게 — 꿈 기록장(이 기기 localStorage 에만, /journal/ · 기록 버튼은 처음부터 보이게: 판정 바로 아래라 나중에 나타나면 화면이 밀린다)과 '이 꿈 꾼 오늘, 내 운세는?'(생일을 사주첩 주소의 # 뒤에 실어 보낸다 — # 뒤는 서버로 가지 않는다).
 * 둘 다 자바스크립트가 채우고 보여 준다(hidden). 글 내용은 그대로라 수정일(modOf)은 바뀌지 않는다 */
const djBtn = (u, t, s, l) => `<div class="dj" data-u="${u}" data-t="${esc(t)}" data-s="${esc(s)}" data-l="${l || ''}"><button type="button" class="dj-btn">${ico('pen', 18, 'currentColor', 2)}<span>이 꿈 기록해 두기</span></button><button type="button" class="dj-share" aria-label="이 해몽 보내기">${ico('share', 18, 'currentColor', 2)}<span>보내기</span></button>${l ? `<button type="button" class="dj-card">그림으로 저장</button>` : ''}<a class="dj-link" href="/journal/">내 꿈 기록</a></div>`;
const sajuBox = (h) => `<section class="sjb" hidden>
<h2>${h || '이 꿈 꾼 오늘, 내 운세는?'}</h2>
<p class="sjb-sub">생일만 넣으면 오늘 ${tg.kor}일이 내 사주에 어떤 날인지 사주첩에서 바로 풀어 드려요. 타고난 사주 풀이도 함께 볼 수 있어요.</p>
<form class="sjb-f" novalidate>
<div class="sjb-seg" role="radiogroup" aria-label="달력"><label><input type="radio" name="c" value="s" checked><span>양력</span></label><label><input type="radio" name="c" value="l"><span>음력</span></label></div>
<div class="sjb-row sjb-date"><select name="y" aria-label="태어난 해"></select><select name="m" aria-label="태어난 달"></select><select name="d" aria-label="태어난 날"></select></div>
<div class="sjb-row sjb-two"><div class="sjb-seg" role="radiogroup" aria-label="성별"><label><input type="radio" name="g" value="F" checked><span>여성</span></label><label><input type="radio" name="g" value="M"><span>남성</span></label></div><select name="t" aria-label="태어난 시간"></select></div>
<div class="sjb-btns"><button type="submit" class="sjb-btn" data-go="today">오늘 운세 보기</button><button type="submit" class="sjb-btn sjb-btn2" data-go="result">내 사주 풀이 보기</button></div>
</form>
<p class="sjb-note">생일은 이 기기와 사주첩 화면에서만 쓰여요. 서버로 보내지 않아요.</p>
</section>`;
const faqBox = (qas) => `<div class="faq">${qas.map(([fq, fa]) => `<div class="qa"><h3>${esc(fq)}</h3><p>${fa}</p></div>`).join('')}</div>`;
/* 2026-12-13 화면 개선 — 장면 풀이는 접는 목록(details), 제목을 누르면 펼친다. 내용은 HTML에 그대로 있다 */
/* 장면 이름이 모두 '~했다면'으로 끝나 줄줄이 똑같아 보이던 것 → 물음에 답하듯 '~했다' (2026-12-28) */
const sceneName = (k) => k.replace(/([가-힣])다면$/, '$1다');
const sceneAcc = (rows, openFirst) => `<div class="acc">${rows.map(([k, t], i) => `<details${openFirst && i === 0 ? ' open' : ''}><summary>${esc(sceneName(k))}</summary><p>${esc(t)}</p></details>`).join('')}</div>`;
const simCards = (pairs) => `<div class="simc">${pairs.map(([x, y]) => `<a href="${vUrl(x, y)}"><b>${esc(y.title)}</b>${badge(y.luck)}</a>`).join('')}</div>`;
/* 2026-12-26 판정 바로 아래 두 줄 칩 — 옆으로 넘긴다. 첫 화면에서 다음에 누를 곳이 보이게(전엔 뜻 아래 카드였다) */
const simChips = (pairs) => `<div class="simch">${pairs.map(([x, y]) => `<a href="${vUrl(x, y)}">${esc(y.title)}${badge(y.luck)}</a>`).join('')}</div>`;
const vRow = (x, y) => `<li><a href="${vUrl(x, y)}"><span>${esc(y.title)}</span>${badge(y.luck)}</a></li>`;
/* 2026-11-21 쿠팡 다이나믹 배너를 상황 페이지(/d/<상징>/<상황>/)에서는 뺐다 — 배너를 넣은 11/16부터 상황 페이지 방문이
 * 27% 줄어 원인인지 보는 시험. 상징 페이지에는 그대로 둔다. 11/28 무렵 두 쪽을 견줘 보고 되돌리거나 다 뺀다 */
/* 2026-11-25 상황 페이지 시험(11/21~)은 사용자 요청으로 끝냄 — 상황 페이지도 '이 꿈의 뜻' 바로 아래(본문 중간)에 한 번.
 * 상징 페이지는 배너를 '상황별로 보기' 목록 바로 아래(본문 중간)로 옮겼다 — 맨 아래는 휴대폰에서 거의 안 보인다(사용자 요청) */
const sUrl = (s) => `/d/${s.slug}/`;
const vUrl = (s, v) => `/d/${s.slug}/${v.slug}/`;
const cUrl = (c) => `/c/${c.slug}/`;
const catOf = (s) => CATS.find((c) => c.slug === s.cat);
const q = (s) => s.q || `${s.name}꿈`;
const bySlug = Object.fromEntries(DREAMS.map((s) => [s.slug, s]));
/* 2026-12-27 묶음(data/dreams/n27)은 '장면표'를 상징 안에 같이 적었다 — SYMDEEP 자리에 끼운다 */
for (const s of DREAMS) if (s.deep) SYMDEEP[s.slug] = s.deep;
for (const [k, d] of [...Object.entries(SYMDEEP_1227), ...Object.entries(SYMDEEP_1227B)]) { if (!bySlug[k] || SYMDEEP[k]) throw new Error('symdeep-1227 겹치거나 없는 상징: ' + k); SYMDEEP[k] = d; }
/* 전엔 다른 상징의 장면 하나였다가 따로 쪽이 생긴 꿈 — 그 장면 쪽 판정 아래에서 새 쪽으로 보낸다. 제목까지 같은 것은 검색 목록에서 새 쪽만 보여 준다 */
const HUB = { 'bug/spider': 'spider', 'bug/cockroach': 'cockroach', 'death/funeral': 'funeral', 'crying/funeral': 'funeral', 'grave/coffin': 'funeral', 'ghost/reaper': 'reaper', 'chased/zombie': 'zombie', 'sky/rainbow': 'rainbow', 'storm/lightning': 'lightning', 'storm/thunder': 'lightning', 'pregnancy/twins': 'twins', 'birth/twins': 'twins', 'farm/rice': 'rice', 'naked/bath': 'bath' };
for (const [k, h] of Object.entries(HUB)) { const [a, b] = k.split('/'); if (!bySlug[a] || !bySlug[a].variants.some((v) => v.slug === b) || !bySlug[h]) throw new Error('HUB 주소 오류: ' + k); }

/* 데이터 검증 */
{
  const seen = new Set();
  for (const s of DREAMS) {
    if (seen.has(s.slug)) throw new Error('중복 slug: ' + s.slug);
    seen.add(s.slug);
    if (!catOf(s)) throw new Error('분류 없음: ' + s.slug + ' / ' + s.cat);
    if (!s.variants || s.variants.length < 3) throw new Error('상황 3개 미만: ' + s.slug);
    const vs = new Set();
    for (const v of s.variants) {
      if (vs.has(v.slug)) throw new Error('중복 상황 slug: ' + s.slug + '/' + v.slug);
      vs.add(v.slug);
      if (!LUCK[v.luck]) throw new Error('luck 값 오류: ' + s.slug + '/' + v.slug);
      if (!v.body || v.body.length < 120) throw new Error('본문 짧음: ' + s.slug + '/' + v.slug);
    }
    for (const r of s.related || []) if (!bySlug[r]) console.warn('관련 상징 없음(무시): ' + s.slug + ' → ' + r);
  }
}

/* ---------- 셸 ---------- */
const GA = `<script async src="https://www.googletagmanager.com/gtag/js?id=G-JCDJSNZX4J"></script>
<script>if(location.hostname.indexOf('localhost')<0&&location.hostname.indexOf('127.0.0.1')<0&&location.protocol!=='file:'&&!navigator.webdriver&&!/bot|crawl|spider|slurp|yeti|daumoa|bingpreview|headless|lighthouse|scrap|facebookexternalhit|compatible;|mediapartners|adsbot/i.test(navigator.userAgent)){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-JCDJSNZX4J');}</script>`;   /* 애드센스 코드는 2026-11-25 뺐다(승인 전이라 수익 0) — 다시 신청할 때 넣는다 */
const seal = (ch, size) => `<svg width="${size}" height="${size}" viewBox="0 0 30 30" aria-hidden="true"><rect x="1" y="1" width="28" height="28" rx="7" fill="#B23A2E"/><text x="15" y="20.5" text-anchor="middle" font-family="'Noto Serif KR',serif" font-size="15" font-weight="700" fill="#FFFFFF">${ch}</text></svg>`;
/* 검색창 — big: 첫 화면·페이지 아래(찾기 버튼), top: 머리글 안 작은 칸. 자바스크립트가 없으면 /?q= 로 넘어간다 */
const SEARCH = (kind) => {
  const big = kind === 'big';
  return `<form class="search${big ? ' big' : ''}" action="/" role="search" autocomplete="off"><div class="sbox"><svg width="${big ? 22 : 18}" height="${big ? 22 : 18}" viewBox="0 0 24 24" fill="none" stroke="${big ? '#1A1612' : '#5C5348'}" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg><input type="search" name="q" enterkeyhint="search" placeholder="${big ? '예: 뱀, 이빨 빠지는 꿈' : '다른 꿈 찾기'}" aria-label="꿈에 나온 것 검색">${big ? '<button type="submit">찾기</button>' : ''}</div><div class="res" hidden></div></form>`;
};
const SECTION_OF = (u) => (u === '/' ? 'home' : /^\/(d|c)\//.test(u || '') ? 'cats' : u === '/gilmong/' ? 'good' : u === '/hyungmong/' ? 'bad' : u === '/taemong/' ? 'taemong' : '');
const TABS = [['/', 'home', '홈'], ['/d/', 'cats', '분류'], ['/gilmong/', 'good', '길몽'], ['/hyungmong/', 'bad', '흉몽'], ['/taemong/', 'taemong', '태몽']];
const DNAV = [['/d/', 'cats', '분류별 목록'], ['/gilmong/', 'good', '좋은 꿈'], ['/hyungmong/', 'bad', '조심할 꿈'], ['/taemong/', 'taemong', '태몽']];

/* 2026-10-08 구글 스팸 업데이트 대응 — 상황 페이지(/d/상징/상황/)는 구글에만 검색 제외(googlebot noindex, follow), 네이버·빙은 그대로.
 * 구글 노출이 있던 상황 페이지만 남긴다(서치콘솔 9/1~10/8). 상징·분류·모음 페이지는 모두 남김. 구글용 sitemap.xml 에서 빼고 전체는 sitemap-all.xml */
/* 2026-10-13 보강 풀이(data/deep.mjs)를 넣은 상황 페이지는 내용이 충분해 구글에도 다시 연다 */
/* 비(rain) 상황 4장은 보강 풀이(DEEP) 없이 열려 있어 2026-10-24 감사로 다시 구글 제외. DEEP 를 쓰면 저절로 열린다 */
/* 2026-12-27 많이 찾는 장면 30가지 자세히 — 같은 방식으로 얹는다 */
Object.assign(SITDEEP, SITDEEP_1227);
/* 2026-11-21 상황 보강 2차(SITDEEP)를 넣은 상황 페이지도 같은 기준으로 연다 */
const G_KEEP = new Set([...Object.keys(DEEP), ...Object.keys(SITDEEP)].map((k) => `/d/${k}/`));
const gNo = (url) => /^\/d\/[^/]+\/[^/]+\/$/.test(url || '') && !G_KEEP.has(url);
function shell(o) {
  const ld = o.jsonld ? `<script type="application/ld+json">${JSON.stringify(o.jsonld)}</script>` : '';
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
${GA}
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="${o.noindex ? 'noindex, follow' : 'max-image-preview:large'}">${gNo(o.url) ? '\n<meta name="googlebot" content="noindex, follow">' : ''}
<link rel="alternate" type="application/rss+xml" title="새 글" href="/rss.xml">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
<link rel="canonical" href="${SITE}${o.url}">
<meta name="google-adsense-account" content="ca-pub-9924140539322407">
<meta name="naver-site-verification" content="43e59931542f2de4dafe5651d4511709e31e3017">
<meta name="naver-site-verification" content="65b80458c8d3b90078ab55e4a3c3a2c7dee6332f">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<meta name="theme-color" content="#FAF7F1">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<meta name="google-site-verification" content="50EAycnUsMXh9QFJPnt6HyF9vFgtOHGu0A8HO0EOp_U">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap" media="print" onload="this.media='all'"><noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@400;600;700&display=swap"></noscript>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700&display=swap" media="(min-width: 768px)">
<link rel="stylesheet" href="/css/style.css">
${ld}
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:type" content="article">
<meta property="og:url" content="${SITE}${o.url}">
${AD_TURN}
</head>
<body${o.home ? ' class="home"' : ''}>
<header class="top"><div class="top-in">
  <a class="brand" href="/" aria-label="꿈첩 처음으로">${seal('夢', 30)}<span class="brand-name">꿈첩</span></a>
  <nav class="dnav" aria-label="주 메뉴">${DNAV.map(([u, k, n]) => `<a href="${u}"${SECTION_OF(o.url) === k ? ' aria-current="page"' : ''}>${n}</a>`).join('')}</nav>
  ${o.home ? '' : SEARCH('top')}
  <details class="menu"><summary aria-label="메뉴">${ico('menu', 24, '#1A1612', 1.8)}</summary><div class="menu-panel">
    <p class="mp-h">꿈 찾기</p><a href="/d/">분류별 전체 목록</a><a href="/gilmong/">좋은 꿈 모음 <small>길몽</small></a><a href="/hyungmong/">조심할 꿈 모음 <small>흉몽</small></a><a href="/taemong/">태몽</a><a href="/mix/">꿈 합쳐 보기 <small>두세 가지가 함께</small></a>
    <p class="mp-h">내 기록</p><a href="/journal/">내 꿈 기록 <small>이 기기에만</small></a>
  </div></details>
</div></header>
<main>
${o.home ? o.body : `<div class="doc">
${o.body}
${/^\/(about|contact|terms|privacy)\//.test(o.url) || o.noDyn ? '' : `<div data-nshop="${o.nshop || ''}" hidden></div>` + dynBanner('kkumcheop')}
<div class="again"><b>다른 꿈도 꾸셨나요?</b>${SEARCH('big')}</div>
</div>`}
</main>
<footer class="foot">
  <div class="wrap foot-in">
    <div class="f-about"><div class="f-brand">꿈첩</div><p>옛 해몽과 꿈 심리를 함께 보고 적은 풀이입니다. 같은 꿈도 사람마다 다르니 재미로 보시고, 큰일은 꿈으로 정하지 마세요.</p></div>
    <nav class="f-col" aria-label="꿈 찾아보기"><p class="fh">꿈 찾기</p><a href="/d/">전체 목록</a><a href="/c/animal/">동물 꿈</a><a href="/c/person/">사람 꿈</a><a href="/gilmong/">길몽 모음</a><a href="/hyungmong/">흉몽 모음</a><a href="/taemong/">태몽</a><a href="/ask/">꿈 궁금증</a></nav>
    <nav class="f-col" aria-label="첩 시리즈"><p class="fh">첩 시리즈</p><a href="${SAJU}/">사주첩</a><a href="${SAENGIL}/">생일첩</a><a href="${TAROT}/">타로첩</a></nav>
    <nav class="f-col" aria-label="안내"><p class="fh">안내</p><a href="/about/">소개</a><a href="/contact/">문의</a><a href="/terms/">이용약관</a><a href="/privacy/">개인정보</a></nav>
  </div>
  <p class="wrap f-copy">© 꿈첩</p>
</footer>
<nav class="tabbar" aria-label="아래 메뉴">${TABS.map(([u, k, n]) => `<a href="${u}"${SECTION_OF(o.url) === k ? ' aria-current="page"' : ''}>${ico(k)}${n}</a>`).join('')}</nav>
<script src="/js/app.js" defer></script>${o.extraScript || ''}
<script src="/js/a2hs.js" data-a2hs data-name="꿈첩" data-body="매일 아침 꾼 꿈, 검색 없이 한 번에 찾아보세요." data-after=".dj,.dj-home,.hero-sub,.doc h1" data-need="kkumcheop.journal.v1" data-key="kkumcheop.a2hs.v1" data-sw="/sw.js" defer></script>
${/^\/(about|contact|terms|privacy)\//.test(o.url) || o.noDyn ? '' : '<script src="/js/cp-stick.js" data-sub="kkumcheop" data-above=".tabbar" defer></script><script src="https://sajucheop.com/js/nshop.js" defer></script>'}
</body>
</html>
`;
}
/* 보강한 페이지만 고친 날을 새로 — 사이트맵 lastmod·Article dateModified */
const DEEP_URLS = new Set([...Object.keys(DEEP), ...Object.keys(SYMDEEP)].map((k) => `/d/${k}/`));
/* 상징 보강(SYMDEEP)·상황 보강 2차(SITDEEP)에 date 가 있으면 그 날 — 나중에 보강한 페이지만 날짜가 바뀌고, 앞서 보강한 페이지 날짜는 그대로 */
/* 12-27 장면을 넣은 상징 쪽과 새 장면 쪽, 새 꿈이 들어간 분류·모음 쪽 */
const NEW_1227 = new Set([...[...Object.entries(EXTRA_VARIANTS_E), ...Object.entries(EXTRA_VARIANTS_F)].flatMap(([s, vs]) => [`/d/${s}/`, ...vs.map((v) => `/d/${s}/${v.slug}/`)]), ...CATS.filter((c) => DREAMS.some((s) => s.fresh && s.cat === c.slug)).map((c) => `/c/${c.slug}/`), '/', '/d/', '/taemong/', '/gilmong/', '/hyungmong/']);
const NEW_1226 = new Set([...Object.entries(EXTRA_VARIANTS_C), ...Object.entries(EXTRA_VARIANTS_D)].flatMap(([s, vs]) => vs.map((v) => `/d/${s}/${v.slug}/`)));   /* 새로 넣은 쪽만 새 날짜 */
const modOf = (u) => {
  if (u.startsWith('/ask/') || u.startsWith('/taemong/')) return '2026-12-28';
  if (u === '/first-dream/' || u === '/mix/' || NEW_1226.has(u)) return '2026-12-26';
  const k = u.replace(/^\/d\//, '').replace(/\/$/, ''), fs27 = bySlug[k.split('/')[0]];
  if (u.startsWith('/d/') && fs27 && fs27.fresh) return fs27.fresh;
  if (NEW_1227.has(u)) return '2026-12-27';
  if (/^\/(taemong|gilmong|hyungmong)\/$/.test(u)) return '2026-12-26';   /* 그림 버튼·분류 묶음으로 다시 짬 */
  return (SYMDEEP[k] && SYMDEEP[k].date) || (SITDEEP[k] && SITDEEP[k].date) || (DEEP_URLS.has(u) ? DEEP_DATE : CONTENT_DATE);
};
const crumbs = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: SITE + it.url })) });
const article = (title, desc, url) => ({ '@context': 'https://schema.org', '@type': 'Article', headline: title, description: desc, datePublished: (/^\/d\//.test(url) && bySlug[url.split('/')[2]] || {}).fresh || FIRST_PUBLISHED, dateModified: modOf(url), inLanguage: 'ko', author: { '@type': 'Organization', name: '꿈첩' }, publisher: { '@type': 'Organization', name: '꿈첩' }, mainEntityOfPage: SITE + url });

const urls = [];
function write(url, html) {
  const file = path.join(OUT, url, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  urls.push(url);
}
const relatedGrid = (s) => {
  const rel = (s.related || []).map((r) => bySlug[r]).filter(Boolean);
  const cat = DREAMS.filter((x) => x.cat === s.cat && x !== s && !rel.includes(x)).slice(0, Math.max(0, 8 - rel.length));
  return `<div class="grid">${rel.concat(cat).map((x) => `<a href="${sUrl(x)}"><b>${esc(x.name)}</b><small>${x.variants.length}가지</small></a>`).join('')}</div>`;
};
const similar = (s, v) => {
  const rel = (s.related || []).map((r) => bySlug[r]).filter(Boolean);
  const out = [];
  for (let round = 0; round < 3 && out.length < 4; round++) for (const x of rel) {
    if (out.length >= 4) break;
    const cand = x.variants.filter((y) => y.luck === v.luck).concat(x.variants.filter((y) => y.luck !== v.luck));
    if (cand[round]) out.push([x, cand[round]]);
  }
  return out;
};
const counts = (s) => ({ good: s.variants.filter((v) => v.luck === 'good').length, bad: s.variants.filter((v) => v.luck === 'bad').length, mixed: s.variants.filter((v) => v.luck === 'mixed').length });

/* ---------- 상징 페이지 ---------- */
function symbolPage(s) {
  const url = sUrl(s), c = catOf(s), n = counts(s);
  const title = s.title || `${q(s)} 해몽 — ${s.name} 꿈 뜻 ${s.variants.length}가지 (길몽·흉몽 구분)`;
  const desc = s.desc || `${q(s)}의 의미를 상황별로 풀이합니다. ${s.variants.slice(0, 4).map((v) => v.title).join(', ')} 등 ${s.variants.length}가지 상황의 길흉과 해석${s.taemong ? ', 태몽 풀이' : ''}까지.`;
  /* 2026-12-13 시안 C — 맨 위 밤하늘 그림(heroPic) + 길몽·흉몽·반반별 그림 카드 가로 넘김(PC 는 격자). 그림은 tools/pics.mjs(SVG 코드).
   * 카드에 제목·한 줄 풀이·길흉 글자가 그대로 있다(풀이는 세 줄까지 보이고 나머지는 말줄임) */
  const groups = ['good', 'bad', 'mixed'].map((k) => [k, s.variants.filter((v) => v.luck === k)]).filter(([, a]) => a.length).sort((a, b) => b[1].length - a[1].length);
  const card = (v) => `<a class="vc" href="${vUrl(s, v)}"><span class="pic ${v.luck}">${variantPic(s, v)}</span><span class="cap"><b>${esc(v.title)}</b><small>${esc(v.summary)}</small>${badge(v.luck)}</span></a>`;
  const rails = groups.map(([k, a]) => `<div class="rail-h"><h3>${LUCK[k]} <b>${a.length}</b></h3>${a.length > 2 ? '<span class="rail-hint">옆으로 넘겨 보세요 →</span>' : ''}</div>\n<div class="rail">${a.map(card).join('')}</div>`).join('\n');
  const hero = `<div class="shero">${heroPic(s)}<p class="shero-cap"><b>${esc(s.name)} 꿈 ${s.variants.length}가지 장면</b><span>${groups.map(([k, a]) => `${LUCK[k]} ${a.length}`).join(' · ')}</span></p></div>`;
  const body = `
${crumbNav([['꿈첩', '/'], [c.name, cUrl(c)]])}
<h1>${esc(s.h1 || q(s) + ' 해몽')}</h1>
<p class="lead">${esc(s.lead)}</p>
${djBtn(url, q(s), s.name, '')}

<section>
<h2>${esc(s.name)} 꿈, 상황별로 보기</h2>
${hero}
${rails}
</section>
${dynBanner('kkumcheop')}
${SYMDEEP[s.slug] ? `<section><h2>${esc(SYMDEEP[s.slug].h2)}</h2>${sceneAcc(SYMDEEP[s.slug].rows, true)}</section>` : ''}

<section>
<h2>${esc(s.name)} 꿈이 뜻하는 것</h2>
${paras(s.intro)}
${s.psych ? `<h3>심리적으로 읽으면</h3>${paras(s.psych)}` : ''}
<p class="callout">${esc(s.luckNote)}</p>
</section>

${s.taemong ? `<section id="taemong"><h2>${esc(s.name)} 태몽</h2>${paras(s.taemong)}${((a) => a.length ? `<p class="tm-ln">${a.map((t) => `<a class="more-btn" href="${tmUrl(t)}">${esc(t.name)} 태몽 자세히</a>`).join('')}</p>` : '')(TAEMONG.filter((t) => t.sym === s.slug))}<p class="note">태몽은 아기의 생년월일이 정해진 뒤 <a href="${SAENGIL}/">생일첩</a>에서 띠·별자리·일주와 함께 보면 더 재미있습니다.</p>${coupangBox()}</section>` : ''}

${dynBanner('kkumcheop')}
<section>
<h2>오늘 꾼 꿈이라면</h2>
${todayBox()}
</section>
${sajuBox()}

<section>
<h2>함께 보는 꿈</h2>
${relatedGrid(s)}
</section>

<section>
<h2>자주 묻는 질문</h2>
${faqBox([
  /* '길몽인가요'(위 콜아웃 luckNote 반복)·'얼마나 믿을 수 있나요'(163장 같은 문장)는 뺐다 — 2026-10-24 감사 */
  ['같은 꿈을 여러 번 꾸면 어떤 뜻인가요?', `대개는 마음에 걸린 일이 아직 안 끝났을 때 같은 꿈을 또 꿉니다. ${esc(s.repeat || '요즘 자꾸 생각나는 사람이나 일이 있는지 떠올려 보세요.')}`],
])}
<p class="note">${askFor(s)}<a href="/ask/repeat/">같은 꿈을 자꾸 꿀 때</a> · <a href="/ask/tell/">꿈을 말해도 되나요</a> · <a href="/ask/">꿈 궁금증 모두</a></p>
</section>
`;
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '꿈첩', url: '/' }, { name: c.name, url: cUrl(c) }, { name: q(s), url }]), article(title, desc, url)] }));
}

/* ---------- 상황 페이지 ---------- */
/* 꿈 궁금증으로 가는 한 줄 — 좋은 꿈은 말해도 되는지, 나쁜 꿈은 악몽·말하기, 갈리는 꿈은 같은 꿈·새벽 꿈 */
/* 이 꿈을 본 사람이 이어서 묻는 것 */
const ASK_FOR = { pregnant: 'pregnancy birth baby', 'money-dreams': 'pig poop money gold lottery fire water debt bank', 'pass-dreams': 'exam workplace school trophy dragon', nightmare: 'chased ghost zombie falling goblin', paralysis: 'paralysis', person: 'ex celebrity friend firstlove stranger kiss coworker', color: 'colors', 'taemong-gender': 'twins child' };
const askFor = (s) => { const k = Object.keys(ASK_FOR).find((x) => ASK_FOR[x].split(' ').includes(s.slug)); if (!k) return ''; const a = ASK.find((x) => x.slug === k); return `<a href="/ask/${k}/">${esc(a.name)}</a> · `; };
const askLine = (s, v) => { const pick = s.cat === 'person' && !/^(baby|pregnancy)$/.test(s.slug) ? [ASK.find((a) => a.slug === 'person'), ...['repeat', 'tell', 'bad'].map((k) => ASK.find((a) => a.slug === k))] : { good: ['tell', 'valid', 'sell', 'nap'], bad: ['bad', 'nightmare', 'tell', 'repeat'], mixed: ['repeat', 'nap', 'foresee', 'tell'] }[v.luck].map((k) => ASK.find((a) => a.slug === k)); return `<section>\n<h2>${{ good: '좋은 꿈을 꿨을 때 많이 묻는 것', bad: '꿈자리가 사나웠을 때', mixed: '꿈을 두고 많이 묻는 것' }[v.luck]}</h2>\n<nav class="ask-g four">${pick.map((a) => `<a href="/ask/${a.slug}/"><b>${esc(a.name)}</b><small>${esc(a.sub)}</small></a>`).join('')}</nav>\n</section>`; };
function variantPage(s, v, i) {
  const url = vUrl(s, v), c = catOf(s);
  /* 12-27 에 새로 낸 쪽만 — 사람들이 치는 말(k 앞의 두 개)을 제목 앞에. 예전 쪽 제목은 네이버 순위가 있어 그대로 둔다 */
  const isNew = (s.fresh || NEW_1227.has(url)) && v.k;
  const says = isNew ? String(v.k).split(/(?<=꿈) /).filter((x) => /꿈$/.test(x) && x.replace(/[ 을를이가은는]/g, '') !== v.title.replace(/[ 을를이가은는]/g, '')) : [];
  const saySet = says.filter((x, i) => says.findIndex((y) => y.replace(/[ 을를이가에]/g, '') === x.replace(/[ 을를이가에]/g, '')) === i).slice(0, 2);
  const line1 = v.summary.match(/^.*?[.?!](?= |$)/)[0].replace(/\.$/, '');
  const heads = (v.title.length <= 14 ? [v.title, ...saySet] : saySet).slice(0, 2);
  const title = isNew ? `${(heads.length ? heads : [v.title]).join('·')} 해몽 — ${line1.length <= 28 ? line1 : VERDICT[v.luck]}` : `${v.title} — ${LUCK[v.luck]}, ${q(s)} 해몽`;
  const desc = isNew ? `${v.title}, ${{ good: '좋은 꿈으로 봅니다', bad: '조심하라는 뜻으로 봅니다', mixed: '장면 따라 다르게 봅니다' }[v.luck]}. ${v.body.split('\n\n')[0].replace(/<[^>]+>/g, '').match(/^.{45,}?[.?!](?= |$)|^.*$/)[0]}` : `${v.title}은 ${LUCK[v.luck]}${v.luck === 'mixed' ? '(상황에 따라 다름)' : ''}으로 봅니다. ${v.summary}`;
  const sib = s.variants.filter((x) => x !== v).map((x) => vRow(s, x)).join('\n');
  const pv = s.variants[i - 1], nx = s.variants[i + 1];
  const dp = DEEP[`${s.slug}/${v.slug}`], sd = SITDEEP[`${s.slug}/${v.slug}`], sim = similar(s, v);
  /* 2026-12-20 같은 상징의 다른 장면을 뜻 바로 아래 카드로 — 방문자 대부분이 한 쪽만 보고 나가는데(세션당 1.4쪽),
   * 전엔 바로 아래 '비슷한 꿈'이 다른 상징(집꿈 → 교통사고)이라 덜 맞았다. 다른 상징 카드는 아래 목록 뒤로.
   * 2026-12-26 뜻 아래에서 판정 바로 아래로 올리고, 기록·보내기 버튼은 뜻을 읽은 뒤로 내렸다 */
  const near = s.variants.filter((x) => x !== v && x.luck === v.luck).concat(s.variants.filter((x) => x !== v && x.luck !== v.luck)).slice(0, 6).map((x) => [s, x]);
  /* 앞선 보강(DEEP)이 있으면 그 장면·질문 뒤에 2차 보강(SITDEEP)을 이어 붙인다 */
  const scenes = [...((dp && dp.scenes) || []), ...((sd && sd.scenes) || [])];
  const faqs = [...((dp && dp.faq) || []), ...((sd && sd.faq) || [])];
  const body = `
${crumbNav([['꿈첩', '/'], [c.name, cUrl(c)], [q(s), sUrl(s)]])}
<h1>${esc(v.title)}</h1>
${verdict(v)}
${HUB[`${s.slug}/${v.slug}`] ? (() => { const h = bySlug[HUB[`${s.slug}/${v.slug}`]]; return `<a class="more-btn hub" href="${sUrl(h)}">${esc(q(h))} ${h.variants.length}가지 장면 모두 보기</a>`; })() : ''}
${near.length ? `
<section class="near">
<h2>${esc(q(s))}, 다른 장면</h2>
${simChips(near)}
</section>
` : ''}
${scenes.length ? `
<section class="sc-top">
<h2>어떤 장면이었나요?</h2>
${sceneAcc(scenes, false)}
</section>
` : ''}
<section>
<h2>이 꿈의 뜻</h2>
<div class="fold-txt">
${paras(v.body)}
<div class="advice"><b>이렇게 해 보세요</b><p>${esc(v.advice)}</p></div>
</div>
</section>
${djBtn(url, v.title, s.name, v.luck)}
${sajuBox()}
${dynBanner('kkumcheop')}
${(dp && dp.when) || (sd && sd.when) ? `
<section>
<h2>이럴 때 자주 꿉니다</h2>
${paras((dp && dp.when) || sd.when)}
</section>
` : ''}${sd && sd.after ? `
<section>
<h2>꿈을 꾼 뒤 이렇게 보세요</h2>
${paras(sd.after.split(/\n\s*\n/).map(esc))}
</section>
` : ''}${faqs.length ? `
<section>
<h2>자주 묻는 질문</h2>
${faqBox(faqs.map(([fq, fa]) => [fq, esc(fa)]))}
</section>
` : ''}
${scenes.length || (dp && dp.when) || sd ? dynBanner('kkumcheop') : ''}
<section>
<h2>다른 ${esc(s.name)} 꿈</h2>
<ul class="vl rows">
${sib}
</ul>
<a class="more-btn" href="${sUrl(s)}">${esc(q(s))} ${s.variants.length}가지 한 번에 보기${s.taemong ? ' · 태몽 풀이' : ''}</a>
</section>
${sim.length ? `
<section>
<h2>비슷한 꿈</h2>
${simCards(sim)}
</section>
` : ''}

<section>
<h2>함께 보는 꿈</h2>
${relatedGrid(s)}
</section>

${askLine(s, v)}
<p class="pn">${pv ? `<a href="${vUrl(s, pv)}">← ${esc(pv.title)}</a>` : '<span></span>'}${nx ? `<a href="${vUrl(s, nx)}">${esc(nx.title)} →</a>` : '<span></span>'}</p>
`;
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '꿈첩', url: '/' }, { name: c.name, url: cUrl(c) }, { name: q(s), url: sUrl(s) }, { name: v.title, url }]), article(title, desc, url)] }));
}

/* ---------- 분류·모음·홈 ---------- */
function catPage(c) {
  const url = cUrl(c);
  const list = DREAMS.filter((s) => s.cat === c.slug);
  const body = `
<div class="overline">꿈첩 · 분류</div>
<h1>${esc(c.name)} 꿈 해몽</h1>
<p class="lead">${esc(c.desc)}</p>
<section>
<div class="grid g2 cgrid">${list.map((s) => `<a href="${sUrl(s)}"><b>${iconSvg(s, 24)}${esc(q(s))}</b><small>${s.variants.slice(0, 3).map((v) => v.title).join(' · ')} 등 ${s.variants.length}가지</small></a>`).join('')}</div>
</section>
<section>
<h2>다른 분류</h2>
<div class="grid g3">${CATS.map((x) => `<a href="${cUrl(x)}"${x === c ? ' class="cur"' : ''}><b>${x.name}</b><small>${DREAMS.filter((s) => s.cat === x.slug).length}가지</small></a>`).join('')}</div>
</section>
`;
  write(url, shell({ url, title: `${c.name} 꿈 해몽 — ${list.map((s) => s.name).slice(0, 6).join('·')} 꿈의 뜻`, desc: `${c.desc} ${list.map((s) => q(s)).join(', ')} 해몽.`, body, jsonld: crumbs([{ name: '꿈첩', url: '/' }, { name: c.name, url }]) }));
}

/* 모음 세 장(길몽·흉몽·태몽) — 분류로 묶고 위에서 바로 건너뛴다 (2026-12-26) */
const byCat = (has) => CATS.map((c) => ({ c, list: DREAMS.filter((s) => s.cat === c.slug && has(s)) })).filter((g) => g.list.length).map((g) => ({ ...g, n: g.list.length }));
const jumpChips = (groups) => `<nav class="chips kj" aria-label="분류로 건너뛰기">${groups.map((g) => `<a href="#k-${g.c.slug}">${esc(g.c.name)}<b>${g.n}</b></a>`).join('')}</nav>`;
function luckPage(kind) {
  const url = kind === 'good' ? '/gilmong/' : '/hyungmong/';
  const name = kind === 'good' ? '길몽' : '흉몽';
  const items = DREAMS.flatMap((s) => s.variants.filter((v) => v.luck === kind).map((v) => ({ s, v })));
  const groups = byCat((s) => s.variants.some((v) => v.luck === kind)).map((g) => { const list = g.list.map((s) => ({ s, vs: s.variants.filter((v) => v.luck === kind) })); return { c: g.c, list, n: list.reduce((a, x) => a + x.vs.length, 0) }; });
  const body = `
<div class="overline">꿈첩 · 모음</div>
<h1>${name} 모음 — ${kind === 'good' ? '좋은 꿈' : '조심할 꿈'} ${items.length}가지</h1>
<p class="lead">${kind === 'good' ? '예부터 좋은 꿈으로 쳐 온 장면만 모았습니다. 뱀꿈이라고 다 같은 뱀꿈은 아니니, 어젯밤 본 장면과 가장 비슷한 것을 골라 보세요.' : '예부터 조심하라고 일러 온 꿈들입니다. 나쁜 일이 정해졌다는 말은 아닙니다. 요즘 신경 쓰이는 일이 꿈에 나온 것일 때가 많으니 너무 겁내지 마세요.'}</p>
<section>
${jumpChips(groups)}
</section>
${groups.map((g) => `<section id="k-${g.c.slug}" class="kg"><h2>${esc(g.c.name)} <small>${g.n}</small></h2>
${g.list.map(({ s, vs }) => `<div class="kr"><a class="kh" href="${sUrl(s)}"><span class="hot-ic">${iconSvg(s)}</span>${esc(kkum(s.name))}</a><ul>${vs.map((v) => `<li><a href="${vUrl(s, v)}">${esc(v.title)}</a><p>${esc(v.summary)}</p></li>`).join('')}</ul></div>`).join('\n')}
</section>`).join('\n')}
<p class="note"><a href="${kind === 'good' ? '/hyungmong/' : '/gilmong/'}">${kind === 'good' ? '흉몽' : '길몽'} 모음 보기</a> · <a href="/taemong/">태몽 모음</a></p>
`;
  write(url, shell({ url, title: `${name} 모음 — ${kind === 'good' ? '좋은 꿈' : '조심할 꿈'} ${items.length}가지 상황별 해몽`, desc: `${name}으로 보는 꿈 ${items.length}가지. ${items.slice(0, 6).map((x) => x.v.title).join(', ')} 등.`, body, jsonld: crumbs([{ name: '꿈첩', url: '/' }, { name: name + ' 모음', url }]) }));
}

/* 태몽 모음은 상징 페이지 태몽 문단을 통째로 옮겨 싣지 않고 첫 문장만 보여 주고 링크한다 (2026-10-24 감사: 내부 중복) */
const firstSentence = (t) => {
  const s = (Array.isArray(t) ? t[0] : String(t).split(/\n\s*\n/)[0]).trim();
  const m = s.match(/^.+?[.다요](?=\s|$)/);
  return m ? m[0] : s;
};
const tmIcon = (t) => iconSvg({ slug: ICONS['tm-' + t.slug] ? 'tm-' + t.slug : t.sym, cat: bySlug[t.sym].cat });
const L8 = ['snake', 'peach', 'carp', 'goldring', 'sun', 'tiger', 'baby', 'dragon', 'chili', 'turtle'];
const tmBtns = (a) => `<nav class="hot tm-hot">${a.map((t) => `<a href="${tmUrl(t)}"><span class="hot-ic">${tmIcon(t)}</span>${esc(t.name)}</a>`).join('')}</nav>`;
/* 태몽 하나마다 한 쪽 (data/taemong) */
function taemongPages() {
  TAEMONG.forEach((t) => {
    const url = tmUrl(t), s = bySlug[t.sym]; if (!s) throw new Error('태몽: 없는 상징 ' + t.sym);
    const g = TM_GROUPS.find((x) => x[1].includes(t.slug)), at = g[1].indexOf(t.slug), pick = (k) => TAEMONG.find((x) => x.slug === k), mates = [...g[1].slice(at + 1), ...g[1].slice(0, at)].slice(0, 7).map(pick), more = L8.filter((k) => !g[1].includes(k)).slice(0, 12 - mates.length).map(pick);
    const body = `
${crumbNav([['꿈첩', '/'], ['태몽', '/taemong/']])}
<h1>${esc(t.title.split(' — ')[0])}</h1>
<p class="callout ask-a">${esc(t.lead)}</p>
<section>
<h2>어떤 장면이었나요?</h2>
<dl class="tm-sc">${t.sc.map(([h, x]) => `<div><dt>${esc(h)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>
</section>
<section>
<h2>아들일까, 딸일까</h2>
${paras(esc(t.gender))}
<p class="note"><a href="/ask/taemong-gender/">아들 태몽, 딸 태몽은 맞을까</a> · <a href="/ask/taemong-when/">태몽은 언제 꾸나</a></p>
</section>
${dynBanner('kkumcheop')}
<section>
<h2>${esc(t.name)} 태몽 이야기</h2>
${paras(t.body.map(esc))}
<a class="more-btn" href="${sUrl(s)}">태몽이 아니라면? ${esc(q(s))} ${s.variants.length}가지 보기</a>
</section>
<section>
<h2>다른 태몽</h2>
${tmBtns(mates.concat(more))}
<a class="more-btn" href="/taemong/">태몽 모두 보기</a>
<p class="note">아기가 태어나면 <a href="${SAENGIL}/">생일첩</a>에서 띠와 별자리, 태어난 날 이야기를 볼 수 있어요.</p>
${coupangBox()}
</section>
`;
    write(url, shell({ url, nshop: '태교', title: t.title, desc: `${t.lead} ${t.sc.slice(0, 4).map((x) => x[0]).join(', ')}까지 장면마다 풀었습니다.`, body, jsonld: [crumbs([{ name: '꿈첩', url: '/' }, { name: '태몽', url: '/taemong/' }, { name: t.name + ' 태몽', url }]), { ...article(t.title, t.lead, url), datePublished: '2026-12-28' }] }));
  });
}
function taemongPage() {
  const url = '/taemong/';
  const list = DREAMS.filter((s) => s.taemong), groups = byCat((s) => s.taemong);
  const body = `
<div class="overline">꿈첩 · 모음</div>
<h1>태몽 해몽</h1>
<p class="lead">꿈에 무엇이 나왔나요? 누르면 태몽 풀이가 바로 나와요.</p>
${TM_GROUPS.map(([h, ks]) => `<h2 class="tm-h">${h}</h2>${tmBtns(ks.map((k) => TAEMONG.find((t) => t.slug === k)))}`).join('\n')}
<section><h2>태몽이 맞을까요?</h2><ul class="tae-ck"><li>꿈에서 깬 뒤에도 또렷하다</li><li>동물·과일·해처럼 하나가 크게 나왔다</li><li>품에 안기거나 집에 들어왔다</li></ul>
<p>전통적으로 이런 꿈을 태몽으로 봅니다. 임신 전후에 엄마 아빠뿐 아니라 할머니나 가까운 사람이 대신 꾸기도 해요. <a href="/ask/taemong-when/">태몽은 언제 꾸나요?</a> · <a href="/ask/taemong-gender/">아들 태몽, 딸 태몽</a></p></section>
<section><h2>그 밖의 태몽까지 ${list.length}가지</h2>${jumpChips(groups)}</section>
${groups.map((g) => `<section id="k-${g.c.slug}" class="kg"><h2>${esc(g.c.name)} <small>${g.n}</small></h2><ul class="tl">${g.list.map((s) => `<li><a href="${sUrl(s)}#taemong"><span class="hot-ic">${iconSvg(s)}</span><span><b>${esc(s.name)} 태몽</b><small>${firstSentence(s.taemong)}</small></span></a></li>`).join('')}</ul></section>`).join('\n')}
<p class="callout">태몽으로 아들·딸을 가리는 것은 속설이며 과학적 근거는 없습니다. 출산예정일과 임신 주수는 <a href="https://bodyzip.com/due-date/">바디집</a>에서 계산할 수 있고, 아이가 태어나면 <a href="${SAENGIL}/">생일첩</a>에서 생년월일로 띠·별자리·일주를, <a href="${SAJU}/">사주첩</a>에서 사주를 볼 수 있습니다.</p>
${coupangBox()}
`;
  write(url, shell({ url, nshop: '태교', title: `태몽 해몽 — 뱀·돼지·용·물고기 등 태몽 ${list.length}가지의 뜻`, desc: `태몽으로 보는 꿈 ${list.length}가지. ${list.slice(0, 8).map((s) => s.name).join('·')} 태몽의 전통적 의미.`, body, jsonld: crumbs([{ name: '꿈첩', url: '/' }, { name: '태몽', url }]) }));
}

function homePage() {
  const total = DREAMS.reduce((a, s) => a + s.variants.length, 0);
  const all = DREAMS.flatMap((s) => s.variants);
  const nGood = all.filter((v) => v.luck === 'good').length, nBad = all.filter((v) => v.luck === 'bad').length, nTae = DREAMS.filter((s) => s.taemong).length;
  /* 많이 찾는 꿈 칩 — 네이버·구글에서 많이 들어오는 상징 */
  const HOT = ['snake', 'pig', 'poop', 'teeth', 'money', 'death', 'ancestor', 'water', 'ex', 'bug', 'urine', 'child'].map((k) => bySlug[k]).filter(Boolean);
  const tiles = CATS.map((c) => {
    const list = DREAMS.filter((s) => s.cat === c.slug);
    if (!list.length) return '';
    /* 예시는 많이 찾는 상징부터, 한 줄(12자 안쪽)에 들어가는 만큼 */
    const ex = [];
    for (const x of list.filter((s) => s.hot).concat(list.filter((s) => !s.hot))) { if (ex.length >= 3 || (ex.length && ex.concat(x.name).join('·').length > 12)) break; ex.push(x.name); }
    return `<a href="${cUrl(c)}"><span class="tn">${c.name}<i>${list.length}가지</i></span><small>${esc(ex.slice(0, -1).concat(kkum(ex[ex.length - 1])).join('·'))}</small></a>`;
  }).join('');
  /* 요즘 많이 찾는 꿈 — 보강 풀이를 넣은 상황(2026-10-13 네이버 도착 상위 순) */
  const top = Object.keys(DEEP).slice(0, 8).map((k) => { const [a, b] = k.split('/'); const s = bySlug[a], v = s && s.variants.find((x) => x.slug === b); return v ? `<li><a href="${vUrl(s, v)}"><em>${esc(v.title)}</em>${badge(v.luck)}</a></li>` : ''; }).join('');
  const chev = ico('chev', 18, '#5C5348');
  /* 새로 들어온 꿈 — 새 쪽을 첫 화면에서 바로 갈 수 있게(검색 로봇도 여기서 따라간다) */
  const NEWS = ['spider', 'funeral', 'necklace', 'bath', 'rice', 'blanket', 'centipede', 'reaper', 'firstlove', 'lizard', 'ginseng', 'parcel'].map((k) => bySlug[k]);
  const body = `
<section class="hero"><div class="wrap">
<h1>어젯밤 무슨 꿈을<br> 꾸셨나요?</h1>
<p class="hero-sub">꿈에 나온 것 하나만 적으면 상황별 풀이가 나와요. ${DREAMS.length}가지 꿈, ${total}가지 상황.</p>
${SEARCH('big')}
<a class="dj-home" hidden href="/journal/"></a>
<h2 class="sec hot-h">많이 찾는 꿈</h2>
<nav class="hot" aria-label="많이 찾는 꿈">${HOT.map((s) => `<a href="${sUrl(s)}"><span class="hot-ic">${iconSvg(s)}</span>${esc(kkum(s.name))}</a>`).join('')}</nav>
<a class="mix-link" href="/mix/"><b>여러 가지가 섞여 나왔나요?</b><span>두세 개 골라 합쳐 보기 →</span></a>
</div></section>
<div class="wrap home-cp">${dynBanner('kkumcheop')}</div>
<div class="wrap hg">
<section class="hg-a"><h2 class="sec">좋은 꿈인지부터 볼까요?</h2><div class="pick">
${FIRST_DREAM_ON ? `<a href="/first-dream/"><span class="pi good">初</span><span class="pt"><b>새해 첫 꿈</b><small>1월 1일에 꾼 꿈</small></span>${chev}</a>
` : ''}<a href="/gilmong/"><span class="pi good">${ico('check', 22, '#1F6B45', 2.2)}</span><span class="pt"><b>좋은 꿈 모음</b><small>길몽 · ${nGood}가지</small></span>${chev}</a>
<a href="/hyungmong/"><span class="pi bad">${ico('alert', 22, '#A3302A', 2.4)}</span><span class="pt"><b>조심할 꿈 모음</b><small>흉몽 · ${nBad}가지</small></span>${chev}</a>
<a href="/taemong/"><span class="pi mixed">胎</span><span class="pt"><b>태몽</b><small>아기 꿈 · ${nTae}가지</small></span>${chev}</a>
</div></section>
<section class="hg-b" id="cats"><div class="sec-row"><h2 class="sec">분류로 찾기</h2><a href="/d/">${DREAMS.length}가지 전체 목록 →</a></div><nav class="cats" aria-label="분류">${tiles}</nav></section>
<section class="hg-c"><h2 class="sec">요즘 많이 찾는 꿈</h2><ol class="toplist">${top}</ol><p class="legend"><span>${badge('good')} 좋은 꿈</span><span>${badge('bad')} 조심할 꿈</span><span>${badge('mixed')} 장면 따라</span></p></section>
${homeToday()}
</div>
<section class="wrap newin"><div class="sec-row"><h2 class="sec">새로 들어온 꿈</h2><a href="/d/">전체 보기 →</a></div>
<nav class="hot" aria-label="새로 들어온 꿈">${NEWS.map((s) => `<a href="${sUrl(s)}"><span class="hot-ic">${iconSvg(s)}</span>${esc(kkum(s.name.split('·')[0]))}</a>`).join('')}</nav></section>
<div class="wrap home-cp">${dynBanner('kkumcheop')}</div>
<section class="wrap askin"><div class="sec-row"><h2 class="sec">이런 것도 궁금하시죠?</h2><a href="/ask/">모두 보기 →</a></div>
<nav class="ask-g" aria-label="꿈 궁금증">${['person', 'valid', 'tell', 'nightmare', 'money-dreams', 'pass-dreams', 'pregnant', 'paralysis'].map((k) => ASK.find((a) => a.slug === k)).map((a) => `<a href="${askUrl(a)}"><b>${esc(a.name)}</b><small>${esc(a.sub)}</small></a>`).join('')}</nav></section>
<section class="wrap how"><h2 class="sec">꿈첩은 이렇게 써요</h2><ol>
<li><span class="num">1</span><div><b>꿈에 나온 것 하나</b><p>뱀, 이빨, 돌아가신 할머니처럼 가장 또렷했던 것 하나만 적어요.</p></div></li>
<li><span class="num">2</span><div><b>상황 고르기</b><p>뱀에게 물렸는지, 뱀을 잡았는지에 따라 뜻이 달라요. 장면마다 풀이가 따로 있어요.</p></div></li>
<li><span class="num">3</span><div><b>좋은 꿈인지 먼저</b><p>맨 위 색 표시로 길몽·흉몽을 보고, 아래에서 이유와 할 일을 읽어요.</p></div></li>
</ol></section>

<section class="wrap story">
<h2>꿈첩이 꿈을 읽는 방식</h2>
<p>뱀에게 물린 꿈과 뱀을 잡은 꿈은 풀이가 다릅니다. 그래서 꿈첩은 꿈 하나를 여러 <strong>장면</strong>으로 나눠 적습니다. 예부터 내려온 해몽을 먼저 쓰고, 왜 그런 꿈을 꾸게 되는지도 곁들였습니다.</p>
<p>꿈이 앞날을 맞힌다고 말씀드리지는 못합니다. 흉몽을 꾸고 하루 종일 찜찜하셨다면, 요즘 마음 쓰이던 일이 무엇인지 한번 떠올려 보세요. 거기에 답이 있을 때가 더 많습니다.</p>
</section>
<div class="wrap home-cp">${dynBanner('kkumcheop')}</div>
`;
  write('/', shell({ home: true, url: '/', title: '꿈첩 — 꿈해몽 사전, 상황별 길몽·흉몽·태몽 풀이', desc: `뱀꿈·이빨 빠지는 꿈·똥꿈·죽는 꿈… 꿈에 나온 것을 검색하면 상황별 길흉과 전통 해몽, 심리적 의미, 태몽 풀이까지. ${DREAMS.length}가지 상징 ${total}가지 상황.`, body, jsonld: { '@context': 'https://schema.org', '@type': 'WebSite', name: '꿈첩', url: SITE + '/', potentialAction: { '@type': 'SearchAction', target: SITE + '/?q={search_term_string}', 'query-input': 'required name=search_term_string' } } }));
}

/* ---------- /d/ 전체 목록 — 모든 상징과 상황으로 가는 한 장 (구글이 한 번 읽으면 1,150여 주소를 모두 알게) ---------- */
function dictPage() {
  const url = '/d/';
  const total = DREAMS.reduce((a, s) => a + s.variants.length, 0);
  /* 2026-12-27 글자 벽이던 목록을 가나다 그림 목록으로 — 장면 링크는 접힌 칸 안에 그대로 있다 */
  const CHO = 'ㄱㄱㄴㄷㄷㄹㅁㅂㅂㅅㅅㅇㅈㅈㅊㅋㅌㅍㅎ', cho = (n) => CHO[Math.floor((n.charCodeAt(0) - 0xac00) / 588)];
  const groups = [...new Set(CHO)].map((c, i) => ({ c, id: 'k' + (i + 1), list: DREAMS.filter((s) => cho(s.name) === c).sort((a, b) => a.name.localeCompare(b.name, 'ko')) })).filter((g) => g.list.length);
  if (groups.reduce((a, g) => a + g.list.length, 0) !== DREAMS.length) throw new Error('가나다 목록에서 빠진 꿈이 있음');
  const body = `
<div class="overline">꿈첩 · 전체 목록</div>
<h1>꿈해몽 사전 전체 목록</h1>
<p class="lead">꿈 ${DREAMS.length}가지, 상황 ${total}가지예요. 첫 글자를 눌러 찾고, 꿈을 누르면 장면이 펼쳐져요.</p>
<nav class="kana" aria-label="첫 글자로 가기">${groups.map((g) => `<a href="#${g.id}">${g.c}</a>`).join('')}</nav>
<nav class="dcats" aria-label="분류로 보기">${CATS.filter((c) => DREAMS.some((s) => s.cat === c.slug)).map((c) => `<a href="${cUrl(c)}">${esc(c.name)}</a>`).join('')}</nav>
<div class="dict">
${groups.map((g) => `<section id="${g.id}"><h2>${g.c}</h2><div class="dgrid">
${g.list.map((s) => `<details><summary>${iconSvg(s, 26)}<span>${esc(kkum(s.name))}</span></summary><div class="dl"><a class="dl-all" href="${sUrl(s)}">${esc(q(s))} 풀이 보기</a>${s.variants.map((v) => `<a href="${vUrl(s, v)}">${esc(v.title)}</a>`).join('')}</div></details>`).join('\n')}</div></section>`).join('\n')}
</div>
`;
  write(url, shell({ url, title: `꿈해몽 사전 전체 목록 — 꿈 ${DREAMS.length}가지·상황 ${total}가지`, desc: `뱀꿈·돼지꿈·이빨 빠지는 꿈부터 ${DREAMS.length}가지 꿈과 ${total}가지 상황을 분류별로 모두 모은 꿈해몽 사전 목록입니다.`, body, jsonld: crumbs([{ name: '꿈첩', url: '/' }, { name: '전체 목록', url }]) }));
}

/* ---------- 꿈 합쳐 보기 /mix/ (2026-12-26) — 두세 가지와 기분을 골라 함께 본다. 세는 법은 src/js/mix.js ---------- */
const kkum = (n) => (/는$/.test(n) ? n + ' 꿈' : n);
function mixPage() {
  const url = '/mix/';
  for (const s of DREAMS) if (!CORE[s.slug]) throw new Error('mix 핵심 뜻 없음: ' + s.slug);
  for (const k of Object.keys(CORE).concat(PICKS)) if (!bySlug[k]) throw new Error('mix 에 없는 상징: ' + k);
  fs.writeFileSync(path.join(OUT, 'mix.json'), JSON.stringify(Object.fromEntries(DREAMS.map((s) => { const n = counts(s); return [s.slug, { n: s.name, q: q(s), w: CORE[s.slug], l: s.lead, c: [n.good, n.bad, n.mixed] }]; }))));
  const title = '꿈 합쳐 보기 — 뱀도 나오고 물도 나온 꿈, 좋은 꿈일까요?';
  const desc = '꿈에 여러 가지가 섞여 나왔다면 두세 개와 그때 기분을 골라 보세요. 하나하나의 뜻과 길몽·흉몽, 합치면 어느 쪽이 더 많은지 한눈에 보여 드려요.';
  const body = `
${crumbNav([['꿈첩', '/']])}
<h1>꿈 합쳐 보기</h1>
<p class="lead">꿈에 나온 것 두세 개를 골라 주세요.</p>
<div class="mix" id="mix">
<div class="mx-tray" aria-label="고른 것" aria-live="polite"></div>
<p class="mx-note" role="status"></p>
<div class="mx-chips" role="group" aria-label="꿈에 나온 것">${PICKS.map((k) => `<button type="button" data-k="${k}" aria-pressed="false">${iconSvg(bySlug[k], 22)}${esc(kkum(bySlug[k].name))}</button>`).join('')}</div>
<label class="mx-find"><span>여기 없으면 찾아서 넣기</span><input type="text" id="mx-q" maxlength="30" placeholder="예: 할머니, 지하철, 반지" autocomplete="off" enterkeyhint="done"></label>
<div class="mx-sug" hidden></div>
<h2 class="mx-h">꿈속 기분은요? <small>(선택)</small></h2>
<div class="mx-feel" role="group" aria-label="꿈속 기분">${[['glad', '좋았어요'], ['calm', '덤덤했어요'], ['fear', '무서웠어요'], ['sad', '슬펐어요']].map(([k, n]) => `<button type="button" data-f="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
<button type="button" class="mx-go" id="mx-go" disabled>두 개부터 합쳐 볼 수 있어요</button>
<div class="mx-out" aria-live="polite" hidden></div>
<noscript><p class="note">합쳐 보기는 자바스크립트가 켜져 있어야 해요. <a href="/d/">전체 목록</a>에서 하나씩 볼 수 있어요.</p></noscript>
</div>
<section>
<h2>어떻게 합치나요?</h2>
${sceneAcc([
  ['좋은 쪽과 조심할 쪽을 세요', '고른 꿈마다 좋은지 조심할지를 보고, 더 많은 쪽을 알려 드려요. 뱀과 물이 같이 나왔다고 따로 정해진 뜻이 있지는 않거든요.'],
  ['장면을 고르면 더 정확해요', '물린 뱀과 잡은 뱀은 뜻이 달라요. 장면까지 고르시면 그 장면으로 셉니다. 안 고르면 그 꿈에 좋은 장면이 훨씬 많은지, 나쁜 장면이 훨씬 많은지를 봐요. 비슷비슷하면 ‘장면 따라’로 둡니다.'],
  ['기분은 길흉을 바꾸지 않아요', '기분에 맞춰 한 줄 덧붙여 드릴 뿐, 좋은 꿈이 나쁜 꿈으로 바뀌지는 않아요.']
], false)}
<p class="note">고른 것과 찾은 말은 이 화면에서만 쓰고, 저장하거나 통계로 보내지 않아요.</p>
</section>
`;
  write(url, shell({ url, title, desc, body, jsonld: crumbs([{ name: '꿈첩', url: '/' }, { name: '꿈 합쳐 보기', url }]), extraScript: '\n<script src="/js/mix.js" defer></script>' }));
}

/* ---------- 새해 첫 꿈 — /first-dream/ (2026-12-26, 손으로 고른 꿈만. 12~2월에는 홈에도 건다) ----------
 * 일본 하쓰유메 설명은 nippon.com 글로 확인(2026-12-26). 우리나라 쪽은 정해진 날을 단정하지 않는다 */
function firstDreamPage() {
  const url = '/first-dream/';
  const pick = (list) => `<ul class="vl">\n${list.map((k) => { const [a, b] = k.split('/'); const s = bySlug[a], v = s && s.variants.find((x) => x.slug === b); if (!v) throw new Error('first-dream: 없는 꿈 ' + k); return `<li><a href="${vUrl(s, v)}">${esc(v.title)}</a> ${badge(v.luck)}<p>${esc(v.summary)}</p></li>`; }).join('\n')}\n</ul>`;
  const title = '새해 첫 꿈 해몽 — 1월 1일에 꾼 꿈, 좋은 꿈일까요?';
  const desc = '새해 첫날 밤에 꾼 꿈의 뜻. 해돋이·용·돼지처럼 반가운 꿈과, 이빨 빠지는 꿈처럼 놀라기 쉬운 꿈을 나눠서 풀어 드려요. 언제 꾼 꿈을 첫 꿈으로 치는지도 적었어요.';
  const body = `
<div class="overline">꿈첩 · 새해</div>
<h1>새해 첫 꿈, 무슨 뜻일까요?</h1>
<p class="lead">꿈에 나온 것을 누르면 바로 풀이가 나와요.</p>
<nav class="hot fd-hot" aria-label="새해 첫 꿈에 나온 것">${['pig', 'snake', 'dragon', 'sun', 'ancestor', 'money', 'teeth', 'death', 'water', 'fire', 'poop', 'chased'].map((k) => `<a href="${sUrl(bySlug[k])}"><span class="hot-ic">${iconSvg(bySlug[k])}</span>${esc(kkum(bySlug[k].name))}</a>`).join('')}</nav>
${SEARCH('big')}
<a class="mix-link" href="/mix/"><b>여러 가지가 섞여 나왔나요?</b><span>두세 개 골라 합쳐 보기 →</span></a>
<section>
<h2>첫 꿈은 어떻게 읽나요?</h2>
<p>새해라고 풀이가 달라지지는 않아요. 꿈에 무엇이 나왔고 어떤 장면이었는지로 읽어요. 기분 좋은 꿈이었으면 올해 해 보고 싶던 일을 그 핑계로 시작해 보세요.</p>
</section>
<section>
<h2>새해에 꾸면 반가운 꿈</h2>
${pick(['sun/rise', 'dragon/rise', 'pig/house', 'mountain/summit', 'water/clear', 'fire/house', 'ancestor/smile', 'relatives/bow', 'ricecake/tteokguk', 'flower/bloom'])}
</section>
<section>
<h2>2027년은 양띠 해, 양이 나왔다면</h2>
${pick(['sheep/flock', 'sheep/white', 'sheep/hold', 'sheep/headbutt'])}
<p><a href="/d/sheep/">양 꿈 모두 보기</a></p>
</section>
<section>
<h2>놀랐지만 나쁘지 않은 꿈</h2>
<p>깨고 나면 찜찜해도 옛 해몽에서는 좋게 읽는 꿈이에요.</p>
${pick(['death/me', 'poop/step', 'snake/bite', 'blood/bleed'])}
</section>
<section>
<h2>새해 첫날부터 악몽을 꿨다면</h2>
<p>꿈 하나로 한 해가 정해지지는 않아요. 자꾸 무서운 꿈을 꾸신다면 <a href="/ask/nightmare/">악몽 안 꾸는 법</a>도 읽어 보세요.</p>
${pick(['teeth/fall', 'chased/stranger', 'falling/height'])}
</section>
<section>
<h2>언제 꾼 꿈이 첫 꿈인가요?</h2>
<p>딱 정해진 답은 없어요. 1월 1일 밤에 꾼 꿈으로 치는 분도 있고, 설날(2027년 2월 7일) 밤 꿈으로 치는 분도 있어요. 마음에 남는 쪽으로 보세요. 좋은 꿈을 꿨는데 <a href="/ask/tell/">남에게 말해도 되는지</a>, <a href="/ask/valid/">언제까지 가는지</a>도 많이들 물으세요.</p>
</section>
<section>
<h2>일본에서는 후지산, 매, 가지</h2>
<p>일본은 새해 첫 꿈을 <b>하쓰유메</b>라고 불러요. 1월 2일 밤이나 1일 밤에 꾼 꿈을 말하고, 첫째는 후지산, 둘째는 매, 셋째는 가지가 나오면 좋다고 해요. 가지는 일본말 소리가 ‘이루다’와 같아서 들어갔다는 이야기가 있어요. <span class="note"><a href="https://www.nippon.com/en/nipponblog/m00061/" target="_blank" rel="noopener">nippon.com 글(영어)</a></span></p>
</section>
<p class="callout">잊기 전에 <a href="/journal/">꿈 일기</a>에 적어 두면 연말에 다시 볼 수 있어요. 한 해 흐름이 궁금하면 <a href="${SAJU}/tojeong/">2027년 토정비결</a>이나 <a href="https://tarot.sajucheop.com/new-year/">신년 타로</a>도 무료로 볼 수 있어요.</p>
`;
  write(url, shell({ url, title, desc, body, jsonld: [crumbs([{ name: '꿈첩', url: '/' }, { name: '새해 첫 꿈', url }]), { ...article(title, desc, url), datePublished: '2026-12-26' }] }));
}
/* 홈에 거는 때 — 12월 20일~2월 말 */
const FIRST_DREAM_ON = (() => { const md = BUILD_ISO.slice(5, 10); return md >= '12-20' || md <= '02-28'; })();

/* 2026-12-27 꿈 궁금증 — 꿈 이름이 아니라 꿈 자체를 묻는 말(유효기간·말하면·파는 법·악몽…). 글은 data/ask.mjs */
const askUrl = (a) => `/ask/${a.slug}/`;
const askList = (list) => `<nav class="ask-g" aria-label="꿈 궁금증">${list.map((a) => `<a href="${askUrl(a)}"><b>${esc(a.name)}</b><small>${esc(a.sub)}</small></a>`).join('')}</nav>`;
function askPages() {
  const go = (k) => { const [a, b] = k.split('/'), s = bySlug[a], v = b && s && s.variants.find((x) => x.slug === b); if (!s || (b && !v)) throw new Error('ask: 없는 꿈 ' + k); return b ? `<a href="${vUrl(s, v)}"><span class="hot-ic">${iconSvg(s)}</span>${esc(v.title)}</a>` : `<a href="${sUrl(s)}"><span class="hot-ic">${iconSvg(s)}</span>${esc(kkum(s.name.split('·')[0]))}</a>`; };
  ASK.forEach((a, i) => {
    const url = askUrl(a), others = [...ASK.slice(i + 1), ...ASK.slice(0, i)].slice(0, 6);
    const body = `
${crumbNav([['꿈첩', '/'], ['꿈 궁금증', '/ask/']])}
<h1>${esc(a.title.split(' — ')[0])}</h1>
<p class="callout ask-a">${esc(a.a)}</p>
${a.p.map(([h, t], n) => `<section>\n<h2>${esc(h)}</h2>\n${paras(t.split('\n\n').map(esc))}\n</section>${n === 1 ? `\n${dynBanner('kkumcheop')}` : ''}`).join('\n')}
<section>
<h2>이어서 찾아보는 꿈</h2>
<nav class="hot ask-hot">${a.go.map(go).join('')}</nav>
${SEARCH('big')}
</section>
<section>
<h2>다른 궁금증</h2>
${askList(others)}
<a class="more-btn" href="/ask/">꿈 궁금증 ${ASK.length}가지 모두 보기</a>
</section>
${a.src ? `<p class="note">참고: ${a.src.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join(', ')}</p>` : ''}
`;
    write(url, shell({ url, title: a.title, desc: `${a.a} ${a.p[0][1].split('\n\n')[0]}`.match(/^.{70,}?[.?!](?= |$)|^.*$/)[0], body, jsonld: [crumbs([{ name: '꿈첩', url: '/' }, { name: '꿈 궁금증', url: '/ask/' }, { name: a.name, url }]), { ...article(a.title, a.a, url), datePublished: '2026-12-28' }] }));
  });
  const title = '꿈 궁금증 — 꿈 유효기간, 꿈 파는 법, 악몽 안 꾸는 법', desc = `좋은 꿈은 언제까지 갈까, 말하면 효력이 없어질까, 낮잠 꿈은 개꿈일까. 꿈을 두고 많이 묻는 ${ASK.length}가지에 짧게 답했어요.`;
  write('/ask/', shell({ url: '/ask/', title, desc, body: `
${crumbNav([['꿈첩', '/']])}
<h1>꿈 궁금증</h1>
<p class="lead">좋은 꿈을 꿨는데 말해도 되는지, 악몽은 어떻게 하면 덜 꾸는지. 많이들 물으시는 것만 모았습니다.</p>
${askList(ASK)}
`, jsonld: [crumbs([{ name: '꿈첩', url: '/' }, { name: '꿈 궁금증', url: '/ask/' }])] }));
}

function staticPages() {
  const doc = (url, title, desc, body) => write(url, shell({ url, title, desc, body: `<div class="overline">꿈첩</div><h1>${title}</h1><section>${body}</section>` }));
  doc('/about/', '꿈첩 소개', '꿈첩은 사주첩·생일첩과 함께하는 꿈해몽 사전입니다.', `
<p>꿈첩(夢帖)은 <a href="${SAJU}/">사주첩</a>과 <a href="${SAENGIL}/">생일첩</a>을 만든 곳에서 함께 꾸리는 꿈해몽 사이트입니다. 첩(帖)은 글을 모아 묶던 책을 말합니다. 여기에는 꿈 풀이를 한 장씩 모으고 있습니다.</p>
<p>같은 뱀꿈도 물렸는지, 잡았는지, 집에 들어왔는지에 따라 풀이가 다릅니다. 그래서 장면마다 쪽을 따로 두고, 예부터 어떻게 풀었는지와 요즘 어떤 때 꾸는 꿈인지를 같이 적었습니다. 태몽으로도 보는 꿈은 태몽 풀이도 있습니다.</p>
<p>꿈은 앞날을 맞히는 도구가 아닙니다. 아침에 꿈이 마음에 걸릴 때 펴 보고 덮으시면 됩니다. 병이나 돈처럼 큰일은 꿈 말고 전문가에게 물어보세요. 꿈을 두고 많이 묻는 것은 <a href="/ask/">꿈 궁금증</a>에 모아 두었습니다.</p>
<p>찾기 칸에 친 말은 쓰시는 기기 안에서만 찾고 서버로 보내지 않습니다. 찾는 꿈이 없거나 풀이가 이상하면 <a href="/contact/">문의</a>로 알려 주세요.</p>`);
  doc('/contact/', '문의', '꿈첩에 없는 꿈이나 이상한 풀이를 인스타그램 메시지로 알려 주세요. 확인하고 고치거나 새로 씁니다.', `
<p>찾는 꿈이 없거나 풀이가 이상하면 알려 주세요. 확인하고 고치거나 새로 씁니다.</p>
<h3>보내는 곳</h3><p><a href="https://www.instagram.com/sajucheop/" target="_blank" rel="noopener">인스타그램 @sajucheop</a> 메시지로 보내 주세요. 사주첩과 함께 쓰는 계정입니다.</p>
<h3>없는 꿈을 알려 주실 때</h3><p>무엇이 나왔고 어떻게 됐는지 한 줄이면 됩니다. "큰 뱀이 집에 들어왔는데 쫓아냈다"처럼 적어 주시면 알맞은 쪽을 찾거나 새로 쓰기 쉽습니다. 많이 물어보시는 꿈부터 씁니다.</p>
<h3>답하기 어려운 것</h3><p>꿈을 한 분씩 따로 풀어 드리지는 못합니다. 악몽이 이어져 잠을 못 주무신다면 꿈풀이보다 병원 상담이 먼저입니다.</p>
<p class="note">이름이나 전화번호는 적지 마세요.</p>`);
  doc('/terms/', '이용약관', '꿈첩 이용약관.', `
<p>꿈첩(이하 "사이트")은 꿈의 상징을 전통 해몽과 심리학적 관점에서 풀이해 제공하는 무료 정보 서비스입니다.</p>
<h3>1. 콘텐츠의 성격</h3><p>사이트의 해몽은 참고·오락용 콘텐츠이며 미래를 예측하거나 보장하지 않습니다. 건강·재산·인간관계 등 중요한 결정은 반드시 스스로의 판단과 전문가의 조언에 따르세요.</p>
<h3>2. 책임의 한계</h3><p>사이트는 콘텐츠를 이용하다 생긴 어떤 손해에도 책임지지 않습니다.</p>
<h3>3. 저작권</h3><p>사이트의 글과 디자인은 꿈첩에 저작권이 있습니다. 출처를 밝힌 인용과 링크는 자유롭게 하실 수 있으나, 무단 복제·재배포는 금지합니다.</p>
<h3>4. 광고</h3><p>사이트는 쿠팡 파트너스 같은 제휴 광고와 Google AdSense 광고를 실을 수 있고, 그 수익으로 운영합니다.</p>
<p class="note">시행일: 2026-09-05</p>`);
  doc('/privacy/', '개인정보처리방침', '꿈첩 개인정보처리방침.', `
<p>꿈첩은 방문자의 개인정보를 소중히 다룹니다.</p>
<h3>1. 수집하는 정보</h3><p>사이트는 회원가입을 받지 않으며 이름·연락처 등 개인정보를 직접 수집하지 않습니다. 검색창에 넣은 말은 어떤 꿈을 더 풀이할지 정하려고 Google Analytics 통계에 남기며, 누가 찾았는지는 알 수 없습니다. 이름이나 연락처는 검색창에 넣지 마세요.</p>
<h3>2. 쿠키와 제3자 서비스</h3><p>사이트는 방문 통계를 위해 Google Analytics를, 광고 게재를 위해 Google AdSense를 쓸 수 있습니다.${hasCoupang() ? ' 태몽 풀이의 쿠팡 링크(쿠팡 파트너스)를 누르면 쿠팡으로 이동하며, 그 뒤 구매가 생기면 꿈첩이 일정액의 수수료를 받을 수 있습니다. 이 과정의 쿠키는 쿠팡이 관리합니다.' : ''} Google을 비롯한 광고 회사는 쿠키를 이용해 이 사이트나 다른 사이트에 방문한 기록을 바탕으로 광고를 보여 줄 수 있습니다. 맞춤 광고는 <a href="https://adssettings.google.com" rel="noopener">Google 광고 설정</a>이나 <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info</a>에서, 쿠키 사용은 브라우저 설정에서 거부할 수 있습니다. 자세한 내용은 <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">Google 정책 페이지</a>를 참고하세요.</p>
<h3>3. 정보의 보관과 파기</h3><p>사이트가 직접 보관하는 개인정보는 없습니다.</p>
<h3>4. 문의</h3><p>개인정보 관련 문의는 <a href="/contact/">문의</a>에 적힌 곳으로 보내 주세요.</p>
<p class="note">시행일: 2026-09-05</p>`);
  fs.writeFileSync(path.join(OUT, '404.html'), shell({ url: '/404', title: '페이지를 찾을 수 없습니다', desc: '꿈첩', body: `<h1>아직 없는 꿈이에요</h1><p class="lead">주소가 잘못되었거나 아직 풀이하지 않은 꿈입니다. 위 검색창에서 비슷한 상징을 찾아보세요.</p><p class="note"><a href="/">홈으로</a></p>` }));
}

function indexJson() {
  const items = [];
  for (const s of DREAMS) {
    items.push({ t: q(s), u: sUrl(s), k: [s.name, ...(s.aliases || [])].join(' '), l: '' });
    for (const v of s.variants) if (!(HUB[`${s.slug}/${v.slug}`] && v.title === q(bySlug[HUB[`${s.slug}/${v.slug}`]]))) items.push({ t: v.title, u: vUrl(s, v), k: v.k ? s.name + ' ' + v.k : s.name, l: v.luck });
  }
  for (const a of ASK) items.push({ t: a.name, u: askUrl(a), k: a.k, l: '' });
  for (const t of TAEMONG) items.push({ t: t.name + ' 태몽', u: tmUrl(t), k: t.name.split('·').map((n) => n + ' 태몽').join(' 꿈 ') + ' 꿈 ' + t.k.split(',').map((x) => x.trim() + ' 꿈').join(' '), l: '' });
  items.push({ t: '새해 첫 꿈', u: '/first-dream/', k: '새해 첫꿈 새해첫꿈 새해꿈 신년꿈 신년 1월1일꿈 설날꿈', l: '' });   /* 1월 초에 첫 화면에서 이 말로 찾는다 */
  fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(items));
}
function sitemap() {
  const sm = (list) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${list.map((u) => `<url><loc>${SITE}${u}</loc><lastmod>${u === '/' ? BUILD_ISO : modOf(u)}</lastmod></url>`).join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), sm(urls.filter((u) => !gNo(u))));   /* 구글용(robots.txt) */
  fs.writeFileSync(path.join(OUT, 'sitemap-all.xml'), sm(urls));   /* 전체 — 네이버·빙 제출용 */
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
}

/* ---------- 내 꿈 기록 /journal/ — 이 기기에만 저장, 검색 제외·사이트맵 제외 ---------- */
function journalPage() {
  const url = '/journal/';
  const body = `
${crumbNav([['꿈첩', '/']])}
<h1>내 꿈 기록</h1>
<p class="lead">꿈 풀이 페이지에서 ‘이 꿈 기록해 두기’를 누르면 여기에 날짜별로 모여요. 기록은 이 기기(브라우저)에만 남고 어디로도 보내지 않아요.</p>
<div id="dj-sum" class="dj-sum" hidden></div>
<div id="dj-list" class="dj-list"></div>
<div id="dj-empty" class="dj-empty" hidden><b>아직 기록한 꿈이 없어요</b><p>아침에 꾼 꿈을 찾아보고 ‘이 꿈 기록해 두기’를 눌러 보세요. 같은 꿈을 다시 꾸는지, 길몽이 몇 번이었는지 여기서 볼 수 있어요.</p></div>
${sajuBox('오늘 꾼 꿈과 함께, 내 오늘 운세는?')}
`;
  const html = shell({ url, title: '내 꿈 기록 — 꿈첩', desc: '꿈첩에서 기록한 꿈을 날짜별로 모아 봅니다. 기록은 이 기기에만 남습니다.', body, noindex: true, noDyn: true });
  const file = path.join(OUT, 'journal', 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

/* ---------- 실행 ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(SRC, OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'CNAME'), SITE.replace('https://', '') + '\n');
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
for (const s of DREAMS) { symbolPage(s); s.variants.forEach((v, i) => variantPage(s, v, i)); }
CATS.forEach((c) => { if (DREAMS.some((s) => s.cat === c.slug)) catPage(c); });
luckPage('good'); luckPage('bad'); taemongPage(); taemongPages(); firstDreamPage(); mixPage();
homePage(); dictPage(); staticPages(); askPages(); journalPage(); indexJson(); sitemap();
console.log(`꿈첩 빌드 완료: 상징 ${DREAMS.length}, 상황 ${DREAMS.reduce((a, s) => a + s.variants.length, 0)}, 페이지 ${urls.length} · 오늘 ${tg.kor}일`);

/* RSS 피드 — 네이버 서치어드바이저에 한 번 등록하면 새 글을 알아서 가져간다 (tools/feeds.mjs) */
await import('./feeds.mjs');
