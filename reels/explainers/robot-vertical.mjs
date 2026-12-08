// Debug the Robot Teacher: the hand-cut 9:16 reel (about 43 s, no voiceover; the script lives in the on-screen text).
// 0:00 BUMP close-up -> 0:04 setup snaps in -> 0:10 follow every card, fix the bug, charge -> 0:19 nine cards become
// three -> 0:26 curriculum flash, "out loud", "a program only does what a human told it to" -> 0:35 end card.
import { robotKit } from './robot-kit.mjs';

const PROG_FIX = ['F', 'F', 'F', 'F', 'R', 'F', 'F', 'F', 'F'];

export function robotVertical({ C, logo, lockup, verticalOutro }) {
  const kit = robotKit({ C, P: true, cell: 128 });
  const S = [];

  // 1. The hook: a close-up of the robot slamming into the chair. Impact at 1.25 s.
  const T = 1.25;
  S.push({
    seconds: 4,
    sfx: [[0.12, 'tick'], [0.45, 'tick'], [0.78, 'tick'], [T - 0.3, 'whoosh', 0.9], [T, 'thud', 1.25], [T + 0.02, 'snap', 0.5], [T + 0.45, 'twinkle'], [T + 0.8, 'twinkle'], [T + 1.15, 'twinkle']],
    extra: `${kit.css}
.zoom{position:relative;width:960px;height:1020px;justify-self:center;background:#EFEBDF;border-radius:28px;overflow:hidden;animation:shake .42s linear ${T}s both}
.zoom .tl{position:absolute;background:${C.forest};opacity:.75}
.zoom .tl.v{top:0;bottom:0;width:10px}.zoom .tl.h{left:0;right:0;height:10px}
.bot{position:absolute;left:30px;top:430px;width:330px;height:330px;transform-origin:50% 90%;animation:lunge 1.75s cubic-bezier(.5,0,.6,1) .05s both}
@keyframes lunge{0%{transform:translateX(-60px)}38%{transform:translateX(210px)}55%{transform:translateX(210px)}68%{transform:translateX(330px) scale(1.06,.9) rotate(6deg)}78%{transform:translateX(250px) rotate(-16deg)}100%{transform:translateX(262px) rotate(-11deg)}}
.chairbig{position:absolute;left:600px;top:460px;width:300px;height:300px;transform-origin:50% 100%;animation:skid .55s cubic-bezier(.2,1.4,.4,1) ${T}s both}
@keyframes skid{from{transform:none}to{transform:translateX(48px) rotate(14deg)}}
.speed{position:absolute;left:40px;height:12px;border-radius:6px;background:${C.forest};opacity:0;animation:speed .45s ease ${T - 0.35}s both}
@keyframes speed{0%{opacity:0;transform:scaleX(.2)}40%{opacity:.5;transform:scaleX(1)}100%{opacity:0;transform:translateX(120px) scaleX(.4)}}
.star{position:absolute;left:420px;top:-20px;width:520px;height:470px;transform:rotate(-10deg) scale(0);animation:burst .5s cubic-bezier(.2,1.8,.4,1) ${T}s both}
@keyframes burst{from{transform:rotate(-24deg) scale(0)}to{transform:rotate(-10deg) scale(1)}}
.ring{position:absolute;left:520px;top:480px;width:200px;height:200px;border:12px solid ${C.copper};border-radius:50%;opacity:0;animation:ring 0.5s ease-out ${T}s forwards}
@keyframes ring{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(2.4)}}
.dizzy{position:absolute;left:285px;top:330px;width:200px;height:110px;animation:fadein .2s ease ${T + 0.35}s both}
.dizzy span{position:absolute;font:900 64px Jakarta;color:${C.copper};animation:orbit 1.1s linear ${T + 0.35}s 2 both}
.dizzy span:nth-child(2){animation-delay:${T + 0.7}s}.dizzy span:nth-child(3){animation-delay:${T + 1.05}s}
@keyframes orbit{0%{transform:translate(0,40px) scale(.7)}25%{transform:translate(80px,0) scale(1)}50%{transform:translate(160px,40px) scale(.7)}75%{transform:translate(80px,80px) scale(.5)}100%{transform:translate(0,40px) scale(.7)}}
@keyframes fadein{from{opacity:0}}
@keyframes shake{0%,100%{transform:none}15%{transform:translate(-22px,10px) rotate(-1deg)}30%{transform:translate(18px,-12px) rotate(1deg)}45%{transform:translate(-14px,6px)}60%{transform:translate(10px,-6px)}80%{transform:translate(-5px,3px)}}
.hookhead{display:grid;gap:22px;padding-top:30px}
.hookhead h1{font:800 104px/1 Jakarta;letter-spacing:-.04em;text-transform:uppercase}
.hookhead h1 em{font-style:normal;color:${C.copper}}
.hookhead p{font:700 44px/1.25 Jakarta;color:${C.forest}}`,
    html: `${lockup()}<div class="scene" style="align-content:start;padding-top:150px;gap:56px">
      <div class="hookhead"><h1><em>Zero-screen</em><br>Grade 4 coding</h1><p>Let your students walk you straight into a chair.</p></div>
      <div class="zoom">
        <div class="tl v" style="left:315px"></div><div class="tl v" style="left:635px"></div>
        <div class="tl h" style="top:380px"></div><div class="tl h" style="top:800px"></div>
        <div class="chairbig"><svg viewBox="0 0 100 100" width="300" height="300"><rect x="16" y="14" width="68" height="20" rx="7" fill="${C.copper}" stroke="${C.forest}" stroke-width="4"/><rect x="16" y="40" width="68" height="40" rx="9" fill="${C.copper}" stroke="${C.forest}" stroke-width="4"/><path d="M22 80v12M78 80v12" stroke="${C.forest}" stroke-width="5" stroke-linecap="round"/></svg></div>
        <div class="speed" style="top:510px;width:220px"></div><div class="speed" style="top:590px;width:300px"></div><div class="speed" style="top:670px;width:200px"></div>
        <div class="bot">${kit.robotSvg(330)}</div>
        <div class="ring"></div>
        <div class="dizzy"><span>✦</span><span>✦</span><span>✦</span></div>
        <div class="star"><svg viewBox="0 0 200 180" width="520" height="470"><polygon points="100,4 120,52 172,30 150,78 198,96 148,112 168,166 116,138 96,178 82,132 28,158 52,110 2,92 52,74 26,24 78,50" fill="${C.copper}" stroke="${C.forest}" stroke-width="5" stroke-linejoin="round"/><text x="100" y="106" text-anchor="middle" font-family="Jakarta" font-weight="800" font-size="40" fill="#fff">BUMP!</text></svg></div>
      </div></div>`,
  });

  // 2. Setup snaps into place.
  S.push({
    seconds: 6,
    sfx: [[0.15, 'pop'], [0.6, 'drop'], [0.8, 'drop'], [0.95, 'drop'], [1.1, 'pop', 0.7], ...PROG_FIX.map((_, i) => [1.4 + i * 0.12, 'flick', 0.8])],
    extra: `${kit.css}
.snap .floor{animation:snapin .35s cubic-bezier(.3,1.5,.5,1) .15s both}
@keyframes snapin{from{opacity:0;transform:scale(.7)}}
.snap .obj{animation:dropin .4s cubic-bezier(.3,1.6,.5,1) both}
.snap .obj:nth-of-type(1){animation-delay:.6s}.snap .obj:nth-of-type(2){animation-delay:.8s}.snap .obj:nth-of-type(3){animation-delay:.95s}.snap .obj:nth-of-type(4){animation-delay:1.1s}
@keyframes dropin{from{opacity:0;transform:translateY(-90px) rotate(-10deg)}}
.snap .ccard{animation:fan .35s cubic-bezier(.3,1.5,.5,1) both}
${PROG_FIX.map((_, i) => `.snap .ccard:nth-child(${i + 1}){animation-delay:${(1.4 + i * 0.12).toFixed(2)}s}`).join('')}
@keyframes fan{from{opacity:0;transform:translateY(40px) scale(.8)}}
.lines{display:grid;gap:10px}.lines div{font:800 50px/1.15 Jakarta;letter-spacing:-.02em}`,
    html: `${lockup()}<div class="scene snap" style="align-content:start;padding-top:150px;gap:40px">
      <div class="lines"><div class="up" style="--d:.1s">Tape a 6 × 6 grid.</div><div class="up" style="--d:.6s">Drop in a few chairs.</div><div class="up" style="--d:1.3s">Hand out code cards.</div><div class="up" style="--d:2.6s;color:${C.copper}">You’re the robot.</div></div>
      <div style="display:grid;gap:22px;justify-items:center">${kit.floor()}<div class="cards" style="grid-template-columns:repeat(3,1fr);width:100%">${PROG_FIX.map((c) => kit.card(c)).join('')}</div></div></div>`,
  });

  // 3. Follow every card literally; find the bug; add the step; reach the charger.
  {
    const r = kit.run('fixv', PROG_FIX, 0.4, 4.2, 'fixv');
    const [cx, cy] = kit.xy(kit.CHARGER);
    S.push({
      seconds: 9.4,
      sfx: [[3.5, 'snap', 1.1], ...PROG_FIX.map((_, i) => [4.2 + i * 0.4 + 0.06, 'tick', 0.9]), [r.end + 0.05, 'chime', 1.1]],
      extra: `${kit.css}${r.css}
.fixv .ccard:nth-child(4){grid-area:2/1;z-index:1;animation:snapcard .4s cubic-bezier(.3,1.8,.5,1) 3.5s both, lit .45s ease var(--hl) both}
.ghost{grid-area:2/1;display:grid;place-items:center;border:3px dashed ${C.copper};border-radius:11px;font:700 23px Mono;color:${C.copper};animation:ghost .2s ease 3.5s forwards}
@keyframes ghost{to{opacity:0}}
@keyframes snapcard{from{opacity:0;transform:translateX(-160px) scale(.5) rotate(-12deg)}}
.lines{display:grid;gap:10px}.lines div{font:800 50px/1.15 Jakarta;letter-spacing:-.02em}`,
      html: `${lockup()}<div class="scene" style="align-content:start;padding-top:150px;gap:40px">
        <div class="lines"><div class="up" style="--d:.1s">Follow every card literally.</div><div class="up" style="--d:.7s;color:${C.copper}">Even the bad ones.</div><div class="up" style="--d:2.4s;font-size:42px;color:${C.mute}">They find the bug, add the missing step, and run it again.</div></div>
        <div style="display:grid;gap:22px;justify-items:center">${kit.floor(r.token + `<div class="burst ok pop" style="left:${cx - 230}px;top:${cy - 110}px;--d:${(r.end + 0.05).toFixed(2)}s">CHARGED ✓</div>`)}
        <div class="cards fixv" style="grid-template-columns:repeat(3,1fr);width:100%">${PROG_FIX.map((c) => kit.card(c)).join('')}<div class="ghost">MISSING?</div></div></div></div>`,
    });
  }

  // 4. Nine cards become three.
  const rep = `<div class="ccard big rep"><span class="rh">REPEAT 4</span><span class="rb"><span class="ccard mini"><svg viewBox="0 0 24 24"><path d="M12 20V4M5 11l7-7 7 7"/></svg>FORWARD</span></span></div>`;
  S.push({
    seconds: 7,
    sfx: [[1.1, 'whoosh', 0.7], [1.5, 'pop'], [1.9, 'pop'], [2.3, 'pop']],
    extra: `${kit.css}
.nine{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;animation:dim .5s ease 1.1s both}
@keyframes dim{to{opacity:.3;transform:scale(.94)}}
.three{display:grid;gap:16px;justify-items:stretch}
.ccard.big{font-size:38px;padding:18px 24px;box-shadow:0 6px 0 ${C.forest};animation:pop .45s cubic-bezier(.3,1.6,.5,1) calc(var(--d) * var(--k,1)) both}
.ccard.big svg{width:36px;height:36px}
.ccard.rep{display:grid;gap:12px;background:${C.sage}}
.rh{font:800 38px Mono;color:${C.forest}}
.rb{padding-left:26px;border-left:6px solid ${C.forest}}
.ccard.mini{display:inline-flex;font-size:28px;padding:10px 16px;box-shadow:0 3px 0 ${C.forest};animation:none}
.arrowdown{justify-self:center;width:90px;height:90px}
.lines{display:grid;gap:10px}.lines div{font:800 56px/1.12 Jakarta;letter-spacing:-.02em}`,
    html: `${lockup()}<div class="scene" style="align-content:start;padding-top:150px;gap:34px">
      <div class="lines"><div class="up" style="--d:.1s">Nine cards become three.</div><div class="up" style="--d:3.2s;font-size:44px;color:${C.copper}">Then: repeats inside repeats.</div></div>
      <div class="nine">${PROG_FIX.map((c) => kit.card(c)).join('')}</div>
      <svg class="arrowdown pop" style="--d:1.2s" viewBox="0 0 24 24"><path d="M12 3v16M6 13l6 6 6-6" fill="none" stroke="${C.copper}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="three">${[rep, `<div class="ccard big"><svg viewBox="0 0 24 24"><path d="M5 20v-8a5 5 0 015-5h9M15 3l4 4-4 4"/></svg>TURN RIGHT</div>`, rep].map((h, i) => h.replace('class="ccard big', `style="--d:${1.5 + i * 0.4}s" class="ccard big`)).join('')}</div></div>`,
  });

  // 5. The proof, in three quick beats that replace each other.
  const beat = (i, from, to, html) => `<div class="beat" style="animation:beatin .35s ease ${from}s both${to ? `, beatout .3s ease ${to}s forwards` : ''}">${html}</div>`;
  S.push({
    seconds: 8.6,
    sfx: [[0.05, 'whoosh', 0.5], [2.7, 'whoosh', 0.5], [5.4, 'whoosh', 0.6], [5.6, 'pop', 0.6]],
    extra: `
.beats{position:relative;height:1200px}
.beat{position:absolute;inset:0;display:grid;align-content:center;gap:30px}
@keyframes beatin{from{opacity:0;transform:translateY(40px)}}
@keyframes beatout{to{opacity:0;transform:translateY(-40px)}}
.beat h2{font:800 84px/1.06 Jakarta;letter-spacing:-.03em}
.codes{display:grid;gap:18px}.codes div{display:flex;gap:18px;align-items:baseline;font:700 40px/1.3 Jakarta}`,
    html: `${lockup()}<div class="scene" style="padding-top:150px"><div class="beats">
      ${beat(0, 0.05, 2.4, `<div class="eyebrow">Aligns with Ontario Grade 4 Math</div><div class="codes"><div><span class="code">C3.1</span>“…writing and executing code…”</div><div><span class="code">C3.2</span>“…describe how changes to the code affect the outcomes”</div></div>`)}
      ${beat(1, 2.7, 5.1, `<div class="eyebrow">Why it works</div><h2>Every bit of thinking happens <em class="hl">out loud</em>.</h2>`)}
      ${beat(2, 5.4, null, `<div class="eyebrow">The core truth of AI</div><h2 style="color:${C.copper}">A program only does what a human told it to.</h2>`)}
    </div></div>`,
  });

  // 6. End card: share prompt, the logo building in the middle, the free lesson.
  S.push({ seconds: 8, html: verticalOutro('Grade 4 teacher'), sfx: [[0.15, 'pop', 0.6], [0.4, 'shimmer', 1.1], [1.4, 'tick', 0.6], [1.8, 'tick', 0.6]] });
  return S;
}
