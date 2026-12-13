/* 꿈첩 그림 (2026-12-13, 시안 C) — 상징 그림 + 장면 표시를 SVG 코드로 그린다(이미지 파일 없음).
 * - ICONS: 상징별 선 그림(24×24). 아직 안 그린 상징은 분류 그림(CAT_ICONS)으로 대신한다 — 그리는 대로 ICONS 에 더하면 저절로 바뀐다.
 * - BADGES: 장면 제목의 말(빠지는·물리는·피·잡는…)로 고르는 작은 표시, 그림 오른쪽 아래 동그라미.
 * - TINTS: 흰·검은·누런·빨간·파란… 색 말이 있으면 그림 뒤에 그 색 동그라미.
 * 글(제목·풀이)은 그대로 HTML 에 있고, 그림은 꾸밈이라 aria-hidden. */

const P = (d, extra = '') => `<path d="${d}"${extra}/>`;
const C = (cx, cy, r, extra = '') => `<circle cx="${cx}" cy="${cy}" r="${r}"${extra}/>`;
const DOT = ' fill="currentColor" stroke="none"';
const WHITE = ' fill="#FFFFFF"';
const TOOTH = 'M7 3.5c-2.3 0-4 1.8-4 4.4 0 2.2.9 3.7 1.4 5.8.6 2.3.7 7 2.6 7 1.7 0 1.8-4.6 3.8-4.6h2.4c2 0 2.1 4.6 3.8 4.6 1.9 0 2-4.7 2.6-7 .5-2.1 1.4-3.6 1.4-5.8 0-2.6-1.7-4.4-4-4.4-1.8 0-2.7 1.1-4.5 1.1S8.8 3.5 7 3.5z';
const HEART = 'M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z';
const DROP = 'M12 3.5c3.6 4.6 6 7.8 6 10.7a6 6 0 0 1-12 0c0-2.9 2.4-6.1 6-10.7z';
const FLAME = 'M12 21c-4 0-6.5-2.6-6.5-6 0-3.5 2.5-5.5 3.5-9 1.5 1.5 2 3 2 4.5 1-1 1.8-2.5 2-4 2.7 2 5.5 5 5.5 8.5 0 3.4-2.5 6-6.5 6z';
const PERSON = C(12, 8, 3.5) + P('M5 20c.8-4 3.6-6 7-6s6.2 2 7 6');
const TWO = C(8, 8, 2.6) + C(16, 8, 2.6) + P('M3 19c.5-3.5 2.5-5.5 5-5.5s4.5 2 5 5.5M11 19c.5-3.5 2.5-5.5 5-5.5s4.5 2 5 5.5');
const WAVES = P('M2 9c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0M2 14c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0M2 19c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0');
const RUN = C(14.5, 4.8, 2) + P('M9.5 21l2.8-5.6 2.7 1.8V21M6.5 12l3.6-3 3 .8 2 3.2 3 1M12.3 15.4l1.3-5.8');

/* 분류 그림 — 상징 그림이 아직 없을 때 */
export const CAT_ICONS = {
  animal: C(7, 9, 2) + C(12, 6.5, 2) + C(17, 9, 2) + P('M8 16.5c0-2.5 2-4.5 4-4.5s4 2 4 4.5c0 1.6-1.2 2.5-2.4 2.5-.8 0-1-.5-1.6-.5s-.8.5-1.6.5C9.2 19 8 18.1 8 16.5z'),
  person: PERSON,
  body: P('M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z') + C(12, 12, 2.8),
  nature: P('M7 18h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.2A3.5 3.5 0 0 0 7 18z'),
  object: P('M4 8l8-4 8 4v8l-8 4-8-4z') + P('M4 8l8 4 8-4M12 12v8'),
  money: C(12, 12, 8) + P('M8.5 9.5l1.6 5 1.9-4 1.9 4 1.6-5M8 12h8'),
  action: RUN,
  place: P('M4 11l8-6.5 8 6.5') + P('M6 9.5V20h12V9.5') + P('M10 20v-5h4v5'),
  spirit: P('M6 20V11a6 6 0 0 1 12 0v9l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5z') + C(10, 11, 0.9, DOT) + C(14, 11, 0.9, DOT),
  love: P(HEART),
  food: P('M3.5 11h17a8.5 8.5 0 0 1-17 0z') + P('M9 7.5c0-1.5 1-2 1-3.5M13 7.5c0-1.5 1-2 1-3.5'),
  disaster: P('M13 3L5 14h6l-1 7 8-11h-6z'),
};

/* 상징 그림 — 많이 찾는 상징부터. 없는 상징은 분류 그림 */
export const ICONS = {
  teeth: P(TOOTH, WHITE) + P('M7.2 6.4c-1.1.2-1.8 1-1.9 2.2', ' stroke-width="1"'),
  snake: P('M4 19.5c3 .5 7 0 9.5-1.5s2.5-4-.5-5-7-1-7.5-3.5S8 5 12 5.2c1.8.1 3 .4 4 .8', ' stroke-width="3.6"') + P('M4 19.5c3 .5 7 0 9.5-1.5s2.5-4-.5-5-7-1-7.5-3.5S8 5 12 5.2c1.8.1 3 .4 4 .8', ' stroke="#F3E6C8" stroke-width="1.3" stroke-dasharray="1.2 2.2"') + `<ellipse cx="18" cy="6.6" rx="2.7" ry="2" transform="rotate(18 18 6.6)" fill="currentColor"/>` + C(18.9, 6.1, 0.55, ' fill="#FFFFFF" stroke="none"') + P('M20.6 7.6l1.7.3M20.6 7.6l1.2 1.2', ' stroke="#D9534F" stroke-width="1"'),
  pig: P('M6.3 7.6L5 3.8l3.6 2.1M17.7 7.6L19 3.8l-3.6 2.1') + C(12, 12.5, 7, WHITE) + `<ellipse cx="12" cy="14.6" rx="3" ry="2.2"/>` + C(11, 14.6, 0.55, DOT) + C(13, 14.6, 0.55, DOT) + C(9, 10.6, 0.75, DOT) + C(15, 10.6, 0.75, DOT),
  dog: P('M7 6.2c-2 0-3.5 2-3.5 5 0 1.5 1 2.5 2 2.5L7 9.2M17 6.2c2 0 3.5 2 3.5 5 0 1.5-1 2.5-2 2.5L17 9.2') + P('M7 7.6C7.8 5.9 9.6 5 12 5s4.2.9 5 2.6V14a5 5 0 0 1-10 0z', WHITE) + C(10, 11, 0.75, DOT) + C(14, 11, 0.75, DOT) + P('M10.9 14h2.2l-1.1 1.3z', ' fill="currentColor"'),
  cat: P('M5 10V4.6l4 3h6l4-3V10a7 7 0 0 1-14 0z', WHITE) + C(9.5, 11, 0.75, DOT) + C(14.5, 11, 0.75, DOT) + P('M11.2 13.4h1.6l-.8 1z', ' fill="currentColor"') + P('M2.5 12.5h4M2.8 15l3.9-1M21.5 12.5h-4M21.2 15l-3.9-1'),
  tiger: C(6.6, 7.4, 2.2, WHITE) + C(17.4, 7.4, 2.2, WHITE) + C(12, 13, 7, WHITE) + P('M12 6.2v2.3M9.3 6.8l.6 1.7M14.7 6.8l-.6 1.7M5.4 12.5h2M18.6 12.5h-2') + C(9.5, 12, 0.75, DOT) + C(14.5, 12, 0.75, DOT) + P('M11 15h2l-1 1.2zM12 16.2v1.3', ' fill="currentColor"'),
  dragon: P('M3.5 17.5c2-4 4.2-4.2 6.2-1s4.2 3.2 6.2-1 2.8-6 4.6-8') + P('M20.5 7.5l-1.6-2.8M20.5 7.5l2.6-1.1') + C(19.6, 8.6, 0.6, DOT) + P('M6 15.4l-1-1.6M12 16.8l-.4-1.9M16.8 13.4l-1.6-.8'),
  fish: P('M3 12c3-5 9-6 13-2l4-3v10l-4-3c-4 4-10 3-13-2z', WHITE) + C(7.5, 11, 0.85, DOT) + P('M11 9.5c1 1.5 1 3.5 0 5'),
  bug: `<ellipse cx="12" cy="14" rx="5" ry="6" fill="#FFFFFF"/>` + C(12, 7, 2.2, WHITE) + P('M12 8.5V20M7 12l-3-1.5M7 15.5H3.5M7.5 18.5L5 21M17 12l3-1.5M17 15.5h3.5M16.5 18.5L19 21M11 5l-1.5-2M13 5l1.5-2'),
  sheep: P('M6 15a3 3 0 0 1 .5-6 3.5 3.5 0 0 1 6-1.5 3.5 3.5 0 0 1 6 2 3 3 0 0 1-.5 5.5z', WHITE) + P('M8.5 15v4M15.5 15v4') + `<ellipse cx="5.4" cy="12" rx="2" ry="2.6" fill="#FFFFFF"/>` + C(5, 11.6, 0.5, DOT),
  bird: P('M4 13c2-4 6-5 9-3l5-2-2 4c0 4-4 7-9 6l-3 2 1-3c-1-1-1.3-2.5-1-4z', WHITE) + C(14.6, 10.2, 0.6, DOT) + P('M9 13.5c1.5-.5 3-.5 4 .5'),
  rat: P('M4 16c0-4 3.5-7.5 8-7.5 3 0 5 1.5 6.5 3.5l2.5 1-2.5 1.5c-1 1.5-3 2.5-6.5 2.5H6.5') + C(9.5, 8.2, 1.8, WHITE) + C(17.5, 12.4, 0.55, DOT) + P('M6.5 16c-2 0-3.5 1.5-3.5 3s2 2 3 1'),
  cow: P('M6 6.5L3.5 5M18 6.5L20.5 5') + P('M6 7c1-1.5 3.5-2 6-2s5 .5 6 2v6c0 4-2.5 7-6 7s-6-3-6-7z', WHITE) + `<ellipse cx="12" cy="16" rx="3.5" ry="2.4"/>` + C(10.7, 16, 0.5, DOT) + C(13.3, 16, 0.5, DOT) + C(9.4, 10.5, 0.75, DOT) + C(14.6, 10.5, 0.75, DOT),
  horse: P('M7 21v-6c0-3 1-5 3-7l-1-4 3 2c3 0 6 2 7 5l1 3-2 1-3-2v8', WHITE) + C(13.5, 9, 0.6, DOT) + P('M10 8c-2 1-3 3-3.5 5'),
  rabbit: P('M9 10V5a1.8 1.8 0 0 1 3.6 0v4.5M12.4 9.5V4.5a1.8 1.8 0 0 1 3.6 0V10', WHITE) + C(12, 15, 5.5, WHITE) + C(10, 14.5, 0.7, DOT) + C(14, 14.5, 0.7, DOT) + P('M11.2 16.6h1.6l-.8.9z', ' fill="currentColor"'),
  chicken: P('M8 20c-3 0-4.5-2.5-4-5s3-4 5-4V7a3 3 0 0 1 6 0v1l2.5 1-2.5 1v4c3 0 5 2 5 4s-2 2-4 2z', WHITE) + P('M10 4.5l1-2 1 1.5 1-1.5') + C(12.2, 7.5, 0.6, DOT),
  turtle: P('M5 15c0-4.5 3-7.5 7-7.5s7 3 7 7.5z', WHITE) + P('M5 15h14M9 15l1.5-4h3L15 15M12 7.5v3.5') + P('M19 13c1.5 0 2.5-.8 2.5-2s-1-1.6-2-1.2M7 15l-1 3M17 15l1 3'),
  frog: C(8, 7.5, 2.4, WHITE) + C(16, 7.5, 2.4, WHITE) + P('M4.5 12c0-2.5 3.4-4 7.5-4s7.5 1.5 7.5 4c0 4-3.4 7-7.5 7S4.5 16 4.5 12z', WHITE) + C(8, 7.5, 0.8, DOT) + C(16, 7.5, 0.8, DOT) + P('M9 14c1.8 1.4 4.2 1.4 6 0'),
  bear: C(6.5, 6.5, 2.4, WHITE) + C(17.5, 6.5, 2.4, WHITE) + C(12, 13, 7.5, WHITE) + `<ellipse cx="12" cy="15.5" rx="3" ry="2.3"/>` + C(12, 14.6, 0.8, DOT) + C(9, 11, 0.8, DOT) + C(15, 11, 0.8, DOT),
  bee: `<ellipse cx="12" cy="14" rx="4.5" ry="5.5" fill="#FFFFFF"/>` + P('M7.8 12.5h8.4M7.6 15.5h8.8') + P('M10.5 8.8C8 6 4 6.5 4.5 9s3.5 3 6 1.5M13.5 8.8C16 6 20 6.5 19.5 9s-3.5 3-6 1.5') + P('M10.5 8.5L9 5.5M13.5 8.5L15 5.5'),
  hair: P('M12 3c-5 0-7.5 3.5-7.5 8 0 4 1 7 1 10M12 3c5 0 7.5 3.5 7.5 8 0 4-1 7-1 10M12 3c-2 3-3 6-3 18M12 3c2 3 3 6 3 18'),
  blood: P(DROP, ' fill="#E5736A"'),
  urine: P(DROP, ' fill="#F2DC7C"') + P('M9.5 15a2.5 2.5 0 0 0 2.5 2.5', ' stroke-width="1.2"'),
  eyes: P('M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6S2.5 12 2.5 12z', WHITE) + C(12, 12, 3) + C(12, 12, 1.2, DOT),
  hands: P('M8 13V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-4.6-2.5L4 14.5a1.5 1.5 0 0 1 2.4-1.8L8 14', WHITE),
  face: C(12, 12, 8, WHITE) + C(9, 10.5, 0.8, DOT) + C(15, 10.5, 0.8, DOT) + P('M9 15c1.8 1.5 4.2 1.5 6 0'),
  vomit: C(12, 10, 6.5, WHITE) + P('M9 8.5h1.5M13.5 8.5H15M10 12.5h4') + P('M11 16.5c0 2 1 3 1 4.5M13 16.5c0 1.5.8 2.5 1.5 3.5', ' stroke="#8FB86A"'),
  poop: P('M6 19h12a2.5 2.5 0 0 0 .5-5H18a2.5 2.5 0 0 0-1-4.6h-.5A2.5 2.5 0 0 0 14 6c0-1.5-1-2.5-2.5-2.5.6 1.2-.2 2.5-1.5 2.5A2.5 2.5 0 0 0 7.5 9.4H7a2.3 2.3 0 0 0-1 4.6h-.5A2.5 2.5 0 0 0 6 19z', ' fill="#D8B48A"') + C(10, 12.5, 0.7, DOT) + C(14, 12.5, 0.7, DOT) + P('M10.5 15c1 .8 2 .8 3 0'),
  money: `<rect x="2.5" y="6.5" width="19" height="11" rx="1.5" fill="#E9F2DD"/>` + C(12, 12, 2.6) + P('M5.5 9.5v5M18.5 9.5v5'),
  gold: P('M7 4h10l4 5-9 11L3 9z', ' fill="#F7E3A1"') + P('M3 9h18M9.5 4L8 9l4 11 4-11-1.5-5'),
  lottery: P('M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4z', ' fill="#FFF3D1"') + P('M15 7v10', ' stroke-dasharray="1.5 1.5"') + P('M7 11h5M7 13.5h3'),
  gambling: `<rect x="4" y="4" width="16" height="16" rx="3.5" fill="#FFFFFF"/>` + C(8.5, 8.5, 1.1, DOT) + C(15.5, 15.5, 1.1, DOT) + C(12, 12, 1.1, DOT) + C(15.5, 8.5, 1.1, DOT) + C(8.5, 15.5, 1.1, DOT),
  death: C(12, 8, 2) + P('M12 3.5v2M12 10.5v2M7.5 8h2M14.5 8h2M8.8 4.8l1.4 1.4M13.8 9.8l1.4 1.4M8.8 11.2l1.4-1.4M13.8 6.2l1.4-1.4') + P('M12 12.5V21M12 17c-2 0-3.5-1-4-2.5M12 18.5c2 0 3.5-1 4-2.5'),
  ancestor: P('M4 8.5h16') + P('M8 8.5c0-3 1.8-4.5 4-4.5s4 1.5 4 4.5', WHITE) + C(12, 12.5, 3, WHITE) + P('M5.5 21c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5'),
  ghost: CAT_ICONS.spirit,
  grave: P('M3 20h18') + P('M5 20c0-5 3-9 7-9s7 4 7 9', WHITE) + P('M12 4v5M10 6h4'),
  pregnancy: C(12, 12, 8.5, WHITE) + C(12.5, 10, 2.2) + P('M8.8 16.2c.6-2 1.9-3 3.7-3s3 1 3.6 3'),
  marriage: C(9, 13.5, 5) + C(15, 13.5, 5) + P('M13 4.5l2 2.5 2-2.5', ' fill="#F7E3A1"'),
  kiss: P('M3 12c2-3 4.5-4.5 6.5-3.5.9.4 1.6.9 2.5.9s1.6-.5 2.5-.9c2-1 4.5.5 6.5 3.5-2.5 3.8-5.5 5.5-9 5.5S5.5 15.8 3 12z', ' fill="#F4B3AE"') + P('M3 12c3 1 6 1.5 9 1.5s6-.5 9-1.5'),
  affair: P('M9.5 19S3 15 3 10.3A3.6 3.6 0 0 1 9.5 8.2 3.6 3.6 0 0 1 16 10.3c0 4.7-6.5 8.7-6.5 8.7z', ' fill="#F4B3AE"') + P('M15.5 17s5.5-3.4 5.5-7.4A3 3 0 0 0 15.5 7.8', ' stroke-dasharray="2 1.8"'),
  breakup: P(HEART, ' fill="#F4B3AE"') + P('M12.6 7.8l-1.8 3.4 2.4 1.6-1.8 3.8'),
  confession: P(HEART, ' fill="#F4B3AE"') + P('M12 3V1.5M17.5 4.5l1-1M6.5 4.5l-1-1'),
  spouse: TWO + P('M12 4.2s-1.6-1-1.6-2a.9.9 0 0 1 1.6-.5.9.9 0 0 1 1.6.5c0 1-1.6 2-1.6 2z', ' fill="#E5736A" stroke="none"'),
  ex: P(HEART, ' stroke-dasharray="2.2 2"') + P('M8 12.5h7M8 12.5l2-2M8 12.5l2 2'),
  celebrity: P('M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z', ' fill="#F7E3A1"'),
  baby: C(12, 13, 7, WHITE) + P('M12 6c0-1.6 1-2.5 2.2-2.5') + C(9.5, 12, 0.75, DOT) + C(14.5, 12, 0.75, DOT) + P('M10 15.5c1.2 1 2.8 1 4 0'),
  parents: TWO + P('M12 3.6s-1.4-.9-1.4-1.7a.8.8 0 0 1 1.4-.4.8.8 0 0 1 1.4.4c0 .8-1.4 1.7-1.4 1.7z', ' fill="currentColor" stroke="none"'),
  friend: TWO,
  stranger: C(12, 8, 3.5, ' fill="#B9AB95"') + P('M5 20c.8-4 3.6-6 7-6s6.2 2 7 6', ' fill="#B9AB95"') + P('M11 7.5a1.2 1.2 0 1 1 1.8 1c-.5.3-.8.6-.8 1.2', ' stroke="#FFFFFF"'),
  child: C(12, 9, 3) + P('M7 20c.6-3.4 2.6-5.2 5-5.2s4.4 1.8 5 5.2'),
  grandparent: PERSON + P('M17 13l2.5 7', ' stroke-width="1.6"'),
  falling: P('M3 5h7v16') + C(16, 17, 2.2) + P('M16 4v7M13 6v4M19 6v4'),
  chased: RUN + P('M2.5 9h3M1.5 12.5h3.5M2.5 16h3'),
  flying: P('M2 12c3-1 6-1 10 1 4-2 7-2 10-1-3 3-6 4-10 2-4 2-7 1-10-2z', WHITE) + C(12, 9.5, 1.8),
  exam: P('M6 3h9l3 3v15H6z', WHITE) + P('M15 3v3h3M9 12l2 2 4-4M9 17h6'),
  late: C(12, 13, 7, WHITE) + P('M12 9v4l3 2M5 5l3-2M19 5l-3-2'),
  crying: C(12, 12, 8, WHITE) + P('M8.5 10h2M13.5 10h2M9 16.5c1.8-1.5 4.2-1.5 6 0') + P('M9.5 12c.9 1.2 1.3 2 1.3 2.6a1.3 1.3 0 0 1-2.6 0c0-.6.4-1.4 1.3-2.6z', ' fill="#8FBDEA" stroke="none"'),
  laughing: C(12, 12, 8, WHITE) + P('M8.5 10.5c.5-1 1.5-1 2 0M13.5 10.5c.5-1 1.5-1 2 0') + P('M8 13.5h8a4 4 0 0 1-8 0z', ' fill="currentColor"'),
  fighting: P('M4 20L14 10M14 10l2-2 4 4-2 2zM20 20L10 10M10 10L8 8 4 12l2 2z'),
  lostway: P('M12 21V3M12 5h7l2 2-2 2h-7M12 11H5l-2 2 2 2h7'),
  travel: `<rect x="5" y="7" width="14" height="12" rx="2" fill="#FFFFFF"/>` + P('M9 7V4.5h6V7M9 11v4M15 11v4M7.5 19v1.5M16.5 19v1.5'),
  water: P(DROP, ' fill="#BFDDF5"') + P('M9 14.5a3 3 0 0 0 3 3', ' stroke-width="1.2"'),
  fire: P(FLAME, ' fill="#F8C690"') + P('M12 21c-1.7 0-2.8-1.1-2.8-2.7 0-1.6 1.4-2.6 2.8-4.3 1.4 1.7 2.8 2.7 2.8 4.3 0 1.6-1.1 2.7-2.8 2.7z', ' fill="#FBE3A8"'),
  sea: WAVES,
  rain: P('M7 14h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.2A3.5 3.5 0 0 0 7 14z', WHITE) + P('M8 17l-1 3M12 17l-1 3M16 17l-1 3'),
  sun: C(12, 12, 4.2, ' fill="#F7E3A1"') + P('M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8'),
  snow: P('M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M10 4.5l2 2 2-2M10 19.5l2-2 2 2'),
  mountain: P('M2.5 19.5l6.5-11 4 6 2.5-3.5 6 8.5z', WHITE) + P('M7.2 11.5L9 8.5l1.8 2.7'),
  flower: C(12, 6, 2.6, WHITE) + C(15.8, 8.8, 2.6, WHITE) + C(14.4, 13.2, 2.6, WHITE) + C(9.6, 13.2, 2.6, WHITE) + C(8.2, 8.8, 2.6, WHITE) + C(12, 10, 1.7, ' fill="#F7E3A1"') + P('M12 15.8V21M12 19.2c-1.5-1.8-3.5-2-4.5-1.5'),
  tree: C(12, 9, 6, WHITE) + P('M12 13v8M12 16l-2.5-2M12 17.5l2.5-2'),
  sky: P('M12 3.5l1.6 3.4 3.7.5-2.7 2.6.7 3.7L12 12l-3.3 1.7.7-3.7-2.7-2.6 3.7-.5z', ' fill="#F7E3A1"') + C(5, 17, 1, DOT) + C(19, 16, 1.2, DOT) + C(11, 19.5, 0.8, DOT),
  storm: P('M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8'),
  shoes: P('M3 15V8h5l2 3 5 1.5c3 .8 6 1.8 6 4V18H3z', WHITE) + P('M3 15h18M10 11l-1 2M12.5 11.8l-1 2'),
  car: P('M3.5 16v-3.5L6 8h12l2.5 4.5V16z', WHITE) + P('M3.5 12.5h17') + C(7.5, 16.5, 2, WHITE) + C(16.5, 16.5, 2, WHITE),
  clothes: P('M8.5 3.5L4 6l1.8 4 2-1V20h8.4V9l2 1L20 6l-4.5-2.5c-.5 1.5-1.8 2.5-3.5 2.5s-3-1-3.5-2.5z', WHITE),
  mirror: `<ellipse cx="12" cy="10" rx="6" ry="7" fill="#E7F1FA"/>` + P('M12 17v4M9 21h6M9.5 7l2-2'),
  knife: P('M4 20l9-9M13 11l6.5-6.5c1 2 .5 5-2 7.5L15 14.5z', WHITE) + P('M5.5 18.5l-2 2'),
  bag: `<rect x="4" y="8" width="16" height="12" rx="2.5" fill="#FFFFFF"/>` + P('M8.5 8V6.5a3.5 3.5 0 0 1 7 0V8'),
  phone: `<rect x="6.5" y="2.5" width="11" height="19" rx="2.5" fill="#FFFFFF"/>` + P('M10.5 18.5h3'),
  key: C(8, 12, 4, WHITE) + P('M12 12h9M18 12v3M21 12v2.5') + C(8, 12, 1.2, DOT),
  clock: C(12, 12, 8.5, WHITE) + P('M12 7v5l3.5 2'),
  book: P('M4 5.5c2.5-1 5-1 8 .8v13c-3-1.8-5.5-1.8-8-.8zM20 5.5c-2.5-1-5-1-8 .8v13c3-1.8 5.5-1.8 8-.8z', WHITE),
  bed: P('M3 18V7M3 13h18v5M21 13a3 3 0 0 0-3-3h-7v3') + C(7, 10.5, 1.8),
  ring: C(12, 14.5, 5.5) + P('M9.5 6l2.5-3 2.5 3-2.5 3z', ' fill="#BFE0F0"'),
  umbrella: P('M3 12a9 9 0 0 1 18 0z', WHITE) + P('M12 12v6.5a2 2 0 0 1-4 0M12 3v0'),
  airplane: P('M21 4.5L3 11l6 2.5 2.5 6.5L21 4.5zM9 13.5L21 4.5', WHITE),
  ship: P('M3 15h18l-2.5 5h-13z', WHITE) + P('M12 3v12M12 4l6 8h-6') + P('M2 21.5c2-1 4-1 6 0s4 1 6 0 4-1 6 0'),
  house: CAT_ICONS.place,
  school: P('M3 10l9-5 9 5-9 5z', WHITE) + P('M7 12.2V17c3 2 7 2 10 0v-4.8M21 10v6'),
  hospital: `<rect x="4" y="4" width="16" height="16" rx="3" fill="#FFFFFF"/>` + P('M12 8v8M8 12h8', ' stroke="#E5736A" stroke-width="2.4"'),
  stairs: P('M3 20h4v-4h4v-4h4V8h4V4h2'),
  toilet: P('M6 4h7v6H6z', WHITE) + P('M4 10h15a7 7 0 0 1-7 7H9l1 3.5H7.5L6 15.5A6 6 0 0 1 4 10z', WHITE),
  fruit: P('M12 7.5c-1.5-1-5.5-1.5-6.5 2.5-1 4 1.5 10 4.5 10 1 0 1.3-.5 2-.5s1 .5 2 .5c3 0 5.5-6 4.5-10-1-4-5-3.5-6.5-2.5z', ' fill="#F4B3AE"') + P('M12 7.5c0-2 .5-3.5 2-4.5M12.5 5.5c1.5-1.5 3.5-1.5 4.5-1'),
  food: CAT_ICONS.food,
  alcohol: P('M7 3h10l-1.2 7.5A3.8 3.8 0 0 1 12 14a3.8 3.8 0 0 1-3.8-3.5z', WHITE) + P('M12 14v6M8.5 21h7M7.6 7h8.8'),
  meat: P('M14 4c4 0 6.5 3 6 6.5-.6 4.5-6 9.5-10.5 9.5C6 20 4 18 4 15.5 4 10 9 4 14 4z', ' fill="#F4B3AE"') + C(10, 15, 2, WHITE),
  egg: `<ellipse cx="12" cy="13" rx="6" ry="7.5" fill="#FFFFFF"/>` + C(12, 14, 2.6, ' fill="#F7D774"'),
  earthquake: P('M3 12h3l2-5 3 10 3-8 2 4 1.5-1H21') + P('M4 20h16'),
  flood: P('M5 11l7-6 7 6') + P('M7 10v3M17 10v3') + P('M2 15c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0M2 19.5c2.5-2 5-2 7.5 0s5 2 7.5 0 3.5-1.5 5 0'),
  war: P('M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z', WHITE) + P('M9 11.5l2 2 4-4'),
  volcano: P('M3 20l5-10h8l5 10z', WHITE) + P('M8 10l1.5-2h5L16 10M10.5 5.5L9 3M13.5 5.5L15 3M12 5V2', ' stroke="#E5736A"'),
};

/* 2차(2026-12-13) — 나머지 62가지 */
const FLAMELET = (x, y) => `<path d="M${x} ${y}c-.9-1-.9-2 0-3 .9 1 .9 2 0 3z" fill="#F8A65E" stroke="#F8A65E" stroke-width=".8"/>`;
const BLUE = ' stroke="#4A90C8"';
Object.assign(ICONS, {
  naked: C(12, 5.5, 2.5, WHITE) + P('M8 21l1-7-2-4.5c1-1.5 3-2 5-2s4 .5 5 2L15 14l1 7', WHITE) + P('M9.5 15.5c1.5 1 3.5 1 5 0') + C(10.6, 5.9, 0.5, ' fill="#E5736A" stroke="none"') + C(13.4, 5.9, 0.5, ' fill="#E5736A" stroke="none"'),
  thief: P('M6 8.5c1-3 3.5-4.5 6-4.5s5 1.5 6 4.5', ' fill="currentColor"') + C(12, 13, 7, WHITE) + P('M5 11.5h14v3H5z', ' fill="currentColor"') + C(9.5, 13, 1, ' fill="#FFFFFF" stroke="none"') + C(14.5, 13, 1, ' fill="#FFFFFF" stroke="none"') + P('M10 17.3h4'),
  lion: P('M12 2.5l2 2.2 2.8-.9.6 2.9 2.9.6-.9 2.8 2.2 2-2.2 2 .9 2.8-2.9.6-.6 2.9-2.8-.9-2 2.2-2-2.2-2.8.9-.6-2.9-2.9-.6.9-2.8L2.5 12l2.2-2-.9-2.8 2.9-.6.6-2.9 2.8.9z', ' fill="#F7D774"') + C(12, 12, 5, WHITE) + C(10.2, 11.2, 0.7, DOT) + C(13.8, 11.2, 0.7, DOT) + P('M11 13.3h2l-1 1.1zM12 14.4v1.2', ' fill="currentColor"'),
  wolf: P('M5 3.5l3 5.5h8l3-5.5 1 7.5-3 5-5 4.5-5-4.5-3-5z', ' fill="#D9D3CA"') + C(9.5, 11.5, 0.75, DOT) + C(14.5, 11.5, 0.75, DOT) + P('M10.8 15.5h2.4L12 17z', ' fill="currentColor"'),
  shark: P('M5 15.5c2-5 6-10 11-11.5-1 3-1 7.5 1 11.5', WHITE) + P('M2 16c2.5-1.6 5-1.6 7.5 0s5 1.6 7.5 0 3.5-1.2 5 0M2 20.5c2.5-1.6 5-1.6 7.5 0s5 1.6 7.5 0 3.5-1.2 5 0', BLUE),
  injury: P('M5.5 14.5l9-9a3.5 3.5 0 0 1 5 5l-9 9a3.5 3.5 0 0 1-5-5z', ' fill="#F3D6A4"') + `<rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)" fill="#FFFFFF"/>` + C(11, 11, 0.45, DOT) + C(13, 13, 0.45, DOT) + C(13, 11, 0.45, DOT) + C(11, 13, 0.45, DOT),
  weight: `<rect x="3.5" y="4.5" width="17" height="15.5" rx="3.5" fill="#FFFFFF"/>` + P('M7.5 10.5a4.5 4.5 0 0 1 9 0z') + P('M12 10.5l1.8-2.6') + P('M8 16h8'),
  hiding: `<rect x="3.5" y="11" width="17" height="9.5" rx="1.5" fill="#F3D6A4"/>` + P('M7.5 11a4.5 4.5 0 0 1 9 0', WHITE) + C(10.3, 9.6, 0.7, DOT) + C(13.7, 9.6, 0.7, DOT) + P('M3.5 14.5h17'),
  cleaning: P('M16 3l-5 9.5') + P('M7.5 11l6.5 3-2 7.5c-3-1-6.5-3.5-7.5-6.8z', ' fill="#F7E3A1"') + P('M9 15.5l-1.5 3M11.5 16.5l-1 3') + P('M19 9l.6 1.4L21 11l-1.4.6L19 13l-.6-1.4L17 11l1.4-.6z', ' fill="#F7D774" stroke-width="1"'),
  corpse: P('M9 2.5h6l3 5-2 14H8L6 7.5z', WHITE) + P('M12 7v6.5M9.5 9.2h5'),
  fox: P('M4 3.5l4.5 4.5h7L20 3.5V10c0 4.5-4 8.5-8 10.5-4-2-8-6-8-10.5z', ' fill="#F8C690"') + P('M6.5 12.5c2.5 0 4 1.7 5.5 4.6 1.5-2.9 3-4.6 5.5-4.6', ' fill="#FFFFFF"') + C(9.3, 10.6, 0.75, DOT) + C(14.7, 10.6, 0.75, DOT) + C(12, 17, 0.8, DOT),
  monkey: C(4.6, 11, 2.3, ' fill="#E7C9A3"') + C(19.4, 11, 2.3, ' fill="#E7C9A3"') + C(12, 11.5, 7, ' fill="#C9A27A"') + P('M7.8 13.5c0-2.2 1.9-3.3 4.2-3.3s4.2 1.1 4.2 3.3-1.9 4.3-4.2 4.3-4.2-2.1-4.2-4.3z', ' fill="#F3E6C8"') + C(9.7, 9.3, 0.75, DOT) + C(14.3, 9.3, 0.75, DOT) + P('M10.5 15.5c1 .7 2 .7 3 0'),
  deer: P('M8.5 8.5L5.5 3.5M6.6 5.5L4 5.8M7.5 7L5 8.5M15.5 8.5l3-5M17.4 5.5L20 5.8M16.5 7L19 8.5') + P('M8 9.5h8l-1 7-3 4-3-4z', ' fill="#E7C9A3"') + P('M8 10.5L5 9.8M16 10.5l3-.7') + C(10.2, 12.3, 0.7, DOT) + C(13.8, 12.3, 0.7, DOT) + C(12, 18.3, 0.8, DOT),
  river: P('M7 3c-2.5 4 6.5 5 4.5 9s-7.5 5-5 9h6c-2.5-4 7-5 5-9s-7-5-4.5-9z', ' fill="#BFDDF5"') + P('M3 21l2-3M21 21l-2-3M3 5l2 2M21 5l-2 2'),
  temple: P('M2.5 9.5c3.5 0 6.5-2 9.5-5.5 3 3.5 6 5.5 9.5 5.5z', ' fill="#E58A80"') + P('M6 9.5V20h12V9.5', WHITE) + P('M10 20v-5h4v5M4 20h16'),
  prison: `<rect x="4" y="4" width="16" height="16" rx="2" fill="#FFFFFF"/>` + P('M8 4v16M12 4v16M16 4v16M4 12h16', ' stroke-width="1.7"'),
  workplace: `<rect x="5" y="3" width="14" height="18" rx="1" fill="#FFFFFF"/>` + P('M8.5 7h2M13.5 7h2M8.5 11h2M13.5 11h2M8.5 15h2M13.5 15h2M10.5 21v-2.5h3V21'),
  ricecake: P('M4 12.5a8 5.5 0 0 1 16 0v6H4z', ' fill="#F3D6A4"') + P('M8 9.5l1 2.2M12 8.4v2.6M16 9.5l-1 2.2M4 15.5h16'),
  market: P('M2.5 4h2.6l2.6 11h10.5l2.3-7.5H6.4') + C(9.5, 19, 1.6, WHITE) + C(16.5, 19, 1.6, WHITE) + P('M9.5 10.5h8', ' stroke-width="1.2"'),
  military: P('M4 15a8 8 0 0 1 16 0z', ' fill="#B6C79A"') + P('M2.5 15h19M7 15v2.5h10V15') + P('M12 8.3l.8 1.6 1.7.2-1.2 1.2.3 1.7-1.6-.8-1.6.8.3-1.7-1.2-1.2 1.7-.2z', ' fill="#F7D774" stroke-width="1"'),
  bridge: P('M2 9h20M2 9v9M22 9v9M4 18a8 7 0 0 1 16 0') + P('M7 9v4M12 9v2M17 9v4') + P('M2 21c2-1 4-1 6 0s4 1 6 0 4-1 6 0', BLUE),
  jesa: P('M3.5 13h17M6 13v7M18 13v7M4.5 16h15') + `<rect x="7.5" y="7" width="2" height="6" fill="#FFFFFF"/><rect x="14.5" y="7" width="2" height="6" fill="#FFFFFF"/>` + FLAMELET(8.5, 6) + FLAMELET(15.5, 6) + P('M11 13v-2.5a1 1 0 0 1 2 0V13', ' fill="#F4B3AE"'),
  elephant: C(5.5, 10, 3.6, ' fill="#D9D3CA"') + C(18.5, 10, 3.6, ' fill="#D9D3CA"') + P('M7.5 9c0-3 2-5 4.5-5s4.5 2 4.5 5v3c0 1.6-1 2.6-2 3.2V19c0 1.4-1.2 2.2-2.4 1.6', ' fill="#E5E0D8"') + C(10, 9.5, 0.7, DOT) + C(14, 9.5, 0.7, DOT) + P('M10 13.5l-1.2 2M14 13.5l1 1.6', ' stroke="#FFFFFF" stroke-width="1.8"'),
  duck: P('M5 13c0 4 3 6.5 7.5 6.5S20 17 20 14c0-2-1.5-3-3.5-3H14V9a3.5 3.5 0 0 0-7 0v1.5c-1.3.6-2 1.6-2 2.5z', WHITE) + P('M7.2 9.2H3.5L5 10.8l2.2.5z', ' fill="#F8C690"') + C(10, 8.4, 0.7, DOT) + P('M11.5 15c1.6 1.1 3.6 1.1 5.4-.4'),
  crocodile: P('M2 14.5c0-2 1.5-3.5 3.5-3.5H11c1-2 3-2 4 0l6.5 1.2v3.3H2z', ' fill="#B6DDB9"') + P('M2 14.5h19.5') + P('M5.5 14.5l1 1.5 1-1.5M9.5 14.5l1 1.5 1-1.5M13.5 14.5l1 1.5 1-1.5M17.5 14.5l1 1.5 1-1.5', ' stroke-width="1.1"') + C(13, 10.6, 0.7, DOT),
  singing: `<rect x="9" y="3" width="6" height="10" rx="3" fill="#FFFFFF"/>` + P('M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6') + P('M19.5 4v4.5', ' stroke-width="1.2"') + C(18.6, 8.7, 1, DOT),
  anger: C(12, 12, 8, ' fill="#F4A39B"') + P('M7.5 8.5l3 1.6M16.5 8.5l-3 1.6M9 16.5c1.8-1.6 4.2-1.6 6 0') + C(9.5, 11.6, 0.7, DOT) + C(14.5, 11.6, 0.7, DOT),
  cooking: P('M4 11h16v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z', WHITE) + P('M2 11h20M9 7.5c0-1.2 1-1.6 1-2.8M14 7.5c0-1.2 1-1.6 1-2.8'),
  running: P('M6 7.5v9M3.5 10v4M18 7.5v9M20.5 10v4M6 12h12', ' stroke-width="2.2"'),
  height: C(8.5, 6, 2.3) + P('M5 21c.4-5 1.6-8 3.5-8s3.1 3 3.5 8') + P('M17.5 20V4M14.5 7l3-3 3 3'),
  heaven: P('M7 19h10a4 4 0 0 0 .5-8 5.5 5.5 0 0 0-10.6 1.2A3.5 3.5 0 0 0 7 19z', WHITE) + `<ellipse cx="12" cy="4.5" rx="4" ry="1.5" stroke="#E0B04A" stroke-width="1.6"/>`,
  debt: P('M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4z', WHITE) + P('M4 7l11-3v3') + P('M16 11.5h4v4.5h-4a2.2 2.2 0 0 1 0-4.5z'),
  computer: `<rect x="3" y="4" width="18" height="12" rx="1.5" fill="#FFFFFF"/>` + P('M9 20h6M12 16v4'),
  bicycle: C(6, 16, 3.5) + C(18, 16, 3.5) + P('M6 16l4-7h6l2 7M10 9l3 7H6M8.5 7h3M15 6.5h2.5'),
  nose: P('M8 9a5 5 0 0 1 10 0c0 3-2 4-3 5.5S14 19 11.5 19.5 8 18 8 16', ' fill="#F3D6C0"') + P('M11 9a2 2 0 0 1 4 0c0 1.5-1.5 2-1.5 3.5'),
  fog: P('M3 7h13M6 11h15M3 15h12M8 19h11', ' stroke="#9C9284" stroke-width="2"'),
  ice: P('M3 5h12v3') + P('M7 8v9M11 8v11M15 8v7', BLUE) + P('M3 20.5c2-1 4-1 6 0s4 1 6 0 4-1 6 0', BLUE) + P('M18 4l1.5 1.5M19.5 4L18 5.5', ' stroke-width="1"'),
  cave: P('M2 20c1-8 5-14 10-14s9 6 10 14z', ' fill="#E7C9A3"') + P('M8 20c0-4 2-6.5 4-6.5s4 2.5 4 6.5z', ' fill="currentColor"'),
  train: `<rect x="5" y="3" width="14" height="14" rx="3" fill="#FFFFFF"/>` + P('M5 10h14M9 6h6M8 17l-2 4M16 17l2 4') + C(9, 13.5, 1, DOT) + C(15, 13.5, 1, DOT),
  gift: `<rect x="4" y="9" width="16" height="11" rx="1.5" fill="#F4B3AE"/>` + P('M3 9h18M12 9v11M12 9c-2-4-6-4-5-1.5S12 9 12 9zM12 9c2-4 6-4 5-1.5S12 9 12 9z'),
  president: P('M6 21V3') + P('M6 4h12l-2.5 4L18 12H6', WHITE) + C(11.5, 8, 1.9, ' fill="#E5736A" stroke="none"') + P('M9.6 8a1.9 1.9 0 0 0 3.8 0', ' fill="#4A90C8" stroke="none"'),
  sibling: C(8, 7, 2.6) + P('M3 20c.5-4 2.5-6 5-6s4.5 2 5 6') + C(16.5, 10, 2) + P('M13 20c.4-3 1.8-4.6 3.5-4.6S19.6 17 20 20'),
  octopus: P('M6 12a6 6 0 0 1 12 0v2H6z', ' fill="#F4B3AE"') + P('M7 14c-1 3-3 4-4 4M10 14c0 3-1 5-2 6M14 14c0 3 1 5 2 6M17 14c1 3 3 4 4 4') + C(10, 10.5, 0.7, DOT) + C(14, 10.5, 0.7, DOT),
  farm: P('M12 21V8') + P('M12 8c-1-2-1-4 0-5 1 1 1 3 0 5zM12 12c-2-1-3-3-3-5 2 0 3 2 3 5zM12 12c2-1 3-3 3-5-2 0-3 2-3 5zM12 16c-2-1-3-3-3-5 2 0 3 2 3 5zM12 16c2-1 3-3 3-5-2 0-3 2-3 5z', ' fill="#F7D774"'),
  birth: C(12, 6.5, 3, WHITE) + P('M7.5 11c0-1 2-1.6 4.5-1.6s4.5.6 4.5 1.6v6c0 2.5-2 4-4.5 4s-4.5-1.5-4.5-4z', ' fill="#FBE0E6"') + P('M8 14l8 2.2') + C(11, 6.4, 0.5, DOT) + C(13, 6.4, 0.5, DOT),
  well: P('M4 8l8-4 8 4M6 8v5M18 8v5M12 8v3.5') + P('M4 13h16v7H4z', ' fill="#E7E1D6"') + P('M4 16.5h16'),
  cigarette: `<rect x="2.5" y="13" width="16" height="4" rx="1" fill="#FFFFFF"/>` + P('M14.5 13v4') + `<rect x="14.5" y="13" width="4" height="4" fill="#F3D6A4"/>` + P('M20 10.5c0-2-1.5-2.5-1.5-4.5M22 10.5c0-2-1.5-2.5-1.5-4.5', ' stroke="#9C9284"'),
  numbers: P('M4.5 9l2-1.5V16M9.5 9.5a2 2 0 0 1 4 0c0 2-4 3.5-4 6.5h4M16.5 8h3.2l-2 2.6a2.4 2.4 0 1 1-1.4 4.4'),
  colors: P('M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.5-4-8-9-8z', WHITE) + C(7.5, 10.5, 1.4, ' fill="#E5736A" stroke="none"') + C(10.5, 6.8, 1.4, ' fill="#4A90C8" stroke="none"') + C(15, 7, 1.4, ' fill="#F2C94C" stroke="none"') + C(17.6, 10.8, 1.4, ' fill="#6FB27C" stroke="none"'),
  lostitem: C(10.5, 10.5, 6, WHITE) + P('M15 15l5.5 5.5', ' stroke-width="2.2"'),
  paralysis: P('M3 19.5V12M3 16h18v3.5') + C(6.3, 13.6, 1.6) + P('M8.5 14.5h9') + P('M9 10.5V6a1 1 0 0 1 2 0V4.5a1 1 0 0 1 2 0V6a1 1 0 0 1 2 0v4.5z', ' fill="#3A332C"'),
  elevator: `<rect x="5" y="3" width="14" height="18" rx="1.5" fill="#FFFFFF"/>` + P('M12 3v18M7.5 10l1.5-2 1.5 2M13.5 8l1.5 2 1.5-2'),
  gun: P('M3 8h16v4h-6l-1.5 3h-3l.5-3H6l-1 7H2.5L3 12z', WHITE) + P('M19 9.5h2'),
  moving: `<rect x="3.5" y="11" width="9" height="9" rx="1" fill="#F3D6A4"/><rect x="11.5" y="5" width="9" height="9" rx="1" fill="#F3D6A4"/>` + P('M8 11v3M16 5v3'),
  police: P('M3 11c3-4.5 15-4.5 18 0l-2 2H5z', ' fill="#9DB7DA"') + P('M5 13h14v1.5a7 7 0 0 1-14 0z', WHITE) + C(12, 8.8, 1.4, ' fill="#F7D774"'),
  painting: `<rect x="4" y="3.5" width="16" height="12.5" rx="1" fill="#FFFFFF"/>` + P('M6 14l4-4 3 3 2-2 3 3M8 16l-2 5M16 16l2 5') + C(15, 7.5, 1.3, ' fill="#F7D774"'),
  island: P('M5 17.5c2-2 4-3 7-3s5 1 7 3z', ' fill="#F3D6A4"') + P('M12 14.5c0-4 0-7 1-9.5') + P('M13 5c-3-1-6 0-7 2 3 0 5 0 7-2zM13 5c3-1 6 0 7 2-3 0-5 0-7-2z', ' fill="#B6DDB9"') + P('M2 20.5c2-1 4-1 6 0s4 1 6 0 4-1 6 0', BLUE),
  foreign: C(12, 12, 8.5, ' fill="#DDEFFB"') + P('M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z'),
  stage: P('M3 4h18M3 20h18') + P('M3 4c0 6 2 10 5 12V4zM21 4c0 6-2 10-5 12V4z', ' fill="#E58A80"') + P('M12 8.5l1 2 2.2.3-1.6 1.5.4 2.2-2-1.1-2 1.1.4-2.2-1.6-1.5 2.2-.3z', ' fill="#F7D774" stroke-width="1"'),
  contract: P('M5 3h10l4 4v14H5z', WHITE) + P('M15 3v4h4M8 9h6M8 12h8') + C(14, 16.5, 2.6, ' fill="#E5736A" stroke="none"'),
  surgery: P('M6 3v6a4 4 0 0 0 8 0V3') + P('M10 13v2a4 4 0 0 0 8 0v-2.5') + C(18, 10.5, 2, WHITE),
  birthday: `<rect x="4" y="12" width="16" height="8" rx="1.5" fill="#FBE0E6"/>` + P('M4 15.5c2 1.5 4 1.5 6 0s4-1.5 6 0 3 1 4 0M8 12V9.5M12 12V9.5M16 12V9.5') + FLAMELET(8, 8.5) + FLAMELET(12, 8.5) + FLAMELET(16, 8.5),
});

/* 장면 표시 — 제목의 말로 고른다(맨 앞에 맞는 것 하나) */
const BADGES = [
  [/피가|피를|출혈/, P(DROP, ' fill="#E5736A" stroke="none"')],
  [/죽(는|은|이|어)|시체/, P('M7 7l10 10M17 7L7 17', ' stroke-width="2.4"')],
  [/물리|무는|물려|깨무/, P('M4 8l2.7 5 2.7-5 2.6 5 2.6-5 2.7 5 2.7-5', ' stroke-width="2"')],
  [/빠지|떨어지|떨어뜨|추락/, P('M12 4v13M7 12l5 5 5-5', ' stroke-width="2.4"')],
  [/쫓기|쫓아|도망/, P('M3 8h8M2 12h9M3 16h8M14 7l5 5-5 5', ' stroke-width="2"')],
  [/깨지|부러지|무너지|부서지|찢어/, P('M13 3L7 12h5l-1 9 6-10h-5z', ' fill="#F7D774" stroke-width="1.6"')],
  [/불타|불이 나|타는|불에/, P(FLAME, ' fill="#F8A65E" stroke="none"')],
  [/잃어|놓치|사라지|도둑맞|없어지/, P('M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.4', ' stroke-width="2.4"')],
  [/싸우|때리|공격|죽이|덤비/, P('M12 3l1.5 5 4.5-2.5-2 4.7L21 12l-5 1.3 2 4.7-4.5-2.5L12 21l-1.5-5.5L6 18l2-4.7L3 12l5-1.8-2-4.7 4.5 2.5z', ' fill="#F7D774" stroke-width="1.4"')],
  [/먹(는|거나|었)|마시/, P('M8 3v7M6 3v4a2 2 0 0 0 4 0V3M8 10v11M16 3c-2 0-3 3-3 6s1 3.5 3 3.5V21', ' stroke-width="1.8"')],
  [/받(는|거나|았)|들어오|주는|얻(는|거나)|생기는|줍/, `<rect x="4" y="9" width="16" height="11" rx="1.5" fill="#F4B3AE"/>` + P('M3 9h18M12 9v11M12 9c-2-4-6-4-5-1.5S12 9 12 9zM12 9c2-4 6-4 5-1.5S12 9 12 9z', ' stroke-width="1.6"')],
  [/잡(는|거나|아|았)|안(는|거나|아)|품에|키우/, P('M8 13V6a1.5 1.5 0 0 1 3 0v5V4.5a1.5 1.5 0 0 1 3 0V11V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-.5a5.5 5.5 0 0 1-4.6-2.5L4 14.5a1.5 1.5 0 0 1 2.4-1.8L8 14', ' fill="#FFFFFF" stroke-width="1.6"')],
  [/새끼|새로|새 |나는 꿈|낳/, P('M12 3l1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8z', ' fill="#F7D774" stroke-width="1.4"')],
  [/날아|나는|하늘/, P('M2 12c3-1 6-1 10 1 4-2 7-2 10-1-3 3-6 4-10 2-4 2-7 1-10-2z', ' fill="#FFFFFF" stroke-width="1.6"')],
  [/물에|강|바다|헤엄|빠져/, P('M3 10c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0M3 15c2-1.6 4-1.6 6 0s4 1.6 6 0 4-1.6 6 0', ' stroke="#4A90C8" stroke-width="2"')],
  [/우는|울(고|었|며)|눈물/, P(DROP, ' fill="#8FBDEA" stroke="none"')],
  [/웃/, C(12, 12, 8, ' fill="#F7D774" stroke="none"') + P('M8 13a4 4 0 0 0 8 0', ' stroke-width="1.8"')],
  [/집에|집 안|방에|집으로/, P('M4 11l8-6.5 8 6.5M6 9.5V20h12V9.5', ' stroke-width="1.8"')],
  [/여러|떼|많은|가득|무리/, C(7, 14, 3, ' fill="#FFFFFF"') + C(12, 9, 3, ' fill="#FFFFFF"') + C(17, 14, 3, ' fill="#FFFFFF"')],
  [/큰|거대|커지/, P('M4 10V4h6M20 14v6h-6M4 4l6 6M20 20l-6-6', ' stroke-width="2"')],
];
const TINTS = [[/흰|하얀|백(색)?/, '#FFFFFF'], [/검은|까만|시커먼/, '#3A332C'], [/누런|황금|금빛|노란/, '#F7D774'], [/빨간|붉은/, '#F4A39B'], [/파란|푸른/, '#A9CDEE'], [/초록|녹색/, '#B6DDB9']];

const svg = (inner, size, cls = '') => `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
export const iconOf = (s) => ICONS[s.slug] || CAT_ICONS[s.cat] || CAT_ICONS.object;
export const hasOwnIcon = (s) => !!ICONS[s.slug];
/* 상징 그림 하나(첫 화면 '많이 찾는 꿈' 등) */
export const iconSvg = (s, size = 34) => svg(iconOf(s), size, 'hot-svg');

/* 장면 카드 그림: 색 동그라미(있으면) + 상징 그림 + 표시 */
export function variantPic(s, v) {
  const t = v.title.replace(s.name, ' ');
  const badge = (BADGES.find(([re]) => re.test(t)) || [])[1];
  const tint = (TINTS.find(([re]) => re.test(t)) || [])[1];
  const dark = tint === '#3A332C';
  return `<span class="pic-in">${tint ? `<i class="pic-tint" style="background:${tint}"></i>` : ''}${svg(iconOf(s), 54, dark ? 'pic-ic dark' : 'pic-ic')}${badge ? `<span class="pic-badge">${svg(badge, 16)}</span>` : ''}</span>`;
}

/* 맨 위 큰 장면 — 밤하늘·달·별에 상징 그림이 떠 있다 */
export function heroPic(s) {
  const ic = iconOf(s);
  const stars = [[24, 22], [64, 46], [118, 16], [196, 34], [250, 14], [304, 48], [330, 20], [160, 58], [92, 72], [228, 70]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.6}" fill="#FFFFFF" opacity="${i % 2 ? 0.55 : 0.85}"/>`).join('');
  const g = (x, y, size, rot, op) => `<g transform="translate(${x} ${y}) rotate(${rot}) translate(${-size / 2} ${-size / 2}) scale(${size / 24})" opacity="${op}" fill="none" stroke="#FFFFFF" stroke-width="${1.5 * 24 / size * 2.2}" stroke-linecap="round" stroke-linejoin="round" color="#FFFFFF">${ic.replace(/fill="#[0-9A-Fa-f]{6}"/g, 'fill="rgba(255,255,255,.14)"')}</g>`;
  return `<svg class="hero-svg" viewBox="0 0 343 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${stars}<circle cx="292" cy="50" r="23" fill="#F6E7B8"/><circle cx="302" cy="43" r="21" fill="#46385A"/><path d="M0 142c60-18 120-18 180 0s120 16 163 4V160H0z" fill="#241E36" opacity=".75"/>${g(170, 66, 64, -10, 0.95)}${g(232, 98, 36, 18, 0.6)}${g(112, 100, 30, -24, 0.45)}</svg>`;
}
