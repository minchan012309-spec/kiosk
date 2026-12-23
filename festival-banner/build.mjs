// 해원 아케이드 현수막/배너 생성기 v4 — node build.mjs → out/*.svg, *.pdf(실사이즈), *_미리보기.png
const GAMES = ['RG BATTLE', 'DEFUSE IT!', 'SKY ACE: COMBAT', '1:1 SOCCER', '고요의 메아리', 'KEEPER CHALLENGE', 'REACTION KIT', 'TNT QUIZ'];
const PLACE = '4층 2-1반 · 2-2반';
const WHAT = '직접 만든 게임 · 아두이노 피지컬 · 액티비티 체험';
const COIN = ['입장권 받기', '체험하기', '코인 적립', '상품 교환'];
const ZONES = [
  { k: 'ZONE 01', f: 'C:\\ZONE_01\\activity.exe', c: '#4fe3ff', t: '액티비티', d: '교실에서 즐기는 역동적인 체험' },
  { k: 'ZONE 02', f: 'C:\\ZONE_02\\pc_space.exe', c: '#ff4fb3', t: 'PC SPACE', d: '직접 만든 게임 · 프로그램 체험' },
  { k: 'ZONE 03', f: 'C:\\ZONE_03\\physical.exe', c: '#ffd84a', t: '피지컬', d: '아두이노 작품을 손으로 플레이' },
  { k: 'COIN', f: 'C:\\COIN\\prize_exchange.exe', c: '#c6ff3a', t: '코인 → 상품 교환', d: '체험하고 모은 코인을 상품으로' },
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
// 납작한(장평 넓고 높이 낮은) 글자
const flat = (x, y, size, fill, txt, o = {}) => T(x, y, size * 1.25, fill, txt, { ...o, f: 'SLOW', w: 400 });
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const line = (x1, y1, x2, y2, c, w, o = '') => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${c}" stroke-width="${w}" ${o}/>`;

// ---- 글리치 타이틀: 핑크/라임 색수차 + 가로 슬라이스 어긋남 + 라임 커서 ----
let cid = 0;
function glitchTitle(cx, y, size, txt, strips, cursor = false) {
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
const placeLine = (x, y, size, anchor, fill = C.text) => T(x, y, size, fill, span('PLACE  ', { fill: C.lime, f: 'JB', w: 800 }) + esc(PLACE), { w: 800, anchor, raw: true });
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
<linearGradient id="bar" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a1fb8"/><stop offset=".6" stop-color="#ff4fb3"/><stop offset="1" stop-color="#ffa64f"/></linearGradient>
<linearGradient id="glassG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<pattern id="scan" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="2" fill="#000" opacity=".14"/></pattern></defs>`;
function svgWrap(W, H, body, pw = W, ph = H) {
  const ff = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`;
  const css = [ff('PL', 'Paperlogy-4Regular.woff2', 400), ff('PL', 'Paperlogy-5Medium.woff2', 500), ff('PL', 'Paperlogy-6SemiBold.woff2', 600), ff('PL', 'Paperlogy-7Bold.woff2', 700), ff('PL', 'Paperlogy-8ExtraBold.woff2', 800), ff('PL', 'Paperlogy-9Black.woff2', 900),
    ff('SLOW', 'neurimboGothicRegular.woff2', 400), ff('BHS', 'black-han-sans-korean-400-normal.woff2', 400), `@font-face{font-family:'YJ';src:url(data:font/woff;base64,${font('yangjin.woff')}) format('woff')}`, ff('JB', 'jetbrains-mono-latin-500-normal.woff2', 500), ff('JB', 'jetbrains-mono-latin-800-normal.woff2', 800), 'text{white-space:pre}'].join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${pw}mm" height="${ph}mm" viewBox="0 0 ${W} ${H}"><style>${css}</style>${defs}<rect width="${W}" height="${H}" fill="url(#bgG)"/><ellipse cx="${W * 0.18}" cy="${H * 0.95}" rx="${Math.max(W, H) * 0.45}" ry="${Math.max(W, H) * 0.3}" fill="url(#gP)"/><ellipse cx="${W * 0.85}" cy="${H * 0.08}" rx="${Math.max(W, H) * 0.42}" ry="${Math.max(W, H) * 0.28}" fill="url(#gC)"/><rect width="${W}" height="${H}" fill="url(#grid${W > H ? 'W' : 'T'})"/>${body}</svg>`;
}

// ================= 그래픽 컴포넌트 =================
// 아이맥 G3 풍 반투명 CRT 모니터 + 화면 속 픽셀 게임
function crt(cx, top, w) {
  const k = w / 700, h = 560 * k, x = cx - w / 2, id = `cr${cid++}`;
  let s = `<defs><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7ff3ff"/><stop offset=".55" stop-color="#2bb8d8"/><stop offset="1" stop-color="#1679a8"/></linearGradient>
  <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14104a"/><stop offset="1" stop-color="#090726"/></linearGradient>
  <clipPath id="${id}c"><rect x="${x + 95 * k}" y="${top + 70 * k}" width="${510 * k}" height="${330 * k}" rx="${26 * k}"/></clipPath></defs>`;
  // 받침 + 그림자
  s += `<ellipse cx="${cx}" cy="${top + h + 18 * k}" rx="${300 * k}" ry="${22 * k}" fill="#000" opacity=".28"/>`;
  s += `<path d="M${cx - 150 * k} ${top + h + 12 * k}L${cx - 95 * k} ${top + h - 60 * k}H${cx + 95 * k}L${cx + 150 * k} ${top + h + 12 * k}Z" fill="url(#${id}b)" stroke="#0b3d5c" stroke-width="${5 * k}"/>`;
  // 본체 (둥근 사다리꼴)
  s += `<path d="M${x + 30 * k} ${top + 40 * k}Q${x + 30 * k} ${top} ${x + 80 * k} ${top}H${x + w - 80 * k}Q${x + w - 30 * k} ${top} ${x + w - 30 * k} ${top + 40 * k}L${x + w} ${top + 430 * k}Q${x + w} ${top + 500 * k} ${x + w - 70 * k} ${top + 500 * k}H${x + 70 * k}Q${x} ${top + 500 * k} ${x} ${top + 430 * k}Z" fill="url(#${id}b)" stroke="#0b3d5c" stroke-width="${6 * k}"/>`;
  s += `<path d="M${x + 70 * k} ${top + 30 * k}Q${x + 200 * k} ${top + 14 * k} ${x + 330 * k} ${top + 18 * k}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${10 * k}" stroke-linecap="round"/>`;
  // 화면
  s += `<rect x="${x + 80 * k}" y="${top + 55 * k}" width="${540 * k}" height="${360 * k}" rx="${34 * k}" fill="#0b3d5c"/>`;
  s += `<rect x="${x + 95 * k}" y="${top + 70 * k}" width="${510 * k}" height="${330 * k}" rx="${26 * k}" fill="url(#${id}s)"/>`;
  // 화면 속 게임
  let g = '';
  const px = 7 * k, inv = SP.inv;
  [[C.pink, 0], [C.cyan, 1], [C.lime, 2]].forEach(([c, r]) => { for (let i = 0; i < 4; i++) g += sprite(inv, { a: c }, px, x + 150 * k + i * 105 * k, top + 110 * k + r * 75 * k); });
  g += sprite(['....a....', '...aaa...', '.aaaaaaa.', 'aaaaaaaaa'], { a: C.lime }, px, x + 318 * k, top + 350 * k);
  g += R(x + 345 * k, top + 300 * k, 5 * k, 22 * k, C.text) + R(x + 230 * k, top + 255 * k, 5 * k, 18 * k, C.pink);
  g += T(x + 120 * k, top + 100 * k, 18 * k, C.lime, 'SCORE 004200', { f: 'JB', w: 800 }) + T(x + 580 * k, top + 100 * k, 18 * k, C.pink, '♥♥♥', { f: 'JB', w: 800, anchor: 'end' });
  s += `<g clip-path="url(#${id}c)">${g}<rect x="${x}" y="${top}" width="${w}" height="${h}" fill="url(#scan)"/></g>`;
  s += `<path d="M${x + 120 * k} ${top + 90 * k}Q${x + 200 * k} ${top + 80 * k} ${x + 260 * k} ${top + 85 * k}L${x + 150 * k} ${top + 200 * k}Z" fill="#fff" opacity=".08"/>`;
  // 아래 로고/버튼
  s += T(cx, top + 462 * k, 22 * k, '#0b3d5c', 'HAEWON', { f: 'JB', w: 800, anchor: 'middle', ls: 6 * k });
  s += `<circle cx="${x + w - 110 * k}" cy="${top + 455 * k}" r="${10 * k}" fill="${C.lime}" stroke="#0b3d5c" stroke-width="${3 * k}"/>`;
  return s;
}
// 플로피 디스크
function floppy(x, y, sz, col, label, rot) {
  const k = sz / 100;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})">` +
    `<path d="M0 0H84L100 16V100H0Z" fill="${col}" stroke="#1a0f4a" stroke-width="4"/>` +
    `<rect x="22" y="0" width="52" height="32" fill="#d9dbe8" stroke="#1a0f4a" stroke-width="4"/><rect x="56" y="5" width="11" height="22" fill="#1a0f4a"/>` +
    `<rect x="14" y="48" width="72" height="46" rx="3" fill="#fff" stroke="#1a0f4a" stroke-width="3"/>` +
    T(50, 66, 11, '#1a0f4a', label, { f: 'JB', w: 800, anchor: 'middle' }) + line(22, 76, 78, 76, '#c3baf0', 2.5) + line(22, 85, 70, 85, '#c3baf0', 2.5) + '</g>';
}
// 마우스 커서 (윈도우 화살표)
const cursorArrow = (x, y, sz, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sz / 100})"><path d="M0 0V78L20 60L34 92L48 86L34 55H60Z" fill="#fff" stroke="#000" stroke-width="5" stroke-linejoin="round"/></g>`;
// 윈도우 대화상자 (코인 시스템)
function dialog(x, y, w, h, title, k, body) {
  const tb = 40 * k;
  let s = `<rect x="${x + 10 * k}" y="${y + 12 * k}" width="${w}" height="${h}" rx="${8 * k}" fill="#000" opacity=".3"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${8 * k}" fill="#efeaff" stroke="#1a0f4a" stroke-width="${4 * k}"/>`;
  s += `<path d="M${x} ${y + 8 * k}a${8 * k} ${8 * k} 0 0 1 ${8 * k} ${-8 * k}h${w - 16 * k}a${8 * k} ${8 * k} 0 0 1 ${8 * k} ${8 * k}v${tb - 8 * k}h${-w}z" fill="url(#bar)" stroke="#1a0f4a" stroke-width="${4 * k}"/>`;
  s += T(x + 16 * k, y + tb * 0.7, 22 * k, '#fff', title, { f: 'JB', w: 800 });
  const bs = 24 * k, bx = x + w - bs - 10 * k, by = y + (tb - bs) / 2;
  s += `<rect x="${bx}" y="${by}" width="${bs}" height="${bs}" rx="${3 * k}" fill="#efeaff" stroke="#1a0f4a" stroke-width="${3 * k}"/>` + line(bx + 7 * k, by + 7 * k, bx + bs - 7 * k, by + bs - 7 * k, '#1a0f4a', 3.5 * k) + line(bx + bs - 7 * k, by + 7 * k, bx + 7 * k, by + bs - 7 * k, '#1a0f4a', 3.5 * k);
  return s + body(x, y + tb);
}
const okBtn = (cx, y, k, label = 'OK') => `<rect x="${cx - 70 * k}" y="${y}" width="${140 * k}" height="${44 * k}" rx="${6 * k}" fill="${C.lime}" stroke="#1a0f4a" stroke-width="${4 * k}"/>` + T(cx, y + 31 * k, 22 * k, '#1a0f4a', label, { f: 'JB', w: 800, anchor: 'middle' });
// 원근 그리드 바닥
function floor(W, hy, H, vx, col) {
  let g = ''; const n = 22;
  for (let i = -n; i <= n; i++) g += `<path d="M${vx + i * W / n * 0.08} ${hy}L${vx + i * W / n * 1.4} ${H}"/>`;
  for (let j = 1; j <= 7; j++) { const t = Math.pow(j / 7, 1.8); g += `<path d="M0 ${hy + (H - hy) * t}H${W}"/>`; }
  const id = `fl${cid++}`;
  return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${hy}" x2="0" y2="${H}"><stop offset="0" stop-color="${col}" stop-opacity="0"/><stop offset="1" stop-color="${col}" stop-opacity=".5"/></linearGradient><clipPath id="${id}c"><rect x="0" y="${hy}" width="${W}" height="${H - hy}"/></clipPath></defs><g clip-path="url(#${id}c)" stroke="url(#${id})" stroke-width="${W > 2000 ? 3 : 1.4}" fill="none">${g}</g>`;
}
// 글래스 탭 (켜진 탭은 꽉 찬 색)
function glass(x, y, w, h, rx, col, on, sw) {
  if (on) return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col}" stroke="${col}" stroke-width="${sw}"/>`;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#150938" fill-opacity=".82"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${col}" fill-opacity=".14"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h * 0.5}" rx="${rx}" fill="url(#glassG)"/>` +
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${col}" stroke-width="${sw}"/>`;
}
// 윈98 작업표시줄 (부스 구조)
function taskbar(x, y, w, h, k, tabs, clock) {
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${8 * k}" fill="#24125e" stroke="#4b36a8" stroke-width="${3 * k}"/>`;
  const sw = 190 * k; s += `<rect x="${x + 8 * k}" y="${y + 8 * k}" width="${sw}" height="${h - 16 * k}" rx="${6 * k}" fill="${C.lime}"/>` +
    sprite(['aa.bb', 'aa.bb', '.....', 'cc.dd', 'cc.dd'], { a: C.pink, b: C.cyan, c: C.gold, d: '#1a0f4a' }, 5 * k, x + 26 * k, y + h / 2 - 12 * k) + T(x + 70 * k, y + h / 2 + 10 * k, 28 * k, '#1a0f4a', 'START', { f: 'JB', w: 800 });
  const cw = 200 * k; s += `<rect x="${x + w - cw - 8 * k}" y="${y + 8 * k}" width="${cw}" height="${h - 16 * k}" rx="${6 * k}" fill="none" stroke="#4b36a8" stroke-width="${3 * k}"/>` + T(x + w - cw / 2 - 8 * k, y + h / 2 + 10 * k, 28 * k, C.mute, clock, { f: 'JB', w: 800, anchor: 'middle' });
  const tx0 = x + sw + 24 * k, tw = (w - sw - cw - 48 * k - (tabs.length - 1) * 12 * k) / tabs.length;
  tabs.forEach((t, i) => {
    const tx = tx0 + i * (tw + 12 * k);
    s += glass(tx, y + 8 * k, tw, h - 16 * k, 6 * k, t.c, t.on, 3 * k);
    s += R(tx + 18 * k, y + h / 2 - 9 * k, 18 * k, 18 * k, t.on ? '#1a0f4a' : t.c);
    s += T(tx + 52 * k, y + h / 2 + 10 * k, 27 * k, t.on ? '#1a0f4a' : C.text, t.t, { w: 800 }) ;
    if (t.e) s += T(tx + tw - 18 * k, y + h / 2 + 9 * k, 20 * k, t.on ? '#1a0f4a' : t.c, t.e, { f: 'JB', w: 800, anchor: 'end' });
  });
  return s;
}
const TABS = [
  { t: '액티비티', e: 'ZONE 01', c: C.cyan }, { t: 'PC SPACE', e: 'ZONE 02', c: C.pink },
  { t: '피지컬', e: 'ZONE 03', c: C.gold }, { t: '코인 → 상품', e: 'COIN', c: C.lime, on: true },
];

// ================= 현수막 5000 x 900 =================
function wide() {
  const W = 5000, H = 900, M = 110, cx = 2560;
  let s = floor(W, 610, H, cx, C.cyan);
  s += `<ellipse cx="${cx}" cy="380" rx="1300" ry="330" fill="url(#glow)"/>`;
  s += codeBlock(W - M - 760, 640, 24, 40, CODE_R.slice(2, 7), 0.0);
  // 상단
  s += chip(M, 112, 'PROGRAMMING CLUB', 30) + flat(M + 400, 113, 40, C.text, '해원고등학교 프로그래밍부');
  s += placeLine(W - M, 113, 34, 'end');
  s += line(M, 150, W - M, 150, C.line, 2.5);
  // 왼쪽: CRT 모니터 + 플로피 + 커서
  s += crt(900, 200, 760);
  s += floppy(260, 470, 150, C.pink, 'GAME.EXE', -14) + floppy(1350, 520, 120, C.gold, 'ARDUINO', 12);
  s += sp('inv', 10, 330, 230, 1, { a: C.lime }) + star4(1420, 260, 30, C.text, .95) + star4(1470, 310, 12, C.cyan) + star4(250, 700, 18, C.text, .8);
  // 가운데: 타이틀
  s += prompt(cx, 190, 30, 'middle');
  s += glitchTitle(cx, 470, 315, '해원 아케이드', STRIPS);
  s += T(cx, 538, 40, 'url(#holo)', 'H A E W O N   A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += loading(cx, 584, 20);
  s += sp('heart', 6, cx - 200, 620) + sp('coin', 5, cx - 90, 615) + sp('inv', 5, cx + 25, 621, 1, { a: C.cyan }) + sp('ghost', 4.2, cx + 130, 617);
  s += T(cx, 728, 26, C.mute, span('GAMES  ', { fill: C.lime, f: 'JB', w: 800 }) + esc(GAMES.join(', ')) + ' 외 다수', { w: 500, anchor: 'middle', raw: true });
  // 오른쪽: 코인 시스템 대화상자
  const dx = 3800, dy = 205, dw = 900, dh = 440;
  s += dialog(dx, dy, dw, dh, 'coin_system.exe', 1, (x, y) => {
    let b = sp('coin', 11, x + 40, y + 40);
    b += T(x + 200, y + 78, 44, '#1a0f4a', '코인 모아서 상품 GET!', { w: 900 });
    b += T(x + 200, y + 120, 25, '#5b4c9a', '체험할 때마다 운영진이 QR 스캔으로 적립', { w: 600 });
    COIN.forEach((t, i) => { const bx = x + 40 + i * 210; b += `<rect x="${bx}" y="${y + 175}" width="190" height="96" rx="8" fill="#fff" stroke="#1a0f4a" stroke-width="3"/>` + T(bx + 18, y + 210, 20, [C.cyan, C.pink, '#e0a800', '#6fae00'][i], `STEP 0${i + 1}`, { f: 'JB', w: 800 }) + T(bx + 18, y + 251, 27, '#1a0f4a', t, { w: 800 }); if (i < 3) b += T(bx + 200, y + 232, 22, '#1a0f4a', '›', { f: 'JB', w: 800, anchor: 'middle' }); });
    b += okBtn(x + dw / 2, y + 300, 1, 'OK !');
    return b;
  });
  s += cursorArrow(dx + dw / 2 + 40, dy + 40 + 330, 70, -8);
  s += sp('ghost', 8, 4760, 180) + floppy(4700, 560, 120, C.cyan, 'COIN.DAT', 10) + star4(3720, 220, 26, C.text, .9) + star4(3760, 650, 14, C.lime);
  // 하단 작업표시줄 = 부스 구조
  { const gap = 24, tw = (W - 2 * M - 3 * gap) / 4, ty = 778, th = 70;
    TABS.forEach((t, i) => { const tx = M + i * (tw + gap);
      s += glass(tx, ty, tw, th, 8, t.c, t.on, 3) + R(tx + 26, ty + th / 2 - 10, 20, 20, t.on ? '#1a0f4a' : t.c) +
        T(tx + 64, ty + th / 2 + 11, 31, t.on ? '#1a0f4a' : C.text, t.t, { w: 800 }) + T(tx + tw - 26, ty + th / 2 + 9, 22, t.on ? '#1a0f4a' : t.c, t.e, { f: 'JB', w: 800, anchor: 'end' }); }); }
  s += scan(W, H);
  return svgWrap(W, H, s);
}

// ================= 배너 600 x 1800 =================
function tall() {
  const W = 600, H = 1800, M = 40, cx = W / 2;
  let s = floor(W, 1470, H, cx, C.cyan);
  s += `<ellipse cx="${cx}" cy="520" rx="420" ry="360" fill="url(#glow)"/>`;
  s += chip(cx, 100, 'PROGRAMMING CLUB', 17, 'middle') + flat(cx, 152, 28, C.text, '해원고등학교 프로그래밍부', { anchor: 'middle' });
  s += line(M, 186, W - M, 186, C.line, 1.5) + placeLine(cx, 224, 15, 'middle');
  s += T(cx, 278, 15, C.mute, span('C:\\HAEWON\\PROGRAMMING_CLUB', { fill: C.mute }) + span('>', { fill: C.lime }) + span(' run arcade.exe', { fill: C.text }), { f: 'JB', w: 500, anchor: 'middle', raw: true });
  s += glitchTitle(cx, 505, 200, '해원', STRIPS, false);
  s += glitchTitle(cx + 12, 645, 108, '아케이드', [[0, 0.45, 0], [0.45, 0.52, -0.04], [0.52, 1.1, 0]]);
  s += T(cx, 715, 26, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += sp('inv', 5.5, 52, 330) + sp('ghost', 4, 496, 300) + star4(552, 580, 14, C.text, .9) + star4(48, 600, 11, C.text, .9);
  // CRT + 소품
  s += crt(cx, 770, 400);
  s += floppy(40, 1010, 82, C.pink, 'GAME.EXE', -14) + floppy(482, 1040, 72, C.gold, 'ARDUINO', 12);
  s += star4(520, 800, 16, C.text, .9) + star4(548, 830, 6, C.cyan) + sp('heart', 4, 70, 820) + sp('coin', 4, 500, 940);
  s += loading(cx, 1150, 12, 16, 15);
  // 부스 구조 (작은 탭 2x2)
  s += T(cx, 1205, 13, C.lime, 'BOOTH MAP', { f: 'JB', w: 800, anchor: 'middle', ls: 2 });
  TABS.forEach((t, i) => {
    const bw = (W - 2 * M - 12) / 2, x = M + (i % 2) * (bw + 12), y = 1222 + Math.floor(i / 2) * 54;
    s += glass(x, y, bw, 44, 6, t.c, t.on, 2);
    s += R(x + 12, y + 16, 12, 12, t.on ? '#1a0f4a' : t.c) + T(x + 34, y + 29, 17, t.on ? '#1a0f4a' : C.text, t.t, { w: 800 }) + T(x + bw - 12, y + 28, 11, t.on ? '#1a0f4a' : t.c, t.e, { f: 'JB', w: 800, anchor: 'end' });
  });
  // 코인 대화상자
  s += dialog(M, 1350, W - 2 * M, 250, 'coin_system.exe', 0.6, (x, y) => {
    let b = sp('coin', 6.5, x + 22, y + 22);
    b += T(x + 112, y + 52, 25, '#1a0f4a', '코인 모아서 상품 GET!', { w: 900 }) + T(x + 112, y + 76, 13.5, '#5b4c9a', '체험할 때마다 QR 스캔으로 코인 적립', { w: 600 });
    COIN.forEach((t, i) => { const bw = (W - 2 * M - 44 - 18) / 4, bx = x + 22 + i * (bw + 6); b += `<rect x="${bx}" y="${y + 104}" width="${bw}" height="58" rx="5" fill="#fff" stroke="#1a0f4a" stroke-width="2"/>` + T(bx + bw / 2, y + 124, 10.5, [C.cyan, C.pink, '#e0a800', '#6fae00'][i], `STEP 0${i + 1}`, { f: 'JB', w: 800, anchor: 'middle' }) + T(bx + bw / 2, y + 149, 14.5, '#1a0f4a', t, { w: 800, anchor: 'middle' }); });
    b += okBtn(x + (W - 2 * M) / 2, y + 176, 0.6, 'OK !');
    return b;
  });
  s += cursorArrow(cx + 30, 1585, 40, -8);
  // 게임 + 하단 작업표시줄
  s += T(cx, 1642, 12, C.lime, 'GAMES', { f: 'JB', w: 800, anchor: 'middle', ls: 2 });
  s += T(cx, 1666, 14.5, C.mute, GAMES.slice(0, 4).join(', ') + ',', { w: 500, anchor: 'middle' }) + T(cx, 1688, 14.5, C.mute, GAMES.slice(4).join(', ') + ' 외 다수', { w: 500, anchor: 'middle' });
  s += T(cx, 1740, 11, C.faint, '© 1999–2026 HAEWON PROGRAMMING CLUB', { f: 'JB', w: 500, anchor: 'middle' });
  s += scan(W, H);
  return svgWrap(W, H, s);
}


// ================= 포스터 (A4 / A3 · 진지 / 병맛) =================
const PW = 600, PH = 848.5, PM = 40;
const GAMES_D = [
  ['RG BATTLE', '2인 리듬 배틀', '손가락 근육 강제 운동'], ['DEFUSE IT!', '제한시간 폭탄 해제', '무슨 선 자를지 멘붕 옴'],
  ['SKY ACE: COMBAT', '전투기 공중전 슈팅', '비행기 타고 맞다이'], ['1:1 SOCCER', '친구와 축구 한 판', '우정 파괴 주의'],
  ['고요의 메아리', '1인칭 생존 공포', '진짜 무서움 (경고함)'], ['KEEPER CHALLENGE', '랜덤 슛 막아내기', '다 막으면 국대'],
  ['REACTION KIT', '반응속도 한계 도전', '내 반응속도 인증 가능'], ['TNT QUIZ', '터지기 전에 정답!', '틀리면 펑'],
];
const ZONES_D = [
  { e: 'ZONE 01', f: 'activity.exe', c: C.cyan, t: '액티비티', d: ['교실에서 즐기는', '역동적인 체험'], fun: ['교실에서', '땀 흘리는 거 실화?'] },
  { e: 'ZONE 02', f: 'pc_space.exe', c: C.pink, t: 'PC SPACE', d: ['직접 만든 게임과', '프로그램 체험'], fun: ['학교 컴퓨터로', '합법적으로 게임함'] },
  { e: 'ZONE 03', f: 'physical.exe', c: C.gold, t: 'PHYSICAL', d: ['아두이노 작품을', '손으로 플레이'], fun: ['버튼 연타 가능', '(부수면 안 됨)'] },
];
const STEPS_D = [
  ['입장권 받기', ['입구 키오스크에서', 'QR 입장권 + 기본 코인'], ['입장권 받음', '(시작 코인도 받음)']],
  ['체험하기', ['액티비티 · PC SPACE', '· 피지컬 자유 이동'], ['겜함', '(공부 아님)']],
  ['코인 적립', ['미션 성공하면', '운영진이 QR 스캔'], ['코인 받음', '(잘하면 더 줌)']],
  ['상품 교환', ['환전소에서 코인으로', '상품 교환 · 입장권 반납'], ['상품 받음', '→ 개이득']],
];
const ZC = [C.cyan, C.pink, C.gold, C.lime];
const head = (cx, y) => chip(cx, y, 'PROGRAMMING CLUB', 13, 'middle') + flat(cx, y + 36, 21, C.text, '해원고등학교 프로그래밍부', { anchor: 'middle' });
function miniBar(y, msg) { return T(PW / 2, y + 22, 9, C.faint, msg, { f: 'JB', w: 500, anchor: 'middle' }); }
const secLabel = (x, y, en, ko, anchor = 'start') => T(x, y, 11, C.lime, span(en + '  ', { f: 'JB', w: 800 }) + span(ko, { fill: C.text, w: 800, f: 'PL' }), { raw: true, anchor, f: 'JB', w: 800 });
function zoneTabs(y, h, gap, fs) {
  let s = ''; const bw = (PW - 2 * PM - gap) / 2;
  TABS.forEach((t, i) => { const x = PM + (i % 2) * (bw + gap), yy = y + Math.floor(i / 2) * (h + gap * 0.8);
    s += glass(x, yy, bw, h, 5, t.c, t.on, 1.8);
    s += R(x + 11, yy + h / 2 - 5, 10, 10, t.on ? '#1a0f4a' : t.c) + T(x + 30, yy + h / 2 + fs * 0.36, fs, t.on ? '#1a0f4a' : C.text, t.t, { w: 800 }) + T(x + bw - 11, yy + h / 2 + 3.5, 9.5, t.on ? '#1a0f4a' : t.c, t.e, { f: 'JB', w: 800, anchor: 'end' }); });
  return s;
}
// 작은 윈도우 카드 (제목표시줄 + 내용)
function card(x, y, w, h, title, col, body) {
  return win(x, y, w, h, title, 17, false, col) + body(x, y + 17);
}
function btn(x, y, w, h, label, fill, fs) {
  return `<rect x="${x + 3}" y="${y + 3}" width="${w}" height="${h}" rx="4" fill="#1a0f4a"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${fill}" stroke="#1a0f4a" stroke-width="2.4"/>` + T(x + w / 2, y + h / 2 + fs * 0.36, fs, '#1a0f4a', label, { w: 800, anchor: 'middle' });
}
function bubble(x, y, w, h, tx, lines, fs, fill = '#fff') {
  let s = `<path d="M${x + 8} ${y}H${x + w - 8}Q${x + w} ${y} ${x + w} ${y + 8}V${y + h - 8}Q${x + w} ${y + h} ${x + w - 8} ${y + h}H${tx + 14}L${tx - 6} ${y + h + 18}L${tx} ${y + h}H${x + 8}Q${x} ${y + h} ${x} ${y + h - 8}V${y + 8}Q${x} ${y} ${x + 8} ${y}Z" fill="${fill}" stroke="#1a0f4a" stroke-width="2.6"/>`;
  lines.forEach((l, i) => { s += T(x + w / 2, y + h / 2 + fs * 0.36 + (i - (lines.length - 1) / 2) * fs * 1.25, fs, '#1a0f4a', l, { w: 900, anchor: 'middle' }); });
  return s;
}
const warn = (x, y, px) => { const w = px * 10, h = px * 9; return `<path d="M${x + w / 2} ${y}L${x + w} ${y + h}H${x}Z" fill="${C.gold}" stroke="#1a0f4a" stroke-width="${px * 0.9}" stroke-linejoin="round"/>` + T(x + w / 2, y + h * 0.9, h * 0.72, '#1a0f4a', '!', { w: 900, anchor: 'middle' }); };

function posterSerious(a3) {
  const W = PW, H = PH, cx = W / 2; let s = '';
  if (!a3) {
    s += floor(W, 600, H, cx, C.cyan) + `<ellipse cx="${cx}" cy="300" rx="400" ry="260" fill="url(#glow)"/>`;
    s += head(cx, 62) + line(PM, 122, W - PM, 122, C.line, 1.3);
    s += T(cx, 152, 12, C.mute, span('C:\\HAEWON\\PROGRAMMING_CLUB', { fill: C.mute }) + span('>', { fill: C.lime }) + span(' run arcade.exe', { fill: C.text }), { f: 'JB', w: 500, anchor: 'middle', raw: true });
    s += glitchTitle(cx, 300, 150, '해원', STRIPS, false) + glitchTitle(cx + 10, 398, 80, '아케이드', [[0, 0.45, 0], [0.45, 0.52, -0.04], [0.52, 1.1, 0]]);
    s += T(cx, 446, 20, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
    s += sp('inv', 4.5, 58, 200) + sp('ghost', 3.6, 492, 176) + star4(540, 400, 12, C.text, .9) + star4(62, 420, 9, C.text, .9);
    s += crt(cx, 472, 220);
    s += floppy(70, 590, 64, C.pink, 'GAME.EXE', -14) + floppy(462, 606, 58, C.gold, 'ARDUINO', 12) + star4(490, 500, 12, C.text, .9) + sp('coin', 3.4, 96, 500);
    s += placeLine(cx, 692, 12.5, 'middle');
    s += zoneTabs(706, 32, 10, 14);
    s += T(cx, 800, 12, C.text, span('COIN  ', { fill: C.lime, f: 'JB', w: 800 }) + '입장권 받기 → 체험하기 → 코인 적립 → 상품 교환', { w: 700, anchor: 'middle', raw: true });
    s += miniBar(812, '© 1999–2026 HAEWON PROGRAMMING CLUB');
  } else {
    s += `<ellipse cx="420" cy="200" rx="330" ry="220" fill="url(#glow)"/>`;
    s += chip(PM, 54, 'PROGRAMMING CLUB', 12) + flat(PM + 180, 55, 17, C.text, '해원고등학교 프로그래밍부');
    s += line(PM, 74, W - PM, 74, C.line, 1.2);
    s += T(PM, 108, 10.5, C.mute, span('C:\\HAEWON\\PROGRAMMING_CLUB', { fill: C.mute }) + span('>', { fill: C.lime }) + span(' run arcade.exe', { fill: C.text }), { f: 'JB', w: 500, raw: true });
    s += glitchTitle(PM + 128, 238, 132, '해원', STRIPS, false) + glitchTitle(PM + 138, 318, 70, '아케이드', [[0, 0.45, 0], [0.45, 0.52, -0.04], [0.52, 1.1, 0]]);
    s += T(PM, 358, 17.5, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800 });
    s += crt(452, 104, 236) + floppy(352, 252, 50, C.pink, 'GAME.EXE', -14) + floppy(548, 258, 44, C.gold, 'ARDUINO', 12) + star4(345, 128, 12, C.text, .9);
    s += placeLine(PM, 410, 12.5, 'start');
    s += T(PM, 386, 13, C.text, '직접 만든 게임 · 아두이노 피지컬 · 액티비티를 체험하고, 코인을 모아 상품으로 바꿔가는 부스', { w: 600 });
    // HOW TO PLAY
    s += secLabel(PM, 434, 'HOW TO PLAY', '이용 방법');
    const sw = (W - 2 * PM - 30) / 4;
    STEPS_D.forEach(([t, d], i) => { const x = PM + i * (sw + 10);
      s += card(x, 444, sw, 96, `STEP_0${i + 1}.exe`, ZC[i], (x0, y0) => T(x0 + 10, y0 + 20, 9, ZC[i], `STEP 0${i + 1}`, { f: 'JB', w: 800 }) + T(x0 + 10, y0 + 39, 15, C.text, t, { w: 800 }) + T(x0 + 10, y0 + 55, 9.2, C.mute, d[0], { w: 500 }) + T(x0 + 10, y0 + 67, 9.2, C.mute, d[1], { w: 500 }));
      if (i < 3) s += T(x + sw + 5, 498, 12, C.lime, '›', { f: 'JB', w: 800, anchor: 'middle' }); });
    // BOOTH MAP
    s += secLabel(PM, 572, 'BOOTH MAP', '체험 존');
    const zw = (W - 2 * PM - 20) / 3;
    ZONES_D.forEach((z, i) => { const x = PM + i * (zw + 10);
      s += card(x, 582, zw, 82, z.f, z.c, (x0, y0) => T(x0 + 10, y0 + 19, 9, z.c, z.e, { f: 'JB', w: 800 }) + T(x0 + 10, y0 + 38, 15, C.text, z.t, { w: 800 }) + T(x0 + 10, y0 + 53, 9.5, C.mute, z.d.join(' '), { w: 500 })); });
    // GAME LIST
    s += secLabel(PM, 696, 'GAME LIST', '플레이 가능한 작품');
    GAMES_D.forEach(([t, d], i) => { const x = PM + (i % 2) * 265, y = 718 + Math.floor(i / 2) * 19;
      s += T(x, y, 9.5, C.lime, String(i + 1).padStart(2, '0'), { f: 'JB', w: 800 }) + T(x + 20, y, 11.5, C.text, t, { w: 800 }) + T(x + 250, y, 9.5, C.mute, d, { w: 500, anchor: 'end' }); });
    s += T(cx, 806, 10.5, C.mute, span('RANKING  ', { fill: C.pink, f: 'JB', w: 800 }) + '코인 실시간 랭킹 보드 운영 중 · 그 외 유니티 · 바이브코딩 · 아두이노 작품 다수', { w: 600, anchor: 'middle', raw: true });
    s += miniBar(814, '© 1999–2026 HAEWON PROGRAMMING CLUB');
  }
  return svgWrap(W, H, s + scan(W, H), a3 ? 297 : 210, a3 ? 420 : 297);
}

function posterFun(a3) {
  const W = PW, H = PH, cx = W / 2; let s = `<ellipse cx="${cx}" cy="420" rx="420" ry="360" fill="url(#glow)"/>`;
  s += head(cx, 54) + line(PM, 112, W - PM, 112, C.line, 1.3);
  if (!a3) {
    // 큰 에러창
    s += dialog(PM, 134, W - 2 * PM, 262, 'system_error.exe', 0.6, (x, y) => {
      let b = warn(x + 24, y + 26, 7.5);
      b += T(x + 120, y + 62, 32, '#1a0f4a', '프로그래밍부가', { w: 900 }) + T(x + 120, y + 102, 32, '#1a0f4a', '게임을 만들어버렸다', { w: 900 });
      b += T(x + 120, y + 128, 12, '#5b4c9a', '이 사실을 안 사람은 반드시 놀러와야 합니다 (진짜임)', { w: 600 });
      b += btn(x + 120, y + 156, 150, 40, '놀러가기', C.lime, 15) + btn(x + 286, y + 156, 170, 40, '무조건 놀러가기', C.pink, 15);
      return b;
    });
    s += cursorArrow(PM + 410, 352, 32, -8);
    s += `<g transform="rotate(-5 ${cx} 470)">` + glitchTitle(cx, 492, 74, '해원 아케이드', STRIPS) + T(cx, 528, 17, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' }) + '</g>';
    s += star4(64, 450, 12, C.text, .9) + star4(546, 520, 14, C.text, .9) + sp('inv', 4, 520, 420);
    s += crt(178, 566, 200) + sp('ghost', 4.5, 310, 596);
    s += bubble(372, 560, 196, 70, 392, ['코인 주면', '상품 줌 ㅇㅇ'], 19);
    s += `<g transform="rotate(4 460 690)">` + dialog(352, 654, 214, 74, '버그.exe', 0.42, (x, y) => T(x + 12, y + 28, 15, '#1a0f4a', '버그 아님 기능임', { w: 900 }) + T(x + 12, y + 44, 9.5, '#5b4c9a', '- 개발자 일동', { w: 600 })) + '</g>';
    s += T(cx, 780, 16, C.lime, '※ 상품 진짜 줌 (코인 있으면)', { w: 900, anchor: 'middle' });
    s += placeLine(cx, 802, 11.5, 'middle');
    s += miniBar(812, 'Ctrl+Alt+Del 눌러도 못 나감');
  } else {
    s += `<g transform="rotate(-4 ${cx} 170)">` + glitchTitle(cx, 196, 84, '해원 아케이드', STRIPS) + T(cx, 232, 17, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' }) + '</g>';
    s += sp('inv', 4, 50, 214) + sp('ghost', 3.4, 476, 208) + star4(566, 236, 11, C.text, .9);
    s += dialog(PM, 262, W - 2 * PM, 150, 'system_error.exe', 0.5, (x, y) => {
      let b = warn(x + 20, y + 20, 6);
      b += T(x + 100, y + 44, 21, '#1a0f4a', '경고: 너무 재밌어서 시간 순삭될 수 있음', { w: 900 });
      b += T(x + 100, y + 66, 11.5, '#5b4c9a', '프로그래밍부가 게임을 만들어버렸습니다. 지금 4층으로 오세요.', { w: 600 });
      b += btn(x + 100, y + 80, 120, 28, '놀러가기', C.lime, 12) + btn(x + 232, y + 80, 140, 28, '무조건 놀러가기', C.pink, 12) + btn(x + 384, y + 80, 92, 28, '취소', '#d9d4f0', 12);
      return b;
    });
    s += T(W - PM, 428, 9.5, C.mute, '↑ 취소 버튼 고장남', { w: 600, anchor: 'end' }) + placeLine(PM, 428, 10.5, 'start');
    // 공략집
    s += secLabel(PM, 446, 'HOW TO 개이득', '공략집');
    const sw = (W - 2 * PM - 30) / 4;
    STEPS_D.forEach(([t, d, f], i) => { const x = PM + i * (sw + 10);
      s += card(x, 456, sw, 82, `STEP_0${i + 1}.exe`, ZC[i], (x0, y0) => T(x0 + 10, y0 + 18, 9, ZC[i], `0${i + 1}`, { f: 'JB', w: 800 }) + T(x0 + 10, y0 + 38, 16, C.text, f[0], { w: 900 }) + T(x0 + 10, y0 + 53, 9.5, C.mute, f[1], { w: 600 }));
      if (i < 3) s += T(x + sw + 5, 504, 12, C.lime, '›', { f: 'JB', w: 800, anchor: 'middle' }); });
    // 맵
    s += secLabel(PM, 570, 'MAP', '어디로 갈래?');
    const zw = (W - 2 * PM - 20) / 3;
    ZONES_D.forEach((z, i) => { const x = PM + i * (zw + 10);
      s += card(x, 580, zw, 74, z.f, z.c, (x0, y0) => T(x0 + 10, y0 + 20, 15, C.text, z.t, { w: 900 }) + T(x0 + 10, y0 + 35, 9.5, C.mute, z.fun[0], { w: 600 }) + T(x0 + 10, y0 + 47, 9.5, C.mute, z.fun[1], { w: 600 })); });
    // 게임
    s += secLabel(PM, 686, 'GAME LIST', '스포 주의');
    GAMES_D.forEach(([t, , f], i) => { const x = PM + (i % 2) * 265, y = 708 + Math.floor(i / 2) * 18;
      s += T(x, y, 9.5, C.lime, String(i + 1).padStart(2, '0'), { f: 'JB', w: 800 }) + T(x + 20, y, 11.5, C.text, t, { w: 800 }) + T(x + 250, y, 9.5, C.mute, f, { w: 600, anchor: 'end' }); });
    s += T(cx, 800, 14, C.lime, '※ 상품 진짜 줌 (코인 있으면)', { w: 900, anchor: 'middle' });
    s += miniBar(812, 'Ctrl+Alt+Del 눌러도 못 나감');
  }
  return svgWrap(W, H, s + scan(W, H), a3 ? 297 : 210, a3 ? 420 : 297);
}

// ================= 현수막 2300 x 800 (부스명 + 출구/입구) =================
function wide2(W = 2500, H = 900, doors = true) {
  const k = H / 800, cx = W / 2, R = x => W - x * k; // 높이 기준 배율, R: 오른쪽 기준 위치
  const dy = doors ? 0 : 60, L = x => x * k, Y = y => (y + (y < 640 ? dy : 0)) * k;
  let s = floor(W, (doors ? 600 : 680) * k, H, cx, C.cyan);
  s += `<ellipse cx="${cx}" cy="${Y(400)}" rx="${1000 * k}" ry="${320 * k}" fill="url(#glow)"/>`;
  s += chip(cx, Y(100), 'PROGRAMMING CLUB', 22 * k, 'middle') + flat(cx, Y(172), 46 * k, C.text, '해원고등학교 프로그래밍부', { anchor: 'middle' });
  s += glitchTitle(cx, Y(doors ? 465 : 470), (doors ? 265 : 300) * k, '해원 아케이드', STRIPS);
  s += T(cx, Y(doors ? 540 : 552), 42 * k, 'url(#holo)', 'H A E W O N   A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += sp('heart', 7 * k, cx - 190 * k, Y(600)) + sp('coin', 6 * k, cx - 85 * k, Y(594)) + sp('inv', 6 * k, cx + 20 * k, Y(601), 1, { a: C.cyan }) + sp('ghost', 5 * k, cx + 125 * k, Y(596));
  // 양옆 그래픽
  s += sp('inv', 9 * k, L(120), Y(120), 1, { a: C.lime }) + sp('ghost', 8 * k, R(240), Y(110)) + sp('coin', 7 * k, L(245), Y(380)) + sp('heart', 8 * k, R(320), Y(390));
  s += floppy(L(110), Y(270), 110 * k, C.pink, 'GAME.EXE', -14) + floppy(R(210), Y(260), 100 * k, C.gold, 'ARDUINO', 12);
  s += star4(L(330), Y(110), 22 * k, C.text, .95) + star4(L(370), Y(150), 9 * k, C.cyan) + star4(R(320), Y(200), 20 * k, C.text, .95) + star4(R(350), Y(160), 9 * k, C.pink) + star4(L(300), Y(470), 14 * k, C.text, .8) + star4(R(300), Y(470), 14 * k, C.text, .8);
  // 아래: 출구(왼쪽) / 입구(오른쪽) — 바로 아래 문을 가리키는 ↓ 화살표
  const down = (x, y, sz, col) => `<g transform="translate(${x} ${y}) rotate(90) scale(${sz / 100})"><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-46 -46)" fill="#1a0f4a"/><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-50 -50)" fill="${col}" stroke="#1a0f4a" stroke-width="3.5" stroke-linejoin="round"/></g>`;
  if (doors) {
  const ay = Y(672);
  s += down(L(470), ay, 170 * k, C.pink);
  s += T(L(580), ay + 2 * k, 84 * k, C.text, '출구', { w: 900 }) + T(L(584), ay + 62 * k, 46 * k, C.pink, 'EXIT', { f: 'JB', w: 800, ls: 10 * k });
  s += down(R(470), ay, 170 * k, C.lime);
  s += T(R(580), ay + 2 * k, 84 * k, C.text, '입구', { w: 900, anchor: 'end' }) + T(R(584), ay + 62 * k, 46 * k, C.lime, 'ENTRANCE', { f: 'JB', w: 800, anchor: 'end', ls: 4 * k });
  }
  s += scan(W, H);
  return svgWrap(W, H, s);
}

// ================= 길안내 배너 600 x 1800 (코너 / 3층) =================
function wayBanner(kind) {
  const W = 600, H = 1800, cx = W / 2;
  let s = floor(W, 1560, H, cx, C.cyan);
  s += `<ellipse cx="${cx}" cy="900" rx="460" ry="560" fill="url(#glow)"/>`;
  // 위: 동아리 + 부스명
  s += chip(cx, 96, 'PROGRAMMING CLUB', 17, 'middle') + flat(cx, 156, 28, C.text, '해원고등학교 프로그래밍부', { anchor: 'middle' });
  s += glitchTitle(cx, 340, 168, '해원', STRIPS) + glitchTitle(cx, 446, 88, '아케이드', [[0, 0.45, 0], [0.45, 0.52, -0.04], [0.52, 1.1, 0]]);
  s += T(cx, 506, 24, 'url(#holo)', 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += sp('inv', 5, 44, 230, 1, { a: C.lime }) + sp('ghost', 4, 500, 214) + star4(552, 420, 13, C.text, .9) + star4(48, 450, 10, C.text, .9);
  const arr = (x, y, sz, rot, col) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sz / 100})"><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-45 -45)" fill="#1a0f4a"/><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-50 -50)" fill="${col}" stroke="#1a0f4a" stroke-width="3" stroke-linejoin="round"/><path d="M14 43H56V30" transform="translate(-50 -50)" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/></g>`;
  const TURN = 'M88 98V32Q88 14 70 14H40V-8L4 31L40 70V48H54V98Z';
  const turnArrow = (x, y, sz, col) => `<g transform="translate(${x} ${y}) scale(${sz / 100})"><path d="${TURN}" transform="translate(-42 -41)" fill="#1a0f4a"/><path d="${TURN}" transform="translate(-46 -45)" fill="${col}" stroke="#1a0f4a" stroke-width="2.6" stroke-linejoin="round"/><path d="M71 92V36Q71 27 62 27H44" transform="translate(-46 -45)" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.6" stroke-linecap="round"/></g>`;
  let top;
  if (kind === 'corner') {
    s += T(cx, 610, 26, C.lime, 'THIS WAY', { f: 'JB', w: 800, anchor: 'middle', ls: 10 });
    s += turnArrow(cx, 860, 400, C.lime);
    top = 1110;
  } else {
    s += T(cx, 610, 32, C.text, '4층으로 올라오세요!', { w: 900, anchor: 'middle' });
    s += `<g transform="translate(${cx} 880) rotate(270) scale(4.6)"><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-50 -50)" fill="#ffffff" fill-opacity=".12" stroke="${C.lime}" stroke-opacity=".75" stroke-width="1.2" stroke-linejoin="round"/></g>`;
    s += glitchTitle(cx, 1010, 280, '4F', STRIPS);
    top = 1110;
  }
  s += T(cx, top + 92, 92, C.text, '2-1 · 2-2', { w: 900, anchor: 'middle' });
  s += T(cx, top + 150, 36, C.mute, kind === 'corner' ? '반으로 오세요' : '반에서 만나요', { w: 800, anchor: 'middle' });
  // 부스에서 하는 것
  const items = [
    { c: C.cyan, t: '직접 만든 게임 체험', e: 'UNITY · VIBE' },
    { c: C.pink, t: '아두이노 피지컬 작품', e: 'ARDUINO' },
    { c: C.gold, t: '몸으로 즐기는 액티비티', e: 'ACTIVITY' },
    { c: C.lime, t: '코인 모아서 상품 교환', e: 'COIN', on: true },
  ];
  const ly = top + 196, lh = 50, lg = 11, lx = 48, lw = W - 96;
  items.forEach((it, i) => { const y = ly + i * (lh + lg);
    s += glass(lx, y, lw, lh, 8, it.c, it.on, 2.4) + R(lx + 18, y + lh / 2 - 7, 14, 14, it.on ? '#1a0f4a' : it.c) +
      T(lx + 46, y + lh / 2 + 9, 25, it.on ? '#1a0f4a' : C.text, it.t, { w: 800 }) + T(lx + lw - 16, y + lh / 2 + 6, 15, it.on ? '#1a0f4a' : it.c, it.e, { f: 'JB', w: 800, anchor: 'end' }); });
  s += sp('heart', 4.4, cx - 135, 1660) + sp('coin', 4, cx - 63, 1656) + sp('inv', 4, cx + 8, 1661, 1, { a: C.cyan }) + sp('ghost', 3.4, cx + 80, 1658);
  s += scan(W, H);
  return svgWrap(W, H, s);
}

// ================= A4 찌라시 (쨍한 전단지 + 뜯어가는 쿠폰) =================
function posterFlyer() {
  const W = PW, H = PH, cx = W / 2;
  const YL = '#ffe14d', RD = '#e8262b', BL = '#1d43c9', GN = '#15a04a', BK = '#111', WH = '#fff';
  // 가로로 눌린 찌라시 글씨
  const ct = (x, y, sz, fill, txt, o = {}) => `<g transform="translate(${x} ${y}) scale(${o.sx || 0.86} 1)">${T(0, 0, sz, fill, txt, { f: o.f || 'BHS', w: o.w || 400, anchor: o.anchor || 'middle', stroke: o.stroke, sw: o.sw })}</g>`;
  const burst = (x, y, r, fill, txt, fs, tc = WH) => { let p = ''; for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, rr = i % 2 ? r * 0.74 : r; p += `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr} `; } return `<polygon points="${p}" fill="${fill}" stroke="${BK}" stroke-width="1.6"/>` + ct(x, y + fs * 0.36, fs, tc, txt, { sx: 0.9 }); };
  const card = (x, y, w, h, rot, bg, bd, inner) => `<g transform="translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})"><rect x="3" y="4" width="${w}" height="${h}" fill="#000" opacity=".22"/><rect width="${w}" height="${h}" fill="${bg}" stroke="${bd}" stroke-width="7"/><rect x="9" y="9" width="${w - 18}" height="${h - 18}" fill="none" stroke="${WH}" stroke-width="1.6"/>${inner(w, h)}</g>`;
  let s = R(0, 0, W, H, '#f4f1e8');
  s += `<defs><pattern id="pp" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".7" fill="#000" opacity=".07"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#pp)"/>`;
  // A. 메인 (중앙 그래픽 위에 덮도록 나중에 붙임)
  const mainCard = card(28, 22, 544, 196, -1.5, YL, RD, (w, h) =>
    burst(44, 40, 30, RD, '본격!', 13) +
    ct(w / 2 + 20, 50, 25, BL, '★ 4층에 오락실 생겼습니다 ★') +
    ct(w / 2 + 3, 134, 96, BK, '해원 아케이드', { sx: 0.84 }) + ct(w / 2, 131, 96, RD, '해원 아케이드', { sx: 0.84, stroke: BK, sw: 3 }) +
    ct(w / 2, 162, 21, BK, '게임 · 아두이노 · 액티비티 · 상품교환') +
    ct(w / 2, 184, 16, BL, '☎ 4층 2-1반 · 2-2반   ★해원고 프로그래밍부★'));
  // 중앙 임팩트: 폭발 + CRT + 조이스틱 + 코인
  const hx = cx, hy = 352;
  const star = (r1, r2, n, rot) => { let p = ''; for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * Math.PI * 2, rr = i % 2 ? r2 : r1; p += `${hx + Math.cos(a) * rr},${hy + Math.sin(a) * rr} `; } return p; };
  let rays = ''; for (let i = 0; i < 32; i++) { const a = i / 32 * Math.PI * 2, b = a + Math.PI / 32; rays += `<path d="M${hx} ${hy}L${hx + Math.cos(a) * 420} ${hy + Math.sin(a) * 420}L${hx + Math.cos(b) * 420} ${hy + Math.sin(b) * 420}Z"/>`; }
  s += `<clipPath id="heroC"><rect x="0" y="222" width="${W}" height="258"/></clipPath><g clip-path="url(#heroC)"><g fill="${YL}" opacity=".55">${rays}</g></g>`;
  s += `<polygon points="${star(205, 150, 18, 0.1)}" fill="${RD}" stroke="${BK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<polygon points="${star(175, 132, 18, 0.27)}" fill="${YL}" stroke="${BK}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<g transform="rotate(-6 ${hx} ${hy})">${crt(hx, 262, 236)}</g>`;
  s += `<g transform="rotate(10 470 360)">${sp('joy', 9.5, 428, 300)}</g>`;
  s += sp('coin', 6.5, 70, 290) + sp('coin', 5, 120, 400) + sp('coin', 5.5, 488, 252) + sp('heart', 5, 92, 350, 1, { a: RD });
  s += `<g transform="rotate(-12 116 262)">` + R(46, 244, 150, 36, BK) + R(42, 240, 150, 36, RD, `stroke="${BK}" stroke-width="2.5"`) + ct(117, 266, 21, YL, 'GAME START!', { f: 'JB', w: 800, sx: 1 }) + '</g>';
  s += `<g transform="rotate(8 480 445)">` + R(414, 430, 140, 32, BK) + R(410, 426, 140, 32, BL, `stroke="${BK}" stroke-width="2.5"`) + ct(480, 448, 18, YL, 'INSERT COIN', { f: 'JB', w: 800, sx: 1 }) + '</g>';
  s += cursorArrow(372, 404, 34, -12);
  s += mainCard;
  // 작은 찌라시 카드 4장
  const cw = 268, chh = 80;
  s += card(28, 486, cw, chh, -2, RD, YL, (w, h) => burst(26, 22, 20, YL, '급구', 11, RD) + ct(w / 2 + 12, 42, 25, YL, '게임 고수 찾습니다!!') + ct(w / 2, 64, 13, WH, '실력 보고 코인 팍팍 ☎ 4층 2-1반'));
  s += card(306, 482, cw, chh, 2, BL, WH, (w, h) => ct(w / 2, 34, 16, YL, '♥ 공부하기 싫으신 분 ♥') + ct(w / 2, 60, 23, WH, '직접 만든 게임 있습니다'));
  s += card(30, 576, cw, chh, 1.5, GN, YL, (w, h) => burst(26, 22, 20, RD, '주목!', 10) + ct(w / 2 + 12, 42, 25, YL, '아두이노 버튼 연타', { stroke: BK, sw: 1.5 }) + ct(w / 2, 64, 13, WH, '(살살 눌러주세요) ☎ 4층 2-2반'));
  s += card(306, 572, cw, chh, -2, BK, YL, (w, h) => ct(w / 2, 36, 19, YL, '코인 모으시면') + ct(w / 2, 64, 26, RD, '상품 드립니다!!', { stroke: WH, sw: 1 }));
  // 뜯어가는 쿠폰
  const ty = 690, n = 8, tw = W / n;
  s += R(0, ty, W, H - ty, WH);
  s += `<path d="M0 ${ty}H${W}" stroke="${BK}" stroke-width="2" stroke-dasharray="8 5"/>`;
  s += `<g transform="rotate(-1.5 ${cx} ${ty - 12})">` + R(cx - 165, ty - 30, 330, 34, RD, `stroke="${BK}" stroke-width="2.5"`) + ct(cx, ty - 6, 21, YL, '✂ 뜯어 오시면 코인 더 드립니다 ✂') + '</g>';
  for (let i = 0; i < n; i++) {
    const x = i * tw, mx = x + tw / 2, my = ty + 12 + (H - ty - 12) / 2;
    if (i) s += `<path d="M${x} ${ty + 10}V${H}" stroke="${BK}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
    s += `<g transform="rotate(-90 ${mx} ${my})">` + ct(mx, my - 10, 17, RD, '코인 더 드림', { sx: 0.9 }) + ct(mx, my + 9, 12, BK, '해원 아케이드') + ct(mx, my + 26, 11, BL, '☎ 4층 2-1·2-2반') + '</g>';
  }
  return svgWrap(W, H, s, 210, 297);
}

// ================= 바닥 스티커 A4 가로 (입구 / 출구 / 들어가는 곳 아님) =================
function floorSign(kind) {
  const W = 600, H = 424.26, BK = '#111';
  const col = { in: C.lime, out: C.pink, no: '#ffd400' }[kind];
  let s = `<defs><pattern id="hz${kind}" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="28" height="28" fill="${BK}"/><rect width="14" height="28" fill="${col}"/></pattern></defs>`;
  s += R(0, 0, W, 22, `url(#hz${kind})`) + R(0, H - 22, W, 22, `url(#hz${kind})`) + R(0, 0, 22, H, `url(#hz${kind})`) + R(W - 22, 0, 22, H, `url(#hz${kind})`);
  const ax = 150, ay = H / 2;
  if (kind !== 'no') {
    s += `<circle cx="${ax}" cy="${ay}" r="128" fill="${col}" fill-opacity=".14" stroke="${col}" stroke-width="5"/>`;
    s += `<g transform="translate(${ax} ${ay}) rotate(270) scale(2.25)"><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-46 -46)" fill="#0b0524"/><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(-50 -50)" fill="${col}" stroke="${BK}" stroke-width="2.6" stroke-linejoin="round"/></g>`;
    s += T(300, 228, 140, C.text, kind === 'in' ? '입구' : '출구', { f: 'BHS', w: 400 });
    s += T(304, 286, kind === 'in' ? 38 : 46, col, kind === 'in' ? 'ENTRANCE' : 'EXIT', { f: 'JB', w: 800, ls: kind === 'in' ? 2 : 14 });
    s += T(304, 330, 18, C.mute, '해원 아케이드 · 4층 2-1 · 2-2반', { w: 800 });
  } else {
    s += `<circle cx="${ax}" cy="${ay}" r="122" fill="#e8262b" stroke="#fff" stroke-width="8"/>` + R(ax - 86, ay - 22, 172, 44, '#fff', 'rx="6"');
    s += T(300, 170, 52, C.text, '들어가는 곳', { f: 'BHS', w: 400 });
    s += T(298, 284, 124, col, '아님', { f: 'BHS', w: 400 });
    s += T(304, 330, 32, '#ff5a5f', 'NO ENTRY', { f: 'JB', w: 800, ls: 5 });
    s += T(304, 362, 16, C.mute, '입구로 돌아가 주세요 · 해원 아케이드', { w: 800 });
  }
  return svgWrap(W, H, s, 297, 210);
}

const jobs = {
  'haewon-arcade_현수막_3000x900mm': [wide2(3000, 900, false), 3000, 900], 'haewon-arcade_배너_600x1800mm': [tall(), 600, 1800],
  '길안내배너_코너_600x1800mm': [wayBanner('corner'), 600, 1800], '길안내배너_3층_600x1800mm': [wayBanner('floor'), 600, 1800],
  'poster_A4_진지': [posterSerious(false), 210, 297], 'poster_A3_진지': [posterSerious(true), 297, 420],
  'poster_A4_병맛': [posterFun(false), 210, 297], 'poster_A4_찌라시': [posterFlyer(), 210, 297],
  '바닥_입구_A4': [floorSign('in'), 297, 210], '바닥_출구_A4': [floorSign('out'), 297, 210], '바닥_들어가는곳아님_A4': [floorSign('no'), 297, 210], 'poster_A3_병맛': [posterFun(true), 297, 420],
};
const ONLY = process.argv[2];
if (ONLY) for (const k of Object.keys(jobs)) if (!k.includes(ONLY)) delete jobs[k];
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
