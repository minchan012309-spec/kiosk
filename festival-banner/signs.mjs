// 해원 아케이드 안내판 생성기 — node signs.mjs → out/signs.html (편집·화살표 조절·인쇄 가능), out/signs_A4.pdf, 미리보기 PNG
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out'); fs.mkdirSync(out, { recursive: true });
const font = f => fs.readFileSync(path.join(here, 'fonts', f)).toString('base64');

const SIGNS = [
  { key: 'ticket', c: '#c6ff3a', path: 'C:\\HAEWON\\ticket_booth.exe', step: 'STEP 01 · START HERE', title: '입장권 받는 곳', en: 'TICKET BOOTH', desc: 'QR 입장권 + 기본 코인 받고 시작!', dir: 'right', icon: 'coin' },
  { key: 'activity', c: '#4fe3ff', path: 'C:\\ZONE_01\\activity.exe', step: 'ZONE 01', title: '액티비티 입구', en: 'ACTIVITY ZONE', desc: '컴퓨터실에서 즐기는 역동적인 체험', dir: 'right', icon: 'inv' },
  { key: 'pcspace', c: '#ff4fb3', path: 'C:\\ZONE_02\\pc_space.exe', step: 'ZONE 02', title: 'PC SPACE 입구', en: 'PC SPACE', desc: '직접 만든 게임 · 프로그램 체험', dir: 'left', icon: 'ghost' },
  { key: 'physical', c: '#ffd84a', path: 'C:\\ZONE_03\\physical.exe', step: 'ZONE 03', title: 'PHYSICAL ZONE', en: '피지컬 존', desc: '아두이노 작품을 손으로 플레이', dir: 'up', icon: 'joy' },
  { key: 'snack', c: '#ff9a3d', path: 'C:\\COIN\\snack_exchange.exe', step: 'STEP 04 · COIN → SNACK', title: '간식 교환하는 곳', en: 'SNACK EXCHANGE', desc: '모은 코인으로 간식 교환 · 입장권 반납', dir: 'right', icon: 'snack' },
];

// 픽셀 아이콘
const SP = {
  inv: [['..a.....a..', '...a...a...', '..aaaaaaa..', '.aa.aaa.aa.', 'aaaaaaaaaaa', 'a.aaaaaaa.a', 'a.a.....a.a', '...aa.aa...'], { a: '#4fe3ff' }],
  ghost: [['....aaaaaa....', '..aaaaaaaaaa..', '.aaaaaaaaaaaa.', '.aawwaaaawwaa.', 'aawwwwaawwwwaa', 'aawwkkaawwkkaa', 'aaawwaaaawwaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aaaaaaaaaaaaaa', 'aa.aaa..aaa.aa', 'a...aa..aa...a'], { a: '#ff4fb3', w: '#fff', k: '#2b2bff' }],
  coin: [['...aaaaa...', '.aabbbbbaa.', '.abbwbbbba.', 'abbwbbkbbba', 'abbbbkkbbba', 'abbbbbkbbba', 'abbbbbkbbba', 'abbbbkkkbba', '.abbbbbbba.', '.aabbbbbaa.', '...aaaaa...'], { a: '#7fb800', b: '#c6ff3a', w: '#f4ffc8', k: '#3d5c00' }],
  joy: [['...aaaa...', '..awaaaa..', '..aaaaaa..', '...aaaa...', '....gg....', '....gg....', '....gg....', 'kkkkkkkkkk', 'kbbbbbbbbk', 'kbyybbppbk', 'kkkkkkkkkk'], { a: '#ff4fb3', w: '#ffd0ea', g: '#c3baf0', k: '#1a0f4a', b: '#3d2d86', y: '#c6ff3a', p: '#4fe3ff' }],
  snack: [['..kkkkkkkkkk..', '.krrrrrrrrrrk.', '.kkkkkkkkkkkk.', 'kyyyyyyyyyyyyk', 'kyyyoooooyyyyk', 'kyyoyyyyyoyyyk', 'kyyoyyccyoyyyk', 'kyyoyyyyyoyyyk', 'kyyyoooooyyyyk', 'kyyyyyyyyyyyyk', 'kkkkkkkkkkkkkk', '.krrrrrrrrrrk.', '..kkkkkkkkkk..'], { k: '#1a0f4a', r: '#ff4fb3', y: '#ffd84a', o: '#ff9a3d', c: '#fff' }],
  heart: [['.aa.aa.', 'awaaaaa', 'aaaaaaa', '.aaaaa.', '..aaa..', '...a...'], { a: '#ff4fb3', w: '#ffd0ea' }],
};
function pix(name) {
  const [rows, pal] = SP[name]; let r = '';
  rows.forEach((row, j) => [...row].forEach((ch, i) => { if (pal[ch]) r += `<rect x="${i}" y="${j}" width="1.04" height="1.04" fill="${pal[ch]}"/>`; }));
  return `<svg class="pix" viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${r}</svg>`;
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const DIRS = [['up-left', '↖'], ['up', '↑'], ['up-right', '↗'], ['left', '←'], ['none', '없음'], ['right', '→'], ['down-left', '↙'], ['down', '↓'], ['down-right', '↘']];

const signHTML = (s, i) => `
<div class="wrap" data-key="${s.key}">
  <div class="ctrl">
    <b>${i + 1}. ${esc(s.title)}</b>
    <span class="grp"><em>화살표</em><span class="dirs">${DIRS.map(([d, l]) => `<button data-dir="${d}" title="${d}">${l}</button>`).join('')}</span></span>
    <span class="grp"><em>위치</em><button data-pos="left">왼쪽</button><button data-pos="right">오른쪽</button></span>
    <span class="grp"><button data-print>이 장만 인쇄</button><button data-reset>초기화</button></span>
  </div>
  <section class="sign" style="--c:${s.c}" data-dir="${s.dir}" data-pos="right" data-def-dir="${s.dir}">
    <div class="win">
      <div class="bar"><span class="path" contenteditable spellcheck="false" data-f="path">${esc(s.path)}</span><span class="wb"><i>_</i><i>□</i><i>×</i></span></div>
      <div class="body">
        <div class="txt">
          <div class="step" contenteditable spellcheck="false" data-f="step">${esc(s.step)}</div>
          <h1 contenteditable spellcheck="false" data-f="title">${esc(s.title)}</h1>
          <div class="en" contenteditable spellcheck="false" data-f="en">${esc(s.en)}</div>
          <p contenteditable spellcheck="false" data-f="desc">${esc(s.desc)}</p>
        </div>
        <div class="arrow"><svg viewBox="0 0 100 100"><path d="M8 37H50V14L93 50L50 86V63H8Z"/></svg></div>
      </div>
      <div class="foot"><span class="brand"><span class="logo">해원 아케이드<u>_</u></span> · 해원고등학교 프로그래밍부</span><span class="icons">${pix(s.icon)}${pix('heart')}${pix('coin')}</span></div>
    </div>
  </section>
</div>`;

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
.toolbar{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:12px 16px;background:#1d0d55;border-bottom:2px solid #3d2d86;font-family:PL;font-weight:800}
.toolbar .t{font-family:JB;color:#c6ff3a;margin-right:auto}
.toolbar small{font-weight:500;color:var(--mute)}
button{font:800 14px PL,sans-serif;color:var(--ink);background:#efeaff;border:2px solid var(--ink);border-radius:6px;padding:6px 10px;cursor:pointer;box-shadow:2px 2px 0 var(--ink)}
button:active{transform:translate(1px,1px);box-shadow:1px 1px 0 var(--ink)}
button.on{background:#c6ff3a}
.toolbar button.main{background:#c6ff3a}
select{font:800 14px PL;padding:6px;border-radius:6px;border:2px solid var(--ink)}
.wrap{width:calc(var(--u)*297);margin:22px auto;max-width:calc(100vw - 32px)}
.ctrl{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin-bottom:8px;font-size:14px}
.ctrl b{font-weight:900;margin-right:6px}
.grp{display:inline-flex;gap:6px;align-items:center}.grp em{font-style:normal;color:var(--mute);font-weight:800}
.dirs{display:inline-grid;grid-template-columns:repeat(9,auto);gap:4px}.dirs button{min-width:34px;padding:4px 6px}
/* ---- 안내판 ---- */
.sign{--c:#c6ff3a;position:relative;width:calc(var(--u)*297);height:calc(var(--u)*210);overflow:hidden;padding:calc(var(--u)*12);
 background:radial-gradient(ellipse 60% 55% at 15% 100%,rgba(255,79,179,.32),transparent 70%),radial-gradient(ellipse 55% 50% at 90% 0%,rgba(79,227,255,.24),transparent 70%),linear-gradient(#1d0d55,#2a0f63 60%,#3a1070);box-shadow:0 10px 40px rgba(0,0,0,.5);transform-origin:top left}
.sign::before{content:"";position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:calc(var(--u)*10) calc(var(--u)*10);pointer-events:none}
.sign::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(transparent 0 calc(var(--u)*.6),rgba(0,0,0,.14) calc(var(--u)*.6) calc(var(--u)*1));pointer-events:none}
.win{position:relative;z-index:1;height:100%;display:flex;flex-direction:column;border:calc(var(--u)*1) solid var(--c);border-radius:calc(var(--u)*2.4);background:color-mix(in srgb,var(--c) 7%,rgba(15,7,48,.55))}
.bar{display:flex;align-items:center;justify-content:space-between;height:calc(var(--u)*12);padding:0 calc(var(--u)*4);background:var(--c);color:var(--ink);font:800 calc(var(--u)*5.2) JB,monospace}
.wb{display:flex;gap:calc(var(--u)*1.6)}.wb i{display:grid;place-items:center;width:calc(var(--u)*6.4);height:calc(var(--u)*6.4);border:calc(var(--u)*.6) solid var(--ink);font:800 calc(var(--u)*4.2) JB;font-style:normal;line-height:1}
.body{flex:1;display:flex;align-items:center;gap:calc(var(--u)*12);padding:calc(var(--u)*8) calc(var(--u)*14);min-height:0}
.sign[data-pos="left"] .body{flex-direction:row-reverse}
.txt{flex:1;min-width:0}
.step{display:inline-block;font:800 calc(var(--u)*6) JB,monospace;color:var(--ink);background:var(--c);padding:calc(var(--u)*1.2) calc(var(--u)*3);border-radius:calc(var(--u)*1.4)}
h1{margin:calc(var(--u)*5) 0 calc(var(--u)*2);font-weight:900;font-size:calc(var(--u)*30);line-height:1.08;letter-spacing:-.02em;white-space:nowrap;text-shadow:calc(var(--u)*-.7) 0 #ff4fb3,calc(var(--u)*.7) 0 #c6ff3a}
.en{font:800 calc(var(--u)*9) JB,monospace;letter-spacing:.18em;background:linear-gradient(90deg,#4fe3ff,#b8a6ff 35%,#ff4fb3 65%,#c6ff3a);-webkit-background-clip:text;background-clip:text;color:transparent;white-space:nowrap}
.txt p{margin:calc(var(--u)*5) 0 0;font-weight:800;font-size:calc(var(--u)*8.5);color:var(--mute)}
.arrow{flex:none;width:calc(var(--u)*92);aspect-ratio:1;display:grid;place-items:center;border:calc(var(--u)*1) solid var(--c);border-radius:calc(var(--u)*5);background:rgba(15,7,48,.7);box-shadow:inset 0 0 0 calc(var(--u)*2.4) rgba(255,255,255,.04)}
.arrow svg{width:78%;height:78%;transform:rotate(var(--rot,0deg));transition:transform .2s}
.arrow path{fill:var(--c);stroke:var(--ink);stroke-width:4;stroke-linejoin:round;paint-order:stroke}
.sign[data-dir="none"] .arrow{display:none}
.sign[data-dir="right"]{--rot:0deg}.sign[data-dir="down-right"]{--rot:45deg}.sign[data-dir="down"]{--rot:90deg}.sign[data-dir="down-left"]{--rot:135deg}
.sign[data-dir="left"]{--rot:180deg}.sign[data-dir="up-left"]{--rot:225deg}.sign[data-dir="up"]{--rot:270deg}.sign[data-dir="up-right"]{--rot:315deg}
.foot{display:flex;align-items:center;justify-content:space-between;height:calc(var(--u)*13);padding:0 calc(var(--u)*5);border-top:calc(var(--u)*.6) solid color-mix(in srgb,var(--c) 45%,transparent);font-weight:800;font-size:calc(var(--u)*5);color:var(--mute)}
.logo{color:#fff;font-weight:900}.logo u{text-decoration:none;color:#c6ff3a;font-family:JB}
.icons{display:flex;gap:calc(var(--u)*3);align-items:center}.pix{height:calc(var(--u)*8);width:auto}
[contenteditable]:hover{outline:2px dashed rgba(255,255,255,.35);outline-offset:4px}
[contenteditable]:focus{outline:2px solid #c6ff3a;outline-offset:4px}
@media screen{.arrow svg{animation:nudge 1.2s steps(2) infinite}@keyframes nudge{50%{filter:brightness(1.25)}}}
@media screen and (max-width:1160px){.sign{zoom:var(--fit,1)}}
@media print{
 html,body{background:none}.toolbar,.ctrl{display:none!important}
 .wrap{margin:0;width:auto;max-width:none}.sign{box-shadow:none;zoom:1!important;break-after:page;-webkit-print-color-adjust:exact;print-color-adjust:exact}
 body.only .wrap:not(.printme){display:none}
 [contenteditable]{outline:none!important}
}
</style></head><body>
<div class="toolbar"><span class="t">C:\\HAEWON\\signs.exe</span>
  <small>글자는 클릭해서 바로 고칠 수 있어요 · 설정은 이 브라우저에 저장돼요</small>
  <label>용지 <select id="paper"><option value="A4">A4 가로</option><option value="A3">A3 가로</option></select></label>
  <button class="main" id="printAll">전체 인쇄 / PDF 저장</button>
</div>
${SIGNS.map(signHTML).join('')}
<script>
(function(){
  var store = { get: function(k){ try { return JSON.parse(localStorage.getItem('haewon-signs:'+k)); } catch(e){ return null; } },
                set: function(k,v){ try { localStorage.setItem('haewon-signs:'+k, JSON.stringify(v)); } catch(e){} } };
  function fit(h1){ var box = h1.parentElement; h1.style.fontSize = ''; var size = parseFloat(getComputedStyle(h1).fontSize);
    while (h1.scrollWidth > box.clientWidth && size > 8) { size -= 1; h1.style.fontSize = size + 'px'; } }
  function fitAll(){ document.querySelectorAll('.sign h1, .sign .en').forEach(fit);
    var w = document.querySelector('.wrap').clientWidth, sw = document.querySelector('.sign').offsetWidth;
    document.documentElement.style.setProperty('--fit', Math.min(1, w / sw)); }
  document.querySelectorAll('.wrap').forEach(function(wrap){
    var key = wrap.dataset.key, sign = wrap.querySelector('.sign'), saved = store.get(key) || {};
    function sync(){ wrap.querySelectorAll('[data-dir]').forEach(function(b){ if (b.tagName === 'BUTTON') b.classList.toggle('on', b.dataset.dir === sign.dataset.dir); });
      wrap.querySelectorAll('[data-pos]').forEach(function(b){ if (b.tagName === 'BUTTON') b.classList.toggle('on', b.dataset.pos === sign.dataset.pos); }); }
    function save(){ var s = { dir: sign.dataset.dir, pos: sign.dataset.pos, text: {} };
      sign.querySelectorAll('[data-f]').forEach(function(el){ s.text[el.dataset.f] = el.innerText; }); store.set(key, s); }
    if (saved.dir) sign.dataset.dir = saved.dir; if (saved.pos) sign.dataset.pos = saved.pos;
    if (saved.text) sign.querySelectorAll('[data-f]').forEach(function(el){ if (saved.text[el.dataset.f] != null) el.innerText = saved.text[el.dataset.f]; });
    var defaults = {}; sign.querySelectorAll('[data-f]').forEach(function(el){ defaults[el.dataset.f] = el.getAttribute('data-def') || el.innerText; });
    sync();
    wrap.querySelectorAll('button[data-dir]').forEach(function(b){ b.onclick = function(){ sign.dataset.dir = b.dataset.dir; sync(); save(); fitAll(); }; });
    wrap.querySelectorAll('button[data-pos]').forEach(function(b){ b.onclick = function(){ sign.dataset.pos = b.dataset.pos; sync(); save(); }; });
    wrap.querySelector('[data-print]').onclick = function(){ document.querySelectorAll('.wrap').forEach(function(w){ w.classList.toggle('printme', w === wrap); }); document.body.classList.add('only'); window.print(); };
    wrap.querySelector('[data-reset]').onclick = function(){ store.set(key, null); location.reload(); };
    sign.querySelectorAll('[data-f]').forEach(function(el){ el.addEventListener('input', function(){ save(); if (el.tagName === 'H1' || el.classList.contains('en')) fit(el); });
      el.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); el.blur(); } }); });
  });
  window.addEventListener('afterprint', function(){ document.body.classList.remove('only'); });
  document.getElementById('printAll').onclick = function(){ document.body.classList.remove('only'); window.print(); };
  var paper = document.getElementById('paper'), ps = document.getElementById('pagesize');
  function setPaper(v){ document.documentElement.style.setProperty('--u', v === 'A3' ? '1.41421mm' : '1mm'); ps.textContent = '@page{size:' + v + ' landscape;margin:0}'; store.set('paper', v); setTimeout(fitAll, 50); }
  paper.value = store.get('paper') || 'A4'; paper.onchange = function(){ setPaper(paper.value); };
  setPaper(paper.value);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fitAll);
  window.addEventListener('resize', fitAll);
})();
</script>
</body></html>`;

fs.writeFileSync(path.join(out, 'signs.html'), html);

// 미리보기 + 기본값 PDF
const { chromium } = require('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 }, deviceScaleFactor: 1 });
await page.goto('file://' + path.join(out, 'signs.html'));
await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(400);
const signs = await page.$$('.sign');
for (let i = 0; i < signs.length; i++) await signs[i].screenshot({ path: path.join(out, `sign_${i + 1}_${SIGNS[i].key}_미리보기.png`) });
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: path.join(out, 'signs_A4.pdf'), width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log('done');
