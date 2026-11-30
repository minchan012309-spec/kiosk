// 해원 아케이드 현수막/배너 생성기 v4 — node build.mjs → out/*.svg, *.pdf(실사이즈), *_미리보기.png
const GAMES = ['RG BATTLE', 'DEFUSE IT!', 'SKY ACE: COMBAT', '1:1 SOCCER', '고요의 메아리', 'KEEPER CHALLENGE', 'REACTION KIT', 'TNT QUIZ'];
const WHAT = '직접 만든 게임 · 아두이노 피지컬 · 액티비티 체험';
const COIN = ['입장권 받기', '체험하기', '코인 적립', '간식 교환'];
const ZONES = [
  { k: 'ZONE 01', e: 'ACTIVITY', t: '액티비티', d: '컴퓨터실에서 즐기는 역동적인 체험' },
  { k: 'ZONE 02', e: 'PC ROOM', t: 'PC방', d: '직접 만든 게임 · 프로그램 체험' },
  { k: 'ZONE 03', e: 'PHYSICAL', t: '피지컬', d: '아두이노 작품을 손으로 플레이' },
  { k: 'COIN', e: 'SNACK', t: '코인 → 간식 교환', d: '체험하고 모은 코인을 간식으로' },
];

import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const font = f => fs.readFileSync(path.join(here, 'fonts', f)).toString('base64');
const C = { bg: '#0a0c09', lime: '#c6ff3a', pink: '#ff4fb3', cyan: '#4fd8ff', text: '#f1f5ea', mute: '#8d977f', faint: '#3c4434', line: '#232a1d' };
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

const defs = `<defs><radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${C.lime}" stop-opacity=".09"/><stop offset="1" stop-color="${C.lime}" stop-opacity="0"/></radialGradient>
<pattern id="scan" width="10" height="6" patternUnits="userSpaceOnUse"><rect width="10" height="2" fill="#000" opacity=".28"/></pattern></defs>`;
function svgWrap(W, H, body) {
  const ff = (n, f, w) => `@font-face{font-family:'${n}';font-weight:${w};src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`;
  const css = [ff('PL', 'Paperlogy-4Regular.woff2', 400), ff('PL', 'Paperlogy-5Medium.woff2', 500), ff('PL', 'Paperlogy-6SemiBold.woff2', 600), ff('PL', 'Paperlogy-7Bold.woff2', 700), ff('PL', 'Paperlogy-8ExtraBold.woff2', 800), ff('PL', 'Paperlogy-9Black.woff2', 900),
    ff('JB', 'jetbrains-mono-latin-500-normal.woff2', 500), ff('JB', 'jetbrains-mono-latin-800-normal.woff2', 800), 'text{white-space:pre}'].join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><style>${css}</style>${defs}<rect width="${W}" height="${H}" fill="${C.bg}"/>${body}</svg>`;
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
  s += glitchTitle(cx, 440, 250, '해원 아케이드', STRIPS);
  s += T(cx, 510, 44, C.lime, 'H A E W O N   A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  // 픽셀 그래픽
  s += sp('inv', 11, 1310, 235) + sp('coin', 9, 1440, 365) + sp('spark', 7, 1580, 215, .8) + sp('heart', 8, 1290, 400, .9);
  s += sp('ghost', 9, 3480, 228) + sp('joy', 9, 3650, 360) + sp('spark', 7, 3420, 430, .8) + sp('inv', 6, 3700, 215, .9, { a: C.cyan });
  // 부스 구조 → 코인
  const bw = 620, gap = 90, bx0 = cx - (4 * bw + 3 * gap) / 2, by = 596, bh = 150;
  ZONES.forEach((z, i) => {
    const x = bx0 + i * (bw + gap), last = i === 3;
    s += `<rect x="${x}" y="${by}" width="${bw}" height="${bh}" rx="16" fill="${last ? C.lime : 'none'}" fill-opacity="${last ? 0.07 : 0}" stroke="${last ? C.lime : C.line}" stroke-width="3"/>`;
    s += T(x + 36, by + 44, 22, C.lime, z.k, { f: 'JB', w: 800 }) + T(x + bw - 36, by + 44, 20, C.faint, z.e, { f: 'JB', w: 800, anchor: 'end' });
    s += T(x + 36, by + 94, 40, C.text, z.t, { w: 800 }) + T(x + 36, by + 130, 24, C.mute, z.d, { w: 500 });
    if (i < 3) s += T(x + bw + gap / 2, by + bh / 2 + 15, 44, i === 2 ? C.lime : C.faint, i === 2 ? '→' : '+', { f: 'JB', w: 800, anchor: 'middle' });
  });
  s += T(cx, 822, 26, C.mute, span('GAMES  ', { fill: C.lime, f: 'JB', w: 800 }) + esc(GAMES.join(', ')) + ' 외 다수', { w: 500, anchor: 'middle', raw: true });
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
  s += T(cx, 772, 27, C.lime, 'H A E W O N  A R C A D E', { f: 'JB', w: 800, anchor: 'middle' });
  s += sp('inv', 5.5, 62, 360) + sp('ghost', 4, 492, 316) + sp('spark', 4, 520, 600, .8) + sp('spark', 4, 56, 640, .8);
  s += sp('heart', 5, 150, 820) + sp('coin', 5, 220, 815) + sp('inv', 5, 300, 822, 1, { a: C.cyan }) + sp('joy', 5, 375, 812);
  // 부스 구조
  s += T(cx, 935, 15, C.lime, 'BOOTH MAP', { f: 'JB', w: 800, anchor: 'middle', ls: 2 });
  ZONES.slice(0, 3).forEach((z, i) => {
    const y = 960 + i * 124;
    s += `<rect x="${M}" y="${y}" width="${W - 2 * M}" height="108" rx="10" fill="none" stroke="${C.line}" stroke-width="2"/>`;
    s += T(M + 22, y + 32, 13, C.lime, z.k, { f: 'JB', w: 800 }) + T(W - M - 22, y + 32, 12, C.faint, z.e, { f: 'JB', w: 800, anchor: 'end' });
    s += T(M + 22, y + 67, 26, C.text, z.t, { w: 800 }) + T(M + 22, y + 92, 15, C.mute, z.d, { w: 500 });
  });
  s += T(cx, 1348, 22, C.lime, '↓', { f: 'JB', w: 800, anchor: 'middle' });
  // 코인 시스템
  const cy0 = 1368;
  s += `<rect x="${M}" y="${cy0}" width="${W - 2 * M}" height="196" rx="10" fill="${C.lime}" fill-opacity=".07" stroke="${C.lime}" stroke-width="2"/>`;
  s += T(M + 22, cy0 + 32, 13, C.lime, 'COIN SYSTEM', { f: 'JB', w: 800 }) + T(M + 22, cy0 + 68, 26, C.text, '코인 모아 간식 교환', { w: 800 });
  COIN.forEach((t, i) => { const x = M + 22 + (i % 2) * 250, y = cy0 + 115 + Math.floor(i / 2) * 34; s += T(x, y, 17, C.text, span(`0${i + 1}  `, { fill: C.lime, f: 'JB', w: 800 }) + esc(t), { w: 600, raw: true }); });
  s += T(M + 22, cy0 + 178, 13.5, C.mute, '체험할 때마다 운영진이 QR 스캔으로 코인 적립', { w: 500 });
  // 게임
  s += T(cx, 1610, 13, C.lime, 'GAMES', { f: 'JB', w: 800, anchor: 'middle', ls: 2 });
  s += T(cx, 1638, 15, C.mute, GAMES.slice(0, 4).join(', ') + ',', { w: 500, anchor: 'middle' }) + T(cx, 1662, 15, C.mute, GAMES.slice(4).join(', ') + ' 외 다수', { w: 500, anchor: 'middle' });
  s += line(M, 1730, W - M, 1730, C.line, 1.5) + T(cx, 1764, 14, C.faint, '// UNITY · VIBE CODING · ARDUINO', { f: 'JB', w: 500, anchor: 'middle' });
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
