// 해원 아케이드 현수막/배너 생성기 v3 — node build.mjs → out/*.svg, *.pdf(실사이즈), *_미리보기.png
// 게임 목록은 아래 GAMES만 고치면 됩니다. (t: 작품명, s: 한 줄 설명, tag: 분류)
const GAMES = [
  { t: 'RG BATTLE', s: '2인 리듬 배틀', tag: '2P' },
  { t: 'DEFUSE IT!', s: '제한시간 폭탄 해제', tag: 'ARDUINO' },
  { t: 'SKY ACE: COMBAT', s: '전투기 공중전 슈팅', tag: 'UNITY' },
  { t: '1:1 SOCCER', s: '친구와 축구 한 판', tag: '2P' },
  { t: '고요의 메아리', s: '1인칭 생존 공포', tag: 'HORROR' },
  { t: 'KEEPER CHALLENGE', s: '랜덤 슛 막아내기', tag: 'ACTIVITY' },
  { t: 'REACTION KIT', s: '반응속도 한계 도전', tag: 'ARDUINO' },
  { t: 'TNT QUIZ', s: '터지기 전에 정답!', tag: 'VIBE' },
];
const STEPS = [
  { t: '입장권 받기', s: '입구 키오스크에서 QR 입장권 + 기본 코인' },
  { t: '플레이', s: '게임 · 피지컬 · 액티비티 자유 체험' },
  { t: '코인 획득', s: '미션 성공하면 QR 스캔으로 코인 적립' },
  { t: '간식 교환', s: '모은 코인으로 환전소에서 간식 GET' },
];

import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const font = f => fs.readFileSync(path.join(here, 'fonts', f)).toString('base64');

const C = { bg: '#0b0d09', card: '#11150e', line: '#262e1f', lime: '#c6ff3a', limeD: '#7fcf00', pink: '#ff4fb3', text: '#eef3e6', mute: '#8b967f', faint: '#4a5440', dark: '#060805' };

// ---------- 기본 도형/텍스트 ----------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
function T(x, y, size, fill, txt, o = {}) {
  const a = [`x="${x}"`, `y="${y}"`, `font-size="${size}"`, `fill="${fill}"`];
  a.push(`font-family="${o.f || 'Pre'}"`, `font-weight="${o.w || 400}"`);
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`);
  if (o.ls) a.push(`letter-spacing="${o.ls}"`);
  if (o.op) a.push(`opacity="${o.op}"`);
  if (o.stroke) a.push(`stroke="${o.stroke}" stroke-width="${o.sw}" stroke-linejoin="round" paint-order="stroke"`);
  return `<text ${a.join(' ')}>${esc(txt)}</text>`;
}
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const line = (x1, y1, x2, y2, c, w, o = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${o}/>`;
const plus = (x, y, s, c, w) => line(x - s, y, x + s, y, c, w) + line(x, y - s, x, y + s, c, w);
// 작은 픽셀 이퀄라이저 (레퍼런스의 블록 막대)
function eq(x, y, cell, heights, c) {
  let s = ''; heights.forEach((h, i) => { for (let j = 0; j < h; j++) s += R(x + i * cell * 1.5, y - (j + 1) * cell * 1.3, cell, cell, c, `opacity="${(1 - j / (h + 1) * 0.7).toFixed(2)}"`); });
  return `<g shape-rendering="crispEdges">${s}</g>`;
}
// 코인 아이콘
function coin(cx, cy, r, c = C.lime) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.dark}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.86}" fill="${c}"/>` +
    `<circle cx="${cx}" cy="${cy}" r="${r * 0.6}" fill="none" stroke="${C.dark}" stroke-width="${r * 0.1}"/>` +
    T(cx, cy + r * 0.29, r * 0.82, C.dark, 'H', { anchor: 'middle', f: 'BHS' });
}
// 키오스크 테마 오브젝트 ① PC CLUB 앱 아이콘(라임 모니터 + P)
function pcIcon(cx, cy, r, rot) {
  const k = r / 128; let s = `<g transform="translate(${cx} ${cy}) rotate(${rot}) scale(${k}) translate(-128 -128)">`;
  s += `<rect x="-10" y="-10" width="276" height="276" rx="66" fill="${C.dark}"/>`;
  s += `<rect width="256" height="256" rx="56" fill="#10171e" stroke="${C.lime}" stroke-opacity=".35" stroke-width="5"/>`;
  s += `<rect x="35" y="45" width="186" height="127" rx="18" fill="${C.lime}"/><rect x="49" y="59" width="158" height="99" rx="8" fill="#182719"/>`;
  s += `<path d="M95 139V78h38q25 0 25 22t-25 22h-20v17zm18-32h18q10 0 10-8t-10-8h-18z" fill="${C.lime}"/><path d="M113 172h30v23h32v16H81v-16h32z" fill="${C.lime}"/>`;
  s += `<path d="M62 70h30" stroke="#ffffff" stroke-opacity=".35" stroke-width="7" stroke-linecap="round"/>`;
  return s + '</g>';
}
// ② 코인 스택 (자체 코인 시스템)
function coinStack(cx, cy, r, rot) {
  let s = `<g transform="translate(${cx} ${cy}) rotate(${rot})">`;
  const ry = r * 0.36, h = r * 0.2;
  for (let i = 3; i >= 1; i--) { const y = r * 0.55 + i * h * 0.0 - (3 - i) * h;
    s += `<path d="M${-r} ${y}v${h}a${r} ${ry} 0 0 0 ${2 * r} 0v${-h}" fill="${C.limeD}" stroke="${C.dark}" stroke-width="${r * 0.07}"/><ellipse cx="0" cy="${y}" rx="${r}" ry="${ry}" fill="${C.lime}" stroke="${C.dark}" stroke-width="${r * 0.07}"/>`; }
  // 위에 세워진 큰 코인
  s += `<g transform="translate(${r * 0.15} ${-r * 0.55}) rotate(14)">` + coin(0, 0, r * 0.82) + `<path d="M${-r * 0.42} ${-r * 0.32}A${r * 0.52} ${r * 0.52} 0 0 1 ${r * 0.05} ${-r * 0.55}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r * 0.07}" stroke-linecap="round"/></g>`;
  [[1.25, -1.1], [1.45, -0.75], [1.2, -1.45]].forEach(([a, b]) => { s += line(a * r, b * r, (a + 0.18) * r, (b - 0.2) * r, C.text, r * 0.07, 'stroke-linecap="round"'); });
  return s + '</g>';
}

// ---------- 로고 ----------
// 블랙한산스 + 기울임 + (검정 외곽 → 라임 네온 테두리 → 검정 인라인 → 그라데이션 면)
function wordmark(txt, F, anchor = 'middle') {
  const o = { f: 'BHS', anchor, ls: F * 0.01 };
  return T(0, F * 0.08, F, C.dark, txt, { ...o, stroke: C.dark, sw: F * 0.3 }) +
    T(0, 0, F, C.dark, txt, { ...o, stroke: C.dark, sw: F * 0.27 }) +
    T(0, 0, F, C.lime, txt, { ...o, stroke: C.lime, sw: F * 0.17 }) +
    T(0, 0, F, C.dark, txt, { ...o, stroke: C.dark, sw: F * 0.085 }) +
    T(0, 0, F, 'url(#lg)', txt, o);
}
function pill(cx, cy, w, h, txt, size) {
  const r = h / 2; const tri = h * 0.16;
  return `<g transform="translate(${cx} ${cy}) skewX(-10)">` +
    `<rect x="${-w / 2}" y="${-r}" width="${w}" height="${h}" rx="${r}" fill="${C.dark}" stroke="${C.text}" stroke-width="${h * 0.07}"/>` +
    `<path d="M${-w / 2 + h * 0.55} ${-tri}L${-w / 2 + h * 0.55 + tri * 1.2} 0L${-w / 2 + h * 0.55} ${tri}Z" fill="${C.lime}"/>` +
    `<path d="M${w / 2 - h * 0.55} ${-tri}L${w / 2 - h * 0.55 - tri * 1.2} 0L${w / 2 - h * 0.55} ${tri}Z" fill="${C.lime}"/>` +
    T(0, size * 0.36, size, C.text, txt, { anchor: 'middle', w: 900, ls: size * 0.22 }) + '</g>';
}
function badge(cx, cy, txt, size, rot) {
  const w = size * txt.length * 0.62 + size * 1.2, h = size * 1.55;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot}) skewX(-10)">` +
    `<rect x="${-w / 2 + size * 0.1}" y="${-h / 2 + size * 0.14}" width="${w}" height="${h}" rx="${size * 0.25}" fill="${C.dark}"/>` +
    `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${size * 0.25}" fill="${C.dark}" stroke="${C.lime}" stroke-width="${size * 0.1}"/>` +
    T(0, size * 0.36, size, C.lime, txt, { anchor: 'middle', w: 900, ls: size * 0.04 }) + '</g>';
}
// 원형 레이더 + 대각 스트라이프 + 이퀄라이저 엠블럼 배경
function emblem(cx, cy, R0, clip) {
  let s = `<g clip-path="url(#${clip})">`;
  s += `<ellipse cx="${cx}" cy="${cy}" rx="${R0 * 1.5}" ry="${R0 * 0.9}" fill="url(#glow)"/>`;
  // 대각 스트라이프 (핑크 굵게 + 라임 얇게)
  const a = -0.42, L = R0 * 6; const dx = Math.cos(a) * L, dy = Math.sin(a) * L;
  s += line(cx - dx, cy + R0 * 0.55 - dy, cx + dx, cy + R0 * 0.55 + dy, C.pink, R0 * 0.2);
  s += line(cx - dx, cy + R0 * 0.88 - dy, cx + dx, cy + R0 * 0.88 + dy, C.lime, R0 * 0.025, 'opacity=".7"');
  [1, 0.82, 0.62].forEach((k, i) => { s += `<circle cx="${cx}" cy="${cy}" r="${R0 * k}" fill="none" stroke="${C.lime}" stroke-opacity="${[0.5, 0.22, 0.14][i]}" stroke-width="${R0 * (i ? 0.006 : 0.01)}"/>`; });
  // 레이더 눈금
  for (let i = 0; i < 60; i++) { const t = i / 60 * Math.PI * 2; const k = i % 5 ? 0.975 : 0.94; s += line(cx + Math.cos(t) * R0 * k, cy + Math.sin(t) * R0 * k, cx + Math.cos(t) * R0, cy + Math.sin(t) * R0, C.lime, R0 * 0.006, 'opacity=".5"'); }
  return s + '</g>';
}

const defs = `<defs>
<linearGradient id="lg" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#f4ffc2"/><stop offset=".35" stop-color="#d9ff5c"/><stop offset=".7" stop-color="#c6ff3a"/><stop offset="1" stop-color="#8fe000"/></linearGradient>
<radialGradient id="glow"><stop offset="0" stop-color="${C.lime}" stop-opacity=".16"/><stop offset=".55" stop-color="${C.lime}" stop-opacity=".05"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></radialGradient>
<radialGradient id="vig" cx=".5" cy=".45" r=".8"><stop offset="0" stop-color="#141a10"/><stop offset="1" stop-color="${C.bg}"/></radialGradient>
<pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="2.4" height="2.4" fill="${C.text}" opacity=".07"/></pattern>
<pattern id="dotsS" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="1.1" height="1.1" fill="${C.text}" opacity=".07"/></pattern>
</defs>`;

function svgWrap(W, H, body) {
  const ff = (name, file, w) => `@font-face{font-family:'${name}';font-weight:${w};src:url(data:font/woff2;base64,${font(file)}) format('woff2')}`;
  const css = [ff('Pre', 'Paperlogy-4Regular.woff2', 400), ff('Pre', 'Paperlogy-5Medium.woff2', 500), ff('Pre', 'Paperlogy-6SemiBold.woff2', 600), ff('Pre', 'Paperlogy-7Bold.woff2', 700), ff('Pre', 'Paperlogy-8ExtraBold.woff2', 800), ff('Pre', 'Paperlogy-9Black.woff2', 900),
    ff('Gal', 'Galmuri11-Bold.woff2', 700), ff('BHS', 'black-han-sans-korean-400-normal.woff2', 400), ff('BHS', 'black-han-sans-latin-400-normal.woff2', 400), 'text{white-space:pre}'].join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><style>${css}</style>${defs}${body}</svg>`;
}
const sectionHead = (x, y, label, title, k) =>
  R(x, y - 30 * k, 8 * k, 38 * k, C.lime) + T(x + 22 * k, y, 30 * k, C.lime, label, { f: 'Gal', w: 700, ls: 4 * k }) +
  T(x + 22 * k + label.length * 22 * k + 24 * k, y, 30 * k, C.text, title, { w: 800 });
const tagChip = (x, y, txt, k, c = C.pink) => {
  const w = txt.length * 12.5 * k + 24 * k;
  return `<rect x="${x}" y="${y - 21 * k}" width="${w}" height="${28 * k}" rx="${14 * k}" fill="none" stroke="${c}" stroke-width="${2.4 * k}"/>` + T(x + w / 2, y - 1.5 * k, 16 * k, c, txt, { f: 'Gal', w: 700, anchor: 'middle', ls: 1.5 * k });
};

// ================= 현수막 5000 x 900 =================
function wide() {
  const W = 5000, H = 900, M = 100;
  let s = R(0, 0, W, H, 'url(#vig)') + R(0, 0, W, H, 'url(#dots)');
  // 머리/꼬리 띠
  s += T(M, 98, 32, C.mute, '해원고등학교 프로그래밍부', { w: 600, ls: 2 }) + T(W - M, 98, 30, C.mute, 'HAEWON HIGH SCHOOL  ·  PROGRAMMING CLUB', { f: 'Gal', w: 700, anchor: 'end', ls: 3 });
  s += line(M, 128, W - M, 128, C.line, 2.5) + line(M, 788, W - M, 788, C.line, 2.5);
  s += T(M, 840, 30, C.faint, 'UNITY   ·   VIBE CODING   ·   ARDUINO   ·   ACTIVITY', { f: 'Gal', w: 700, ls: 4 }) +
    T(W - M, 840, 30, C.mute, '게임 하고 · 코인 따고 · 간식 받자', { w: 600, anchor: 'end', ls: 2 });

  // --- 로고 카드 ---
  const lx = M, ly = 168, lw = 1960, lh = 584, cx = lx + lw / 2, cy = 400;
  s += `<clipPath id="cw"><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="26"/></clipPath>`;
  s += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="26" fill="${C.card}" stroke="${C.line}" stroke-width="3"/>`;
  s += emblem(cx, cy + 10, 330, 'cw');
  s += eq(lx + 70, ly + 140, 16, [3, 5, 2, 6, 4, 3, 5, 2], C.lime);
  s += plus(lx + 360, ly + 90, 22, C.text, 5) + plus(lx + 410, ly + 135, 10, C.text, 4) + plus(lx + lw - 330, ly + 110, 18, C.text, 5) + plus(lx + 300, ly + lh - 120, 14, C.text, 4) + plus(lx + lw - 420, ly + lh - 150, 22, C.text, 5);
  s += pcIcon(cx - 790, cy - 10, 100, -10) + coinStack(cx + 790, cy + 10, 96, 8);
  s += `<g transform="translate(${cx} ${cy + 78}) skewX(-9)">${wordmark('해원아케이드', 218)}</g>`;
  s += pill(cx, cy + 186, 860, 96, 'HAEWON ARCADE', 50);
  s += badge(cx + 600, cy + 290, 'INSERT COIN!', 32, -6);
  s += T(lx + 56, ly + lh - 46, 28, C.mute, 'PC방 컨셉 게임 · 피지컬 체험 부스', { w: 600, ls: 1 });

  // --- 게임 목록 ---
  const gx = 2200, colW = 760;
  s += sectionHead(gx, 230, 'GAME LIST', '이런 게임 있어요', 1.15);
  GAMES.forEach((g, i) => {
    const x = gx + (i % 2) * colW, y = 330 + Math.floor(i / 2) * 104;
    s += T(x, y, 28, C.lime, String(i + 1).padStart(2, '0'), { f: 'Gal', w: 700 });
    s += T(x + 62, y + 2, 44, C.text, g.t, { w: 800 });
    s += tagChip(x + colW - 110 - (g.tag.length * 12.5 + 24) * 1.2, y + 40, g.tag, 1.2, i % 2 ? C.pink : C.lime);
    s += T(x + 62, y + 40, 25, C.mute, g.s, { w: 500 });
  });
  s += T(gx, 760, 26, C.faint, '+ 그 외 유니티 · 바이브코딩 · 아두이노 작품 다수', { w: 600 });

  // --- 코인 시스템 ---
  const cxs = 3800; s += line(cxs - 70, 190, cxs - 70, 750, C.line, 2.5) + line(gx - 70, 190, gx - 70, 750, C.line, 2.5);
  s += sectionHead(cxs, 230, 'COIN SYSTEM', '코인 따고 간식 받자', 1.15);
  STEPS.forEach((st, i) => {
    const y = 300 + i * 116;
    s += `<circle cx="${cxs + 36}" cy="${y + 24}" r="36" fill="${i === 3 ? C.lime : C.dark}" stroke="${C.lime}" stroke-width="4"/>` +
      T(cxs + 36, y + 35, 30, i === 3 ? C.dark : C.lime, String(i + 1).padStart(2, '0'), { f: 'Gal', w: 700, anchor: 'middle' });
    if (i < 3) s += line(cxs + 36, y + 64, cxs + 36, y + 102, C.lime, 3, 'stroke-dasharray="6 7" opacity=".6"');
    s += T(cxs + 100, y + 22, 40, C.text, st.t, { w: 800 }) + T(cxs + 100, y + 60, 25, C.mute, st.s, { w: 500 });
  });
  return svgWrap(W, H, s);
}

// ================= 배너 600 x 1800 =================
function tall() {
  const W = 600, H = 1800, M = 44, k = 0.62;
  let s = R(0, 0, W, H, 'url(#vig)') + R(0, 0, W, H, 'url(#dotsS)');
  s += T(W / 2, 74, 20, C.mute, '해원고등학교 프로그래밍부', { w: 600, anchor: 'middle', ls: 2 }) + line(M, 96, W - M, 96, C.line, 1.5);

  // 로고 카드
  const lx = M, ly = 120, lw = W - 2 * M, lh = 560, cx = W / 2, cy = 380;
  s += `<clipPath id="ct"><rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="16"/></clipPath>`;
  s += `<rect x="${lx}" y="${ly}" width="${lw}" height="${lh}" rx="16" fill="${C.card}" stroke="${C.line}" stroke-width="2"/>`;
  s += emblem(cx, cy - 10, 230, 'ct');
  s += eq(lx + 28, ly + lh - 24, 8, [3, 5, 2, 4, 3], C.lime) + eq(lx + lw - 96, ly + lh - 24, 8, [2, 4, 5, 3, 2], C.lime);
  s += plus(lx + lw - 40, ly + 160, 9, C.text, 3) + plus(lx + 40, ly + lh - 150, 9, C.text, 3);
  s += `<g transform="translate(${cx} ${cy - 20}) skewX(-9)">${wordmark('해원', 190)}</g>`;
  s += `<g transform="translate(${cx} ${cy + 108}) skewX(-9)">${wordmark('아케이드', 104)}</g>`;
  s += pcIcon(lx + 62, ly + 64, 36, -10) + coinStack(lx + lw - 54, ly + 62, 27, 8);
  s += pill(cx, cy + 178, 360, 50, 'HAEWON ARCADE', 21);
  s += badge(cx + 4, cy + 252, 'INSERT COIN!', 20, -5);

  s += T(W / 2, 730, 22, C.text, 'PC방 컨셉 게임 · 피지컬 체험 부스', { w: 700, anchor: 'middle' });
  s += T(W / 2, 762, 16, C.faint, 'UNITY · VIBE CODING · ARDUINO · ACTIVITY', { f: 'Gal', w: 700, anchor: 'middle', ls: 2 });

  // 게임 목록
  let y = 830; s += sectionHead(M, y, 'GAME LIST', '이런 게임 있어요', k);
  y += 28;
  GAMES.forEach((g, i) => {
    const yy = y + i * 56;
    s += line(M, yy, W - M, yy, C.line, 1.4);
    s += T(M, yy + 37, 16, C.lime, String(i + 1).padStart(2, '0'), { f: 'Gal', w: 700 });
    s += T(M + 38, yy + 38, 24, C.text, g.t, { w: 800 });
    s += T(W - M, yy + 37, 15.5, C.mute, g.s, { w: 500, anchor: 'end' });
  });
  s += line(M, y + 8 * 56, W - M, y + 8 * 56, C.line, 1.4);
  s += T(M, y + 8 * 56 + 34, 15, C.faint, '+ 그 외 유니티 · 바이브코딩 · 아두이노 작품 다수', { w: 600 });

  // 코인 시스템
  y = 1405; s += sectionHead(M, y, 'COIN SYSTEM', '코인 따고 간식 받자', k);
  STEPS.forEach((st, i) => {
    const yy = y + 36 + i * 72;
    s += `<circle cx="${M + 20}" cy="${yy + 18}" r="20" fill="${i === 3 ? C.lime : C.dark}" stroke="${C.lime}" stroke-width="2.5"/>` +
      T(M + 20, yy + 25, 17, i === 3 ? C.dark : C.lime, String(i + 1).padStart(2, '0'), { f: 'Gal', w: 700, anchor: 'middle' });
    if (i < 3) s += line(M + 20, yy + 42, M + 20, yy + 68, C.lime, 2, 'stroke-dasharray="4 5" opacity=".6"');
    s += T(M + 56, yy + 16, 22, C.text, st.t, { w: 800 }) + T(M + 56, yy + 41, 15, C.mute, st.s, { w: 500 });
  });
  s += line(M, 1730, W - M, 1730, C.line, 1.5) + T(W / 2, 1764, 18, C.mute, '게임 하고 · 코인 따고 · 간식 받자', { w: 600, anchor: 'middle', ls: 1 });
  return svgWrap(W, H, s);
}

const jobs = { 'haewon-arcade_현수막_5000x900mm': [wide(), 5000, 900], 'haewon-arcade_배너_600x1800mm': [tall(), 600, 1800] };
const browser = await chromium.launch();
for (const [name, [svg, W, H]] of Object.entries(jobs)) {
  fs.writeFileSync(path.join(out, name + '.svg'), svg);
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html><head><style>@page{size:${W}mm ${H}mm;margin:0}html,body{margin:0;background:#000}svg{display:block}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(300);
  await page.pdf({ path: path.join(out, name + '.pdf'), width: W + 'mm', height: H + 'mm', printBackground: true, pageRanges: '1' });
  const kk = 2400 / Math.max(W, H); const pxW = Math.round(W * kk), pxH = Math.round(H * kk);
  const p2 = await browser.newPage({ viewport: { width: pxW, height: pxH } });
  await p2.setContent(`<body style="margin:0;background:#000">${svg.replace(/width="\d+mm" height="\d+mm"/, `width="${pxW}" height="${pxH}"`)}</body>`);
  await p2.evaluate(() => document.fonts.ready); await p2.waitForTimeout(300);
  await p2.screenshot({ path: path.join(out, name + '_미리보기.png') });
}
await browser.close(); console.log('done');
