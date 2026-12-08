// Shared pieces for the hand-cut 9:16 reels (the Robot Teacher format): a 4 s exaggerated hook close-up, a setup
// beat, the core action, a level-up beat, three quick proof beats, and the Sage end card. ~43 s with sound cues.
export const T = 1.2; // impact time in every hook

export function hcCss(C) {
  return `
.zoom{position:relative;width:960px;height:1020px;justify-self:center;background:#EFEBDF;border-radius:28px;overflow:hidden;animation:shake .42s linear ${T}s both}
@keyframes shake{0%,100%{transform:none}15%{transform:translate(-22px,10px) rotate(-1deg)}30%{transform:translate(18px,-12px) rotate(1deg)}45%{transform:translate(-14px,6px)}60%{transform:translate(10px,-6px)}80%{transform:translate(-5px,3px)}}
.hookhead{display:grid;gap:22px;padding-top:30px}
.hookhead h1{font:800 96px/1 Jakarta;letter-spacing:-.04em;text-transform:uppercase}
.hookhead h1 em{font-style:normal;color:${C.copper}}
.hookhead p{font:700 42px/1.25 Jakarta;color:${C.forest}}
.abs{position:absolute}
.starb{position:absolute;transform:scale(0);animation:burst .5s cubic-bezier(.2,1.8,.4,1) ${T}s both}
@keyframes burst{from{transform:rotate(-24deg) scale(0)}to{transform:rotate(-10deg) scale(1)}}
.stamp{position:absolute;padding:10px 34px;border:12px solid ${C.copper};border-radius:18px;font:900 120px/1 Jakarta;letter-spacing:.04em;color:${C.copper};background:rgba(247,245,238,.85);animation:stamp .32s cubic-bezier(.3,1.4,.5,1) ${T + 0.1}s both}
@keyframes stamp{from{opacity:0;transform:rotate(-14deg) scale(2.6)}to{opacity:1;transform:rotate(-14deg) scale(1)}}
.slam{animation:slam .3s cubic-bezier(.6,0,.9,.6) ${T - 0.3}s both}
@keyframes slam{from{opacity:0;transform:translateY(-700px) rotate(-12deg)}to{opacity:1;transform:rotate(-4deg)}}
.qs3 span{position:absolute;font:900 120px Jakarta;color:${C.copper};animation:qpop .4s cubic-bezier(.3,1.8,.5,1) both}
@keyframes qpop{from{opacity:0;transform:scale(0) rotate(-20deg)}}
.lines{display:grid;gap:10px}.lines div{font:800 50px/1.15 Jakarta;letter-spacing:-.02em}
.lines .sub{font-size:42px;color:${C.mute}}
.ex{font:600 24px Mono;letter-spacing:.08em;text-transform:uppercase;color:${C.mute};opacity:.8}
.pcard2{background:#fff;border:4px solid ${C.forest};border-radius:18px;box-shadow:0 6px 0 ${C.forest};padding:16px 22px;font:800 40px Jakarta;display:flex;align-items:center;gap:16px}
.pcard2 small{font:600 22px Mono;color:${C.mute};text-transform:uppercase}
.row2{display:flex;align-items:center;gap:18px}
.row2 .pcard2{flex:1;font-size:34px}
.mk{flex:none;width:76px;height:76px;border-radius:18px;display:grid;place-items:center;font:900 44px Jakarta;border:4px solid ${C.forest}}
.mk.y{background:${C.forest};color:${C.sage}}.mk.n{background:${C.copper};color:#fff}.mk.q{background:${C.sage};color:${C.forest}}
.bubble2{background:#fff;border:4px solid ${C.forest};border-radius:30px;padding:26px 30px;font:700 40px/1.3 Jakarta;box-shadow:0 6px 0 ${C.forest}}
.bubble2 b{display:block;font:700 22px Mono;color:${C.copper};letter-spacing:.06em;text-transform:uppercase;margin-bottom:6px}
.bubble2.q{background:${C.forest};color:${C.oat};justify-self:end;max-width:86%}
.chip2{display:inline-block;padding:16px 26px;border-radius:40px;background:${C.forest};color:${C.oat};font:800 36px Jakarta}
.beats{position:relative;height:1200px}
.beat{position:absolute;inset:0;display:grid;align-content:center;gap:30px}
@keyframes beatin{from{opacity:0;transform:translateY(40px)}}
@keyframes beatout{to{opacity:0;transform:translateY(-40px)}}
.beat h2{font:800 84px/1.06 Jakarta;letter-spacing:-.03em}
.codes{display:grid;gap:18px}.codes div{display:flex;gap:18px;align-items:baseline;font:700 40px/1.3 Jakarta}`;
}

export const starburst = (C, text, { x, y, w = 520, fs = 40 }) =>
  `<div class="starb" style="left:${x}px;top:${y}px;width:${w}px;height:${w * 0.9}px"><svg viewBox="0 0 200 180" width="${w}" height="${w * 0.9}"><polygon points="100,4 120,52 172,30 150,78 198,96 148,112 168,166 116,138 96,178 82,132 28,158 52,110 2,92 52,74 26,24 78,50" fill="${C.copper}" stroke="${C.forest}" stroke-width="5" stroke-linejoin="round"/><text x="100" y="106" text-anchor="middle" font-family="Jakarta" font-weight="800" font-size="${fs}" fill="#fff">${text}</text></svg></div>`;

const IMPACT = [[T - 0.3, 'whoosh', 0.9], [T, 'thud', 1.25], [T + 0.02, 'snap', 0.5]];

// The hook scene: uppercase hook (first line copper), the sub line, and the close-up stage.
export function hookScene({ C, lockup }, { line1, line2, sub, stage, extra = '', sfx = [] }) {
  return {
    seconds: 4,
    extra: hcCss(C) + extra,
    sfx: [...IMPACT, ...sfx],
    html: `${lockup()}<div class="scene" style="align-content:start;padding-top:150px;gap:50px">
      <div class="hookhead"><h1><em>${line1}</em><br>${line2}</h1><p>${sub}</p></div>
      <div class="zoom">${stage}</div></div>`,
  };
}

// A beat with lines on top and a visual underneath.
export function linesScene({ C, lockup }, { seconds, lines, visual, extra = '', sfx = [] }) {
  return {
    seconds,
    extra: hcCss(C) + extra,
    sfx,
    html: `${lockup()}<div class="scene" style="align-content:start;padding-top:150px;gap:44px">
      <div class="lines">${lines.map(([t, d, cls = '']) => `<div class="up ${cls}" style="--d:${d}s${cls === 'cop' ? `;color:${C.copper}` : ''}">${t}</div>`).join('')}</div>
      <div style="display:grid;gap:22px">${visual}</div></div>`,
  };
}

// Three quick beats: the curriculum flash, why it works, the core truth.
export function proofScene({ C, lockup, esc }, { course, codes, why, truth }) {
  const beat = (from, to, html) => `<div class="beat" style="animation:beatin .35s ease ${from}s both${to ? `, beatout .3s ease ${to}s forwards` : ''}">${html}</div>`;
  return {
    seconds: 8.6,
    extra: hcCss(C),
    sfx: [[0.05, 'whoosh', 0.5], [2.7, 'whoosh', 0.5], [5.4, 'whoosh', 0.6], [5.6, 'pop', 0.6]],
    html: `${lockup()}<div class="scene" style="padding-top:150px"><div class="beats">
      ${beat(0.05, 2.4, `<div class="eyebrow">Aligns with ${esc(course)}</div><div class="codes">${codes.map(([c, q]) => `<div><span class="code">${c}</span>“…${esc(q)}…”</div>`).join('')}</div>`)}
      ${beat(2.7, 5.1, `<div class="eyebrow">Why it works</div><h2>${why}</h2>`)}
      ${beat(5.4, null, `<div class="eyebrow">The core truth of AI</div><h2 style="color:${C.copper}">${esc(truth)}</h2>`)}
    </div></div>`,
  };
}

export const outroScene = ({ verticalOutro }, shareTo) => ({
  seconds: 8,
  html: verticalOutro(shareTo),
  sfx: [[0.15, 'pop', 0.6], [0.4, 'shimmer', 1.1], [1.4, 'tick', 0.6], [1.8, 'tick', 0.6]],
});
