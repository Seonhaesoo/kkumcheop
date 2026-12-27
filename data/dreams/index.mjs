/* 꿈첩 콘텐츠 색인 — 분류와 상징 모음
 * 상징 스키마:
 *  { slug, name, cat, q?('뱀꿈' 같은 검색형 표기, 기본 name+'꿈'), aliases?: [], hot?: true,
 *    lead: 한 줄 요약, intro: [문단...], psych?: 문단, luckNote: 길흉 판단 한 줄, repeat?: 반복해서 꿀 때 한 줄,
 *    taemong?: 문단 | null, related?: [slug...],
 *    variants: [{ slug, title, luck: 'good'|'bad'|'mixed', summary: 한 줄, body: 문단(빈 줄로 구분 가능), advice: 한 줄 }] } */
import animals from './animals.mjs';
import bodyMoney from './body-money.mjs';
import spiritLovePerson from './spirit-love-person.mjs';
import actionNature from './action-nature.mjs';
import objectEtc from './object-etc.mjs';
import peoplePlaces from './people-places.mjs';
import emotionMisc from './emotion-misc.mjs';
import misc8 from './misc-8.mjs';
import animals2 from './animals-2.mjs';
import bodyObject2 from './body-object-2.mjs';
import action2 from './action-2.mjs';
import naturePlace2 from './nature-place-2.mjs';
import animalsPlaces3 from './animals-places-3.mjs';
import objectBody3 from './object-body-3.mjs';
import misc15 from './misc-15.mjs';
import misc16 from './misc-16.mjs';
import misc17 from './misc-17.mjs';
import misc18 from './misc-18.mjs';
import misc19 from './misc-19.mjs';
import misc20 from './misc-20.mjs';
import misc21 from './misc-21.mjs';
import misc22 from './misc-22.mjs';
import misc23 from './misc-23.mjs';
import n27animals from './n27/animals.mjs';
import n27animals2 from './n27/animals2.mjs';
import n27food from './n27/food.mjs';
import n27people from './n27/people.mjs';
import n27things from './n27/things.mjs';
import n28body from './n28/body.mjs';
import n28life from './n28/life.mjs';
import n28myth from './n28/myth.mjs';
import n28food from './n28/food.mjs';
import n28people from './n28/people.mjs';
import n28things from './n28/things.mjs';
import n28wear from './n28/wear.mjs';
import n28misc from './n28/misc28.mjs';
import { EXTRA_VARIANTS } from './extra-1212.mjs';
import { EXTRA_VARIANTS_B } from './extra-1212b.mjs';
import { EXTRA_VARIANTS_C } from './extra-1226.mjs';
import { EXTRA_VARIANTS_D } from './extra-1226b.mjs';
import { EXTRA_VARIANTS_E, MORE_K } from './extra-1227.mjs';
import { EXTRA_VARIANTS_F, MORE_K2 } from './extra-1227b.mjs';

export const CATS = [
  { slug: 'animal', name: '동물', desc: '뱀, 돼지, 개, 호랑이, 용이 나온 꿈. 덤벼들었는지 품에 안겼는지에 따라 풀이가 갈립니다.' },
  { slug: 'person', name: '사람', desc: '가족, 연인, 전 애인, 연예인, 모르는 사람이 나온 꿈. 그 사람보다 내 마음이 먼저 보이는 꿈입니다.' },
  { slug: 'body', name: '신체', desc: '이빨, 머리카락, 피, 눈처럼 몸이 나온 꿈. 이빨은 식구, 머리카락은 기운으로 보는 식으로 자리마다 뜻이 다릅니다.' },
  { slug: 'nature', name: '자연·날씨', desc: '물, 불, 바다, 산, 비, 눈, 하늘이 나온 꿈. 물이 맑았는지 흐렸는지, 불이 잘 탔는지부터 떠올려 보세요.' },
  { slug: 'object', name: '사물', desc: '신발, 차, 집, 옷, 거울이 나온 꿈. 새것이었는지 망가졌는지, 얻었는지 잃어버렸는지를 봅니다.' },
  { slug: 'money', name: '돈·재물', desc: '돈을 줍는 꿈, 잃는 꿈, 복권이나 금, 보석이 나온 꿈. 줍는다고 다 좋고 잃는다고 다 나쁜 것은 아니라서 장면을 꼭 보셔야 합니다.' },
  { slug: 'action', name: '행동·상황', desc: '떨어지고, 쫓기고, 날고, 시험 보고, 늦는 꿈. 요즘 무엇에 쫓기는지 가장 솔직하게 나오는 꿈들입니다.' },
  { slug: 'place', name: '장소', desc: '학교, 화장실, 집, 병원, 바다에 있던 꿈. 그곳이 밝고 편했는지, 헤매고 답답했는지를 먼저 떠올려 보세요.' },
  { slug: 'spirit', name: '죽음·귀신·조상', desc: '죽는 꿈, 돌아가신 분, 귀신, 장례식 꿈. 깨고 나면 무섭지만 좋게 푸는 꿈이 꽤 많습니다.' },
  { slug: 'love', name: '연애·결혼·임신', desc: '결혼하는 꿈, 임신하는 꿈, 바람피우는 꿈, 고백받는 꿈. 겉으로 보이는 것과 풀이가 다를 때가 많습니다.' },
  { slug: 'food', name: '음식', desc: '과일, 고기, 밥, 술을 먹는 꿈. 맛있게 먹었으면 대체로 반갑게 풀고, 과일은 태몽으로도 봅니다.' },
  { slug: 'disaster', name: '사고·재난', desc: '교통사고, 불, 지진, 전쟁이 난 꿈. 무사히 빠져나왔는지가 풀이를 가릅니다.' }
];

export const DREAMS = [...animals, ...bodyMoney, ...spiritLovePerson, ...actionNature, ...objectEtc, ...peoplePlaces, ...emotionMisc, ...misc8, ...animals2, ...bodyObject2, ...action2, ...naturePlace2, ...animalsPlaces3, ...objectBody3, ...misc15, ...misc16, ...misc17, ...misc18, ...misc19, ...misc20, ...misc21, ...misc22, ...misc23,
  ...n27animals, ...n27animals2, ...n27food, ...n27people, ...n27things, ...n28food, ...n28people, ...n28things, ...n28myth, ...n28life, ...n28body, ...n28wear, ...n28misc];   /* n27 = 2026-12-27 이름으로 찾는데 쪽이 없던 꿈 */
/* 2026-12-12 상황 보강 3차(extra-1212.mjs) — 기존 상징 뒤에 상황을 붙인다 */
for (const s of DREAMS) for (const X of [EXTRA_VARIANTS, EXTRA_VARIANTS_B, EXTRA_VARIANTS_C, EXTRA_VARIANTS_D, EXTRA_VARIANTS_E, EXTRA_VARIANTS_F]) if (X[s.slug]) s.variants.push(...X[s.slug]);
for (const [k, w] of [...Object.entries(MORE_K), ...Object.entries(MORE_K2)]) { const [a, b] = k.split('/'), v = DREAMS.find((s) => s.slug === a).variants.find((x) => x.slug === b); v.k = ((v.k || '') + ' ' + w).trim(); }
