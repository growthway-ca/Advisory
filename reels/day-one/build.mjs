// Day One: the 30-second intro reel for parreira.ca.
// Structure (Matt's): the challenge first (0 followers, 90 days, can I get to 1,000?), then who he is, then the question
// that drives the show, then the promise, then "you're here on day one". Something moves every half second or so:
// props drop, slide and bounce in, the camera punches in, and each movement has its own sound effect (sfx/, made with
// ElevenLabs sound generation). No voice and no music: Matt adds the voiceover and music in Instagram (voiceover.md).
// Run: node reels/day-one/build.mjs            -> out/day-one.mp4 (with effects), out/cover.jpg
//      node reels/day-one/build.mjs --frames   -> out/frames/*.png stills for checking, no video
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { recordReel } from '../reel.mjs';

const run = promisify(execFile);
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url));
const FONTS = path.join(dir, '../../node_modules/@fontsource');
const out = path.join(dir, 'out');
await mkdir(out, { recursive: true });

const Y = '#FFD60A', K = '#111111', IV = '#F7F6F2', W = '#FFFDF6', WOOD = '#6B4A33';
const TOTAL = 30;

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

// ---- Timing. Every movement is an animation with a start time; passing a sound name also books that effect. ----
const sounds = [];
const S = (t, name, vol = 1) => { if (name) sounds.push({ t, name, vol }); };
const EASE = { pop: 'cubic-bezier(.34,1.56,.64,1)', slam: 'cubic-bezier(.6,0,.9,.5)', drop: 'cubic-bezier(.3,1.35,.6,1)', out: 'cubic-bezier(.2,.9,.3,1)', in: 'cubic-bezier(.5,0,.9,.4)', boing: 'cubic-bezier(.3,1.7,.5,1)' };
const DUR = { pop: .5, slam: .22, drop: .6, fromL: .45, fromR: .45, rise: .45, flyUp: .4, tip: .35, squash: .35, toEnd: .35, back: .5, nudge: .3, hide: .001, show: .001 };
const ES = { pop: 'pop', slam: 'slam', drop: 'drop', fromL: 'out', fromR: 'out', rise: 'out', flyUp: 'in', tip: 'in', squash: 'out', toEnd: 'in', back: 'boing', nudge: 'out', hide: 'linear', show: 'linear' };
// a(['pop', 1.2, 'pop'], ['hide', 3]) -> "animation:pop .5s ... 1.2s both, hide .001s 3s forwards"
const a = (...steps) => 'animation:' + steps.map(([k, t, snd, vol], i) => {
  S(t, snd, vol);
  const e = EASE[ES[k]] ?? ES[k];
  return `${k} ${DUR[k]}s ${e} ${t}s ${i === 0 && k !== 'hide' ? 'both' : 'forwards'}`;
}).join(',');
const scene = (s, e) => `animation:on .001s ${s}s both${e ? `,off .001s ${e}s forwards` : ''}`;

// Camera: punch-ins (scale about a point) and shakes. Each punch gets its own keyframes, from the previous scale.
const camKeys = [];
let camN = 0;
const cam = (origin, moves, shakes = [], soundsFor = {}) => {
  let prev = 1;
  const anims = moves.map(([t, s, snd]) => {
    const n = `cam${camN++}`;
    camKeys.push(`@keyframes ${n}{from{transform:scale(${prev})}to{transform:scale(${s})}}`);
    prev = s; S(t, snd);
    return `${n} .3s cubic-bezier(.2,.9,.3,1) ${t}s ${moves.indexOf(moves.find((m) => m[0] === t)) === 0 ? 'both' : 'forwards'}`;
  });
  shakes.forEach(([t, snd]) => S(t, snd));
  return [`<div class="cam" style="transform-origin:${origin};${anims.length ? `animation:${anims.join(',')}` : ''}"><div class="shk" style="${shakes.length ? `animation:${shakes.map(([t]) => `shake .3s linear ${t}s`).join(',')}` : ''}">`, '</div></div>'];
};

// ---- Pieces ----
const body = `<svg viewBox="0 0 200 250" class="body"><g stroke="${W}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">
  <rect x="18" y="8" width="30" height="120" rx="14" fill="#8DB0D6"/><rect x="152" y="8" width="30" height="120" rx="14" fill="#8DB0D6"/>
  <circle cx="33" cy="132" r="15" fill="#E8B48F"/><circle cx="167" cy="132" r="15" fill="#E8B48F"/>
  <rect x="42" y="0" width="116" height="140" rx="10" fill="#8DB0D6"/>
  <path d="M74 0 L100 70 L126 0 Z" fill="#9A9A9A"/><path d="M74 0 L92 92 L60 40 Z M126 0 L108 92 L140 40 Z" fill="#7FA2C9"/>
  <rect x="58" y="138" width="38" height="82" fill="#1A1A1A"/><rect x="104" y="138" width="38" height="82" fill="#1A1A1A"/>
  <rect x="48" y="214" width="50" height="22" rx="9" fill="#8A5230"/><rect x="102" y="214" width="50" height="22" rx="9" fill="#8A5230"/></g></svg>`;
// Matt as a paper doll. The outer box takes the entrance; the inner one idles (a slow bob) so he never freezes.
const doll = (w, style, enter, idle = 'bob 1.6s ease-in-out infinite') =>
  `<div class="doll" style="width:${w}px;${style};${enter}"><div style="animation:${idle};transform-origin:50% 100%"><img class="dface" src="${FACE}"><div class="dbody">${body}</div></div></div>`;
const face = (w, style, enter) => `<img class="face" src="${FACE}" style="width:${w}px;${style};${enter}">`;
const head = (l1, l2, t1, t2, end, cls = '') =>
  `<div class="hd ${cls}"><div style="${a(['rise', t1, t1 > 0.05 ? 'whoosh' : null, .35], ...(end ? [['hide', end]] : []))}">${l1}</div>${l2 ? `<div class="it" style="${a(['rise', t2], ...(end ? [['hide', end]] : []))}">${l2}</div>` : ''}</div>`;
const tag = (text, style, enter) => `<div class="tag" style="${style};${enter}">${text}</div>`;

const leaf = (fill) => `<svg viewBox="0 0 100 100" class="leaf"><path d="M50 0 58 18 68 12 64 36 80 26 84 34 100 30 92 48 98 52 74 70 78 80 54 76 54 100 46 100 46 76 22 80 26 70 2 52 8 48 0 30 16 34 20 26 36 36 32 12 42 18Z" fill="${fill}" stroke="${W}" stroke-width="5" paint-order="stroke"/></svg>`;
const block = (letter, fill, ink) => `<svg viewBox="0 0 120 120" class="block"><rect x="6" y="6" width="108" height="108" rx="14" fill="${fill}" stroke="${K}" stroke-width="7"/><text x="60" y="84" text-anchor="middle" font-family="NR" font-size="74" fill="${ink}">${letter}</text></svg>`;
const mug = `<svg viewBox="0 0 160 190" class="mug"><g fill="none" stroke="${K}" stroke-width="6" stroke-linecap="round"><path d="M50 40 q-10 -15 0 -30 M80 40 q-10 -15 0 -30" class="steam"/></g>
  <path d="M20 60 H120 V160 q0 22 -22 22 H42 q-22 0 -22 -22 Z" fill="${W}" stroke="${K}" stroke-width="7"/><path d="M120 85 q32 0 32 30 q0 30 -32 30" fill="none" stroke="${K}" stroke-width="7"/><rect x="40" y="100" width="60" height="26" fill="${Y}"/></svg>`;
const keyTag = `<svg viewBox="0 0 360 520" class="keytag"><path d="M185 0 V90" stroke="${K}" stroke-width="5"/><g stroke="${W}" stroke-width="8" paint-order="stroke">
  <rect x="70" y="90" width="230" height="300" rx="34" fill="${K}"/><circle cx="185" cy="140" r="18" fill="${Y}"/>
  <text x="185" y="230" text-anchor="middle" font-family="Inter" font-weight="800" font-size="38" fill="${Y}" stroke="none">ROOM</text>
  <text x="185" y="325" text-anchor="middle" font-family="NR" font-size="110" fill="${IV}" stroke="none">101</text>
  <path d="M60 470 L200 360" stroke="${K}" stroke-width="26" stroke-linecap="round" paint-order="normal"/><circle cx="60" cy="470" r="36" fill="${K}"/><circle cx="60" cy="470" r="12" fill="${Y}"/></g></svg>`;
const moon = `<div class="moon"></div>`;
const tripod = `<svg viewBox="0 0 160 330" class="tripod"><g stroke="${W}" stroke-width="7" paint-order="stroke" stroke-linecap="round">
  <path d="M80 190 L30 320 M80 190 L130 320 M80 190 V320" stroke="#BDB8AE" stroke-width="9"/><rect x="25" y="10" width="110" height="190" rx="18" fill="#2A2A2A"/>
  <circle cx="80" cy="60" r="16" fill="#E5484D"/><rect x="45" y="100" width="70" height="70" rx="8" fill="${IV}" opacity=".25"/></g></svg>`;
const bang = `<svg viewBox="0 0 120 120" class="bang"><g fill="${Y}" stroke="${K}" stroke-width="5"><path d="M30 10 L48 70 L60 66 Z"/><path d="M70 4 L74 66 L86 66 Z"/><path d="M110 22 L84 72 L95 78 Z"/></g></svg>`;
const sweat = `<svg viewBox="0 0 60 90" class="sweat"><path d="M30 4 C30 4 6 44 6 60 a24 24 0 0 0 48 0 C54 44 30 4 30 4Z" fill="#8FD3F4" stroke="${K}" stroke-width="5"/></svg>`;
const star = (style, t) => `<svg viewBox="0 0 100 100" class="star" style="${style};${a(['pop', t], ['hide', t + .7])}"><path d="M50 0 Q56 44 100 50 Q56 56 50 100 Q44 56 0 50 Q44 44 50 0Z" fill="${Y}" stroke="${K}" stroke-width="5"/></svg>`;

// A generic main-street shop. kind is a shop type, never a business name.
const shop = (kind, awn, w = 420, signAnim = '') => `<div class="shopw" style="width:${w}px"><svg viewBox="0 0 640 560" class="shop"><g stroke="${K}" stroke-width="7" stroke-linejoin="round">
  <rect x="40" y="40" width="560" height="500" fill="#EDE6D3"/><rect x="70" y="70" width="500" height="80" fill="${K}"/>
  <path d="M40 150 H600 V200 ${Array.from({ length: 8 }, (_, i) => `Q${600 - i * 70 - 35} 240 ${600 - (i + 1) * 70} 200`).join(' ')} Z" fill="${awn}"/>
  ${Array.from({ length: 4 }, (_, i) => `<rect x="${75 + i * 140}" y="150" width="70" height="50" fill="${W}" stroke="none"/>`).join('')}
  <rect x="80" y="260" width="280" height="230" fill="#CFE0EA"/><path d="M80 375 H360 M220 260 V490" fill="none"/>
  <rect x="400" y="250" width="150" height="290" fill="${WOOD}"/><circle cx="525" cy="400" r="9" fill="${Y}"/></g>
  <text x="320" y="126" text-anchor="middle" font-family="Inter" font-weight="800" font-size="44" letter-spacing="4" fill="${Y}">${kind}</text></svg>
  <div class="sign" style="${signAnim}"><div class="sf">OPEN</div><div class="sb">CLOSED</div></div></div>`;

const cursor = (anim) => `<svg viewBox="0 0 40 56" class="cur" style="${anim}"><path d="M4 4 L4 46 L15 35 L23 52 L31 48 L23 32 L38 32 Z" fill="${K}" stroke="${W}" stroke-width="4" stroke-linejoin="round"/></svg>`;
const digits = (t) => `<div class="roll"><div style="animation:roll .7s cubic-bezier(.2,.9,.3,1) ${t}s both">${[...'1234567890'].map((d) => `<b>${d}</b>`).join('')}</div></div>`;
const card = (enter, countHtml, label) => `<div class="card" style="${enter}"><img src="${AVATAR}"><div><div class="h">@parreira.ca</div><div class="cnt">${countHtml}</div><div class="l">${label}</div></div></div>`;
const bar = (enter, faceAnim, extra = '') => `<div class="bar" style="${enter}"><div class="fill" style="${extra}"></div><img src="${FACE}" style="${faceAnim}"><span class="lo">0</span><span class="hi">1,000</span></div>`;

// ---- Scenes ----
const scenes = [];

// 0–4s: the challenge. Card slams in, counter rolls to 0, tape drops, bar slides in, Matt hops on.
// "Can I get to 1,000?" Camera punches in, he races to the end... and snaps back. Sweat.
{
  S(0.55, 'tick', .5); S(0.3, 'tick', .4);
  const [o, c] = cam('540px 1000px', [[2.0, 1.22, 'whoosh']], [[0.02], [0.52], [3.1]]);
  scenes.push(`<section class="sc yl" style="${scene(0, 4)}">${o}
    ${head('0 followers.', '90 days.', 0.02, 0.5, 2.0)}
    ${head('Can I get to', '1,000?', 2.0, 2.4)}
    ${card(a(['slam', 0, 'slam']), digits(0.05), 'followers')}
    ${tag('90 days', 'left:640px;top:560px;--r:rotate(8deg);font-size:52px', a(['drop', 0.5, 'thud']))}
    ${bar(a(['fromL', 0.9, 'whoosh', .7]), `${a(['pop', 1.3, 'pop'], ['toEnd', 2.5, 'whoosh'], ['back', 3.1, 'boing'])}`, `animation:grow .35s cubic-bezier(.5,0,.9,.4) 2.5s both,shrink .5s cubic-bezier(.3,1.7,.5,1) 3.1s forwards`)}
    ${tag('1,000!', 'left:760px;top:1110px;--r:rotate(-6deg)', a(['pop', 2.85, null], ['hide', 3.1]))}
    <div style="position:absolute;left:150px;top:860px;${a(['pop', 3.4, 'pop'])}">${sweat}</div>
    ${tag('Hmm.', 'left:200px;top:1150px;background:' + K + ';color:' + IV + ';--r:rotate(-4deg)', a(['pop', 3.55]))}
  ${c}</section>`);
}

// 4–6s: I'm Matt. Dad of two. Face slams in, two toy blocks drop, a coffee mug slides in.
{
  const [o, c] = cam('540px 900px', [[5.4, 1.08]], [[4.0]]);
  scenes.push(`<section class="sc iv" style="${scene(4, 6)}">${o}
    ${head('I’m Matt.', 'Dad of two.', 4.02, 4.45)}
    ${face(460, 'left:310px;top:600px', a(['slam', 4.0, 'slam']))}
    <div style="position:absolute;left:150px;top:1120px;--r:rotate(-12deg);${a(['drop', 4.6, 'thud'])}">${block('A', Y, K)}</div>
    <div style="position:absolute;left:300px;top:1160px;--r:rotate(9deg);${a(['drop', 4.95, 'thud'])}">${block('B', K, Y)}</div>
    <div style="position:absolute;left:720px;top:1060px;${a(['fromR', 5.35, 'whoosh', .6])}">${mug}</div>
    ${tag('Coffee: essential', 'left:640px;top:1290px;font-size:36px;background:' + K + ';color:' + IV + ';--r:rotate(-3deg)', a(['pop', 5.6, 'pop', .7]))}
  ${c}</section>`);
}

// 6–9s: hotels across Canada (key drops on its string, leaves stamp in), then two businesses (two of him slide in and bump).
{
  const [o, c] = cam('540px 1000px', [], [[8.6]]);
  scenes.push(`<section class="sc yl" style="${scene(6, 9)}">${o}
    ${head('I’ve worked in hotels', 'across Canada', 6.02, 6.5, 7.8)}
    ${head('and started', 'two businesses.', 7.8, 8.15)}
    <div style="position:absolute;left:330px;top:520px;width:420px;${a(['drop', 6.0, 'whoosh'], ['flyUp', 7.8, 'whoosh'])}"><div style="animation:sway 1.6s ease-in-out 6.6s infinite;transform-origin:50% 0">${keyTag}</div></div>
    ${[[160, 760, -14, 6.8], [800, 700, 12, 7.1], [740, 1180, -6, 7.4]].map(([x, y, r, t]) => `<div style="position:absolute;left:${x}px;top:${y}px;--r:rotate(${r}deg);${a(['slam', t, 'stamp', .8], ['hide', 7.8])}">${leaf(K)}</div>`).join('')}
    ${doll(300, 'left:160px;top:660px', a(['fromL', 7.95, 'pop']))}
    ${doll(300, 'left:620px;top:680px', a(['fromR', 8.2, 'pop']), 'bob 1.6s ease-in-out .4s infinite')}
  ${c}</section>`);
}

// 9–12s: full-time job, videos in the basement after bedtime. Moon drops, phone on a tripod rolls in... and tips over.
{
  const [o, c] = cam('620px 1000px', [[11.0, 1.12]], [[11.0]]);
  scenes.push(`<section class="sc ink" style="${scene(9, 12)}">${o}
    ${head('Now I work full time', 'and film after bedtime.', 9.02, 9.6, null, 'dk')}
    ${doll(320, 'left:220px;top:660px', a(['pop', 9.0, 'pop']))}
    <div style="position:absolute;right:140px;top:600px;${a(['drop', 9.4, 'whoosh', .6])}">${moon}</div>
    <div style="position:absolute;left:640px;top:900px;transform-origin:20% 100%;${a(['fromR', 9.9, 'pop'], ['tip', 11.0, 'clatter'])}">${tripod}</div>
    ${tag('Studio: my basement.', 'left:170px;top:1330px;--r:rotate(-2deg)', a(['slam', 10.4, 'slam', .8]))}
    <div style="position:absolute;left:470px;top:600px;${a(['pop', 11.2, 'pop'])}">${bang}</div>
  ${c}</section>`);
}

// 12–16s: the businesses we walk past every day. A street of shops scrolls by; he walks, turning to look at each one.
{
  const kinds = [['HARDWARE', Y], ['BAKERY', K], ['BARBER', Y], ['DINER', K], ['FLOWERS', Y], ['BOOKS', K]];
  kinds.forEach((_, i) => S(12.5 + i * 0.6, 'tick', .5));
  const [o, c] = cam('540px 1100px', [[12.0, 1], [14.8, 1.06]]);
  scenes.push(`<section class="sc iv" style="${scene(12, 16)}">${o}
    ${head('I’ve always wondered about', 'the businesses we walk past.', 12.02, 12.7, null, 'sm')}
    <div class="street" style="animation:scroll 4s linear 12s both">${kinds.map(([k, awn]) => shop(k, awn, 520)).join('')}</div>
    <div class="ground"></div>
    ${doll(240, 'left:150px;top:585px;z-index:4', a(['fromL', 12.05, 'whoosh', .6]), 'walk .3s ease-in-out infinite')}
  ${c}</section>`);
}

// 16–19s: three questions, one at a time, each slammed onto one shop. Its sign flips to CLOSED on "buys", back to OPEN on "alive".
{
  const [o, c] = cam('540px 1000px', [[16.0, 1.0], [16.9, 1.1], [17.9, 1.2]], [[16.25], [17.0], [18.0]]);
  S(18.05, 'ding');
  scenes.push(`<section class="sc yl" style="${scene(16, 19)}">${o}
    <div class="hd q"><div style="${a(['slam', 16.2, 'slam'])}">Who started them?</div><div style="${a(['slam', 17.0, 'slam'])}">Who buys them?</div><div class="it" style="${a(['slam', 18.0, 'slam'])}">Who keeps them alive?</div></div>
    <div style="position:absolute;left:180px;top:720px;${a(['pop', 16.0, 'pop'])}">${shop('MAIN ST.', K, 720, 'animation:flipA .4s ease-in-out 17.05s both,flipB .4s ease-in-out 18.05s forwards')}</div>
  ${c}</section>`);
}

// 19–22s: So I started Parreira.ca. The avatar stamps down, stars burst.
{
  const [o, c] = cam('540px 900px', [[19.6, 1.06]], [[19.62]]);
  S(20.1, 'sparkle', .7);
  scenes.push(`<section class="sc ink" style="${scene(19, 22)}">${o}
    ${head('So I started', 'Parreira.ca.', 19.02, 19.45, null, 'dk')}
    <img class="avatar" src="${AVATAR}" style="--r:rotate(-4deg);${a(['slam', 19.6, 'stamp'])}">
    ${star('left:180px;top:640px;width:110px', 20.1)}${star('left:820px;top:760px;width:80px', 20.25)}${star('left:240px;top:1180px;width:70px', 20.4)}${star('left:780px;top:1200px;width:120px', 20.55)}
    ${tag('Building, buying and keeping', 'left:230px;top:1330px', a(['rise', 20.8]))}
    ${tag('Canadian businesses.', 'left:300px;top:1410px', a(['rise', 21.0]))}
  ${c}</section>`);
}

// 22–26s: one story a week, everything I learn. Calendar pops, week circles tick, a cursor flips three switches.
{
  const toggles = [['what works', 23.7], ['what flops', 24.4], ['what I learn', 25.1]];
  toggles.forEach(([, t]) => { S(t - 0.05, 'click', .6); S(t, 'switch'); });
  S(22.6, 'tick'); S(23.0, 'tick');
  const [o, c] = cam('540px 1100px', [[25.1, 1.05]]);
  scenes.push(`<section class="sc iv" style="${scene(22, 26)}">${o}
    ${head('One story a week.', 'Everything I learn.', 22.02, 22.6)}
    <div class="cal" style="--r:rotate(-2deg);${a(['drop', 22.0, 'thud'])}"><div class="calh">90 days</div><div class="grid">${Array.from({ length: 90 }, (_, i) => `<i${i === 0 || i === 7 ? ` class="wk" style="${a(['pop', i ? 23.0 : 22.6])}"` : ''}></i>`).join('')}</div></div>
    ${toggles.map(([t, at], i) => `<div class="tg" style="top:${1000 + i * 150}px;${a(['fromR', 23.2 + i * .1, i ? null : 'whoosh', .5])}">${t}<div class="sw" style="animation:track .2s ${at}s both"><b style="animation:knob .25s cubic-bezier(.3,1.4,.6,1) ${at}s both"></b></div></div>`).join('')}
    ${cursor(`animation:c1 2s ease-in-out 23.3s both,show .001s 23.3s both`)}
    <style>@keyframes c1{0%{left:960px;top:1560px}20%{left:810px;top:1060px}52%{left:810px;top:1060px}60%{left:810px;top:1210px}87%{left:810px;top:1210px}95%,100%{left:810px;top:1360px}}</style>
  ${c}</section>`);
}

// 26–30s: You're here on day one. Card slams, Follow appears, cursor clicks it: 0 -> 1 follower, he inches forward.
{
  const [o, c] = cam('540px 1000px', [[28.5, 1.05]], [[28.5]]);
  S(28.45, 'click'); S(28.55, 'pop'); S(28.9, 'sparkle', .6);
  scenes.push(`<section class="sc iv" style="${scene(26)}">${o}
    ${head('You’re here on day one.', 'Let’s see where this goes.', 26.02, 26.9)}
    ${card(a(['slam', 26.1, 'slam']), `<b style="${a(['show', 26.1], ['hide', 28.55])}">0</b><b style="${a(['pop', 28.55])}">1</b>`, `<span style="${a(['show', 26.1], ['hide', 28.55])}">followers</span><span style="${a(['show', 28.55])}">follower</span>`)}
    ${bar(a(['fromL', 26.5, 'whoosh', .6]), a(['pop', 26.8, 'pop', .6], ['nudge', 28.6, 'tick']))}
    <div class="fbtn" style="${a(['pop', 27.4, 'pop'], ['hide', 28.55])}">Follow</div>
    <div class="fbtn done" style="${a(['pop', 28.55])}">Following</div>
    ${star('left:760px;top:1160px;width:80px', 28.9)}${star('left:250px;top:1210px;width:60px', 29.0)}
    ${cursor(`animation:c2 1s ease-in-out 27.6s both,show .001s 27.6s both`)}
    <style>@keyframes c2{0%{left:960px;top:1600px}80%{left:560px;top:1300px}90%{left:560px;top:1300px;transform:scale(.85)}100%{left:560px;top:1300px;transform:scale(1)}}</style>
  ${c}</section>`);
}

const noise = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .1 0 0 0 0'/></filter><rect width='300' height='300' filter='url(%23n)'/></svg>").replace(/%2523/g, '%23')}")`;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:${IV};font-family:Inter,Arial,sans-serif;color:${K}}
@keyframes on{from{visibility:hidden}to{visibility:visible}}@keyframes off{from{visibility:visible}to{visibility:hidden}}
@keyframes show{from{opacity:0}to{opacity:1}}@keyframes hide{from{opacity:1}to{opacity:0}}
@keyframes pop{0%{opacity:0;transform:var(--r,rotate(0)) scale(.3)}100%{opacity:1;transform:var(--r,rotate(0)) scale(1)}}
@keyframes slam{0%{opacity:0;transform:var(--r,rotate(0)) scale(1.9)}60%{opacity:1}100%{opacity:1;transform:var(--r,rotate(0)) scale(1)}}
@keyframes drop{0%{opacity:1;transform:translateY(-1500px) rotate(-30deg)}100%{opacity:1;transform:var(--r,rotate(0))}}
@keyframes fromL{0%{opacity:1;transform:translateX(-1200px) rotate(-10deg)}100%{opacity:1;transform:var(--r,rotate(0))}}
@keyframes fromR{0%{opacity:1;transform:translateX(1200px) rotate(10deg)}100%{opacity:1;transform:var(--r,rotate(0))}}
@keyframes rise{0%{opacity:0;transform:translateY(30px)}100%{opacity:1;transform:none}}
@keyframes flyUp{to{transform:translateY(-1600px) rotate(25deg)}}
@keyframes tip{from{transform:rotate(0)}to{transform:rotate(78deg) translateY(10px)}}
@keyframes toEnd{from{transform:translateX(0)}to{transform:translateX(640px)}}
@keyframes back{from{transform:translateX(640px)}to{transform:translateX(0)}}
@keyframes grow{from{width:0}to{width:100%}}@keyframes shrink{from{width:100%}to{width:0}}
@keyframes nudge{from{transform:translateX(0)}to{transform:translateX(14px)}}
@keyframes shake{0%,100%{transform:none}20%{transform:translate(-14px,6px)}40%{transform:translate(12px,-8px)}60%{transform:translate(-8px,4px)}80%{transform:translate(6px,-3px)}}
@keyframes bob{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg) translateY(-6px)}}
@keyframes walk{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-16px) rotate(3deg)}}
@keyframes sway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes scroll{from{transform:translateX(60px)}to{transform:translateX(-2300px)}}
@keyframes roll{from{transform:translateY(0)}to{transform:translateY(-864px)}}
@keyframes flipA{from{transform:rotateY(0)}to{transform:rotateY(180deg)}}@keyframes flipB{from{transform:rotateY(180deg)}to{transform:rotateY(360deg)}}
@keyframes knob{to{transform:translateX(62px)}}@keyframes track{to{background:${Y}}}
@keyframes steam{0%,100%{transform:translateY(0);opacity:.9}50%{transform:translateY(-8px);opacity:.4}}
${camKeys.join('\n')}
.sc{position:absolute;inset:0;visibility:hidden;overflow:hidden}
.sc::after{content:"";position:absolute;inset:0;pointer-events:none;background-image:${noise};mix-blend-mode:multiply}
.cam,.shk{position:absolute;inset:0}
.iv{background:${IV}}.yl{background:${Y}}.ink{background:${K}}
.hd{position:absolute;left:60px;right:60px;top:290px;text-align:center;font:500 80px/1.08 NR,Georgia,serif;letter-spacing:-.01em;z-index:5}
.hd .it{font-style:italic;font-size:94px;margin-top:6px}
.hd.dk{color:${IV}}.hd.dk .it{color:${Y}}
.hd.sm{font-size:70px}.hd.sm .it{font-size:78px}
.hd.q{top:250px;font-size:84px}.hd.q div{margin-top:8px}
.tag{position:absolute;font:700 44px/1 Inter;background:${Y};color:${K};padding:16px 24px 18px;box-shadow:0 10px 0 rgba(0,0,0,.12);white-space:nowrap;z-index:6}
.yl .tag{background:${W}}
.doll{position:absolute;filter:drop-shadow(0 18px 22px rgba(0,0,0,.18))}
.dface{position:relative;z-index:2;width:100%;display:block}.dbody{width:64%;margin:-9% auto 0}.body{width:100%;display:block}
.face{position:absolute;filter:drop-shadow(0 22px 28px rgba(0,0,0,.2))}
.leaf{width:150px;display:block}.block{width:150px;display:block}.mug{width:190px;display:block}.mug .steam{animation:steam 1.2s ease-in-out infinite}
.keytag{width:100%;display:block;filter:drop-shadow(0 20px 24px rgba(0,0,0,.18))}
.moon{width:150px;height:150px;border-radius:50%;box-shadow:-34px 18px 0 0 ${Y}}
.tripod{width:200px;display:block}.bang{width:130px;display:block}.sweat{width:70px;display:block}
.star{position:absolute;display:block;z-index:7}
.shopw{position:relative;flex:none}.shop{width:100%;display:block;filter:drop-shadow(0 18px 22px rgba(0,0,0,.15))}
.sign{position:absolute;left:61%;top:68%;width:24%;height:11%;transform-style:preserve-3d}
.sign div{position:absolute;inset:0;display:grid;place-items:center;font:800 26px/1 Inter;backface-visibility:hidden;border:5px solid ${K}}
.shopw[style*="720"] .sign div{font-size:40px}
.sf{background:${Y}}.sb{background:${IV};transform:rotateY(180deg)}
.street{position:absolute;left:0;top:600px;display:flex;gap:40px;width:3400px}
.ground{position:absolute;left:0;right:0;top:1052px;height:10px;background:${K}}
.avatar{position:absolute;left:250px;top:620px;width:580px;filter:drop-shadow(0 22px 28px rgba(0,0,0,.3))}
.cal{position:absolute;left:250px;top:560px;width:580px;background:${W};box-shadow:0 18px 30px rgba(0,0,0,.14)}
.calh{background:${K};color:${IV};font:800 40px/1 Inter;padding:20px;text-align:center}
.grid{display:grid;grid-template-columns:repeat(15,1fr);gap:14px;padding:26px}
.grid i{display:block;aspect-ratio:1;border-radius:50%;background:#D9D4C6;position:relative}
.grid i.wk{background:none;box-shadow:0 0 0 6px #E5484D inset}
.tg{position:absolute;left:150px;right:150px;height:118px;background:${W};display:flex;align-items:center;justify-content:space-between;padding:0 36px;font:700 50px/1 Inter;box-shadow:0 10px 24px rgba(0,0,0,.1)}
.sw{width:140px;height:76px;border-radius:40px;background:#CFCAC0;position:relative;border:5px solid ${K}}
.sw b{position:absolute;left:6px;top:6px;width:54px;height:54px;border-radius:50%;background:${W};border:5px solid ${K}}
.cur{position:absolute;width:64px;z-index:9;left:960px;top:1560px}
.card{position:absolute;left:170px;right:170px;top:620px;background:${W};padding:40px 44px;box-shadow:0 18px 30px rgba(0,0,0,.14);display:flex;gap:36px;align-items:center}
.card img{width:150px}.card .h{font:800 50px/1 Inter}
.cnt{position:relative;height:96px;margin-top:14px;font:800 92px/96px Inter}.cnt>b{position:absolute;left:0;top:0}
.roll{height:96px;overflow:hidden}.roll b{display:block;height:96px}
.card .l{position:relative;height:40px;font:700 34px/40px Inter;color:#6E6A60;margin-top:6px}.card .l span{position:absolute;left:0;top:0}
.bar{position:absolute;left:170px;right:170px;top:1010px;height:46px;border:6px solid ${K};border-radius:30px;background:${W}}
.bar .fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:24px;background:${K}}
.bar img{position:absolute;left:-30px;top:-100px;width:100px}
.bar .lo,.bar .hi{position:absolute;top:56px;font:700 34px/1 Inter}.bar .lo{left:0}.bar .hi{right:0}
.fbtn{position:absolute;left:350px;width:380px;top:1230px;height:120px;border-radius:60px;background:${K};color:${IV};display:grid;place-items:center;font:800 54px/1 Inter}
.fbtn.done{background:${IV};color:${K};border:6px solid ${K}}
</style></head><body>${scenes.join('\n')}</body></html>`;

const browser = await chromium.launch();
try {
  await writeFile(path.join(out, 'day-one.html'), html);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.getAnimations().forEach((x) => x.pause()));
  const still = async (t, file) => {
    await page.evaluate((ms) => document.getAnimations().forEach((x) => (x.currentTime = ms)), t * 1000);
    await page.screenshot({ path: file, type: file.endsWith('.jpg') ? 'jpeg' : 'png', ...(file.endsWith('.jpg') ? { quality: 92 } : {}) });
  };
  // Cover: the challenge, the frame that tells a stranger what this is.
  await still(3.9, path.join(out, 'cover.jpg'));
  if (process.argv.includes('--frames')) {
    await mkdir(path.join(out, 'frames'), { recursive: true });
    for (const t of [1.0, 1.9, 2.9, 3.9, 5.9, 7.6, 8.9, 10.6, 11.6, 13.5, 16.6, 18.8, 20.9, 25.7, 27.8, 29.8]) await still(t, path.join(out, 'frames', `${t.toFixed(1).padStart(4, '0')}.png`));
  }
  if (errors.length) throw new Error(errors.join('\n'));
  await page.close();
  if (!process.argv.includes('--frames')) {
    const silent = path.join(out, 'silent.mp4');
    await recordReel(browser, html, silent, { seconds: TOTAL, fps: 30 });
    // Mix the effects at their times, then lay them under the picture.
    sounds.sort((x, y) => x.t - y.t);
    const inputs = sounds.flatMap((s) => ['-i', path.join(dir, 'sfx', `${s.name}.mp3`)]);
    const chains = sounds.map((s, i) => `[${i + 1}:a]adelay=${Math.round(s.t * 1000)}:all=1,volume=${(0.55 * s.vol).toFixed(2)}[s${i}]`);
    const filter = `${chains.join(';')};${sounds.map((_, i) => `[s${i}]`).join('')}amix=inputs=${sounds.length}:normalize=0,apad,atrim=0:${TOTAL},alimiter=limit=0.7[a]`;
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, ...inputs, '-filter_complex', filter, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(TOTAL), '-movflags', '+faststart', path.join(out, 'day-one.mp4')]);
    await rm(silent);
    console.log(`wrote ${path.join(out, 'day-one.mp4')} with ${sounds.length} sound effects`);
  }
} finally {
  await browser.close();
}
