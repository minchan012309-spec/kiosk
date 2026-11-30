// 해원 아케이드 현수막/배너 생성기 v4 — node build.mjs → out/*.svg, *.pdf(실사이즈), *_미리보기.png
const GAMES = ['RG BATTLE', 'DEFUSE IT!', 'SKY ACE: COMBAT', '1:1 SOCCER', '고요의 메아리', 'KEEPER CHALLENGE', 'REACTION KIT', 'TNT QUIZ'];
const WHAT = '직접 만든 게임 · 아두이노 피지컬 · 액티비티 체험';
const COIN = ['입장권 받기', '체험하기', '코인 적립', '간식 교환'];
const ZONES = [
  { k: 'ZONE 01', f: 'C:\\ZONE_01\\activity.exe', c: '#4fe3ff', t: '액티비티', d: '컴퓨터실에서 즐기는 역동적인 체험' },
  { k: 'ZONE 02', f: 'C:\\ZONE_02\\pc_space.exe', c: '#ff4fb3', t: 'PC SPACE', d: '직접 만든 게임 · 프로그램 체험' },
  { k: 'ZONE 03', f: 'C:\\ZONE_03\\physical.exe', c: '#ffd84a', t: '피지컬', d: '아두이노 작품을 손으로 플레이' },
  { k: 'COIN', f: 'C:\\COIN\\snack_exchange.exe', c: '#c6ff3a', t: '코인 → 간식 교환', d: '체험하고 모은 코인을 간식으로' },
];

import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const font = f => fs.readFileSync(path.join(here, 'fonts', f)).toString('base64');
const C = { bg: '#170b45', lime: '#c6ff3a', pink: '#ff4fb3', cyan: '#4fe3ff', gold: '#ffd84a', text: '#ffffff', mute: '#c3baf0', faint: '#6e5fb8', line: '#3d2d86' };
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function T(x, y, size, fill, txt, o = {}) {
  const a = [`x="${x}"`, `y="${y}"`, `font-size="${size}"`, `fill="${fill}"`, `font-family="${o.f || 'PL'}"`, `font-weight="${o.w || 400}"`];
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`);
  if (o.ls) a.push(`letter-spacing="${o.ls}"`);
  if (o.op) a.push(`opacity="${o.op}"`);
  return `<text ${a.join(' ')}>${o.raw ? txt : esc(txt)}</text>`;
}
const span = (txt, o = {}) => `<tspan${o.fill ? ` fill="${o.fill}"` : ''}${o.f ? ` font-family="${o.f}"` : ''}${o.w ? ` font-weight="${o.w}"` : ''}${o.dx ? ` dx="${o.dx}"` : ''}>${esc(txt)}</tspan>`;
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const line = (x1, y1, x2, y2, c, w, o = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${o}/>`;

// ---- 글리치 타이틀: 핑크/라임 색수차 + 가로 슬라이스 어긋남 + 라임 커서 ----
let cid = 0;
function glitchTitle(cx, y, size, txt, strips, cursor = true) {
  const cur = f => cursor ? `<tspan fill="${f}" font-family="JB" font-weight="800" font-size="${size * 0.62}" dx="${size * 0.06}">_</tspan>` : '';
  const content = (fill) => T(cx, y, size, fill, esc(txt) + cur(fill === C.text ? C.lime : fill), { w: 900, anchor: 'middle', raw: true, ls: -size * 0.02 });
  const k = size * 0.022; let s = '';
  const top = y - size * 0.92, h = size * 1.12;
  strips.forEach(([a, b, dx]) => {
    const id = `gs${cid++}`;
    s += `<clipPath id="${id}"><rect x="0" y="${top + a * h}" width="99999" height="${(b - a) * h + 1.5}"/></clipPath>`;
    s += `<g clip-path="url(#${id})"><g transform="translate(${dx * size} 0)">` +
      `<g transform="translate(${-k} 0)" opacity=".95">${content(C.pink)}</g>` +
      `<g transform="translate(${k} 0)" opacity=".95">${content(C.lime)}</g>` + content(C.text) + '</g></g>';
  });
  return s;
}
const STRIPS = [[0, 0.3, 0], [0.3, 0.36, 0.035], [0.36, 0.62, 0], [0.62, 0.67, -0.025], [0.67, 1.1, 0]];

// ---- 은은한 코드 배경 (Unity C# / Arduino) ----
const CODE_L = [
  [['k', 'using'], ['t', ' UnityEngine;']], [],
  [['k', 'public class'], ['c', ' HaewonArcade'], ['t', ' : MonoBehaviour {']],
  [['t', '  '], ['k', 'int'], ['t', ' coin = '], ['n', '0'], ['t', ';']],
  [['t', '  '], ['k', 'void'], ['c', ' Update'], ['t', '() {']],
  [['t', '    '], ['k', 'if'], ['t', ' (Input.GetButtonDown('], ['s', '"Fire1"'], ['t', '))']],
  [['t', '      coin += Play();']],
  [['t', '  }']], [['t', '}']],
];
const CODE_R = [
  [['k', '#define'], ['t', ' BTN '], ['n', '2']], [],
  [['k', 'void'], ['c', ' setup'], ['t', '() {']],
  [['t', '  pinMode(BTN, INPUT_PULLUP);']], [['t', '}']],
  [['k', 'void'], ['c', ' loop'], ['t', '() {']],
  [['t', '  '], ['k', 'if'], ['t', ' (!digitalRead(BTN)) coin++;']],
  [['t', '  delay('], ['n', '10'], ['t', ');']], [['t', '}']],
];
function codeBlock(x, y, size, lh, lines, op) {
  const col = { k: C.pink, c: C.lime, s: C.cyan, n: C.cyan, t: C.text };
  let s = `<g opacity="${op}">`;
  lines.forEach((ln, i) => {
    s += T(x - size * 2.4, y + i * lh, size, C.faint, String(i + 1).padStart(2, ' '), { f: 'JB', w: 500 });
    if (ln.length) s += T(x, y + i * lh, size, C.text, ln.map(([k, t]) => span(t, { fill: col[k] })).join(''), { f: 'JB', w: 500, raw: true });
  });
  return s + '</g>';
}
const prompt = (x, y, size, anchor) => T(x, y, size, C.mute, span('C:\\HAEWON\\PROGRAMMING_CLUB', { fill: C.mute }) + span('>', { fill: C.lime }) + span(' run arcade.exe', { fill: C.text }), { f: 'JB', w: 500, anchor, raw: true });
const chip = (x, y, txt, size, anchor = 'start') => {
  const w = txt.length * size * 0.6 + size * 1.2, h = size * 1.6; const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
  return R(x0, y - h * 0.72, w, h, C.lime, `rx="${h * 0.18}"`) + T(x0 + w / 2, y, size, C.bg, txt, { f: 'JB', w: 800, anchor: 'middle' });
};
const coinFlow = (cx, y, size, anchor = 'middle') => T(cx, y, size, C.text, COIN.map((t, i) => span(`0${i + 1} `, { fill: C.lime, f: 'JB', w: 800 }) + span(t) + (i < 3 ? span('  →  ', { fill: C.faint }) : '')).join(''), { w: 600, anchor, raw: true });

// ---- 픽셀 스프라이트 ----
function sprite(rows, pal, px, x, y, op = 1) {
  let r = ''; rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) r += `<rect x="${x + i * px}" y="${y + j * px}" width="${px + 0.4}" height="${px + 0.4}" fill="${pal[ch]}"/>`; }));
  return `<g shape-rendering="crispEdges" opacity="${op}">${r}</g>`;
}
const SP = {
  inv: ['..a.....a..', '...a...a...', '..aaaaaaa..', '.aa.aaa.aa.', 'aaaaaaaaaaa', 'a.aaaaaaa.a', 'a.a.....a.a', '...aa.aa...'],
  ghost: ['....aaaaaa....', '..aaaaaaaaaa..', '.aaaaaaaaaaaa.', '.aawwaaaawwaa.', 'aawwwwaawwwwaa', 'aawwkkaawwkkaa', 'aaawwaaaawwaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aa.aaa..aaa.aa', 'a...aa..aa...a'],
  coin: ['...aaaaa...', '.aabbbbbaa.', '.abbwbbbba.', 'abbwbbkbbba', 'abbbbkkbbba', 'abbbbbkbbba', 'abbbbbkbbba', 'abbbbkkkbba', '.abbbbbbba.', '.aabbbbbaa.', '...aaaaa...'],
  joy: ['...aaaa...', '..awaaaa..', '..aaaaaa..', '...aaaa...', '....gg....', '....gg....', '....gg....', 'kkkkkkkkkk', 'kbbbbbbbbk', 'kbyybbppbk', 'kkkkkkkkkk'],
  heart: ['.aa.aa.', 'awaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'],
  spark: ['..a..', '..a..', 'aaaaa', '..a..', '..a..'],
};
const pal = {
  inv: { a: C.lime }, ghost: { a: C.pink, w: C.text, k: '#2b2bff' }, coin: { a: '#7fb800', b: C.lime, w: '#f4ffc8', k: '#3d5c00' },
  joy: { a: C.pink, w: '#ffd0ea', g: C.mute, k: '#1a1f15', b: '#2d3524', y: C.lime, p: C.cyan }, heart: { a: C.pink, w: '#ffd0ea' }, spark: { a: C.text },
};
const sp = (n, px, x, y, op, p) => sprite(SP[n], p || pal[n], px, x, y, op);
// 픽셀 꺾쇠 모서리
function corners(W, H, m, px, c) {
  const L = (x, y, sx, sy) => { let r = ''; for (let i = 0; i < 7; i++) r += `<rect x="${x + sx * i * px - (sx < 0 ? px : 0)}" y="${y - (sy < 0 ? px : 0)}" width="${px}" height="${px}" fill="${c}"/>`; for (let i = 1; i < 7; i++) r += `<rect x="${x - (sx < 0 ? px : 0)}" y="${y + sy * i * px - (sy < 0 ? px : 0)}" width="${px}" height="${px}" fill="${c}"/>`; return r; };
  return `<g shape-rendering="crispEdges">${L(m, m, 1, 1) + L(W - m, m, -1, 1) + L(m, H - m, 1, -1) + L(W - m, H - m, -1, -1)}</g>`;
}
const scan = (W, H, gap) => `<rect width="${W}" height="${H}" fill="url(#scan)"/>`;
const hud = (x, y, size, anchor) => T(x, y, size, C.mute, span('1UP ', { fill: C.pink }) + span('000000   ') + span('HI-SCORE ', { fill: C.lime }) + span('999999   ') + span('CREDIT ', { fill: C.cyan }) + span('00'), { f: 'JB', w: 800, anchor, raw: true });

// ---- 세기말 윈도우 창 ----
function win(x, y, w, h, title, tb, accent, col = C.lime) {
  const bc = col, k = tb / 34;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${6 * k}" fill="${col}" fill-opacity="${accent ? 0.05 : 0.08}" stroke="${bc}" stroke-width="${(accent ? 4 : 3) * k}"/>`;
  s += `<path d="M${x} ${y + 6 * k}a${6 * k} ${6 * k} 0 0 1 ${6 * k} ${-6 * k}h${w - 12 * k}a${6 * k} ${6 * k} 0 0 1 ${6 * k} ${6 * k}v${tb - 6 * k}h${-w}z" fill="${col}"/>`;
  s += T(x + 14 * k, y + tb * 0.68, tb * 0.5, C.bg, title, { f: 'JB', w: 800 });
  const bs = tb * 0.5, by = y + (tb - bs) / 2, fg = C.bg;
  [2, 1, 0].forEach((i, n) => { const bx = x + w - 12 * k - (n + 1) * (bs + 6 * k);
    s += `<rect x="${bx}" y="${by}" width="${bs}" height="${bs}" fill="none" stroke="${fg}" stroke-width="${2 * k}"/>`;
    if (i === 0) s += line(bx + bs * 0.25, by + bs * 0.72, bx + bs * 0.75, by + bs * 0.72, fg, 2.4 * k);
    if (i === 1) s += `<rect x="${bx + bs * 0.25}" y="${by + bs * 0.25}" width="${bs * 0.5}" height="${bs * 0.5}" fill="none" stroke="${fg}" stroke-width="${2 * k}"/>`;
    if (i === 2) s += line(bx + bs * 0.27, by + bs * 0.27, bx + bs * 0.73, by + bs * 0.73, fg, 2.4 * k) + line(bx + bs * 0.73, by + bs * 0.27, bx + bs * 0.27, by + bs * 0.73, fg, 2.4 * k); });
  return s;
}
function loading(cx, y, size, n = 22, fill = 21) {
  const cw = size * 0.62, label = 'LOADING ARCADE.EXE ', tail = '  99%';
  const total = (label.length + tail.length) * cw + n * size * 0.62 + size; let x = cx - total / 2;
  let s = T(x, y, size, C.mute, label, { f: 'JB', w: 800 }); x += label.length * cw;
  s += T(x, y, size, C.faint, '[', { f: 'JB', w: 800 }); x += cw * 0.9;
  for (let i = 0; i < n; i++) s += R(x + i * size * 0.62, y - size * 0.72, size * 0.46, size * 0.76, i < fill ? C.lime : C.faint);
  x += n * size * 0.62; s += T(x, y, size, C.faint, ']', { f: 'JB', w: 800 }) + T(x + cw * 0.6, y, size, C.lime, tail, { f: 'JB', w: 800 });
  return s;
}
const star4 = (cx, cy, r, c, op = 1) => `<path d="M${cx} ${cy - r}C${cx + r * 0.12} ${cy - r * 0.12} ${cx + r * 0.12} ${cy - r * 0.12} ${cx + r} ${cy}C${cx + r * 0.12} ${cy + r * 0.12} ${cx + r * 0.12} ${cy + r * 0.12} ${cx} ${cy + r}C${cx - r * 0.12} ${cy + r * 0.12} ${cx - r * 0.12} ${cy + r * 0.12} ${cx - r} ${cy}C${cx - r * 0.12} ${cy - r * 0.12} ${cx - r * 0.12} ${cy - r * 0.12} ${cx} ${cy - r}Z" fill="${c}" opacity="${op}"/>`;

const defs = `<defs><radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#b98cff" stop-opacity=".22"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></radialGradient>
<linearGradient id="holo" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.cyan}"/><stop offset=".35" stop-color="#b8a6ff"/><stop offset=".65" stop-color="${C.pink}"/><stop offset="1" stop-color="${C.lime}"/></linearGradient>
<linearGradient id="bgG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d0d55"/><stop offset=".6" stop-color="#2a0f63"/><stop offset="1" stop-color="#3a1070"/></linearGradient>
<radialGradient id="gP"><stop offset="0" stop-color="${C.pink}" stop-opacity=".30"/><stop offset="1" stop-color="${C.pink}" stop-opacity="0"/></radialGradient>
<radialGradient id="gC"><stop offset="0" stop-color="${C.cyan}" stop-opacity=".22"/><stop offset="1" stop-color="${C.cyan}" stop-opacity="0"/></radialGradient>
<pattern id="gridW" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#ffffff" stroke-opacity=".05" stroke-width="2"/></pattern>
<pattern id="gridT" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#ffffff" stroke-opacity=".05" stroke-width="1"/></pattern>
<pattern id="scan" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="2" fill="#000" opacity=".14"/></pattern></defs>`;
function svgWrap(W, H, body) {
  const ff = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`;
  const css = [ff('PL', 'Paperlogy-4Regular.woff2', 400), ff('PL', 'Paperlogy-5Medium.woff2', 500), ff('PL', 'Paperlogy-6SemiBold.woff2', 600), ff('PL', 'Paperlogy-7Bold.woff2', 700), ff('PL', 'Paperlogy-8ExtraBold.woff2', 800), ff('PL', 'Paperlogy-9Black.woff2', 900),
    ff('JB', 'jetbrains-mono-latin-500-normal.woff2', 500), ff('JB', 'jetbrains-mono-latin-800-normal.woff2', 800), 'text{white-space:pre}'].join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><style>${css}</style>${defs}<rect width="${W}" height="${H}" fill="url(#bgG)"/><ellipse cx="${W * 0.18}" cy="${H * 0.95}" rx="${Math.max(W, H) * 0.45}" ry="${Math.max(W, H) * 0.3}" fill="url(#gP)"/><ellipse cx="${W * 0.85}" cy="${H * 0.08}" rx="${Math.max(W, H) * 0.42}" ry="${Math.max(W, H) * 0.28}" fill="url(#gC)"/><rect width="${W}" height="${H}" fill="url(#grid${W > H ? 'W' : 'T'})"/>${body}</svg>`;
}

// ================= 현수막 5000 x 900 =================
function wide() {
  const W = 5000, H = 900, M = 110, cx = W / 2;
  let s = `<ellipse cx="${cx}" cy="430" rx="1900" ry="420" fill="url(#glow)"/>`;
  s += codeBlock(M + 80, 250, 30, 52, CODE_L, 0.22) + codeBlock(W - M - 820, 250, 30, 52, CODE_R, 0.22);
  // 상단: 프로그래밍부 정체성
  s += chip(M, 112, 'PROGRAMMING CLUB', 30) + T(M + 400, 113, 40, C.text, '해원고등학교 프로그래밍부', { w: 800 });
  s += hud(W - M, 113, 30, 'end');
  s += line(M, 150, W - M, 150, C.line, 2.5);
  // 타이틀
  s += prompt(cx, 205, 32, 'middle');
  s += glitchTitle(cx, 428, 245, '해원 아케이드', STRIPS);
  s += T(cx, 490, 40, 'url(#holo)', 'H A E W O N   A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += loading(cx, 538, 21);
  s += star4(1650, 470, 26, C.text, .9) + star4(1600, 430, 12, C.lime) + star4(3330, 250, 22, C.text, .9) + star4(3380, 290, 10, C.pink);
  // 픽셀 그래픽
  s += sp('inv', 11, 1310, 235) + sp('coin', 9, 1440, 365) + sp('heart', 8, 1290, 400, .9);
  s += sp('ghost', 9, 3480, 228) + sp('joy', 9, 3650, 360) + sp('inv', 6, 3700, 215, .9, { a: C.cyan });
  // 부스 구조 → 코인
  const bw = 620, gap = 90, bx0 = cx - (4 * bw + 3 * gap) / 2, by = 580, bh = 182, tb = 36;
  ZONES.forEach((z, i) => {
    const x = bx0 + i * (bw + gap), last = i === 3;
    s += win(x, by, bw, bh, z.f, tb, last, z.c);
    s += T(x + 30, by + tb + 66, 40, C.text, z.t, { w: 800 }) + T(x + 30, by + tb + 110, 24, C.mute, z.d, { w: 500 });
    if (i < 3) s += T(x + bw + gap / 2, by + bh / 2 + 28, 44, i === 2 ? C.lime : C.faint, i === 2 ? '→' : '+', { f: 'JB', w: 800, anchor: 'middle' });
  });
  s += T(cx, 828, 26, C.mute, span('GAMES  ', { fill: C.lime, f: 'JB', w: 800 }) + esc(GAMES.join(', ')) + ' 외 다수', { w: 500, anchor: 'middle', raw: true });
  s += scan(W, H);
  return svgWrap(W, H, s);
}

// ================= 배너 600 x 1800 =================
function tall() {
  const W = 600, H = 1800, M = 46, cx = W / 2;
  let s = `<ellipse cx="${cx}" cy="560" rx="420" ry="420" fill="url(#glow)"/>`;
  s += chip(cx, 112, 'PROGRAMMING CLUB', 17, 'middle') + T(cx, 166, 28, C.text, '해원고등학교 프로그래밍부', { w: 800, anchor: 'middle' });
  s += line(M, 205, W - M, 205, C.line, 1.5) + hud(cx, 245, 13.5, 'middle');
  s += T(cx, 300, 15, C.mute, span('C:\\HAEWON\\PROGRAMMING_CLUB', { fill: C.mute }) + span('>', { fill: C.lime }) + span(' run arcade.exe', { fill: C.text }), { f: 'JB', w: 500, anchor: 'middle', raw: true });
  s += glitchTitle(cx, 545, 205, '해원', STRIPS, false);
  s += glitchTitle(cx + 12, 690, 112, '아케이드', [[0, 0.45, 0], [0.45, 0.52, -0.04], [0.52, 1.1, 0]]);
  s += T(cx, 772, 27, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += sp('inv', 5.5, 62, 360) + sp('ghost', 4, 492, 316) + star4(548, 610, 15, C.text, .9) + star4(575, 640, 6, C.lime) + star4(56, 640, 12, C.text, .9);
  s += sp('heart', 5, 150, 820) + sp('coin', 5, 220, 815) + sp('inv', 5, 300, 822, 1, { a: C.cyan }) + sp('joy', 5, 375, 812);
  s += loading(cx, 905, 12.5, 16, 15);
  // 부스 구조
  s += T(cx, 962, 14, C.lime, 'BOOTH MAP', { f: 'JB', w: 800, anchor: 'middle', ls: 2 });
  ZONES.slice(0, 3).forEach((z, i) => {
    const y = 982 + i * 128, tb = 24;
    s += win(M, y, W - 2 * M, 116, z.f, tb, false, z.c);
    s += T(M + 20, y + tb + 42, 25, C.text, z.t, { w: 800 }) + T(M + 20, y + tb + 72, 15, C.mute, z.d, { w: 500 });
  });
  s += T(cx, 1390, 20, C.lime, '↓', { f: 'JB', w: 800, anchor: 'middle' });
  const cy0 = 1404, tb = 24;
  s += win(M, cy0, W - 2 * M, 200, 'C:\\COIN\\snack_exchange.exe', tb, true, C.lime);
  s += T(M + 20, cy0 + tb + 42, 25, C.text, '코인 모아 간식 교환', { w: 800 });
  COIN.forEach((t, i) => { const x = M + 20 + (i % 2) * 250, y = cy0 + tb + 84 + Math.floor(i / 2) * 32; s += T(x, y, 16.5, C.text, span(`0${i + 1}  `, { fill: C.lime, f: 'JB', w: 800 }) + esc(t), { w: 600, raw: true }); });
  s += T(M + 20, cy0 + tb + 158, 13.5, C.mute, '체험할 때마다 운영진이 QR 스캔으로 코인 적립', { w: 500 });
  s += T(cx, 1642, 13, C.lime, 'GAMES', { f: 'JB', w: 800, anchor: 'middle', ls: 2 });
  s += T(cx, 1668, 15, C.mute, GAMES.slice(0, 4).join(', ') + ',', { w: 500, anchor: 'middle' }) + T(cx, 1691, 15, C.mute, GAMES.slice(4).join(', ') + ' 외 다수', { w: 500, anchor: 'middle' });
  s += line(M, 1722, W - M, 1722, C.line, 1.5) + T(cx, 1754, 12, C.faint, '© 1999–2026 HAEWON PROGRAMMING CLUB · BEST VIEWED IN 800×600', { f: 'JB', w: 500, anchor: 'middle' });
  s += scan(W, H);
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
