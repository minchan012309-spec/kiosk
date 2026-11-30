// 해원 아케이드 현수막/배너 생성기 v2: node build.mjs → out/*.svg, *.pdf(실사이즈), *_미리보기.png
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const fontDir = path.join(here, '..', 'pcclub-web', 'fonts');
const b64 = f => fs.readFileSync(path.join(fontDir, f)).toString('base64');

const C = { lime:'#d4ff1e', pink:'#ff3fa4', hot:'#ff2e7e', cyan:'#2fe6ff', gold:'#ffd23f', orange:'#ff8a1f', purple:'#8e5bff', white:'#fff8ff', dark:'#12052e', night:'#0b0224', mid:'#3a0f7a' };
let uid = 0; const id = p => `${p}${uid++}`;

// ---------- 픽셀 스프라이트 ----------
function sprite(rows, pal, s, x, y, extra = '') {
  let r = '';
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (pal[ch]) r += `<rect x="${x + i * s}" y="${y + j * s}" width="${s + 0.8}" height="${s + 0.8}" fill="${pal[ch]}"/>`;
  }));
  return `<g shape-rendering="crispEdges" ${extra}>${r}</g>`;
}
const sw = r => r[0].length;
const S = {
  coin: { r: ['....yyyyyy....','..yyYYYYYYyy..','.yYYYwwYYYYYy.','.yYYwYYYYYYYy.','yYYYwYYooYYYYy','yYYYYYoYYoYYYy','yYYYYYoYYoYYYy','yYYYYYoYYoYYYy','yYYYYYoYYoYYYy','yYYYYYYooYYYYy','.yYYYYYYYYYYy.','.yYYYYYYYYYYy.','..yyYYYYYYyy..','....yyyyyy....'], p: { y:'#a86a00', Y:C.gold, w:'#fffbd0', o:'#d18f00' } },
  pad: { r: ['..kkkkkkkkkkkk..','.kppppppppppppk.','kpppppppppppppkk','kpppkpppppppgpkk','kppkkkpppcpppppk','kpppkpppcpcppppk','kpppppppppcpppck','kppppppppppppppk','.kpppppppkkpppk.','..kkkkkkk..kkk..'], p: { k:C.dark, p:C.purple, c:C.cyan, g:C.lime } },
  chip: { r: ['.w.w.w.w.w.w.w.','kkkkkkkkkkkkkkk','kttttttttttttkk','ktttkkkkkkktttk','ktttkdddddktttk','ktttkdddddktttk','ktttkkkkkkktttk','kttrttttttttttk','kttttttttyyttkk','kkkkkkkkkkkkkkk','.w.w.w.w.w.w.w.'], p: { k:C.dark, t:'#16b9a8', d:'#1c1c24', r:C.pink, y:C.gold, w:'#d9dcec' } },
  snack: { r: ['..kkkkkkkkkk..','.krrrrrrrrrrk.','.kkkkkkkkkkkk.','kyyyyyyyyyyyyk','kyyyoooooyyyyk','kyyoyyyyyoyyyk','kyyoyyccyoyyyk','kyyoyyyyyoyyyk','kyyyoooooyyyyk','kyyyyyyyyyyyyk','kkkkkkkkkkkkkk','.krrrrrrrrrrk.','..kkkkkkkkkk..'], p: { k:C.dark, r:C.hot, y:C.gold, o:C.orange, c:C.white } },
  candy: { r: ['kk..kkkkkk..kk','kak.kppppk.kak','kaakkppwpkkaak','kak.kppppk.kak','kk..kkkkkk..kk'], p: { k:C.dark, a:C.pink, p:C.cyan, w:C.white } },
  can: { r: ['.kkkkkk.','kwwwwwwk','kkkkkkkk','kcwcccck','kcwcccck','kcwcyyck','kcwcyyck','kcwcccck','kcwcccck','kcwcccck','kkkkkkkk','.kwwwwk.','..kkkk..'], p: { k:C.dark, w:'#dfe3f0', c:C.hot, y:C.gold } },
  inv1: { r: ['..a.....a..','...a...a...','..aaaaaaa..','.aa.aaa.aa.','aaaaaaaaaaa','a.aaaaaaa.a','a.a.....a.a','...aa.aa...'], p: { a:C.lime } },
  inv2: { r: ['...aaaaaa...','.aaaaaaaaaa.','aaaaaaaaaaaa','aaa..aa..aaa','aaaaaaaaaaaa','..aaa..aaa..','.aa..aa..aa.','aa........aa'], p: { a:C.cyan } },
  ghost: { r: ['....aaaaaa....','..aaaaaaaaaa..','.aaaaaaaaaaaa.','.aawwaaaawwaa.','aawwwwaawwwwaa','aawwbbaawwbbaa','aaawwaaaawwaaa','aaaaaaaaaaaaaa','aaaaaaaaaaaaaa','aaaaaaaaaaaaaa','aaaaaaaaaaaaaa','aa.aaa..aaa.aa','a...aa..aa...a'], p: { a:C.hot, w:C.white, b:'#2a2aff' } },
  heart: { r: ['.aaa.aaa.','awaaaaaaa','aaaaaaaaa','aaaaaaaaa','.aaaaaaa.','..aaaaa..','...aaa...','....a....'], p: { a:C.hot, w:'#ffd1ec' } },
  spark: { r: ['....a....','....a....','...aaa...','..aaaaa..','aaaaaaaaa','..aaaaa..','...aaa...','....a....','....a....'], p: { a:C.white } },
  bolt: { r: ['....aaaa','...aaaa.','..aaaa..','.aaaaaaa','aaaaaaa.','....aaa.','...aaa..','...aa...','..aa....','..a.....'], p: { a:C.gold } },
  crown: { r: ['a....a....a','aa..aaa..aa','aaa.aaa.aaa','aaaaaaaaaaa','aaaaraaaraa','aaaaaaaaaaa'], p: { a:C.gold, r:C.hot } },
  joy: { r: ['...kkkk...','..krrrrk..','.krwrrrrk.','.krrrrrrk.','.krrrrrrk.','..kkrrkk..','...kggk...','...kggk...','...kggk...','kkkkkkkkkk','kbbbbbbbbk','kbbyybrrbk','kbbbbbbbbk','kkkkkkkkkk'], p: { k:C.dark, r:C.hot, w:'#ffd1ec', g:'#c9ccd8', b:C.purple, y:C.gold } },
  arrow: { r: ['....kk....','....kkk...','kkkkkkkk..','kkkkkkkkk.','kkkkkkkk..','....kkk...','....kk....'], p: { k:C.white } },
  star: { r: ['...y...','...y...','.yyyyy.','yyyyyyy','.yyyyy.','..y.y..','.y...y.'], p: { y:C.gold } },
};
const sp = (name, s, x, y, recolor, extra) => {
  const o = S[name]; const p = recolor ? { ...o.p, ...recolor } : o.p;
  return sprite(o.r, p, s, x, y, extra);
};
const dim = (name, s) => [sw(S[name].r) * s, S[name].r.length * s];

// ---------- 텍스트 헬퍼 ----------
const T = (x, y, s, fill, txt, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${s}" fill="${fill}" ${o.anchor ? `text-anchor="${o.anchor}"` : ''} ${o.ls ? `letter-spacing="${o.ls}"` : ''} ${o.cls ? `class="${o.cls}"` : ''} ${o.stroke ? `stroke="${o.stroke}" stroke-width="${o.sw}" stroke-linejoin="round" paint-order="stroke"` : ''}>${txt}</text>`;
// 화려한 로고 텍스트: 입체 압출 + 두꺼운 외곽선 + 그라데이션 면 + 네온 후광
function logo(x, y, size, txt, depth, ol, gradId, anchor = 'middle') {
  let s = '';
  for (let r = 5; r >= 1; r--) s += T(x, y, size, C.pink, txt, { anchor, stroke: C.pink, sw: ol * 2 + r * ol * 0.9, ls: 0 }).replace('stroke-opacity', '').replace('<text', `<text opacity="${(0.05 + (6 - r) * 0.025).toFixed(3)}"`);
  for (let i = depth; i >= 1; i--) s += T(x + i, y + i, size, i > depth * 0.5 ? C.hot : '#b01e72', txt, { anchor, stroke: C.dark, sw: ol * 2 });
  s += T(x, y, size, `url(#${gradId})`, txt, { anchor, stroke: C.dark, sw: ol * 2 });
  s += T(x, y, size, 'none', txt, { anchor, stroke: C.white, sw: ol * 0.35 }).replace('fill="none"', 'fill="none" stroke-opacity=".55"');
  return s;
}
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const box = (x, y, w, h, fill, stroke, sw_, sh = 0, shc = C.dark) =>
  (sh ? rect(x + sh, y + sh, w, h, shc) : '') + rect(x, y, w, h, fill) + `<rect x="${x + sw_ / 2}" y="${y + sw_ / 2}" width="${w - sw_}" height="${h - sw_}" fill="none" stroke="${stroke}" stroke-width="${sw_}"/>`;
const tag = (cx, cy, w, h, rot, bg, fg, lines, fs, border = C.dark) => {
  let t = `<g transform="rotate(${rot} ${cx} ${cy})">` + box(cx - w / 2, cy - h / 2, w, h, bg, border, fs * 0.14, fs * 0.2, C.dark);
  const n = lines.length; lines.forEach((l, i) => { t += T(cx, cy - h / 2 + h * (i + 0.5) / n + fs * 0.34, fs, fg, l, { anchor: 'middle' }); });
  return t + '</g>';
};

// ---------- 배경 ----------
function backdrop(W, H, hy, u, sunCx, sunCy, sunR) {
  const g = id('g'); const sunId = id('sun'); const clipId = id('c');
  let s = `<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14034a"/><stop offset=".45" stop-color="#5a1196"/><stop offset=".8" stop-color="#d62a8e"/><stop offset="1" stop-color="#ff7a3d"/></linearGradient>
  <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0f7a"/><stop offset="1" stop-color="#0b0224"/></linearGradient>
  <linearGradient id="sunG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff35e"/><stop offset=".55" stop-color="#ff9d2b"/><stop offset="1" stop-color="#ff2e7e"/></linearGradient>
  <linearGradient id="titleG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9ff9c"/><stop offset=".45" stop-color="#d4ff1e"/><stop offset="1" stop-color="#5fe36a"/></linearGradient>
  <linearGradient id="subG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2fe6ff"/><stop offset="1" stop-color="#b78bff"/></linearGradient>
  <clipPath id="${clipId}"><rect x="0" y="0" width="${W}" height="${hy}"/></clipPath></defs>`;
  s += rect(0, 0, W, hy + 2, 'url(#sky)');
  // 별
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const n = Math.round(W * hy / 9000);
  for (let i = 0; i < n; i++) { const c = [C.white, C.cyan, C.gold, C.pink][Math.floor(rnd() * 4)]; const z = u * (0.6 + rnd() * 0.9);
    s += rect(Math.round(rnd() * W / u) * u, Math.round(rnd() * hy * 0.8 / u) * u, z, z, c, `opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"`); }
  // 선버스트 광선
  let rays = ''; const nr = 18;
  for (let i = 0; i < nr; i++) { const a0 = (i / nr) * Math.PI * 2, a1 = a0 + Math.PI / nr; const R = Math.max(W, H) * 1.2;
    rays += `<path d="M${sunCx} ${sunCy}L${sunCx + Math.cos(a0) * R} ${sunCy + Math.sin(a0) * R}L${sunCx + Math.cos(a1) * R} ${sunCy + Math.sin(a1) * R}Z"/>`; }
  s += `<g clip-path="url(#${clipId})" fill="#ffffff" opacity=".08">${rays}</g>`;
  // 후광 + 태양(줄무늬)
  s += `<g clip-path="url(#${clipId})">`;
  for (let k = 4; k >= 1; k--) s += `<circle cx="${sunCx}" cy="${sunCy}" r="${sunR + k * sunR * 0.12}" fill="#ff5fb2" opacity="${(0.05 + (5 - k) * 0.03).toFixed(2)}"/>`;
  s += `<circle cx="${sunCx}" cy="${sunCy}" r="${sunR}" fill="url(#sunG)"/>`;
  for (let i = 0; i < 9; i++) { const yy = sunCy + sunR * 0.05 + i * sunR * 0.11; s += rect(sunCx - sunR, yy, sunR * 2, sunR * (0.012 + i * 0.012), '#5a1196'); }
  s += `</g>`;
  // 구름(픽셀)
  const cloud = (x, y, k, c) => { const b = [[0,2,6,2],[1,1,4,1],[2,0,3,1],[5,1,3,1],[-1,3,9,1]]; return b.map(([a, bb, w, h]) => rect(x + a * k, y + bb * k, w * k, h * k, c)).join(''); };
  s += cloud(W * 0.04, hy * 0.62, u * 1.6, '#ff9ad2') + cloud(W * 0.9, hy * 0.5, u * 1.8, '#ffb0dc') + cloud(W * 0.42, hy * 0.78, u * 1.2, '#ff8ac8');
  // 바닥 + 원근 그리드
  s += rect(0, hy, W, H - hy, 'url(#floor)');
  let grid = ''; const vx = W / 2; const spacing = W / 14;
  for (let i = -24; i <= 24; i++) grid += `<path d="M${vx + i * spacing * 0.12} ${hy}L${vx + i * spacing * 1.6} ${H}"/>`;
  for (let k = 1; k <= 10; k++) { const t = Math.pow(k / 10, 2); grid += `<path d="M0 ${hy + (H - hy) * t}H${W}"/>`; }
  s += `<g stroke="${C.cyan}" stroke-width="${u * 0.45}" opacity=".75">${grid}</g>`;
  s += rect(0, hy - u * 0.8, W, u * 1.6, C.pink) + rect(0, hy - u * 0.2, W, u * 0.5, C.white);
  return s;
}
// 반짝이 + 떠다니는 아이템 흩뿌리기
const sparkles = (list, u) => list.map(([x, y, k, c]) => sp('spark', u * k, x, y, c ? { a: c } : null)).join('');

// 아케이드 오락기 (u = 픽셀 단위, 22u × 38u)
function cabinet(x, y, u, body, side, glow) {
  const R = (a, b, w, h, f) => rect(x + a * u, y + b * u, w * u, h * u, f);
  let s = '<g shape-rendering="crispEdges">';
  // 바닥 그림자
  s += R(-1, 37.2, 24, 1.2, 'rgba(0,0,0,.45)');
  // 외곽
  s += R(0, 3, 22, 35, C.dark) + R(2, 0, 18, 4, C.dark);
  s += R(1, 3, 20, 34, body) + R(3, 1, 16, 3, body);
  s += R(1, 3, 2, 34, side) + R(19, 3, 2, 34, side);
  // 마키
  s += R(3, 1, 16, 5, C.dark) + R(4, 2, 14, 3, glow) + R(5, 3, 3, 1, C.white) + R(10, 3, 2, 1, C.white) + R(14, 3, 3, 1, C.white);
  // 화면 베젤 + 화면
  s += R(3, 7, 16, 13, C.dark) + R(4, 8, 14, 11, '#04021a');
  s += R(4, 8, 14, 1, glow) + R(4, 18, 14, 1, glow) + R(4, 8, 1, 11, glow) + R(17, 8, 1, 11, glow);
  // 미니 게임 장면
  const inv = (a, b, c) => R(a, b, 1, 1, c) + R(a + 2, b, 1, 1, c) + R(a, b + 1, 3, 1, c);
  [10, 12, 14].forEach((yy, r) => [6, 9, 12, 15].forEach(xx => { s += R(xx, yy - 1, 2, 1, [C.lime, C.cyan, C.pink][r]) + R(xx - 0.5, yy - 0.5, 0.5, 0.5, 'none'); }));
  s += R(10, 16.6, 2, 0.8, C.gold) + R(10.7, 16, 0.6, 0.6, C.gold) + R(7, 14.8, 0.6, 0.6, C.white) + R(15, 12.4, 0.6, 0.6, C.white);
  // 조작판
  s += R(2, 21, 18, 5, C.dark) + R(3, 21.6, 16, 3.6, C.purple);
  s += R(6, 21, 1.2, 1.2, C.dark) + R(5, 19.8, 3.2, 1.8, C.hot) + R(6, 22.2, 1, 1.8, '#c9ccd8') + R(5.3, 21.2, 2.4, 1.3, C.hot);
  s += R(10, 22.6, 1.6, 1.6, C.gold) + R(12.6, 22.2, 1.6, 1.6, C.cyan) + R(15.2, 22.6, 1.6, 1.6, C.lime);
  // 몸체 패널 (스프라이트 스트라이프)
  s += R(3, 27, 16, 1, glow) + R(3, 29, 16, 0.5, glow);
  // 코인 투입구
  s += R(7, 31, 8, 5, C.dark) + R(8, 32, 2.5, 3, '#2a2a3a') + R(11.5, 32, 2.5, 3, '#2a2a3a') + R(9, 33, 0.8, 1.2, C.gold) + R(12.5, 33, 0.8, 1.2, C.gold);
  s += R(0, 37, 22, 1, C.dark);
  return s + '</g>';
}

function marquee(x, y, w, h, items, fs, bg) {
  let s = rect(x, y, w, h, bg);
  const ck = h * 0.16; for (let i = 0; i * ck < w; i++) { s += rect(x + i * ck, y, ck, ck / 2, i % 2 ? C.gold : C.dark) + rect(x + i * ck, y + h - ck / 2, ck, ck / 2, i % 2 ? C.dark : C.gold); }
  const txt = items.join('   ');
  s += T(x + w / 2, y + h * 0.63, fs, C.white, txt, { anchor: 'middle', stroke: C.dark, sw: fs * 0.14 });
  return s;
}

function svgWrap(W, H, body) {
  const css = `@font-face{font-family:'Pixel';src:url(data:font/woff;base64,${b64('DungGeunMo.woff')}) format('woff')}
@font-face{font-family:'Yj';src:url(data:font/woff;base64,${b64('yangjin.woff')}) format('woff')}
text{font-family:'Pixel',monospace;white-space:pre}.yj{font-family:'Yj','Pixel',sans-serif}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}mm" height="${H}mm" viewBox="0 0 ${W} ${H}"><style>${css}</style>${body}</svg>`;
}
const frame = (W, H, m, b) => `<g fill="none"><rect x="${m}" y="${m}" width="${W - 2 * m}" height="${H - 2 * m}" stroke="${C.cyan}" stroke-width="${b}" opacity=".9"/><rect x="${m + b * 2.2}" y="${m + b * 2.2}" width="${W - 2 * m - b * 4.4}" height="${H - 2 * m - b * 4.4}" stroke="${C.pink}" stroke-width="${b * 0.5}" opacity=".9"/></g>`;

// ================= 현수막 5000 x 900 =================
function wide() {
  const W = 5000, H = 900, u = 12, hy = 560;
  let s = backdrop(W, H, hy, u, 2500, 440, 360);
  s += frame(W, H, 28, 8);

  // 좌측 오락기 2대 + 소품
  s += cabinet(110, 190, 14, '#2f6bff', '#1a3fae', C.cyan);
  s += cabinet(470, 130, 16.5, C.hot, '#a8165f', C.lime);
  s += sp('inv1', 14, 940, 175) + sp('inv2', 12, 1090, 250, { a: C.pink }) + sp('inv1', 10, 1010, 360, { a: C.gold });
  s += sp('heart', 12, 950, 470) + sp('heart', 12, 1070, 470) + sp('heart', 12, 1190, 470);
  s += sp('coin', 11, 880, 590) + sp('coin', 8, 1060, 640) + sp('coin', 6, 1180, 600);
  s += sp('bolt', 11, 1100, 150);
  s += tag(1040, 722, 520, 66, -3, C.lime, C.dark, ['UNITY · VIBE 게임'], 46);

  // 우측 오락기 2대 + 소품
  s += cabinet(4090, 130, 16.5, '#7d3bff', '#4a1db0', C.pink);
  s += cabinet(4510, 190, 14, C.orange, '#b8510a', C.cyan);
  s += sp('ghost', 14, 3850, 170) + sp('inv2', 12, 3700, 280, { a: C.lime }) + sp('inv1', 10, 3790, 420, { a: C.pink });
  s += sp('crown', 14, 3860, 400);
  s += sp('chip', 12, 3680, 560) + sp('joy', 9, 3900, 590);
  s += sp('bolt', 11, 3780, 460);
  s += tag(3960, 722, 520, 66, 3, C.cyan, C.dark, ['ARDUINO 피지컬'], 46);

  // 중앙 로고
  const chipW = 900; s += tag(2500, 72, chipW, 54, 0, C.cyan, C.dark, ['해원고 프로그래밍부  PRESENTS'], 36);
  s += logo(2500, 432, 392, '해원아케이드', 14, 9, 'titleG');
  s += T(2500, 545, 86, 'url(#subG)', 'HAEWON  ARCADE', { anchor: 'middle', ls: 30, stroke: C.dark, sw: 14 });
  // 리본: 코인 안내
  s += box(1620, 585, 1760, 98, C.pink, C.gold, 10, 10, C.dark);
  s += sp('coin', 5.5, 1660, 595) + sp('coin', 5.5, 3262, 595);
  s += T(2500, 656, 62, C.white, '▶ 코인 모아 간식 교환 ◀', { anchor: 'middle', stroke: C.dark, sw: 10 });
  s += sp('star', 9, 1480, 560) + sp('star', 9, 3500, 560);
  s += tag(1620, 722, 400, 60, -2, C.gold, C.dark, ['ACTIVITY 게임'], 40);
  s += tag(3380, 722, 400, 60, 2, C.pink, C.white, ['자작 프로그램'], 40);
  // 스파클 + 풍선 아이템
  s += sparkles([[1130,90,1.8],[1180,330,1.4,C.gold],[3830,90,1.8,C.gold],[3780,330,1.4],[780,100,1.6],[300,100,2,C.gold],[4800,110,2],[4950,420,1.4,C.cyan],[60,420,1.4,C.pink],[1260,560,1.6,C.cyan],[3720,500,1.6,C.pink]], u);
  s += sp('coin', 9, 1330, 420) + sp('coin', 7, 3560, 440) + sp('snack', 8, 1340, 480, null) + sp('can', 8, 3560, 540);
  // 하단 마키
  s += marquee(0, 780, W, 120, ['★ 유니티·바이브 게임', '★ 아두이노 피지컬', '★ 액티비티 게임', '★ 자체 코인 시스템', '★ 간식 교환', '★ 체험 무료'], 54, C.mid);
  return svgWrap(W, H, s);
}

// ================= 배너 600 x 1800 =================
function tall() {
  const W = 600, H = 1800, u = 6, hy = 1040;
  let s = backdrop(W, H, hy, u, 300, 430, 250);
  s += frame(W, H, 14, 4);
  s += tag(300, 70, 400, 46, 0, C.cyan, C.dark, ['해원고 프로그래밍부'], 27);
  s += logo(300, 395, 232, '해원', 9, 6, 'titleG');
  s += logo(300, 515, 118, '아케이드', 7, 5, 'titleG');
  s += T(300, 590, 46, 'url(#subG)', 'HAEWON ARCADE', { anchor: 'middle', ls: 4, stroke: C.dark, sw: 9 });
  s += sparkles([[46,150,1.4],[520,170,1.6,C.gold],[70,330,1,C.cyan],[515,320,1.2,C.pink],[40,560,1.2,C.gold],[535,560,1.2],[110,640,1],[480,650,1.2,C.cyan]], u);
  s += sp('bolt', 6, 40, 210) + sp('bolt', 6, 520, 210);
  // 오락기 3대
  s += cabinet(30, 690, 7.2, '#2f6bff', '#1a3fae', C.cyan);
  s += cabinet(402, 690, 7.2, C.orange, '#b8510a', C.cyan);
  s += cabinet(170, 655, 11.2, C.hot, '#a8165f', C.lime);
  s += sp('inv1', 6, 40, 640) + sp('inv2', 6, 495, 640, { a: C.pink }) + sp('ghost', 4.5, 120, 610);
  s += sp('heart', 5, 40, 1040) + sp('heart', 5, 90, 1040) + sp('heart', 5, 140, 1040);
  s += sp('coin', 7, 40, 960) + sp('coin', 5, 110, 1005) + sp('coin', 7, 470, 960) + sp('coin', 5, 425, 1010);
  s += sp('crown', 6, 440, 600);
  // 체험 스티커 2x2
  const cardY = 1085, cw = 262, ch = 148, g = 18;
  const cards = [
    { l: ['UNITY·VIBE', '게임'], c: C.lime, sp: 'pad', ps: 5 }, { l: ['ARDUINO', '피지컬'], c: C.cyan, sp: 'chip', ps: 5 },
    { l: ['ACTIVITY', '게임'], c: C.pink, sp: 'joy', ps: 5 }, { l: ['자작', '프로그램'], c: C.gold, sp: 'star', ps: 7 },
  ];
  cards.forEach((k, i) => {
    const x = 40 + (i % 2) * (cw + g), y = cardY + Math.floor(i / 2) * (ch + g);
    s += box(x, y, cw, ch, '#1b0a4d', k.c, 6, 7);
    const [w, h] = dim(k.sp, k.ps); s += sp(k.sp, k.ps, x + 18 + (86 - w) / 2, y + (ch - h) / 2);
    s += T(x + 112, y + 66, 24, k.c, k.l[0]) + T(x + 112, y + 110, 31, C.white, k.l[1]);
  });
  // 코인샵
  const sy = 1440; 
  s += box(40, sy, 520, 235, C.mid, C.gold, 7, 8);
  s += rect(47, sy + 7, 506, 52, C.gold) + T(300, sy + 47, 36, C.dark, 'COIN SHOP', { anchor: 'middle' });
  s += sp('coin', 6, 62, sy + 78) + sp('arrow', 4.5, 160, sy + 100) + sp('snack', 5.5, 215, sy + 82) + sp('can', 4.5, 305, sy + 78) + sp('candy', 4, 375, sy + 105) + sp('candy', 4, 450, sy + 105, {p:C.pink});
  s += T(300, sy + 205, 38, C.white, '코인 모아 간식 교환!', { anchor: 'middle', stroke: C.dark, sw: 8 });
  s += marquee(0, 1690, W, 110, ['★ 체험 무료', '★ INSERT COIN'], 38, C.mid);
  return svgWrap(W, H, s);
}

const jobs = { 'haewon-arcade_현수막_5000x900mm': [wide(), 5000, 900], 'haewon-arcade_배너_600x1800mm': [tall(), 600, 1800] };
const browser = await chromium.launch();
for (const [name, [svg, W, H]] of Object.entries(jobs)) {
  fs.writeFileSync(path.join(out, name + '.svg'), svg);
  const page = await browser.newPage();
  await page.setContent(`<!doctype html><html><head><style>@page{size:${W}mm ${H}mm;margin:0}html,body{margin:0;background:#000}svg{display:block}</style></head><body>${svg}</body></html>`);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: path.join(out, name + '.pdf'), width: W + 'mm', height: H + 'mm', printBackground: true, pageRanges: '1' });
  const k = 2400 / Math.max(W, H); const pxW = Math.round(W * k), pxH = Math.round(H * k);
  const p2 = await browser.newPage({ viewport: { width: pxW, height: pxH } });
  await p2.setContent(`<body style="margin:0;background:#000">${svg.replace(/width="\d+mm" height="\d+mm"/, `width="${pxW}" height="${pxH}"`)}</body>`);
  await p2.evaluate(() => document.fonts.ready);
  await p2.screenshot({ path: path.join(out, name + '_미리보기.png') });
}
await browser.close(); console.log('done');
