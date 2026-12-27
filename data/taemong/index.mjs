/* 태몽마다 한 쪽. 글은 분류별 파일에, 묶음과 차례는 여기에. */
import fruit from './fruit.mjs';
import veg from './veg.mjs';
import water from './water.mjs';
import beast from './beast.mjs';
import small from './small.mjs';
import nature from './nature.mjs';
export const TAEMONG = [...fruit, ...veg, ...water, ...beast, ...small, ...nature];
export const TM_GROUPS = [
  ['큰 동물', beast.map((t) => t.slug)],
  ['과일과 열매', fruit.map((t) => t.slug)],
  ['물에 사는 것', water.map((t) => t.slug)],
  ['채소와 보석', veg.map((t) => t.slug)],
  ['작은 동물과 새', small.map((t) => t.slug)],
  ['해·달·꽃·아기', nature.map((t) => t.slug)],
];
export const tmUrl = (t) => `/taemong/${t.slug}/`;
const seen = new Set();
for (const t of TAEMONG) {
  if (seen.has(t.slug)) throw new Error('태몽 겹침: ' + t.slug); seen.add(t.slug);
  if (t.sc.length < 5 || t.body.length < 2 || t.body.join('').length < 220 || !t.gender || !t.k) throw new Error('태몽 글이 모자람: ' + t.slug);
}
