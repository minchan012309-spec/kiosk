// 해원 아케이드 안내판 생성기 v2 — node signs.mjs → out/signs.html (병맛/기본 · 화살표 · 글자 수정 · 모음 안내판 · 인쇄)
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const font = f => fs.readFileSync(path.join(here, 'fonts', f)).toString('base64');
const vendor = f => fs.readFileSync(path.join(here, 'vendor', f), 'utf8').replace(/\/\/# sourceMappingURL=\S+/g, '').replace(/<\/script/gi, '<\\/script');

const PLACE = '컴퓨터실 · 미디어실 · 2층 본교무실 앞 홈베이스';
// 안내판 데이터: fun = 병맛, basic = 기본
const SIGNS = [
  { key: 'ticket', c: '#c6ff3a', icon: 'coin', dir: 'right', tag: 'START',
    fun: { path: 'C:\\HAEWON\\ticket_booth.exe', step: 'STEP 01 · 여기서 시작', title: '입장권 받는 곳', en: 'TICKET BOOTH', desc: '공짜 코인 주는 곳 (진짜임)', bubble: '일단 여기부터 ㄱㄱ', sticker: '공짜 코인' },
    basic: { path: 'C:\\HAEWON\\ticket_booth.exe', step: 'STEP 01 · START HERE', title: '입장권 받는 곳', en: 'TICKET BOOTH', desc: 'QR 입장권 + 기본 코인 받고 시작!', bubble: '여기서 시작하세요', sticker: 'START' } },
  { key: 'activity', c: '#4fe3ff', icon: 'inv', dir: 'right', tag: 'ZONE 01',
    fun: { path: 'C:\\ZONE_01\\activity.exe', step: 'ZONE 01', title: '액티비티 입구', en: 'ACTIVITY ZONE', desc: '컴퓨터실에서 땀 흘리는 거 실화?', bubble: '몸 풀고 오셈', sticker: '땀 주의' },
    basic: { path: 'C:\\ZONE_01\\activity.exe', step: 'ZONE 01', title: '액티비티 입구', en: 'ACTIVITY ZONE', desc: '컴퓨터실에서 즐기는 역동적인 체험', bubble: '몸으로 즐기는 존', sticker: 'ZONE 01' } },
  { key: 'pcspace', c: '#ff4fb3', icon: 'ghost', dir: 'left', tag: 'ZONE 02',
    fun: { path: 'C:\\ZONE_02\\pc_space.exe', step: 'ZONE 02', title: 'PC SPACE 입구', en: 'PC SPACE', desc: '학교 컴퓨터로 합법적으로 게임함', bubble: '공부 아님 ㅇㅇ', sticker: '합법' },
    basic: { path: 'C:\\ZONE_02\\pc_space.exe', step: 'ZONE 02', title: 'PC SPACE 입구', en: 'PC SPACE', desc: '직접 만든 게임 · 프로그램 체험', bubble: '직접 만든 게임 체험', sticker: 'ZONE 02' } },
  { key: 'physical', c: '#ffd84a', icon: 'joy', dir: 'up', tag: 'ZONE 03',
    fun: { path: 'C:\\ZONE_03\\physical.exe', step: 'ZONE 03', title: 'PHYSICAL ZONE', en: '피지컬 존', desc: '버튼 연타 가능 (부수면 안 됨)', bubble: '살살 눌러줘...', sticker: '연타 OK' },
    basic: { path: 'C:\\ZONE_03\\physical.exe', step: 'ZONE 03', title: 'PHYSICAL ZONE', en: '피지컬 존', desc: '아두이노 작품을 손으로 플레이', bubble: '손으로 하는 게임', sticker: 'ZONE 03' } },
  { key: 'snack', c: '#ff9a3d', icon: 'gift', dir: 'right', tag: 'COIN',
    fun: { path: 'C:\\COIN\\prize_exchange.exe', step: 'STEP 04 · 개이득', title: '상품 교환하는 곳', en: 'PRIZE EXCHANGE', desc: '코인 → 상품. 이게 되네', bubble: '상품 진짜 줌', sticker: '개이득' },
    basic: { path: 'C:\\COIN\\prize_exchange.exe', step: 'STEP 04 · COIN → PRIZE', title: '상품 교환하는 곳', en: 'PRIZE EXCHANGE', desc: '모은 코인으로 상품 교환 · 입장권 반납', bubble: '코인을 상품으로!', sticker: 'COIN' } },
];
const COMMON = {
  fun: { brand: '해원 아케이드 · 해원고등학교 프로그래밍부', place: PLACE, comboPath: 'C:\\HAEWON\\map.exe', comboTitle: '어디로 갈래?', comboEn: 'WHERE TO GO', comboBubble: '길 잃으면 화살표 보셈' },
  basic: { brand: '해원 아케이드 · 해원고등학교 프로그래밍부', place: PLACE, comboPath: 'C:\\HAEWON\\map.exe', comboTitle: '해원 아케이드 안내', comboEn: 'BOOTH MAP', comboBubble: '화살표를 따라오세요' },
};
const SPRITES = {
  inv: [['..a.....a..', '...a...a...', '..aaaaaaa..', '.aa.aaa.aa.', 'aaaaaaaaaaa', 'a.aaaaaaa.a', 'a.a.....a.a', '...aa.aa...'], { a: '#4fe3ff' }],
  inv2: [['..a.....a..', '...a...a...', '..aaaaaaa..', '.aa.aaa.aa.', 'aaaaaaaaaaa', 'a.aaaaaaa.a', 'a.a.....a.a', '...aa.aa...'], { a: '#c6ff3a' }],
  ghost: [['....aaaaaa....', '..aaaaaaaaaa..', '.aaaaaaaaaaaa.', '.aawwaaaawwaa.', 'aawwwwaawwwwaa', 'aawwkkaawwkkaa', 'aaawwaaaawwaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aa.aaa..aaa.aa', 'a...aa..aa...a'], { a: '#ff4fb3', w: '#fff', k: '#2b2bff' }],
  coin: [['...aaaaa...', '.aabbbbbaa.', '.abbwbbbba.', 'abbwbbkbbba', 'abbbbkkbbba', 'abbbbbkbbba', 'abbbbbkbbba', 'abbbbkkkbba', '.abbbbbbba.', '.aabbbbbaa.', '...aaaaa...'], { a: '#7fb800', b: '#c6ff3a', w: '#f4ffc8', k: '#3d5c00' }],
  joy: [['...aaaa...', '..awaaaa..', '..aaaaaa..', '...aaaa...', '....gg....', '....gg....', '....gg....', 'kkkkkkkkkk', 'kbbbbbbbbk', 'kbyybbppbk', 'kkkkkkkkkk'], { a: '#ff4fb3', w: '#ffd0ea', g: '#c3baf0', k: '#1a0f4a', b: '#3d2d86', y: '#c6ff3a', p: '#4fe3ff' }],
  snack: [['..kkkkkkkkkk..', '.krrrrrrrrrrk.', '.kkkkkkkkkkkk.', 'kyyyyyyyyyyyyk', 'kyyyoooooyyyyk', 'kyyoyyyyyoyyyk', 'kyyoyyccyoyyyk', 'kyyoyyyyyoyyyk', 'kyyyoooooyyyyk', 'kyyyyyyyyyyyyk', 'kkkkkkkkkkkkkk', '.krrrrrrrrrrk.', '..kkkkkkkkkk..'], { k: '#1a0f4a', r: '#ff4fb3', y: '#ffd84a', o: '#ff9a3d', c: '#fff' }],
  gift: [['...rr..rr...', '..r..rr..r..', '..r..rr..r..', '...rrrrrr...', 'kkkkkkkkkkkk', 'kyyyyrryyyyk', 'kkkkkkkkkkkk', '.kyyyrryyyk.', '.kyyyrryyyk.', '.kywyrryyyk.', '.kyyyrryyyk.', '.kkkkkkkkkk.'], { r: '#ff4fb3', y: '#ffd84a', w: '#fff', k: '#1a0f4a' }],
  heart: [['.aa.aa.', 'awaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], { a: '#ff4fb3', w: '#ffd0ea' }],
};
const DATA = { SIGNS, COMMON, SPRITES };

const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>해원 아케이드 안내판</title>
<style id="pagesize">@page{size:A4 landscape;margin:0}</style>
<style>
@font-face{font-family:PL;font-weight:500;src:url(data:font/woff2;base64,${font('Paperlogy-5Medium.woff2')}) format('woff2')}
@font-face{font-family:PL;font-weight:800;src:url(data:font/woff2;base64,${font('Paperlogy-8ExtraBold.woff2')}) format('woff2')}
@font-face{font-family:PL;font-weight:900;src:url(data:font/woff2;base64,${font('Paperlogy-9Black.woff2')}) format('woff2')}
@font-face{font-family:JB;font-weight:800;src:url(data:font/woff2;base64,${font('jetbrains-mono-latin-800-normal.woff2')}) format('woff2')}
:root{--u:1mm;--ink:#1a0f4a;--mute:#c3baf0}
*{box-sizing:border-box}
html,body{margin:0;background:#0f0730;color:#fff;font-family:PL,sans-serif}
.toolbar{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 16px;background:#1d0d55;border-bottom:2px solid #3d2d86;font-weight:800}
.toolbar .t{font-family:JB;color:#c6ff3a;margin-right:auto}
.toolbar small{font-weight:500;color:var(--mute)}
button{font:800 14px PL,sans-serif;color:var(--ink);background:#efeaff;border:2px solid var(--ink);border-radius:6px;padding:6px 10px;cursor:pointer;box-shadow:2px 2px 0 var(--ink)}
button:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink)}
button.on,.toolbar button.main{background:#c6ff3a}
select{font:800 14px PL;padding:5px;border-radius:6px;border:2px solid var(--ink)}
.wrap{width:calc(var(--u)*297);margin:26px auto;max-width:calc(100vw - 32px)}
.ctrl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-bottom:8px;font-size:14px}
.ctrl b{font-weight:900;margin-right:6px}.grp{display:inline-flex;flex-wrap:wrap;gap:6px;align-items:center}.grp em{font-style:normal;color:var(--mute);font-weight:800}
.dirs{display:inline-grid;grid-template-columns:repeat(9,auto);gap:4px}.dirs button{min-width:32px;padding:3px 6px}
.rowctl{display:flex;flex-wrap:wrap;gap:8px 16px}.rowctl label{display:inline-flex;gap:6px;align-items:center;font-weight:800}
/* ---- 안내판 공통 ---- */
.sign{--c:#c6ff3a;position:relative;width:calc(var(--u)*297);height:calc(var(--u)*210);overflow:hidden;
 background:radial-gradient(ellipse 60% 55% at 12% 100%,rgba(255,79,179,.38),transparent 70%),radial-gradient(ellipse 55% 50% at 92% 0%,rgba(79,227,255,.28),transparent 70%),linear-gradient(#1d0d55,#2a0f63 55%,#3a1070);box-shadow:0 10px 40px rgba(0,0,0,.5)}
.sign::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:calc(var(--u)*10) calc(var(--u)*10)}
.sign::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 calc(var(--u)*.6),rgba(0,0,0,.13) calc(var(--u)*.6) calc(var(--u)*1));pointer-events:none;z-index:5}
.deco{position:absolute;inset:0;pointer-events:none}
.deco svg{position:absolute;overflow:visible}
.floor{left:0;bottom:0;width:100%;height:calc(var(--u)*62)}
.top{position:absolute;z-index:2;left:calc(var(--u)*14);right:calc(var(--u)*14);top:calc(var(--u)*10);display:flex;justify-content:space-between;align-items:center;font:800 calc(var(--u)*5) JB,monospace;color:var(--mute)}
.top .path{color:var(--c)}
.top .chip{background:#c6ff3a;color:var(--ink);padding:calc(var(--u)*1) calc(var(--u)*2.6);border-radius:calc(var(--u)*1.2)}
.body{position:absolute;z-index:2;left:calc(var(--u)*16);right:calc(var(--u)*16);top:calc(var(--u)*24);bottom:calc(var(--u)*52);display:flex;align-items:center;gap:calc(var(--u)*10)}
.sign[data-pos="left"] .body{flex-direction:row-reverse}
.sign[data-pos="left"] .sticker{right:auto;left:calc(var(--u)*104)}
.txt{flex:1;min-width:0}
.step{display:inline-block;font:800 calc(var(--u)*6) JB,monospace;color:var(--ink);background:var(--c);padding:calc(var(--u)*1.2) calc(var(--u)*3);border-radius:calc(var(--u)*1.4)}
h1{margin:calc(var(--u)*4) 0 calc(var(--u)*1.5);font-weight:900;font-size:calc(var(--u)*30);line-height:1.08;letter-spacing:-.02em;white-space:nowrap;text-shadow:calc(var(--u)*-.8) 0 #ff4fb3,calc(var(--u)*.8) 0 #c6ff3a,0 calc(var(--u)*1.4) 0 var(--ink)}
.en{font:800 calc(var(--u)*9) JB,monospace;letter-spacing:.16em;background:linear-gradient(90deg,#4fe3ff,#b8a6ff 35%,#ff4fb3 65%,#c6ff3a);-webkit-background-clip:text;background-clip:text;color:transparent;white-space:nowrap}
.txt p{margin:calc(var(--u)*4) 0 0;font-weight:800;font-size:calc(var(--u)*8.5);color:#fff}
.arrow{flex:none;width:calc(var(--u)*96);height:calc(var(--u)*96);display:grid;place-items:center}
.arrow svg{width:100%;height:100%;transform:rotate(var(--rot,0deg));overflow:visible}
.sign[data-dir="none"] .arrow{display:none}
[data-dir="right"]{--rot:0deg}[data-dir="down-right"]{--rot:45deg}[data-dir="down"]{--rot:90deg}[data-dir="down-left"]{--rot:135deg}
[data-dir="left"]{--rot:180deg}[data-dir="up-left"]{--rot:225deg}[data-dir="up"]{--rot:270deg}[data-dir="up-right"]{--rot:315deg}
.place{position:absolute;z-index:3;right:calc(var(--u)*14);bottom:calc(var(--u)*22);font-weight:800;font-size:calc(var(--u)*6);color:#fff;background:rgba(15,7,48,.72);border:calc(var(--u)*.5) solid rgba(198,255,58,.6);border-radius:calc(var(--u)*2);padding:calc(var(--u)*1.6) calc(var(--u)*3.4)}
.place b{font-family:JB;color:#c6ff3a;margin-right:calc(var(--u)*2.4)}
.brand{position:absolute;z-index:3;right:calc(var(--u)*14);bottom:calc(var(--u)*10);font-weight:800;font-size:calc(var(--u)*5);color:var(--mute)}
.mascot{position:absolute;z-index:3;left:calc(var(--u)*14);bottom:calc(var(--u)*10);display:flex;align-items:flex-end;gap:calc(var(--u)*3)}
.mascot .pix{height:calc(var(--u)*26);width:auto}
.bub{position:relative;margin-bottom:calc(var(--u)*16);background:#fff;color:var(--ink);font-weight:900;font-size:calc(var(--u)*8);padding:calc(var(--u)*2.6) calc(var(--u)*5);border:calc(var(--u)*.9) solid var(--ink);border-radius:calc(var(--u)*4);white-space:nowrap;box-shadow:calc(var(--u)*1.4) calc(var(--u)*1.4) 0 var(--ink)}
.bub::before{content:"";position:absolute;left:calc(var(--u)*-4.4);bottom:calc(var(--u)*2.6);border:calc(var(--u)*2.6) solid transparent;border-right:calc(var(--u)*4) solid var(--ink)}
.sticker{position:absolute;z-index:4;top:calc(var(--u)*26);right:calc(var(--u)*104);transform:rotate(-8deg);background:var(--c);color:var(--ink);font-weight:900;font-size:calc(var(--u)*7);padding:calc(var(--u)*2.6) calc(var(--u)*4.4);border:calc(var(--u)*.9) solid var(--ink);border-radius:calc(var(--u)*2);box-shadow:calc(var(--u)*1.4) calc(var(--u)*1.4) 0 var(--ink)}
body.basic .sticker{display:none}
body.basic .bub{background:rgba(255,255,255,.92)}
/* ---- 모음 안내판 ---- */
.combo .head{position:absolute;z-index:2;left:calc(var(--u)*16);right:calc(var(--u)*16);top:calc(var(--u)*21);display:flex;align-items:baseline;gap:calc(var(--u)*6)}
.combo h2{margin:0;font-weight:900;font-size:calc(var(--u)*17);white-space:nowrap;text-shadow:calc(var(--u)*-.6) 0 #ff4fb3,calc(var(--u)*.6) 0 #c6ff3a,0 calc(var(--u)*1) 0 var(--ink)}
.combo .en{font-size:calc(var(--u)*6.5)}
.rows{position:absolute;z-index:2;left:calc(var(--u)*16);right:calc(var(--u)*16);top:calc(var(--u)*46);bottom:calc(var(--u)*34);display:flex;flex-direction:column;justify-content:center;gap:calc(var(--u)*var(--gap,4))}
.row{--c:#c6ff3a;display:flex;align-items:center;gap:calc(var(--u)*6);min-height:0}
.row .ar{flex:none;width:calc(var(--u)*var(--ah,24));height:calc(var(--u)*var(--ah,24))}
.row .ar svg{width:100%;height:100%;transform:rotate(var(--rot,0deg));overflow:visible}
.row .rt{flex:1;min-width:0;display:flex;align-items:baseline;gap:calc(var(--u)*4);border-bottom:calc(var(--u)*.5) dashed rgba(255,255,255,.25);padding-bottom:calc(var(--u)*1.4)}
.row b{font-weight:900;font-size:calc(var(--u)*var(--tf,13));white-space:nowrap}
.row small{font-weight:800;font-size:calc(var(--u)*var(--sf,6));color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .tg{margin-left:auto;flex:none;font:800 calc(var(--u)*5) JB;color:var(--ink);background:var(--c);padding:calc(var(--u)*.8) calc(var(--u)*2.2);border-radius:calc(var(--u)*1)}
.combo .mascot .pix{height:calc(var(--u)*18)}.combo .bub{font-size:calc(var(--u)*6.4);margin-bottom:calc(var(--u)*10)}
.combo .place{bottom:calc(var(--u)*20)}
.post .plates{position:absolute;z-index:2;left:calc(var(--u)*12);right:calc(var(--u)*12);top:calc(var(--u)*12);height:calc(var(--u)*168);display:flex;flex-direction:column;gap:calc(var(--u)*5)}
.plate{display:flex;align-items:center;gap:calc(var(--u)*7);padding:0 calc(var(--u)*9);background:var(--c);color:#1a0f4a;border-radius:calc(var(--u)*4);box-shadow:0 calc(var(--u)*1.6) 0 rgba(10,4,40,.55)}
.plate.rt{flex-direction:row-reverse}
.plate.rt .pt{text-align:right}
.par{flex:none}.par svg{width:100%;height:100%;transform:rotate(var(--rot,0deg))}
.pt{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}
.pt b{font-size:calc(var(--u)*var(--tf));font-weight:900;line-height:1.05;white-space:nowrap;letter-spacing:-.02em}
.pt i{font:800 calc(var(--u)*var(--ef)) JB,monospace;font-style:normal;letter-spacing:.14em;opacity:.75;margin-top:calc(var(--u)*1)}
.ptag{flex:none;font:800 calc(var(--u)*5.4) JB,monospace;color:var(--c);background:#1a0f4a;padding:calc(var(--u)*1.2) calc(var(--u)*3);border-radius:calc(var(--u)*1.4)}
.pfoot{position:absolute;z-index:2;left:calc(var(--u)*12);right:calc(var(--u)*12);bottom:calc(var(--u)*9);display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:calc(var(--u)*5.4);color:var(--mute)}
.pfoot b{font-family:JB;color:#c6ff3a;margin-right:calc(var(--u)*2.4)}.pfoot span:first-child{color:#fff}
.busy{position:fixed;inset:0;z-index:99;display:none;place-items:center;background:rgba(10,4,40,.75);font:900 22px PL;color:#c6ff3a}
body.exporting .busy{display:grid}
body.exporting .sign{zoom:1!important}
body.exporting [contenteditable]{outline:none!important}
[contenteditable]:hover{outline:2px dashed rgba(255,255,255,.4);outline-offset:3px}
[contenteditable]:focus{outline:2px solid #c6ff3a;outline-offset:3px}
@media screen and (max-width:1160px){.sign{zoom:var(--fit,1)}}
@media print{
 html,body{background:none}.toolbar,.ctrl{display:none!important}
 .wrap{margin:0;width:auto;max-width:none}.sign{box-shadow:none;zoom:1!important;break-after:page;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 body.only .wrap:not(.printme){display:none}
 [contenteditable]{outline:none!important}
}
</style></head><body>
<div class="toolbar"><span class="t">C:\\HAEWON\\signs.exe</span>
  <small>글자는 전부 클릭해서 고칠 수 있어요 · 설정은 이 브라우저에 저장돼요</small>
  <label>스타일 <select id="mode"><option value="fun">병맛</option><option value="basic">기본</option></select></label>
  <label>용지 <select id="paper"><option value="A4">A4 가로</option><option value="A3">A3 가로</option></select></label>
  <button id="addCombo">+ 이정표 추가</button>
  <button class="main" id="pdfAll">전체 PDF 다운로드</button>
  <button id="printAll">전체 인쇄</button>
</div>
<main id="app"></main>
<div class="busy" id="busy">PDF 만드는 중...</div>
<script>${vendor('html-to-image.js')}</script>
<script>${vendor('jspdf.umd.min.js')}</script>
<script>
var DATA = ${JSON.stringify(DATA)};
(function(){
  var KEY = 'haewon-signs-v2';
  var DIRS = [['up-left','↖'],['up','↑'],['up-right','↗'],['left','←'],['none','없음'],['right','→'],['down-left','↙'],['down','↓'],['down-right','↘']];
  function load(){ try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch(e){ return null; } }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(S)); } catch(e){} }
  var S = load() || {};
  S.mode = S.mode || 'fun'; S.paper = S.paper || 'A4'; S.signs = S.signs || {}; S.text = S.text || {};
  if (!S.combos) S.combos = [{ id: 'c1', rows: { ticket: { on: true, dir: 'left' }, activity: { on: true, dir: 'right' }, pcspace: { on: true, dir: 'right' }, physical: { on: true, dir: 'up' }, snack: { on: true, dir: 'down' } } }];
  var esc = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); };
  function pix(name, cls){ var sp = DATA.SPRITES[name], rows = sp[0], pal = sp[1], r = '';
    rows.forEach(function(row, j){ row.split('').forEach(function(ch, i){ if (pal[ch]) r += '<rect x="'+i+'" y="'+j+'" width="1.04" height="1.04" fill="'+pal[ch]+'"/>'; }); });
    return '<svg class="'+(cls||'pix')+'" viewBox="0 0 '+rows[0].length+' '+rows.length+'" shape-rendering="crispEdges">'+r+'</svg>'; }
  function star(x, y, r, c){ return '<svg style="left:calc(var(--u)*'+(x-r)+');top:calc(var(--u)*'+(y-r)+');width:calc(var(--u)*'+(2*r)+');height:calc(var(--u)*'+(2*r)+')" viewBox="-1 -1 2 2"><path d="M0 -1C.12 -.12 .12 -.12 1 0C.12 .12 .12 .12 0 1C-.12 .12 -.12 .12 -1 0C-.12 -.12 -.12 -.12 0 -1Z" fill="'+c+'"/></svg>'; }
  function at(x, y, h, inner, rot){ return '<div style="position:absolute;left:calc(var(--u)*'+x+');top:calc(var(--u)*'+y+');height:calc(var(--u)*'+h+');transform:rotate('+(rot||0)+'deg)">'+inner.replace('class="pix"','class="pix" style="height:100%;width:auto"')+'</div>'; }
  function floppy(x, y, w, col, label, rot){ return '<svg style="left:calc(var(--u)*'+x+');top:calc(var(--u)*'+y+');width:calc(var(--u)*'+w+');height:calc(var(--u)*'+w+');transform:rotate('+rot+'deg)" viewBox="0 0 100 100"><path d="M0 0H84L100 16V100H0Z" fill="'+col+'" stroke="#1a0f4a" stroke-width="4"/><rect x="22" y="0" width="52" height="32" fill="#d9dbe8" stroke="#1a0f4a" stroke-width="4"/><rect x="56" y="5" width="11" height="22" fill="#1a0f4a"/><rect x="14" y="48" width="72" height="46" rx="3" fill="#fff" stroke="#1a0f4a" stroke-width="3"/><text x="50" y="68" font-size="12" font-family="JB" font-weight="800" text-anchor="middle" fill="#1a0f4a">'+label+'</text><path d="M22 78H78M22 86H70" stroke="#c3baf0" stroke-width="2.5"/></svg>'; }
  function cursorSvg(x, y, w, rot){ return '<svg style="left:calc(var(--u)*'+x+');top:calc(var(--u)*'+y+');width:calc(var(--u)*'+w+');height:calc(var(--u)*'+(w*1.3)+');transform:rotate('+rot+'deg)" viewBox="-4 -4 72 100"><path d="M0 0V78L20 60L34 92L48 86L34 55H60Z" fill="#fff" stroke="#000" stroke-width="5" stroke-linejoin="round"/></svg>'; }
  function floorSvg(c){ var g = '', W = 297, H = 62, vx = 148; for (var i = -14; i <= 14; i++) g += '<path d="M'+(vx+i*3)+' 0L'+(vx+i*34)+' '+H+'"/>'; for (var j = 1; j <= 6; j++){ var t = Math.pow(j/6, 1.8); g += '<path d="M0 '+(H*t)+'H'+W+'"/>'; }
    return '<svg class="floor" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none"><defs><linearGradient id="fg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient><mask id="fm"><rect width="'+W+'" height="'+H+'" fill="url(#fg)"/></mask></defs><g mask="url(#fm)" stroke="'+c+'" stroke-opacity=".55" stroke-width=".5" fill="none">'+g+'</g></svg>'; }
  function arrowSvg(c){ return '<svg viewBox="0 0 100 100"><path d="M8 37H50V14L93 50L50 86V63H8Z" transform="translate(3.5 3.5)" fill="#1a0f4a"/><path d="M8 37H50V14L93 50L50 86V63H8Z" fill="'+c+'" stroke="#1a0f4a" stroke-width="3.2" stroke-linejoin="round"/><path d="M14 43H56V30" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/></svg>'; }
  function T(scope, f){ var m = S.mode, o = (S.text[scope] || {})[m] || {}; if (o[f] != null) return o[f];
    var sg = DATA.SIGNS.filter(function(s){ return s.key === scope; })[0]; if (sg && sg[m][f] != null) return sg[m][f];
    var sub = scope.split(':'); if (sub[1]) { var sg2 = DATA.SIGNS.filter(function(s){ return s.key === sub[1]; })[0]; if (sg2) return { title: sg2[m].title, desc: sg2[m].desc, en: sg2[m].en }[f] || ''; }
    return DATA.COMMON[m][f] != null ? DATA.COMMON[m][f] : ''; }
  function ce(scope, f, tag, cls){ return '<'+tag+(cls?' class="'+cls+'"':'')+' contenteditable spellcheck="false" data-s="'+scope+'" data-f="'+f+'">'+esc(T(scope, f))+'</'+tag+'>'; }
  function decor(key, c){ var d = floorSvg(c);
    var spr = { ticket: ['inv2','heart'], activity: ['coin','heart'], pcspace: ['inv','coin'], physical: ['ghost','coin'], snack: ['inv','heart'], combo: ['inv','heart'] }[key];
    d += star(150, 15, 5, '#fff') + star(160, 22, 2.2, '#c6ff3a') + star(108, 168, 2.6, '#4fe3ff') + (key !== 'combo' ? star(278, 120, 4, '#fff') : '');
    d += at(200, 9.5, 7, pix(spr[0])) + at(212, 10, 6, pix(spr[1]));
    if (key !== 'combo') d += floppy(254, 132, 26, key === 'snack' ? '#4fe3ff' : '#ffd84a', key === 'ticket' ? 'COIN.DAT' : 'GAME.EXE', 14);
    if (key !== 'combo') d += cursorSvg(232, 150, 11, -10);
    return '<div class="deco">'+d+'</div>'; }
  function brandBlock(scope){ return '<div class="place"><b>PLACE</b>'+ce(scope,'place','span')+'</div><div class="brand">'+ce(scope,'brand','span')+'</div>'; }
  function ctrlDirs(attr, cur){ return '<span class="dirs">'+DIRS.map(function(d){ return '<button '+attr+'="'+d[0]+'" class="'+(d[0]===cur?'on':'')+'">'+d[1]+'</button>'; }).join('')+'</span>'; }

  function signWrap(s, i){ var st = S.signs[s.key] || {}, dir = st.dir || s.dir, pos = st.pos || 'right';
    return '<div class="wrap" data-key="'+s.key+'"><div class="ctrl"><b>'+(i+1)+'. '+esc(s.basic.title)+'</b>'+
      '<span class="grp"><em>화살표</em>'+ctrlDirs('data-dir', dir)+'</span>'+
      '<span class="grp"><em>위치</em><button data-pos="left" class="'+(pos==='left'?'on':'')+'">왼쪽</button><button data-pos="right" class="'+(pos==='right'?'on':'')+'">오른쪽</button></span>'+
      '<span class="grp"><button data-pdf>PDF 다운로드</button><button data-print>이 장만 인쇄</button><button data-reset>글자 초기화</button></span></div>'+
      '<section class="sign" style="--c:'+s.c+'" data-dir="'+dir+'" data-pos="'+pos+'">'+decor(s.key, s.c)+
      '<div class="top">'+ce(s.key,'path','span','path')+'<span class="chip">PROGRAMMING CLUB</span></div>'+
      '<div class="body"><div class="txt">'+ce(s.key,'step','div','step')+ce(s.key,'title','h1')+ce(s.key,'en','div','en')+ce(s.key,'desc','p')+'</div><div class="arrow">'+arrowSvg(s.c)+'</div></div>'+
      ce(s.key,'sticker','div','sticker')+
      '<div class="mascot">'+pix(s.icon)+ce(s.key,'bubble','div','bub')+'</div>'+brandBlock(s.key)+'</section></div>'; }

  function comboWrap(cb, i){ var on = DATA.SIGNS.filter(function(s){ return (cb.rows[s.key]||{}).on; }), n = Math.max(on.length, 1);
    var gap = 5, H = 210 - 24 - 18, h = (H - (n - 1) * gap) / n, tf = Math.min(34, h * 0.42), ef = Math.min(9, h * 0.13), aw = Math.min(70, h * 0.72);
    var sc = 'combo-' + cb.id;
    var ctl = '<div class="ctrl"><b>이정표 '+(i+1)+'</b><div class="rowctl">'+DATA.SIGNS.map(function(s){ var r = cb.rows[s.key] || { on: false, dir: s.dir };
      return '<label><input type="checkbox" data-row="'+s.key+'" '+(r.on?'checked':'')+'>'+esc(s.basic.title)+' <select data-rowdir="'+s.key+'">'+DIRS.map(function(d){ return '<option value="'+d[0]+'" '+(d[0]===r.dir?'selected':'')+'>'+d[1]+'</option>'; }).join('')+'</select></label>'; }).join('')+'</div>'+
      '<span class="grp"><button data-pdf>PDF 다운로드</button><button data-print>이 장만 인쇄</button>'+(i>0?'<button data-del>삭제</button>':'')+'</span></div>';
    var rows = on.map(function(s){ var r = cb.rows[s.key], rs = sc + ':' + s.key, right = /right/.test(r.dir);
      var ar = r.dir === 'none' ? '' : '<div class="par" data-dir="'+r.dir+'" style="width:calc(var(--u)*'+aw+');height:calc(var(--u)*'+aw+')"><svg viewBox="0 0 100 100"><path d="M8 37H50V14L93 50L50 86V63H8Z" fill="#1a0f4a"/></svg></div>';
      return '<div class="plate'+(right?' rt':'')+'" style="--c:'+s.c+';--tf:'+tf+';--ef:'+ef+';height:calc(var(--u)*'+h+')">'+ar+
        '<div class="pt"><b contenteditable spellcheck="false" data-s="'+rs+'" data-f="title">'+esc(T(rs,'title'))+'</b><i contenteditable spellcheck="false" data-s="'+rs+'" data-f="en">'+esc(T(rs,'en'))+'</i></div>'+
        '<span class="ptag">'+s.tag+'</span></div>'; }).join('');
    return '<div class="wrap" data-combo="'+cb.id+'">'+ctl+'<section class="sign post">'+
      '<div class="plates">'+rows+'</div>'+
      '<div class="pfoot"><span><b>PLACE</b>'+ce(sc,'place','span')+'</span>'+ce(sc,'brand','span')+'</div></section></div>'; }

  var app = document.getElementById('app');
  function render(){
    document.body.classList.toggle('basic', S.mode === 'basic');
    app.innerHTML = DATA.SIGNS.map(signWrap).join('') + S.combos.map(comboWrap).join('');
    bind(); fitAll(); }
  function bind(){
    app.querySelectorAll('.wrap[data-key]').forEach(function(w){ var k = w.dataset.key, sign = w.querySelector('.sign'); S.signs[k] = S.signs[k] || {};
      w.querySelectorAll('button[data-dir]').forEach(function(b){ b.onclick = function(){ S.signs[k].dir = b.dataset.dir; save(); render(); }; });
      w.querySelectorAll('button[data-pos]').forEach(function(b){ b.onclick = function(){ S.signs[k].pos = b.dataset.pos; save(); render(); }; });
      w.querySelector('[data-reset]').onclick = function(){ if (S.text[k]) delete S.text[k][S.mode]; save(); render(); }; });
    app.querySelectorAll('.wrap[data-combo]').forEach(function(w){ var cb = S.combos.filter(function(c){ return c.id === w.dataset.combo; })[0];
      w.querySelectorAll('[data-row]').forEach(function(x){ x.onchange = function(){ var r = cb.rows[x.dataset.row] || (cb.rows[x.dataset.row] = { dir: 'right' }); r.on = x.checked; save(); render(); }; });
      w.querySelectorAll('[data-rowdir]').forEach(function(x){ x.onchange = function(){ var r = cb.rows[x.dataset.rowdir] || (cb.rows[x.dataset.rowdir] = { on: true }); r.dir = x.value; save(); render(); }; });
      var del = w.querySelector('[data-del]'); if (del) del.onclick = function(){ S.combos = S.combos.filter(function(c){ return c !== cb; }); save(); render(); }; });
    app.querySelectorAll('[data-pdf]').forEach(function(b){ b.onclick = function(){ var sg = b.closest('.wrap').querySelector('.sign'); exportPDF([sg], fileName(sg)); }; });
    app.querySelectorAll('[data-print]').forEach(function(b){ b.onclick = function(){ var w = b.closest('.wrap'); app.querySelectorAll('.wrap').forEach(function(x){ x.classList.toggle('printme', x === w); }); document.body.classList.add('only'); window.print(); }; });
    app.querySelectorAll('[contenteditable]').forEach(function(el){
      el.addEventListener('input', function(){ var sc = el.dataset.s; S.text[sc] = S.text[sc] || {}; S.text[sc][S.mode] = S.text[sc][S.mode] || {}; S.text[sc][S.mode][el.dataset.f] = el.innerText; save(); if (el.tagName === 'H1' || el.tagName === 'H2' || el.tagName === 'B' || el.classList.contains('en')) fit(el); });
      el.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); el.blur(); } }); });
  }
  function fit(el){ el.style.fontSize = ''; var box = el.parentElement, size = parseFloat(getComputedStyle(el).fontSize), limit = box.clientWidth;
    if (el.tagName === 'H2') limit = box.clientWidth * 0.62;
    while (el.scrollWidth > limit && size > 8) { size -= 1; el.style.fontSize = size + 'px'; } }
  function fitAll(){ app.querySelectorAll('.sign h1, .sign h2, .sign .txt .en, .pt b').forEach(fit);
    var w = app.querySelector('.wrap'); if (w) document.documentElement.style.setProperty('--fit', Math.min(1, w.clientWidth / w.querySelector('.sign').offsetWidth)); }
  function fileName(sign){ var t = sign.querySelector('h1, h2, .pt b'); var n = sign.classList.contains('post') ? '이정표' : (t ? t.innerText.trim() : '안내판'); return '해원아케이드_' + n.replace(/[\\/:*?"<>|]/g, '') + '_' + S.paper + '.pdf'; }
  async function exportPDF(signs, name){
    if (!window.jspdf || !window.htmlToImage) { alert('PDF 라이브러리를 불러오지 못했어요. 인쇄 버튼 → PDF로 저장을 써 주세요.'); return; }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.classList.add('exporting');
    var busy = document.getElementById('busy');
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      var a3 = S.paper === 'A3', w = a3 ? 420 : 297, h = a3 ? 297 : 210;
      var pdf = new window.jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: [w, h], compress: true });
      for (var i = 0; i < signs.length; i++) {
        busy.textContent = 'PDF 만드는 중... (' + (i + 1) + '/' + signs.length + ')';
        var el = signs[i], px = el.offsetWidth, ratio = Math.min(4, 3300 / px);
        var url = await window.htmlToImage.toJpeg(el, { quality: 0.93, pixelRatio: ratio, backgroundColor: '#1d0d55', cacheBust: false });
        if (i > 0) pdf.addPage([w, h], 'landscape');
        pdf.addImage(url, 'JPEG', 0, 0, w, h, undefined, 'FAST');
      }
      pdf.save(name);
    } catch (e) { console.error(e); alert('PDF를 만들지 못했어요: ' + e.message + ' — 인쇄 버튼 → PDF로 저장을 써 주세요.'); }
    finally { document.body.classList.remove('exporting'); busy.textContent = 'PDF 만드는 중...'; }
  }
  document.getElementById('pdfAll').onclick = function(){ exportPDF(Array.prototype.slice.call(app.querySelectorAll('.sign')), '해원아케이드_안내판_전체_' + S.paper + '.pdf'); };
  window.addEventListener('afterprint', function(){ document.body.classList.remove('only'); });
  document.getElementById('printAll').onclick = function(){ document.body.classList.remove('only'); window.print(); };
  document.getElementById('addCombo').onclick = function(){ S.combos.push({ id: 'c' + Date.now(), rows: { ticket: { on: true, dir: 'right' }, activity: { on: true, dir: 'right' }, pcspace: { on: false, dir: 'left' }, physical: { on: false, dir: 'up' }, snack: { on: false, dir: 'down' } } }); save(); render(); window.scrollTo(0, document.body.scrollHeight); };
  var mode = document.getElementById('mode'); mode.value = S.mode; mode.onchange = function(){ S.mode = mode.value; save(); render(); };
  var paper = document.getElementById('paper'), ps = document.getElementById('pagesize');
  function setPaper(v){ document.documentElement.style.setProperty('--u', v === 'A3' ? '1.41421mm' : '1mm'); ps.textContent = '@page{size:' + v + ' landscape;margin:0}'; S.paper = v; save(); setTimeout(fitAll, 50); }
  paper.value = S.paper; paper.onchange = function(){ setPaper(paper.value); };
  render(); setPaper(S.paper);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitAll);
  window.addEventListener('resize', fitAll);
})();
</script>
</body></html>`;

fs.writeFileSync(path.join(out, 'signs.html'), html);

// 미리보기 + 기본값 PDF (병맛 / 기본)
const { chromium } = require('playwright');
const browser = await chromium.launch();
for (const mode of ['fun', 'basic']) {
  const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
  await page.goto('file://' + path.join(out, 'signs.html'));
  await page.evaluate(m => { const s = document.getElementById('mode'); s.value = m; s.onchange(); }, mode);
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
  const signs = await page.$$('.sign');
  const label = mode === 'fun' ? '병맛' : '기본';
  if (mode === 'fun') for (let i = 0; i < signs.length; i++) await signs[i].screenshot({ path: path.join(out, `sign_${i + 1}_${i < SIGNS.length ? SIGNS[i].key : 'combo'}_미리보기.png`) });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({ path: path.join(out, `signs_A4_${label}.pdf`), width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
  await page.close();
}
await browser.close();
console.log('done');
