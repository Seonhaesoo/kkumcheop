/* 2026-12-27 새 꿈 묶음을 짧게 적는 도구 — S(기본, [장면표 제목, 줄…], 상황…), V(slug, 제목, g|b|m, 한 줄, 본문, 해 볼 일, 찾는 말) */
const L = { g: 'good', b: 'bad', m: 'mixed' };
export const V = (slug, title, l, summary, body, advice, k) => ({ slug, title, luck: L[l], summary, body, advice, ...(k ? { k } : {}) });
export const S = (o, deep, ...variants) => ({ taemong: null, related: [], ...o, name: o.name, q: o.q || o.name.split('·')[0] + ' 꿈', h1: o.h1 || (o.name.includes('·') ? o.name + ' 꿈 해몽' : ''), fresh: '2026-12-27', deep: { h2: deep[0], rows: deep.slice(1), date: '2026-12-27' }, variants });
