/* 태몽마다 한 쪽. 글은 분류별 파일에, 묶음과 차례는 여기에. */
import fruit from './fruit.mjs';
import veg from './veg.mjs';
import water from './water.mjs';
import beast from './beast.mjs';
import small from './small.mjs';
import nature from './nature.mjs';
import beast2 from './beast2.mjs';
import food2 from './food2.mjs';
import people2 from './people2.mjs';
export const TAEMONG = [...fruit, ...veg, ...water, ...beast, ...small, ...nature, ...beast2, ...food2, ...people2];
const L = (x) => x.split(' ');
export const TM_GROUPS = [
  ['큰 동물', L('snake dragon tiger pig bear lion horse cow elephant monkey fox wolf')],
  ['과일과 열매', L('peach apple strawberry grape persimmon chestnut tangerine watermelon')],
  ['물에 사는 것', L('carp fish goldfish whale turtle toad octopus clam crab crocodile snail duck')],
  ['작은 동물과 새', L('puppy cat rabbit deer mouse chicken bird butterfly peacock egg')],
  ['밭에서 나는 것, 먹거리', L('chili pumpkin sweetpotato radish tomato cucumber ginseng mushroom rice ricecake')],
  ['해·달·꽃과 자연', L('sun moon star rainbow sea fire flower rose tree')],
  ['사람과 물건', L('baby twins ancestor celebrity goldring jewel money key shoes book airplane')],
];
export const tmUrl = (t) => `/taemong/${t.slug}/`;
const seen = new Set();
for (const t of TAEMONG) {
  if (seen.has(t.slug)) throw new Error('태몽 겹침: ' + t.slug); seen.add(t.slug);
  if (t.sc.length < 5 || t.body.length < 2 || t.body.join('').length < 220 || !t.gender || !t.k) throw new Error('태몽 글이 모자람: ' + t.slug);
}
for (const t of TAEMONG) if (TM_GROUPS.filter((g) => g[1].includes(t.slug)).length !== 1) throw new Error('태몽 묶음에 없음: ' + t.slug);
