// #01 Debug the Robot Teacher: the hand-cut 9:16 reel in the premium Growthway style (handcut.mjs).
// 0:00 BUMP close-up -> setup -> follow every card, fix the bug, charge -> nine cards become three -> proof -> end card.
import { EASE, beatScene, bigWord, hairlines, hookScene, outroScene, proofScene, verdict } from './handcut.mjs';
import { robotKit } from './robot-kit.mjs';

const PROG_FIX = ['F', 'F', 'F', 'F', 'R', 'F', 'F', 'F', 'F'];

// A refined robot: soft geometric body, fine strokes, gentle shading.
const robot = (C, size) => `<svg width="${size}" height="${size}" viewBox="0 0 120 120">
  <defs><linearGradient id="rb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E7F1D9"/><stop offset="1" stop-color="${C.sage}"/></linearGradient></defs>
  <ellipse cx="60" cy="112" rx="34" ry="5" fill="rgba(31,61,44,.12)"/>
  <path d="M60 22V10" stroke="${C.forest}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="9" r="5" fill="${C.copper}"/>
  <rect x="20" y="22" width="80" height="80" rx="24" fill="url(#rb)" stroke="${C.forest}" stroke-width="3"/>
  <rect x="32" y="38" width="56" height="34" rx="12" fill="${C.forest}"/>
  <circle cx="49" cy="55" r="5" fill="${C.sage}"/><circle cx="71" cy="55" r="5" fill="${C.sage}"/>
  <path d="M50 86h20" stroke="${C.forest}" stroke-width="3" stroke-linecap="round" opacity=".5"/></svg>`;
const chair = (C, size) => `<svg width="${size}" height="${size}" viewBox="0 0 120 120">
  <ellipse cx="60" cy="112" rx="38" ry="5" fill="rgba(31,61,44,.12)"/>
  <rect x="22" y="14" width="76" height="26" rx="10" fill="${C.copper}" stroke="${C.forest}" stroke-width="3"/>
  <rect x="22" y="48" width="76" height="34" rx="10" fill="${C.copper}" stroke="${C.forest}" stroke-width="3"/>
  <path d="M30 82v24M90 82v24" stroke="${C.forest}" stroke-width="3.5" stroke-linecap="round"/></svg>`;

export function robotVertical(ctx) {
  const { C } = ctx;
  const n = 1, T = 1.25;
  const kit = robotKit({ C, P: true, cell: 124 });
  const S = [];

  S.push(hookScene(ctx, {
    n, seconds: 4, kicker: 'Grade 4 Math · Coding', line1: 'Zero-screen', line2: 'Grade 4 coding', sub: 'Let your students walk you straight into a chair.',
    sfx: [[0.12, 'click', 0.7], [0.45, 'click', 0.7], [0.78, 'click', 0.7], [T - 0.3, 'swell', 0.6], [T, 'hit', 1.1], [T + 0.02, 'thud', 0.5], [T + 0.5, 'twinkle', 0.6]],
    extra: `
.grid3{position:absolute;inset:0;background-image:linear-gradient(rgba(31,61,44,.18) 2px,transparent 2px),linear-gradient(90deg,rgba(31,61,44,.18) 2px,transparent 2px);background-size:317px 317px;background-position:-2px 160px}
.bot{position:absolute;left:30px;top:350px;width:330px;height:330px;transform-origin:50% 92%;animation:lunge 1.75s cubic-bezier(.5,0,.6,1) .05s both}
@keyframes lunge{0%{transform:translateX(-60px)}38%{transform:translateX(210px)}55%{transform:translateX(210px)}68%{transform:translateX(330px) scale(1.04,.94) rotate(5deg)}80%{transform:translateX(250px) rotate(-12deg)}100%{transform:translateX(262px) rotate(-9deg)}}
.chairbig{position:absolute;left:600px;top:380px;width:300px;height:300px;transform-origin:50% 100%;animation:skid .6s ${EASE} ${T}s both}
@keyframes skid{to{transform:translateX(44px) rotate(12deg)}}
.trail{position:absolute;left:40px;height:6px;border-radius:3px;background:${C.forest};opacity:0;animation:trail .45s ${EASE} ${T - 0.35}s both}
@keyframes trail{0%{opacity:0;transform:scaleX(.2)}40%{opacity:.35;transform:scaleX(1)}100%{opacity:0;transform:translateX(140px) scaleX(.3)}}`,
    stage: `<div class="punch" style="--t:${T}s;position:absolute;inset:0"><div class="grid3"></div>
      <div class="chairbig">${chair(C, 300)}</div>
      <div class="trail" style="top:470px;width:220px"></div><div class="trail" style="top:530px;width:300px"></div><div class="trail" style="top:590px;width:200px"></div>
      <div class="bot">${robot(C, 330)}</div>
      ${hairlines(600, 500, T, 12)}
      <div class="dots" style="left:450px;top:390px;--t2:${T + 0.4}s"><span></span><span style="animation-delay:${T + 0.87}s"></span><span style="animation-delay:${T + 1.33}s"></span></div>
      ${bigWord('BUMP.', { x: 60, y: 760, t: T + 0.05, size: 200 })}</div>`,
  }));

  S.push(beatScene(ctx, {
    n, seconds: 6, lines: [['Tape a 6 × 6 grid.', 0.05], ['Hand out code cards.', 0.25], ['You’re the robot.', 0.45, true]],
    extra: `${kit.css}.snapin .floor{animation:rise .8s ${EASE} .5s both}.snapin .obj{animation:rise .7s ${EASE} both}
.snapin .obj:nth-of-type(1){animation-delay:.9s}.snapin .obj:nth-of-type(2){animation-delay:1.05s}.snapin .obj:nth-of-type(3){animation-delay:1.2s}.snapin .obj:nth-of-type(4){animation-delay:1.35s}
.snapin .ccard{animation:rise .6s ${EASE} both}${PROG_FIX.map((_, i) => `.snapin .ccard:nth-child(${i + 1}){animation-delay:${(1.7 + i * 0.09).toFixed(2)}s}`).join('')}`,
    sfx: [[0.5, 'swell', 0.5], [0.9, 'paper', 0.4], [1.05, 'paper', 0.4], [1.2, 'paper', 0.4], ...PROG_FIX.map((_, i) => [1.7 + i * 0.09, 'click', 0.35])],
    visual: `<div class="snapin" style="display:grid;gap:22px;justify-items:center">${kit.floor()}<div class="cards" style="grid-template-columns:repeat(3,1fr);width:100%">${PROG_FIX.map((c) => kit.card(c)).join('')}</div></div>`,
  }));

  {
    const r = kit.run('fixv', PROG_FIX, 0.4, 4.0, 'fixv');
    const [cx, cy] = kit.xy(kit.CHARGER);
    S.push(beatScene(ctx, {
      n, seconds: 9, label: ['Code does exactly what it says', 0.1], lines: [['Follow every card literally.', 0.2], ['Even the bad ones.', 0.45, true]],
      extra: `${kit.css}${r.css}
.fixv .ccard:nth-child(4){grid-area:2/1;z-index:1;animation:rise .55s ${EASE} 3.3s both, lit .45s ease var(--hl) both}
.ghost{grid-area:2/1;display:grid;place-items:center;border:2px dashed ${C.copper};border-radius:14px;font:600 20px Mono;letter-spacing:.12em;color:${C.copper};animation:fadeout .25s ease 3.3s forwards}
@keyframes fadeout{to{opacity:0}}`,
      sfx: [[3.3, 'paper', 0.8], [3.35, 'click', 0.9], ...PROG_FIX.map((_, i) => [4.0 + i * 0.4 + 0.06, 'click', 0.6]), [r.end + 0.05, 'chime', 1.0]],
      visual: `<div style="display:grid;gap:22px;justify-items:center">${kit.floor(r.token + `<div style="position:absolute;left:${cx - 120}px;top:${cy - 70}px;z-index:4">${verdict('y', 'Charged', r.end + 0.05)}</div>`)}
        <div class="cards fixv" style="grid-template-columns:repeat(3,1fr);width:100%">${PROG_FIX.map((c) => kit.card(c)).join('')}<div class="ghost">MISSING STEP</div></div></div>`,
    }));
  }

  const repCard = (d) => `<div class="paper2 rise" style="--d:${d}s;padding:22px 26px;display:grid;gap:14px;background:#fff"><span style="font:600 28px Mono;letter-spacing:.1em;color:${C.copper}">REPEAT 4</span><span style="margin-left:18px;padding:14px 18px;border-left:3px solid ${C.sage};font:600 26px Mono;letter-spacing:.08em;color:${C.forest}">↑ FORWARD</span></div>`;
  S.push(beatScene(ctx, {
    n, seconds: 7, lines: [['Nine cards become three.', 0.05], ['Then: repeats inside repeats.', 3.2, true]],
    extra: `${kit.css}.nine{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;animation:dim .7s ${EASE} 1.1s both}@keyframes dim{to{opacity:.28;transform:scale(.96);filter:blur(1px)}}`,
    sfx: [[1.1, 'swell', 0.5], [1.5, 'paper', 0.5], [1.9, 'paper', 0.5], [2.3, 'paper', 0.5], [3.2, 'click', 0.6]],
    visual: `<div class="nine">${PROG_FIX.map((c) => kit.card(c)).join('')}</div>
      <div style="display:grid;gap:14px">${repCard(1.5)}<div class="paper2 rise" style="--d:1.9s;padding:22px 26px;font:600 28px Mono;letter-spacing:.1em;color:${C.forest}">↱ TURN RIGHT</div>${repCard(2.3)}</div>`,
  }));

  S.push(proofScene(ctx, { n, course: 'Ontario Grade 4 Math', codes: [['C3.1', 'writing and executing code'], ['C3.2', 'describe how changes to the code affect the outcomes']], why: 'Every bit of thinking happens <span class="hl2" style="--d:3s">out loud</span>.', truth: 'A program only does what a human told it to.' }));
  S.push(outroScene(ctx, 'Grade 4 teacher'));
  return S;
}
