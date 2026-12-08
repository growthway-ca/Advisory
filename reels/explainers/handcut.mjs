// Premium design system for the hand-cut 9:16 reels. Editorial, not clip art: masked type reveals, soft-shadowed
// paper cards with hairline borders, thin line icons, highlighter sweeps, a camera punch with hairline impact lines,
// and a big type verdict instead of cartoon bursts. Oat/Forest/Sage/Copper only; Jakarta + Newsreader italic + Mono.
export const EASE = 'cubic-bezier(.16,1,.3,1)';

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.12 0 0 0 0 0.24 0 0 0 0 0.17 0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

export const ICON = {
  check: '<path d="M5 12.5l4.2 4.2L19 7"/>',
  cross: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  q: '<path d="M9.2 9a2.9 2.9 0 115 2c-.9.8-2.2 1.4-2.2 2.9M12 17.6h.01"/>',
  doc: '<path d="M6 3.5h8l4 4v13H6zM14 3.5v4h4M9 12h6M9 15.5h6"/>',
  pin: '<path d="M12 21s6.5-6.4 6.5-11.2a6.5 6.5 0 10-13 0C5.5 14.6 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.2"/>',
  chat: '<path d="M20 12a7.5 7.5 0 01-10.9 6.7L4 20l1.3-4.6A7.5 7.5 0 1120 12z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V7.8a3.5 3.5 0 017 0v2.7"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  spark: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2-5.2-1.8 5.2-1.8z"/>',
};
export const ico = (k, size = 28, color = 'currentColor', sw = 1.7) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;

export function hcCss(C) {
  return `
body{background:${C.oat} radial-gradient(1200px 900px at 70% 18%, #fffdf7 0%, ${C.oat} 55%, #efebe0 100%)}
body::after{content:'';position:fixed;inset:0;background-image:${GRAIN};opacity:.18;pointer-events:none;mix-blend-mode:multiply;z-index:20}
.series{position:absolute;z-index:6;top:58px;left:64px;display:flex;align-items:center;gap:14px;font:600 22px/1 Mono;letter-spacing:.14em;text-transform:uppercase;color:${C.forest};opacity:.7}
.series i{display:block;width:1px;height:22px;background:${C.forest};opacity:.35}
/* type */
.kick{font:600 24px/1 Mono;letter-spacing:.16em;text-transform:uppercase;color:${C.copper}}
.mk-line{display:block;overflow:hidden;padding-bottom:.08em}
.mk-line>span{display:block;animation:mrise .9s ${EASE} calc(var(--d,0s) * var(--k,1)) both}
@keyframes mrise{from{transform:translateY(105%)}}
.h-xl{font:800 104px/.98 Jakarta;letter-spacing:-.045em;color:${C.forest}}
.h-xl em{font-style:normal;color:${C.copper}}
.h-l{font:800 70px/1.04 Jakarta;letter-spacing:-.035em;color:${C.forest}}
.serif{font:500 italic 46px/1.25 Newsreader;color:${C.forest};opacity:.85}
.rise{animation:rise .8s ${EASE} calc(var(--d,0s) * var(--k,1)) both}
@keyframes rise{from{opacity:0;transform:translateY(28px);filter:blur(10px)}}
.fadein{animation:fadein .6s ease calc(var(--d,0s) * var(--k,1)) both}
@keyframes fadein{from{opacity:0}}
/* paper */
.paper2{background:#fff;border:1px solid rgba(31,61,44,.10);border-radius:24px;box-shadow:0 1px 1px rgba(31,61,44,.04),0 14px 34px -14px rgba(31,61,44,.22),0 46px 90px -46px rgba(31,61,44,.30)}
.tag{display:inline-flex;align-items:center;gap:10px;font:500 20px/1 Mono;letter-spacing:.12em;text-transform:uppercase;color:${C.mute}}
.tag i{width:8px;height:8px;border-radius:50%;background:${C.copper};display:block}
.ml{display:inline-flex;align-items:center;gap:12px;padding:12px 18px;border-radius:999px;background:${C.forest};color:${C.sage};font:500 22px/1 Mono;letter-spacing:.14em;text-transform:uppercase}
.ex{font:500 18px/1 Mono;letter-spacing:.16em;text-transform:uppercase;color:${C.mute};opacity:.75}
/* rows and verdicts */
.vrow{display:grid;grid-template-columns:1fr auto;gap:22px;align-items:center;padding:26px 28px}
.vrow .t{font:700 36px/1.25 Jakarta;color:${C.forest}}
.vrow .s{display:block;margin-top:8px;font:500 20px/1.3 Mono;letter-spacing:.06em;color:${C.mute};text-transform:uppercase}
.verdict{display:inline-flex;align-items:center;gap:10px;padding:12px 18px 12px 14px;border-radius:999px;font:600 21px/1 Mono;letter-spacing:.12em;text-transform:uppercase;clip-path:inset(0 100% 0 0 round 999px);animation:wipe .55s ${EASE} calc(var(--d,0s) * var(--k,1)) forwards}
@keyframes wipe{to{clip-path:inset(0 0 0 0 round 999px)}}
.verdict.y{background:${C.forest};color:${C.sage}}.verdict.n{background:${C.copper};color:#fff}.verdict.q{background:${C.sage};color:${C.forest}}
/* highlighter and strike */
.hl2{background:linear-gradient(${C.sage},${C.sage}) no-repeat 0 92%/0% 62%;animation:hlsweep .7s ${EASE} calc(var(--d,0s) * var(--k,1)) forwards;padding:0 4px}
@keyframes hlsweep{to{background-size:100% 62%}}
.strike{position:relative;display:inline}
.strike::after{content:'';position:absolute;left:-4px;right:-4px;top:54%;height:6px;border-radius:3px;background:${C.copper};transform:scaleX(0);transform-origin:left;animation:strike .45s ${EASE} calc(var(--d,0s) * var(--k,1)) forwards}
@keyframes strike{to{transform:scaleX(1)}}
/* chat */
.chat2{padding:28px 30px;display:grid;gap:10px}
.chat2 .who{display:flex;align-items:center;gap:12px;font:600 20px/1 Mono;letter-spacing:.12em;text-transform:uppercase;color:${C.copper}}
.chat2 .who b{width:34px;height:34px;border-radius:50%;background:${C.forest};display:grid;place-items:center}
.chat2 .msg{font:700 44px/1.22 Jakarta;letter-spacing:-.015em;color:${C.forest}}
.ask{justify-self:end;max-width:82%;padding:22px 28px;border-radius:26px 26px 8px 26px;background:${C.forest};color:${C.oat};font:600 34px/1.3 Jakarta}
/* documents */
.docc{padding:30px 32px;display:grid;gap:16px}
.docc .src{display:flex;align-items:center;gap:12px;font:600 20px/1 Mono;letter-spacing:.12em;text-transform:uppercase;color:${C.mute}}
.docc .bar{height:12px;border-radius:6px;background:#ECE8DD}
.docc .line{font:600 36px/1.35 Newsreader;color:${C.forest}}
.slidein{animation:slidein .7s ${EASE} calc(var(--d,0s) * var(--k,1)) both}
@keyframes slidein{from{opacity:0;transform:translateY(140px) rotate(3deg);filter:blur(6px)}}
/* impact: camera punch, hairlines, type verdict */
.stage{position:relative;width:952px;height:1000px;justify-self:center;border-radius:34px;background:linear-gradient(180deg,#fbf9f3,#f1ede3);border:1px solid rgba(31,61,44,.08);overflow:hidden}
.punch{animation:punch .55s ${EASE} var(--t) both}
@keyframes punch{0%{transform:none}22%{transform:scale(1.035) translate(-6px,4px)}45%{transform:scale(1.02) translate(5px,-3px)}100%{transform:none}}
.hair{position:absolute;width:0;height:0}
.hair span{position:absolute;left:0;top:0;width:150px;height:4px;border-radius:2px;background:${C.copper};transform-origin:0 50%;opacity:0;animation:hair .6s ${EASE} var(--t) both}
@keyframes hair{0%{opacity:0;transform:rotate(var(--a)) translateX(30px) scaleX(.2)}25%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(170px) scaleX(1)}}
.bigword{position:absolute;font:800 210px/.9 Jakarta;letter-spacing:-.06em;color:${C.copper};overflow:hidden;padding:0 10px .06em}
.bigword span{display:block;animation:mrise .6s ${EASE} var(--t) both}
.dots{position:absolute;width:0;height:0}
.dots span{position:absolute;width:14px;height:14px;border-radius:50%;background:${C.copper};opacity:0;animation:orb 1.4s linear var(--t2) 2}
@keyframes orb{0%{opacity:.9;transform:rotate(0deg) translateX(80px) scale(.8)}100%{opacity:.9;transform:rotate(360deg) translateX(80px) scale(.8)}}
/* proof */
.beats{position:relative;height:1180px}
.beat{position:absolute;inset:0;display:grid;align-content:center;gap:30px}
@keyframes beatin{from{opacity:0;transform:translateY(40px);filter:blur(8px)}}
@keyframes beatout{to{opacity:0;transform:translateY(-40px);filter:blur(8px)}}
.codes2{display:grid;gap:22px}
.codes2 div{display:grid;grid-template-columns:auto 1fr;gap:20px;align-items:baseline;font:500 italic 40px/1.3 Newsreader;color:${C.forest}}
.codes2 b{font:600 24px/1 Mono;letter-spacing:.1em;padding:10px 14px;border-radius:10px;background:${C.forest};color:${C.sage};font-style:normal}`;
}

// Hairline impact lines around (x, y), at time t.
export const hairlines = (x, y, t, n = 12) => `<div class="hair" style="left:${x}px;top:${y}px;--t:${t}s">${Array.from({ length: n }, (_, i) => `<span style="--a:${(360 / n) * i + 8}deg"></span>`).join('')}</div>`;
export const bigWord = (w, { x, y, t, size }) => `<div class="bigword" style="left:${x}px;top:${y}px;--t:${t}s${size ? `;font-size:${size}px` : ''}"><span>${w}</span></div>`;
export const masked = (text, d, cls = '') => `<span class="mk-line ${cls}"><span style="--d:${d}s">${text}</span></span>`;
export const verdict = (kind, label, d) => `<span class="verdict ${kind}" style="--d:${d}s">${ico({ y: 'check', n: 'cross', q: 'q' }[kind], 22, 'currentColor', 2.4)}${label}</span>`;

export const seriesTag = (logo, C, n) => `<div class="series">${logo(C.forest, { size: 30 })}<span>Growthway</span><i></i><span>AI-Ready Classrooms · #${String(n).padStart(2, '0')}</span></div>`;

// The hook: kicker + masked two-line headline + serif sub, then the stage.
export function hookScene({ C, logo }, { n, kicker, line1, line2, sub, stage, seconds = 4, extra = '', sfx = [] }) {
  return {
    seconds,
    extra: hcCss(C) + extra,
    sfx,
    html: `${seriesTag(logo, C, n)}<div class="scene" style="align-content:start;padding-top:150px;gap:46px">
      <div style="display:grid;gap:18px"><div class="kick fadein" style="--d:0s">${kicker}</div>
      <div class="h-xl">${masked(`<em>${line1}</em>`, 0)}${masked(line2, 0.08)}</div>
      <div class="serif rise" style="--d:.25s">${sub}</div></div>
      <div class="stage">${stage}</div></div>`,
  };
}

// A beat: masked lines (last can be copper), then the visual.
export function beatScene({ C, logo }, { n, seconds, lines, visual, label, extra = '', sfx = [] }) {
  return {
    seconds,
    extra: hcCss(C) + extra,
    sfx,
    html: `${seriesTag(logo, C, n)}<div class="scene" style="align-content:start;padding-top:150px;gap:40px">
      ${label ? `<div class="fadein" style="--d:${label[1]}s;justify-self:start"><span class="ml">${ico('spark', 22, C.sage, 2)}${label[0]}</span></div>` : ''}
      <div class="h-l" style="display:grid;gap:4px">${lines.map(([t, d, cop]) => masked(cop ? `<span style="color:${C.copper}">${t}</span>` : t, d)).join('')}</div>
      <div style="display:grid;gap:22px">${visual}</div></div>`,
  };
}

// Three quick proof beats that replace each other.
export function proofScene({ C, logo, esc }, { n, course, codes, why, truth, seconds = 8.2 }) {
  const beat = (from, to, html) => `<div class="beat" style="animation:beatin .5s ${EASE} ${from}s both${to ? `, beatout .4s ${EASE} ${to}s forwards` : ''}">${html}</div>`;
  return {
    seconds,
    extra: hcCss(C),
    sfx: [[0.05, 'swell', 0.6], [2.6, 'click', 0.7], [5.2, 'swell', 0.7]],
    html: `${seriesTag(logo, C, n)}<div class="scene" style="padding-top:150px"><div class="beats">
      ${beat(0.05, 2.3, `<div class="kick">Aligns with ${esc(course)}</div><div class="codes2">${codes.map(([c, q]) => `<div><b>${c}</b><span>“…${esc(q)}…”</span></div>`).join('')}</div>`)}
      ${beat(2.6, 4.9, `<div class="kick">Why it works</div><div class="h-l" style="font-size:80px">${why}</div>`)}
      ${beat(5.2, null, `<div class="kick">The core truth of AI</div><div class="h-l" style="font-size:84px;color:${C.copper}">${esc(truth)}</div>`)}
    </div></div>`,
  };
}

export const outroScene = ({ verticalOutro }, shareTo) => ({
  seconds: 3.4,
  html: verticalOutro(shareTo, { fast: true }),
  sfx: [[0.1, 'shimmer', 1.0]],
});
