// 해원 아케이드 현수막/배너 생성기: node build.mjs  → out/*.svg, *.pdf(실사이즈), *.png(미리보기)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const fontDir = path.join(here, '..', 'pcclub-web', 'fonts');
const b64 = f => fs.readFileSync(path.join(fontDir, f)).toString('base64');

const C = { bg:'#0a0e1f', bg2:'#141a3a', lime:'#ceff00', pink:'#ff4fa3', cyan:'#38e8ff', gold:'#ffd23f', white:'#f4f7ff', dim:'#8791c4', dark:'#05070f' };

// ---------- 픽셀 스프라이트 ----------
function sprite(rows, pal, s, x, y) {
  let r = '';
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (pal[ch]) r += `<rect x="${x + i * s}" y="${y + j * s}" width="${s + 0.6}" height="${s + 0.6}" fill="${pal[ch]}"/>`;
  }));
  return `<g shape-rendering="crispEdges">${r}</g>`;
}
const COIN = ['....yyyyyy....','..yyYYYYYYyy..','.yYYYwwYYYYYy.','.yYYwYYYYYYYy.','yYYYwYYooYYYYy','yYYYYYoYYoYYYy','yYYYYYoYYoYYYy','yYYYYYoYYoYYYy','yYYYYYoYYoYYYy','yYYYYYYooYYYYy','.yYYYYYYYYYYy.','.yYYYYYYYYYYy.','..yyYYYYYYyy..','....yyyyyy....'];
const COINP = { y:'#b07a00', Y:C.gold, w:'#fff6c2', o:'#c98f00' };
const PAD = ['..kkkkkkkkkkkk..','.kppppppppppppk.','kpppppppppppppkk','kpppkpppppppppkk','kppkkkpppcpppppk','kpppkpppcpcppppk','kpppppppppcpppck','kppppppppppppppk','.kpppppppkkpppk.','..kkkkkkk..kkk..'];
const PADP = { k:C.dark, p:'#8e7bff', c:C.cyan };
const MON = ['kkkkkkkkkkkkkk','kbbbbbbbbbbbbk','kbllbbbbbbggbk','kblbbbbbbbbgbk','kbbbbppbbbbbbk','kbbbbppbbbbbbk','kbbbbbbbbllbbk','kbgbbbbbblbbbk','kbbbbbbbbbbbbk','kkkkkkkkkkkkkk','....kkkkkk....','..kkkkkkkkkk..'];
const MONP = { k:C.white, b:'#101a3d', l:C.lime, g:C.cyan, p:C.pink };
const CHIP = ['.w.w.w.w.w.w.w.','kkkkkkkkkkkkkkk','kttttttttttttkk','ktttkkkkkkktttk','ktttkdddddktttk','ktttkdddddktttk','ktttkkkkkkktttk','kttrttttttttttk','kttttttttyyttkk','kkkkkkkkkkkkkkk','.w.w.w.w.w.w.w.'];
const CHIPP = { k:C.dark, t:'#12a79a', d:'#1c1c24', r:C.pink, y:C.gold, w:'#c9ccd8' };
const SNACK = ['..kkkkkkkkkk..','.krrrrrrrrrrk.','.kkkkkkkkkkkk.','kyyyyyyyyyyyyk','kyyyoooooyyyyk','kyyoyyyyyoyyyk','kyyoyyccyoyyyk','kyyoyyyyyoyyyk','kyyyoooooyyyyk','kyyyyyyyyyyyyk','kkkkkkkkkkkkkk','.krrrrrrrrrrk.','..kkkkkkkkkk..'];
const SNACKP = { k:C.dark, r:C.pink, y:C.gold, o:'#ff9d2b', c:C.white };
const STAR = ['...y...','...y...','.yyyyy.','yyyyyyy','.yyyyy.','..y.y..','.y...y.'];
const STARP = { y:C.gold };
const ARROW = ['....kk....','....kkk...','kkkkkkkk..','kkkkkkkkk.','kkkkkkkk..','....kkk...','....kk....'];

const css = `
@font-face{font-family:'Pixel';src:url(data:font/woff;base64,${b64('DungGeunMo.woff')}) format('woff')}
@font-face{font-family:'Yj';src:url(data:font/woff;base64,${b64('yangjin.woff')}) format('woff')}
text{font-family:'Pixel',monospace;white-space:pre}
.yj{font-family:'Yj','Pixel',sans-serif}
@keyframes b{50%{opacity:.25}}
`;

const T = (x, y, s, fill, txt, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${s}" fill="${fill}" ${o.anchor ? `text-anchor="${o.anchor}"` : ''} ${o.ls ? `letter-spacing="${o.ls}"` : ''} ${o.cls ? `class="${o.cls}"` : ''}>${txt}</text>`;
// 입체(하드 그림자) 텍스트
const T3 = (x, y, s, fill, shadow, d, txt, o = {}) => T(x + d, y + d, s, shadow, txt, o) + T(x, y, s, fill, txt, o);
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
// 픽셀 계단 모서리 박스 (테두리+하드 그림자)
const box = (x, y, w, h, fill, stroke, sw, sh = 0, shc = C.dark) =>
  (sh ? rect(x + sh, y + sh, w, h, shc) : '') + rect(x, y, w, h, fill) + `<rect x="${x + sw / 2}" y="${y + sw / 2}" width="${w - sw}" height="${h - sw}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`;

function background(W, H, sz) {
  let stars = ''; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = Math.round(W * H / 14000);
  for (let i = 0; i < n; i++) {
    const c = [C.cyan, C.pink, C.lime, C.white][Math.floor(rnd() * 4)];
    stars += rect(Math.round(rnd() * W / sz) * sz, Math.round(rnd() * H / sz) * sz, sz, sz, c, `opacity="${(0.15 + rnd() * 0.4).toFixed(2)}"`);
  }
  let grid = ''; const g = sz * 6;
  for (let x = 0; x <= W; x += g) grid += `<path d="M${x} 0V${H}" />`;
  for (let y = 0; y <= H; y += g) grid += `<path d="M0 ${y}H${W}" />`;
  return `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg}"/></linearGradient></defs>
  ${rect(0, 0, W, H, 'url(#bg)')}<g stroke="${C.cyan}" stroke-opacity=".07" stroke-width="${sz / 3}">${grid}</g>${stars}`;
}

// 윈도우(PC방 프로그램) 창 프레임
function windowFrame(x, y, w, h, title, tb, border) {
  const bs = Math.round(tb * 0.55);
  return box(x, y, w, h, 'none', C.lime, border, border * 2.2, C.dark) +
    rect(x, y, w, tb, C.lime) +
    T(x + tb * 0.4, y + tb * 0.72, tb * 0.62, C.dark, title) +
    [0, 1, 2].map(i => box(x + w - (3 - i) * (bs + tb * 0.22) - tb * 0.1, y + (tb - bs) / 2, bs, bs, i === 2 ? C.pink : C.bg, C.dark, border * 0.7)).join('') +
    (() => { const bx = i => x + w - (3 - i) * (bs + tb * 0.22) - tb * 0.1; const by = y + (tb - bs) / 2; const lw = border * 0.8;
      return rect(bx(0) + bs * 0.25, by + bs * 0.65, bs * 0.5, lw, C.lime) +
        `<rect x="${bx(1) + bs * 0.25}" y="${by + bs * 0.25}" width="${bs * 0.5}" height="${bs * 0.5}" fill="none" stroke="${C.lime}" stroke-width="${lw}"/>` +
        `<path d="M${bx(2) + bs * 0.25} ${by + bs * 0.25}L${bx(2) + bs * 0.75} ${by + bs * 0.75}M${bx(2) + bs * 0.75} ${by + bs * 0.25}L${bx(2) + bs * 0.25} ${by + bs * 0.75}" stroke="${C.dark}" stroke-width="${lw}"/>`; })();
}

// ================= 현수막 5000 x 900 mm =================
function wide() {
  const W = 5000, H = 900;
  const m = 60; // 가장자리 여백(말아박기/아일렛 안전영역)
  let s = background(W, H, 20);
  s += windowFrame(m, m, W - 2 * m, H - 2 * m, 'C:\\HAEWON\\ARCADE.EXE', 76, 10);
  // 상태바
  const sy = H - m - 70;
  s += rect(m + 5, sy, W - 2 * m - 10, 65, C.dark);
  s += T(m + 40, sy + 46, 38, C.lime, 'PLAYER 1  READY') +
       T(W / 2, sy + 46, 38, C.white, '해원고 프로그래밍부 · 부스 체험 무료', { anchor: 'middle' }) +
       T(W - m - 40, sy + 46, 38, C.gold, 'COIN  ★ 99', { anchor: 'end' });

  // --- 좌: 타이틀 ---
  const lx = 190;
  s += box(lx, 205, 760, 70, C.pink, C.dark, 6, 8) + T(lx + 28, 255, 40, C.dark, '해원고 프로그래밍부 PRESENTS');
  s += T3(lx - 6, 560, 330, C.lime, C.pink, 14, '해원아케이드');
  s += T(lx, 655, 76, C.cyan, 'HAEWON  ARCADE', { ls: 26 });
  s += T(lx, 735, 44, C.white, '만들고, 놀고, 코인 모아 간식 GET!', { cls: 'yj' });

  // --- 중: 체험 카드 2x2 ---
  const cx = 2450, cy = 175, cw = 810, ch = 270, gap = 26;
  const cards = [
    { t: 'UNITY·VIBE 게임', d: '우리가 직접 만든 게임', sp: MON, p: MONP, c: C.lime },
    { t: 'ARDUINO 피지컬', d: '손으로 만지는 작품', sp: CHIP, p: CHIPP, c: C.cyan },
    { t: 'ACTIVITY 게임', d: '몸으로 즐기는 미션', sp: PAD, p: PADP, c: C.pink },
    { t: '자작 프로그램', d: '바이브코딩 앱 체험', sp: STAR, p: STARP, c: C.gold },
  ];
  cards.forEach((k, i) => {
    const x = cx + (i % 2) * (cw + gap), y = cy + Math.floor(i / 2) * (ch + gap);
    s += box(x, y, cw, ch, '#10163a', k.c, 8, 10);
    const ps = k.sp === STAR ? 17 : 14.5; const spw = k.sp[0].length * ps, sph = k.sp.length * ps;
    s += sprite(k.sp, k.p, ps, x + 40 + (230 - spw) / 2, y + (ch - sph) / 2);
    s += T(x + 300, y + 120, 54, k.c, k.t.split(' ')[0]);
    s += T(x + 300, y + 182, 44, C.white, k.t.split(' ').slice(1).join(' '));
    s += T(x + 300, y + 238, 33, C.dim, k.d, { cls: 'yj' });
  });
  // --- 우: 코인 교환 ---
  const rx = 4140, rw = 700;
  s += box(rx, 175, rw - 0, 566, '#1a1230', C.gold, 8, 10);
  s += rect(rx + 8, 183, rw - 16, 78, C.gold) + T(rx + rw / 2, 241, 52, C.dark, 'COIN SHOP', { anchor: 'middle' });
  s += sprite(COIN, COINP, 15, rx + 50, 335);
  s += sprite(ARROW.map(r => r.replace(/k/g, 'k')), { k: C.white }, 11, rx + 280, 395);
  s += sprite(SNACK, SNACKP, 15, rx + 430, 335);
  s += T(rx + rw / 2, 590, 54, C.white, '코인 ▶ 간식 교환!', { anchor: 'middle' });
  s += T(rx + rw / 2, 650, 36, C.dim, '게임 클리어하고 코인 모으기', { anchor: 'middle', cls: 'yj' });
  s += `<g style="animation:b 1s steps(1) infinite">${T(rx + rw / 2, 715, 40, C.lime, '▶ INSERT COIN ◀', { anchor: 'middle' })}</g>`;
  return svgWrap(W, H, s);
}

// ================= 배너 600 x 1800 mm =================
function tall() {
  const W = 600, H = 1800; const m = 24;
  let s = background(W, H, 8);
  s += windowFrame(m, m, W - 2 * m, H - 2 * m, 'ARCADE.EXE', 44, 5);
  const cxm = W / 2;
  s += box(130, 130, 340, 44, C.pink, C.dark, 4, 5) + T(cxm, 162, 24, C.dark, '해원고 프로그래밍부', { anchor: 'middle' });
  s += T3(cxm, 385, 240, C.lime, C.pink, 8, '해원', { anchor: 'middle' });
  s += T3(cxm, 515, 118, C.lime, C.pink, 6, '아케이드', { anchor: 'middle' });
  s += T(cxm, 590, 44, C.cyan, 'HAEWON ARCADE', { anchor: 'middle', ls: 4 });
  s += T(cxm, 650, 28, C.white, '만들고 · 놀고 · 코인 모아 간식 GET!', { anchor: 'middle', cls: 'yj' });
  // 메뉴 리스트
  const mx = 70, mw = W - 140; let y = 720;
  const items = [
    { t: 'UNITY·VIBE 게임', d: '우리가 직접 만든 게임', sp: MON, p: MONP, c: C.lime, ps: 6.5 },
    { t: 'ARDUINO 피지컬', d: '손으로 만지는 작품', sp: CHIP, p: CHIPP, c: C.cyan, ps: 6.5 },
    { t: 'ACTIVITY 게임', d: '몸으로 즐기는 미션', sp: PAD, p: PADP, c: C.pink, ps: 6.5 },
    { t: '자작 프로그램', d: '바이브코딩 앱 체험', sp: STAR, p: STARP, c: C.gold, ps: 8 },
  ];
  items.forEach(k => {
    s += box(mx, y, mw, 130, '#10163a', k.c, 5, 6);
    const spw = k.sp[0].length * k.ps, sph = k.sp.length * k.ps;
    s += sprite(k.sp, k.p, k.ps, mx + 24 + (110 - spw) / 2, y + (130 - sph) / 2);
    s += T(mx + 150, y + 62, 34, k.c, k.t);
    s += T(mx + 150, y + 104, 25, C.white, k.d, { cls: 'yj' });
    y += 152;
  });
  // 코인샵
  const cy = 1345, ch = 340;
  s += box(mx, cy, mw, ch, '#1a1230', C.gold, 5, 6);
  s += rect(mx + 5, cy + 5, mw - 10, 54, C.gold) + T(cxm, cy + 45, 36, C.dark, 'COIN SHOP', { anchor: 'middle' });
  s += sprite(COIN, COINP, 8, mx + 55, cy + 100) + sprite(ARROW, { k: C.white }, 6, mx + 190, cy + 125) + sprite(SNACK, SNACKP, 8, mx + 290, cy + 100);
  s += T(cxm, cy + 250, 36, C.white, '코인 ▶ 간식 교환!', { anchor: 'middle' });
  s += `<g style="animation:b 1s steps(1) infinite">${T(cxm, cy + 308, 28, C.lime, '▶ INSERT COIN ◀', { anchor: 'middle' })}</g>`;
  // 상태바
  const sy = H - m - 48;
  s += rect(m + 3, sy, W - 2 * m - 6, 45, C.dark) + T(cxm, sy + 32, 24, C.lime, 'PLAYER 1  READY  ·  체험 무료', { anchor: 'middle' });
  return svgWrap(W, H, s);
}

function svgWrap(W, H, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><style>${css}</style>${body}</svg>`;
}

const jobs = { 'haewon-arcade_현수막_5000x900mm': [wide(), 5000, 900], 'haewon-arcade_배너_600x1800mm': [tall(), 600, 1800] };
const browser = await chromium.launch();
for (const [name, [svg, W, H]] of Object.entries(jobs)) {
  fs.writeFileSync(path.join(out, name + '.svg'), svg);
  const page = await browser.newPage();
  const html = `<!doctype html><html><head><style>@page{size:${W}mm ${H}mm;margin:0}html,body{margin:0;background:#000}svg{display:block}</style></head><body>${svg}</body></html>`;
  await page.setContent(html); await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(out, name + '.pdf'), width: W + 'mm', height: H + 'mm', printBackground: true, pageRanges: '1' });
  // 미리보기 PNG (긴 변 2400px)
  const k = 2400 / Math.max(W, H); const pxW = Math.round(W * k), pxH = Math.round(H * k);
  const p2 = await browser.newPage({ viewport: { width: pxW, height: pxH } });
  await p2.setContent(`<body style="margin:0;background:#000">${svg.replace(/width="\d+mm" height="\d+mm"/, `width="${pxW}" height="${pxH}"`)}</body>`);
  await p2.evaluate(() => document.fonts.ready);
  await p2.screenshot({ path: path.join(out, name + '_미리보기.png') });
}
await browser.close();
console.log('done');
