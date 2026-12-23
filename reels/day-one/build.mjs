// Day One: the 32-second intro reel for parreira.ca, rebuilt from Matt's 59-second cut.
// Same paper-doll look, tighter story: it opens on the shop question, then who Matt is, then the 90-day promise,
// and ends on a Follow click. Every card's headline is the voiceover line, so it reads with the sound off.
// Silent on purpose: Matt records the voiceover over it (script in voiceover.md) and adds music in Instagram.
// Run: node reels/day-one/build.mjs            -> out/day-one.mp4 and out/cover.jpg
//      node reels/day-one/build.mjs --frames   -> out/frames/*.png, one still per card, for checking
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordReel } from '../reel.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const FONTS = path.join(dir, '../../node_modules/@fontsource');
const out = path.join(dir, 'out');
await mkdir(out, { recursive: true });

const Y = '#FFD60A', K = '#111111', IV = '#F7F6F2', W = '#FFFDF6';
const TOTAL = 32;

const font = async (family, pkg, file, weight, style = 'normal') =>
  `@font-face{font-family:${family};src:url(data:font/woff2;base64,${(await readFile(path.join(FONTS, pkg, 'files', file))).toString('base64')}) format("woff2");font-weight:${weight};font-style:${style}}`;
const fonts = (await Promise.all([
  font('NR', 'newsreader', 'newsreader-latin-500-normal.woff2', 500),
  font('NR', 'newsreader', 'newsreader-latin-500-italic.woff2', 500, 'italic'),
  font('Inter', 'inter', 'inter-latin-700-normal.woff2', 700),
  font('Inter', 'inter', 'inter-latin-800-normal.woff2', 800),
])).join('');
const img = async (f) => `data:image/png;base64,${(await readFile(path.join(dir, 'assets', f))).toString('base64')}`;
const FACE = await img('face.png'), AVATAR = await img('avatar.png');

// Timing helpers. Scenes cut hard; things inside them pop in.
const scene = (s, e) => `animation:on .001s ${s}s both${e ? `,off .001s ${e}s forwards` : ''}`;
const pop = (t, e) => `animation:pop .5s cubic-bezier(.34,1.56,.64,1) ${t}s both${e ? `,off .001s ${e}s forwards` : ''}`;
const rise = (t, e) => `animation:rise .45s cubic-bezier(.2,.9,.3,1) ${t}s both${e ? `,off .001s ${e}s forwards` : ''}`;

// Matt as a paper doll: his cut-out face on a drawn body (blue blazer, grey tee, black trousers, brown shoes).
const body = `<svg viewBox="0 0 200 250" class="body"><g stroke="${W}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">
  <rect x="18" y="8" width="30" height="120" rx="14" fill="#8DB0D6"/><rect x="152" y="8" width="30" height="120" rx="14" fill="#8DB0D6"/>
  <circle cx="33" cy="132" r="15" fill="#E8B48F"/><circle cx="167" cy="132" r="15" fill="#E8B48F"/>
  <rect x="42" y="0" width="116" height="140" rx="10" fill="#8DB0D6"/>
  <path d="M74 0 L100 70 L126 0 Z" fill="#9A9A9A"/><path d="M74 0 L92 92 L60 40 Z M126 0 L108 92 L140 40 Z" fill="#7FA2C9"/>
  <rect x="58" y="138" width="38" height="82" fill="#1A1A1A"/><rect x="104" y="138" width="38" height="82" fill="#1A1A1A"/>
  <rect x="48" y="214" width="50" height="22" rx="9" fill="#8A5230"/><rect x="102" y="214" width="50" height="22" rx="9" fill="#8A5230"/></g></svg>`;
const doll = (w, style = '') => `<div class="doll" style="width:${w}px;${style}"><img class="dface" src="${FACE}"><div class="dbody">${body}</div></div>`;

const head = (a, b, ta, tb, end, dark) => `<div class="hd${dark ? ' dk' : ''}"><div style="${rise(ta, end)}">${a}</div><div class="it" style="${rise(tb, end)}">${b}</div></div>`;
const tag = (text, t, style = '', end) => `<div class="tag" style="${style};${pop(t, end)}">${text}</div>`;

// A generic main-street shop, drawn. Its sign flips from OPEN to CLOSED on "when they're done".
const shop = `<svg viewBox="0 0 640 560" class="shop"><g stroke="${K}" stroke-width="7" stroke-linejoin="round">
  <rect x="40" y="40" width="560" height="500" fill="#EDE6D3"/>
  <rect x="70" y="70" width="500" height="80" fill="${K}"/>
  <path d="M40 150 H600 V200 ${Array.from({ length: 8 }, (_, i) => `Q${600 - i * 70 - 35} 240 ${600 - (i + 1) * 70} 200`).join(' ')} Z" fill="${Y}"/>
  ${Array.from({ length: 4 }, (_, i) => `<rect x="${75 + i * 140}" y="150" width="70" height="50" fill="${W}" stroke="none"/>`).join('')}
  <rect x="80" y="260" width="280" height="230" fill="#CFE0EA"/><path d="M80 375 H360 M220 260 V490" fill="none"/>
  <rect x="400" y="250" width="150" height="290" fill="#6B4A33"/><circle cx="525" cy="400" r="9" fill="${Y}"/></g>
  <text x="320" y="124" text-anchor="middle" font-family="NR" font-style="italic" font-size="46" fill="${Y}">Est. 19__</text></svg>`;
const sign = `<div class="sign" style="animation:flip .5s ease-in-out 4.75s both"><div class="sf">OPEN</div><div class="sb">CLOSED</div></div>`;

const keyTag = `<svg viewBox="0 0 360 420" class="keytag"><g stroke="${W}" stroke-width="8" paint-order="stroke">
  <rect x="70" y="20" width="230" height="300" rx="34" fill="${K}"/><circle cx="185" cy="70" r="18" fill="${IV}"/>
  <text x="185" y="160" text-anchor="middle" font-family="Inter" font-weight="800" font-size="38" fill="${Y}" stroke="none">ROOM</text>
  <text x="185" y="255" text-anchor="middle" font-family="NR" font-size="110" fill="${IV}" stroke="none">101</text>
  <path d="M60 390 L200 280" stroke="${Y}" stroke-width="26" stroke-linecap="round" paint-order="normal"/>
  <circle cx="60" cy="390" r="36" fill="${Y}"/><circle cx="60" cy="390" r="12" fill="${K}"/>
  <path d="M170 304 l18 22 M150 320 l18 22" stroke="${Y}" stroke-width="16" stroke-linecap="round" paint-order="normal"/></g></svg>`;

const counter = `<svg viewBox="0 0 760 300" class="counter"><g stroke="${K}" stroke-width="7">
  <rect x="20" y="40" width="720" height="40" fill="#6B4A33"/><rect x="50" y="80" width="660" height="210" fill="${Y}"/>
  <path d="M50 150 H710" fill="none"/><path d="M560 40 a40 40 0 0 1 80 0 Z" fill="${IV}"/><rect x="590" y="0" width="20" height="18" rx="6" fill="${K}"/></g></svg>`;
const phone = `<svg viewBox="0 0 120 210" class="phone"><g stroke="${W}" stroke-width="7" paint-order="stroke">
  <rect x="10" y="10" width="100" height="190" rx="18" fill="${K}"/><circle cx="60" cy="140" r="22" fill="#E5484D"/>
  <path d="M30 70 v20 M42 62 v36 M54 56 v48 M66 64 v32 M78 58 v44 M90 68 v24" stroke="${Y}" stroke-width="6" stroke-linecap="round" paint-order="normal"/></g></svg>`;

const styled = (el, cls, style) => el.replace(`class="${cls}"`, `class="${cls}" style="${style}"`);
const cal = `<div class="cal"><div class="calh">90 days</div><div class="grid">${Array.from({ length: 90 }, (_, i) => `<i${i ? '' : ' class="d1"'}></i>`).join('')}</div></div>`;
const toggles = [['what works', 22.4], ['what flops', 23.5], ['how many of you stay', 24.7]];
const cursor = (path) => `<svg viewBox="0 0 40 56" class="cur" style="${path}"><path d="M4 4 L4 46 L15 35 L23 52 L31 48 L23 32 L38 32 Z" fill="${K}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/></svg>`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:${IV};font-family:Inter,Arial,sans-serif;color:${K}}
@keyframes on{from{visibility:hidden}to{visibility:visible}}
@keyframes off{from{visibility:visible}to{visibility:hidden}}
@keyframes show{from{opacity:0}to{opacity:1}}
@keyframes pop{0%{opacity:0;transform:var(--r,rotate(0)) scale(.4)}100%{opacity:1;transform:var(--r,rotate(0)) scale(1)}}
@keyframes rise{0%{opacity:0;transform:translateY(26px)}100%{opacity:1;transform:none}}
@keyframes flip{0%{transform:rotateY(0)}100%{transform:rotateY(180deg)}}
@keyframes sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes knob{to{transform:translateX(62px)}}
@keyframes track{to{background:${Y}}}
@keyframes click{0%,100%{transform:scale(1)}50%{transform:scale(.9)}}
@keyframes nudge{0%{transform:translateX(0)}100%{transform:translateX(9px)}}
.sc{position:absolute;inset:0;visibility:hidden;overflow:hidden}
.sc::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .1 0 0 0 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>").replace(/%2523/g, '%23')}");mix-blend-mode:multiply}
.iv{background:${IV}}.yl{background:${Y}}.ink{background:${K}}
.hd{position:absolute;left:70px;right:70px;top:290px;text-align:center;font:500 80px/1.08 NR,Georgia,serif;letter-spacing:-.01em}
.hd .it{font-style:italic;font-size:96px;margin-top:6px}
.hd.dk{color:${IV}}.hd.dk .it{color:${Y}}
.tag{position:absolute;font:700 44px/1 Inter;background:${Y};color:${K};padding:16px 24px 18px;box-shadow:0 10px 0 rgba(0,0,0,.12);white-space:nowrap}
.tag.k{background:${K};color:${IV}}.tag.w{background:${W}}
.doll{position:absolute;filter:drop-shadow(0 18px 22px rgba(0,0,0,.18))}
.dface{position:relative;z-index:2;width:100%;display:block}
.dbody{width:64%;margin:-9% auto 0}.body{width:100%;display:block}
.face{position:absolute;filter:drop-shadow(0 22px 28px rgba(0,0,0,.2))}
.shop{position:absolute;left:150px;top:640px;width:780px;filter:drop-shadow(0 24px 30px rgba(0,0,0,.18))}
.sign{position:absolute;left:668px;top:1010px;width:170px;height:70px;transform-style:preserve-3d;perspective:600px}
.sign div{position:absolute;inset:0;display:grid;place-items:center;font:800 34px/1 Inter;letter-spacing:.02em;backface-visibility:hidden;border:6px solid ${K}}
.sf{background:${Y}}.sb{background:${IV};transform:rotateY(180deg)}
.sign::before{content:"";position:absolute;left:30px;right:30px;top:-40px;height:40px;border:5px solid ${K};border-bottom:0;border-radius:40px 40px 0 0}
.keytag{position:absolute;left:310px;top:640px;width:460px;transform-origin:50% 5%}
.counter{position:absolute;left:160px;top:1050px;width:760px}
.phone{position:absolute;left:770px;top:760px;width:150px;--r:rotate(10deg)}
.moon{position:absolute;right:150px;top:640px;width:150px;height:150px;border-radius:50%;box-shadow:-34px 18px 0 0 ${Y}}
.avatar{position:absolute;left:250px;top:620px;width:580px;filter:drop-shadow(0 22px 28px rgba(0,0,0,.2))}
.cal{position:absolute;left:250px;top:560px;width:580px;background:${W};box-shadow:0 18px 30px rgba(0,0,0,.14);--r:rotate(-2deg)}
.calh{background:${K};color:${IV};font:800 40px/1 Inter;padding:20px;text-align:center}
.grid{display:grid;grid-template-columns:repeat(15,1fr);gap:14px;padding:26px}
.grid i{display:block;aspect-ratio:1;border-radius:50%;background:#D9D4C6}.grid i.d1{background:#E5484D;box-shadow:0 0 0 6px rgba(229,72,77,.25)}
.tg{position:absolute;left:150px;right:150px;height:118px;background:${W};display:flex;align-items:center;justify-content:space-between;padding:0 36px;font:700 50px/1 Inter;box-shadow:0 10px 24px rgba(0,0,0,.1)}
.sw{width:140px;height:76px;border-radius:40px;background:#CFCAC0;position:relative;border:5px solid ${K}}
.sw b{position:absolute;left:6px;top:6px;width:54px;height:54px;border-radius:50%;background:${W};border:5px solid ${K}}
.cur{position:absolute;width:64px;z-index:9}
.card{position:absolute;left:170px;right:170px;top:600px;background:${W};padding:40px 44px;box-shadow:0 18px 30px rgba(0,0,0,.14);display:flex;gap:36px;align-items:center}
.card img{width:150px}.card .h{font:800 50px/1 Inter}.card .n{font:800 92px/1 Inter;margin-top:14px}.card .l{font:700 34px/1 Inter;color:#6E6A60;margin-top:6px}
.bar{position:absolute;left:170px;right:170px;top:980px;height:46px;border:6px solid ${K};border-radius:30px;background:${W}}
.bar img{position:absolute;left:-30px;top:-96px;width:100px}
.bar .lo,.bar .hi{position:absolute;top:56px;font:700 34px/1 Inter}.bar .lo{left:0}.bar .hi{right:0}
.fbtn{position:absolute;left:350px;width:380px;top:1230px;height:120px;border-radius:60px;background:${K};color:${IV};display:grid;place-items:center;font:800 54px/1 Inter}
.fbtn.done{background:${IV};color:${K};border:6px solid ${K}}
</style></head><body>

<section class="sc iv" style="${scene(0, 6.1)}">
  ${head('Every shop on your street', 'has a story.', 0.1, 1.0, 3.5)}
  ${head('And who takes over', 'when they’re done?', 3.5, 4.3)}
  ${styled(shop, 'shop', pop(0.02))}${sign}
  ${tag('Who started it?', 2.1, 'left:120px;top:1310px;--r:rotate(-4deg)', 3.5)}
  ${tag('Who takes over?', 4.9, 'right:150px;top:1310px;--r:rotate(3deg)')}
</section>

<section class="sc yl" style="${scene(6.1, 8.7)}">
  ${head('I’m Matt.', 'Dad of two.', 6.15, 6.8)}
  <img class="face" src="${FACE}" style="left:300px;top:610px;width:480px;${pop(6.15)}">
  ${tag('Barrie, Ontario', 7.3, 'left:340px;top:1300px;background:' + K + ';color:' + IV + ';--r:rotate(-3deg)')}
</section>

<section class="sc iv" style="${scene(8.7, 11)}">
  ${head('I used to work in hotels', 'across Canada.', 8.75, 9.5)}
  ${styled(keyTag, 'keytag', 'animation:pop .5s cubic-bezier(.34,1.56,.64,1) 8.75s both,sway 2.4s ease-in-out 9.3s infinite')}
</section>

<section class="sc iv" style="${scene(11, 12.8)}">
  ${head('I’ve started', 'two businesses.', 11.02, 11.5)}
  ${doll(330, `left:170px;top:600px;${pop(11.05)}`)}${doll(330, `left:580px;top:620px;--r:rotate(3deg);${pop(11.35)}`)}
</section>

<section class="sc ink" style="${scene(12.8, 16.6)}">
  ${head('I work full time.', 'My studio?', 12.85, 13.7, null, true)}
  <div class="moon" style="${pop(13)}"></div>
  ${doll(340, `left:370px;top:640px;${pop(12.85)}`)}
  ${tag('My basement, after bedtime.', 14.7, 'left:200px;top:1330px;--r:rotate(-2deg)')}
</section>

<section class="sc iv" style="${scene(16.6, 19.2)}">
  ${head('So I’m asking the people', 'behind the counter.', 16.65, 17.4)}
  <img class="face" src="${FACE}" style="left:330px;top:640px;width:420px;${rise(16.65)}">
  ${counter}
  ${styled(phone, 'phone', pop(18))}
</section>

<section class="sc yl" style="${scene(19.2, 20.9)}">
  ${head('One story', 'a week.', 19.22, 19.6)}
  <img class="avatar" src="${AVATAR}" style="${pop(19.25)}">
  ${tag('parreira.ca', 19.95, 'left:420px;top:1260px;background:' + K + ';color:' + IV + ';--r:rotate(-2deg)')}
</section>

<section class="sc iv" style="${scene(20.9, 26)}">
  ${head('For 90 days,', 'I’ll show you', 20.95, 21.5)}
  ${styled(cal, 'cal', pop(20.95))}
  ${toggles.map(([t, at], i) => `<div class="tg" style="top:${1000 + i * 150}px;${rise(21.9 + i * 0.12)}">${t}<div class="sw" style="animation:track .2s ${at}s both"><b style="animation:knob .25s cubic-bezier(.3,1.4,.6,1) ${at}s both"></b></div></div>`).join('')}
  ${cursor(`left:900px;top:1500px;animation:c1 3.2s ease-in-out 21.9s both,show .001s 21.9s both`)}
  <style>@keyframes c1{0%{left:900px;top:1500px}12%{left:810px;top:1060px}40%{left:810px;top:1060px}48%{left:810px;top:1210px}74%{left:810px;top:1210px}84%{left:810px;top:1360px}100%{left:810px;top:1360px}}</style>
</section>

<section class="sc iv" style="${scene(26)}">
  ${head('You’re here', 'on day one.', 26.05, 26.6, 27.8)}
  ${head('Know an owner<br>I should ask?', 'Send them my way.', 27.8, 28.5)}
  <div class="card" style="${pop(26.05)}"><img src="${AVATAR}"><div><div class="h">@parreira.ca</div>
    <div style="position:relative;height:134px;margin-top:14px"><div style="position:absolute;${scene(0, 30.45)}"><div class="n" style="margin:0">0</div><div class="l">followers</div></div><div style="position:absolute;${pop(30.45)}"><div class="n" style="margin:0">1</div><div class="l">follower</div></div></div></div></div>
  <div class="bar" style="${rise(26.3)}"><img src="${FACE}" style="animation:nudge .3s ease-out 30.45s both"><span class="lo">0</span><span class="hi">1,000</span></div>
  <div class="fbtn" style="${pop(29, 30.45)}">Follow</div>
  <div class="fbtn done" style="${pop(30.45)}">Following</div>
  ${cursor(`left:930px;top:1560px;animation:c2 1.2s ease-in-out 29.3s both,show .001s 29.3s both`)}
  <style>@keyframes c2{0%{left:930px;top:1560px}80%{left:560px;top:1300px}90%{left:560px;top:1300px;transform:scale(.85)}100%{left:560px;top:1300px;transform:scale(1)}}</style>
</section>
</body></html>`;

const browser = await chromium.launch();
try {
  await writeFile(path.join(out, 'day-one.html'), html);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const still = async (t, file) => {
    await page.evaluate((ms) => document.getAnimations().forEach((a) => (a.currentTime = ms)), t * 1000);
    await page.screenshot({ path: file, type: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') ? { quality: 92 } : {}) });
  };
  // Cover: the shop with the question, the frame most likely to make a stranger stop.
  await still(5.8, path.join(out, 'cover.jpg'));
  if (process.argv.includes('--frames')) {
    await mkdir(path.join(out, 'frames'), { recursive: true });
    for (const t of [3.3, 5.8, 8.4, 10.8, 12.6, 16.3, 18.9, 20.7, 25.5, 27.6, 31.5]) await still(t, path.join(out, 'frames', `${String(t).padStart(4, '0')}.png`));
  }
  await page.close();
  if (!process.argv.includes('--frames')) {
    await recordReel(browser, html, path.join(out, 'day-one.mp4'), { seconds: TOTAL, fps: 30 });
    console.log('wrote', path.join(out, 'day-one.mp4'));
  }
} finally {
  await browser.close();
}
