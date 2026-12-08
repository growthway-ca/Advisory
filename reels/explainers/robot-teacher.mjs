// Animated explainer (16:9) for the Growthway project "Debug the Robot Teacher" (Grade 4 Math, coding).
// Flat illustrated scenes in HTML/SVG/CSS, scrubbed frame by frame in Chromium and encoded with ffmpeg, plus the
// synthesised Growthway music bed. Curriculum text is quoted from the Ontario Ministry site (Grade 4 Math, C3).
// Run: node reels/explainers/robot-teacher.mjs   -> reels/explainers/out/robot-teacher/{explainer.mp4, preview.png, poster.png}
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { fonts, logo } from '../growthway/style.mjs';
import { musicBed } from '../growthway/music.mjs';

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
// --portrait: 1080x1920 for Instagram and LinkedIn; default 1920x1080.
const P = process.argv.includes('--portrait');
const OUT = path.join(HERE, 'out', P ? 'robot-teacher-vertical' : 'robot-teacher');
const W = P ? 1080 : 1920, H = P ? 1920 : 1080, FPS = 30;
const CHROMIUM = process.env.PW_CHROMIUM ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const STILLS = process.argv.includes('--stills');

// ---------- palette ----------
const C = { bg: '#F2F6F4', ink: '#10211C', mute: '#5B6B66', teal: '#0B9E8C', tealDk: '#077567', tealBg: '#DDF3EF', sun: '#FFC23D', coral: '#F2675A', paper: '#FFFFFF', line: '#D5E1DD', tape: '#3A4A45' };

// ---------- the floor grid ----------
const CELL = P ? 106 : 112, N = 6, GRID = CELL * N;
const START = [0, 5], CHARGER = [4, 1], CHAIRS = [[2, 2], [3, 4], [5, 3]];
const cellXY = ([x, y]) => [x * CELL, y * CELL];

function robotSvg(size = CELL) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" class="robot-svg">
  <rect x="18" y="20" width="64" height="62" rx="16" fill="${C.teal}" stroke="${C.ink}" stroke-width="4"/>
  <rect x="28" y="32" width="44" height="28" rx="8" fill="#E9FFFB" stroke="${C.ink}" stroke-width="3"/>
  <circle class="eye" cx="41" cy="46" r="4.5" fill="${C.ink}"/><circle class="eye" cx="59" cy="46" r="4.5" fill="${C.ink}"/>
  <path d="M42 68h16" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
  <path d="M50 20V9" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/><circle class="bulb" cx="50" cy="8" r="5.5" fill="${C.sun}" stroke="${C.ink}" stroke-width="3"/>
  <path d="M50 -2 l-9 0 l9 -10 l9 10z" fill="${C.ink}" transform="translate(0 0)" opacity="0"/>
</svg>`;
}

// A top-down robot token: the body plus a "nose" arrow showing which way it faces.
function robotToken() {
  return `<div class="token"><div class="nose"></div>${robotSvg(CELL - 14)}</div>`;
}

function chairSvg() {
  return `<svg viewBox="0 0 100 100" width="${CELL - 24}" height="${CELL - 24}"><rect x="16" y="14" width="68" height="20" rx="7" fill="${C.coral}" stroke="${C.ink}" stroke-width="4"/><rect x="16" y="40" width="68" height="40" rx="9" fill="${C.coral}" stroke="${C.ink}" stroke-width="4"/><path d="M22 80v12M78 80v12" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></svg>`;
}
function chargerSvg() {
  return `<svg viewBox="0 0 100 100" width="${CELL - 20}" height="${CELL - 20}"><rect x="14" y="26" width="66" height="48" rx="10" fill="${C.sun}" stroke="${C.ink}" stroke-width="4"/><rect x="80" y="40" width="8" height="20" rx="3" fill="${C.ink}"/><path d="M50 32 L38 52 h12 l-4 16 l16 -22 h-12 l4 -14z" fill="${C.ink}"/></svg>`;
}

// The floor: tape lines draw in, START and the charger, chairs drop in. `build` animates; otherwise it's settled.
function floor({ build = false, t0 = 0, extra = '' } = {}) {
  const lines = [];
  for (let i = 0; i <= N; i++) {
    const d = t0 + i * 0.07;
    lines.push(`<div class="tape h" style="top:${i * CELL - 3}px;--d:${build ? d : -9}s"></div>`);
    lines.push(`<div class="tape v" style="left:${i * CELL - 3}px;--d:${build ? d + 0.25 : -9}s"></div>`);
  }
  const [sx, sy] = cellXY(START), [cx, cy] = cellXY(CHARGER);
  const chairs = CHAIRS.map(([x, y], k) => `<div class="obj drop" style="left:${x * CELL}px;top:${y * CELL}px;--d:${build ? t0 + 1.4 + k * 0.22 : -9}s">${chairSvg()}</div>`).join('');
  return `<div class="floor" style="width:${GRID}px;height:${GRID}px">
    ${lines.join('')}
    <div class="start pop" style="left:${sx}px;top:${sy}px;--d:${build ? t0 + 0.9 : -9}s">START</div>
    <div class="obj pop charger" style="left:${cx}px;top:${cy}px;--d:${build ? t0 + 1.15 : -9}s">${chargerSvg()}</div>
    ${chairs}${extra}
  </div>`;
}

// Program cards. kind: F (forward), R (turn right), L (turn left), or {rep, body}.
const CARD = { F: ['FORWARD', 'M12 20V4M5 11l7-7 7 7'], R: ['TURN RIGHT', 'M5 20v-8a5 5 0 015-5h9M15 3l4 4-4 4'], L: ['TURN LEFT', 'M19 20v-8a5 5 0 00-5-5H5M9 3L5 7l4 4'] };
function card(k, { cls = '', style = '' } = {}) {
  if (typeof k === 'object') {
    return `<div class="card rep ${cls}" style="${style}"><span class="rep-h"><svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/></svg>REPEAT ${k.rep}</span><span class="rep-body">${k.body.map((b) => card(b, { cls: 'mini' })).join('')}</span></div>`;
  }
  const [label, d] = CARD[k];
  return `<div class="card ${cls}" style="${style}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${label}</div>`;
}

// Turn a program into robot states. Returns [{pos:[x,y], dir:deg, card:index}] including the start.
function simulate(prog, start = START, dir = 0) {
  const states = [{ pos: [...start], dir, card: -1 }];
  let [x, y] = start;
  let bumped = null;
  prog.forEach((k, i) => {
    if (bumped) return;
    if (k === 'R') dir += 90;
    else if (k === 'L') dir -= 90;
    else {
      const rad = (dir * Math.PI) / 180;
      const nx = x + Math.round(Math.sin(rad)), ny = y - Math.round(Math.cos(rad));
      if (CHAIRS.some(([a, b]) => a === nx && b === ny)) { bumped = { at: [nx, ny], card: i }; states.push({ pos: [x, y], dir, card: i, bump: true }); return; }
      x = nx; y = ny;
    }
    states.push({ pos: [x, y], dir, card: i });
  });
  return { states, bumped, end: [x, y] };
}

// CSS keyframes for the robot token moving through the states, `step` seconds per card.
function robotKeyframes(name, states, step) {
  const total = Math.max(step, (states.length - 1) * step);
  const frames = [];
  states.forEach((s, i) => {
    const pct = i === states.length - 1 ? 100 : ((i * step) / total) * 100;
    const [px, py] = cellXY(s.pos);
    frames.push(`${pct.toFixed(3)}%{transform:translate(${px + 7}px,${py + 7}px) rotate(${s.dir}deg)}`);
    if (s.bump) {
      const nudge = 16, rad = (s.dir * Math.PI) / 180;
      const bx = px + 7 + Math.sin(rad) * nudge, by = py + 7 - Math.cos(rad) * nudge;
      const mid = (((i - 0.5) * step) / total) * 100;
      frames.splice(frames.length - 1, 0, `${mid.toFixed(3)}%{transform:translate(${bx}px,${by}px) rotate(${s.dir}deg)}`);
    }
  });
  return { css: `@keyframes ${name}{${frames.join('')}}`, total };
}

function highlightCss(n, states, step, t0, cls) {
  // Each card lights up while the robot runs it.
  return states.slice(1).map((s, i) => `.${cls} .card:nth-child(${s.card + 1}){--hl:${(t0 + i * step + step * 0.15).toFixed(2)}s}`).join('');
}

// ---------- page shell ----------
const css = (fontCss) => `${fontCss}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${C.bg};color:${C.ink};font-family:Jakarta,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.scene{position:absolute;inset:0;padding:90px 110px}
.eyebrow{font:600 26px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;color:${C.teal}}
h1{font:800 100px/1 Jakarta;letter-spacing:-.035em}
h2{font:800 64px/1.05 Jakarta;letter-spacing:-.03em}
p.lead{font:600 34px/1.4 Jakarta;color:${C.mute}}
em.hl{font-style:normal;background:linear-gradient(transparent 58%,${C.sun} 58%);padding:0 4px}
/* entrance helpers */
.up{animation:up .7s cubic-bezier(.2,.9,.3,1) var(--d,0s) both}
.pop{animation:pop .55s cubic-bezier(.3,1.6,.5,1) var(--d,0s) both}
.fade{animation:fade .6s ease var(--d,0s) both}
.drop{animation:drop .6s cubic-bezier(.3,1.5,.5,1) var(--d,0s) both}
@keyframes up{from{opacity:0;transform:translateY(40px)}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes fade{from{opacity:0}}
@keyframes drop{from{opacity:0;transform:translateY(-80px) rotate(-10deg)}}
/* floor */
.floor{position:relative;background:#E8EFEC;border-radius:10px}
.tape{position:absolute;background:${C.tape};opacity:.85;animation:tape .5s ease var(--d) both;border-radius:3px}
.tape.h{left:-3px;width:${GRID + 6}px;height:6px;transform-origin:left}
.tape.v{top:-3px;height:${GRID + 6}px;width:6px;transform-origin:top}
@keyframes tape{from{transform:scale(0,1)}}
.tape.v{animation-name:tapev}@keyframes tapev{from{transform:scale(1,0)}}
.obj{position:absolute;width:${CELL}px;height:${CELL}px;display:grid;place-items:center}
.start{position:absolute;width:${CELL}px;height:${CELL}px;display:grid;place-items:center;font:700 22px Mono;color:${C.tealDk};background:${C.tealBg};border:4px dashed ${C.teal};border-radius:8px}
.token{position:absolute;left:0;top:0;width:${CELL - 14}px;height:${CELL - 14}px;transform-origin:${(CELL - 14) / 2}px ${(CELL - 14) / 2}px}
.nose{position:absolute;left:50%;top:-14px;margin-left:-13px;border:13px solid transparent;border-bottom:16px solid ${C.ink};border-top:0}
/* cards */
.cards{display:grid;gap:12px;align-content:start}
.card{--hl:999s;display:flex;align-items:center;gap:14px;padding:12px 18px;border-radius:12px;background:${C.paper};border:3px solid ${C.ink};box-shadow:0 5px 0 ${C.ink};font:700 24px Mono;letter-spacing:.02em;animation:lit .5s ease var(--hl) both}
.card svg{width:28px;height:28px;fill:none;stroke:${C.ink};stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
@keyframes lit{0%{background:${C.paper}}30%{background:${C.sun};transform:translateX(14px)}100%{background:#FFF4D6;transform:none}}
.card.rep{display:grid;gap:10px;background:${C.tealBg}}
.rep-h{display:flex;align-items:center;gap:12px;color:${C.tealDk}}
.rep-h svg{stroke:${C.tealDk}}
.rep-body{display:grid;gap:8px;padding-left:22px;border-left:4px solid ${C.teal}}
.card.mini{font-size:20px;padding:8px 14px;box-shadow:0 3px 0 ${C.ink};border-width:2.5px}
.code{display:inline-block;font:700 26px Mono;padding:6px 14px;border-radius:8px;background:${C.ink};color:#fff}
.caption{display:grid;gap:22px;align-content:center}
.caption h2{font-size:60px}
.step{display:flex;gap:22px;align-items:flex-start;font:700 34px/1.3 Jakarta}
.step b{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:${C.teal};color:#fff;font:800 26px Jakarta}
.tag{display:inline-flex;align-items:center;gap:12px;font:600 26px Jakarta;color:${C.mute}}
.burst{position:absolute;font:800 44px Jakarta;color:#fff;background:${C.coral};border:4px solid ${C.ink};border-radius:16px;padding:8px 18px;transform:rotate(-8deg)}
.bubble{background:${C.paper};border:3px solid ${C.ink};border-radius:24px;padding:26px 30px;font:700 32px/1.35 Jakarta;box-shadow:0 6px 0 ${C.ink};position:relative}
.bubble:after{content:'';position:absolute;left:60px;bottom:-26px;border:14px solid transparent;border-top:20px solid ${C.ink}}
.fill{display:inline-block;min-width:150px;border-bottom:4px solid ${C.teal};color:${C.tealDk}}
.check{display:flex;align-items:center;gap:24px;font:800 46px/1.1 Jakarta;letter-spacing:-.02em}
.check i{flex:none;width:60px;height:60px;border-radius:16px;background:${C.teal};display:grid;place-items:center}
.check i svg{width:36px;height:36px;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.why{display:grid;grid-template-columns:repeat(3,1fr);gap:28px}
.why div{background:${C.paper};border:3px solid ${C.ink};border-radius:24px;padding:34px;box-shadow:0 8px 0 ${C.ink};display:grid;gap:14px;align-content:start}
.why b{font:800 40px Jakarta;letter-spacing:-.02em;color:${C.tealDk}}
.why span{font:600 30px/1.4 Jakarta;color:${C.ink}}
.why svg{width:64px;height:64px;fill:none;stroke:${C.ink};stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.quote{background:${C.paper};border-radius:22px;padding:30px 34px;border-left:10px solid ${C.teal};display:grid;gap:14px}
.quote p{font:600 30px/1.45 Jakarta;color:${C.ink}}
.tierbar{display:inline-flex;align-items:center;gap:16px;padding:14px 22px;border-radius:14px;background:${C.tealBg};font:700 30px Jakarta;color:${C.tealDk}}
.s-title{display:grid;grid-template-columns:1.25fr 1fr;align-items:center}
.two{display:grid;grid-template-columns:1fr 1fr;gap:30px}
.s-goal{display:grid;gap:36px;align-content:center;max-width:1500px}
.duo{display:grid;grid-template-columns:auto 1fr;grid-template-areas:'f t';gap:110px;align-items:center;padding:110px 120px}
.trio{display:grid;grid-template-columns:auto 340px 1fr;grid-template-areas:'f c t';gap:70px;align-items:center;padding:90px 110px}
.quad{display:grid;grid-template-columns:420px 120px 460px 1fr;grid-template-areas:'l a s t';gap:40px;align-items:center;padding:80px 110px}
.pair{display:grid;grid-template-columns:1fr 1.25fr;gap:80px;align-items:center}
.duo>.floor,.trio>.floor{grid-area:f}.trio>.cards{grid-area:c}.duo>.caption,.trio>.caption,.quad>.caption{grid-area:t}
.quad>.long{grid-area:l}.quad>svg{grid-area:a}.quad>.cards:not(.long){grid-area:s}
${P ? `
.scene{padding:160px 64px}
.eyebrow{font-size:32px}
h1{font-size:124px!important}
h2{font-size:76px!important}
p.lead{font-size:42px}
.s-title{grid-template-columns:1fr;align-content:center;gap:50px}
.s-title>.pop{order:-1;justify-self:start}.s-title>.pop svg{width:440px;height:440px}
.s-title p{font-size:46px!important}
.two{grid-template-columns:1fr;gap:34px}
.quote p{font-size:38px}.code{font-size:32px}
.s-goal h2{font-size:88px!important}
.duo{grid-template-columns:1fr;grid-template-areas:'t' 'f';justify-items:center;gap:80px;padding:160px 64px;align-content:center}
.duo>.caption{justify-self:stretch}
.step{font-size:42px}.step b{width:62px;height:62px;font-size:30px}
.trio{grid-template-columns:auto 316px;grid-template-areas:'t t' 'f c';gap:70px 22px;padding:160px 32px;align-content:center}
.trio>.caption{gap:18px;padding:0 32px}
.trio .card{font-size:22px;padding:10px 14px;gap:10px}.trio .card svg{width:24px;height:24px}.trio .cards{gap:10px}
.bubble{font-size:42px}
.quad{grid-template-columns:350px 90px 400px;grid-template-areas:'t t t' 'l a s';gap:70px 20px;padding:160px 40px;align-content:center}
.quad>.caption{padding:0 24px}
.quad>svg{width:84px;height:84px}
.quad .card{font-size:24px}
.pair{grid-template-columns:1fr;gap:70px;align-content:center}
.check{font-size:52px}.check i{width:70px;height:70px}
.why{grid-template-columns:1fr;gap:26px}.why div{padding:30px 34px;grid-template-columns:70px 1fr;column-gap:24px}.why div svg{grid-row:span 2;width:70px;height:70px}
.why b{font-size:44px}.why span{font-size:34px}
.tierbar{font-size:32px;line-height:1.35}
.tag{font-size:28px}
` : ''}
.prog{position:absolute;left:0;bottom:0;height:10px;background:${C.teal};animation:prog var(--len) linear both;transform-origin:left;width:100%}
@keyframes prog{from{transform:scaleX(var(--from))}to{transform:scaleX(var(--to))}}
`;

const page = (fontCss, body, extraCss = '', { bg = C.bg } = {}) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css(fontCss)}${extraCss}</style></head><body style="background:${bg}">${body}</body></html>`;

// ---------- scenes ----------
const PROG_BUG = ['F', 'F', 'F', 'R', 'F', 'F', 'F', 'F'];
const PROG_FIX = ['F', 'F', 'F', 'F', 'R', 'F', 'F', 'F', 'F'];
const ICON = { check: 'M5 12.5l4.5 4.5L19 7.5' };

function scenes() {
  const list = [];

  // 1. Title
  list.push({
    seconds: 6,
    html: `<div class="scene s-title" style="background:${C.teal};color:#fff">
      <div style="display:grid;gap:30px">
        <div class="eyebrow up" style="color:#CFF5EE;--d:.1s">Free lesson · Grade 4 Math</div>
        <h1 class="up" style="font-size:132px;--d:.3s">Debug the<br>Robot Teacher</h1>
        <p class="up" style="font:600 40px/1.35 Jakarta;color:#E6FBF7;--d:.7s">A coding lesson with no screens. The teacher becomes the robot.</p>
      </div>
      <div class="pop" style="--d:.5s;justify-self:center;filter:drop-shadow(0 30px 40px rgba(0,0,0,.25))"><div class="wave">${robotSvg(460)}</div></div>
    </div>`,
    css: `.wave{animation:wave 1.4s ease-in-out 1.2s 3 alternate both;transform-origin:50% 90%}@keyframes wave{to{transform:rotate(6deg)}}`,
    bg: C.teal,
  });

  // 2. Context: the course and the two expectations, quoted
  list.push({
    seconds: 10,
    html: `<div class="scene" style="display:grid;gap:40px;align-content:center">
      <div class="eyebrow up">Where it fits</div>
      <h2 class="up" style="--d:.2s">Ontario Grade 4 Mathematics<br><span style="color:${C.teal}">Strand C, Algebra · C3 Coding</span></h2>
      <div class="two">
        <div class="quote up" style="--d:1.2s"><span class="code">C3.1</span><p>“…writing and executing code, including code that involves <em class="hl">sequential, concurrent, repeating, and nested events</em>”</p></div>
        <div class="quote up" style="--d:2.4s"><span class="code">C3.2</span><p>“read and alter existing code… and <em class="hl">describe how changes to the code affect the outcomes</em>”</p></div>
      </div>
      <div class="tag fade" style="--d:3.4s">Quoted from the Ontario curriculum, Grade 4 Mathematics (2020)</div>
    </div>`,
  });

  // 3. Goal
  list.push({
    seconds: 7,
    html: `<div class="scene s-goal">
      <div class="eyebrow up">The goal</div>
      <h2 class="up" style="--d:.2s;font-size:76px">Students write and fix code with <em class="hl">sequences, repeats and nested repeats</em>,</h2>
      <h2 class="up" style="--d:1.6s;font-size:76px;color:${C.teal}">and learn that a program only does what a person told it to.</h2>
    </div>`,
  });

  // 4. Setup
  list.push({
    seconds: 8,
    html: `<div class="scene duo">
      ${floor({ build: true, t0: 0.2 })}
      <div class="caption">
        <div class="eyebrow up">Set up · 5 minutes</div>
        <div class="step up" style="--d:.5s"><b>1</b>Tape a 6 × 6 grid on the floor.</div>
        <div class="step up" style="--d:1.6s"><b>2</b>Add a charging station and a few chairs.</div>
        <div class="step up" style="--d:2.8s"><b>3</b>The teacher plays the robot. No device.</div>
      </div>
    </div>`,
  });

  // 5. Write the code
  list.push({
    seconds: 8,
    html: `<div class="scene trio">
      ${floor({ extra: `<div class="token pop" style="transform:translate(${START[0] * CELL + 7}px,${START[1] * CELL + 7}px);--d:.2s">${''}</div>` })}
      <div class="cards">${PROG_BUG.map((k, i) => card(k, { cls: 'drop', style: `--d:${0.6 + i * 0.28}s` })).join('')}</div>
      <div class="caption">
        <div class="eyebrow up">Write the program</div>
        <h2 class="up" style="--d:.3s">Groups write code on cards.</h2>
        <p class="lead up" style="--d:.9s">One card is one move. The goal: get the robot to its charger.</p>
      </div>
    </div>`,
    css: `.token{display:none}`,
  });

  // 6. Run: the robot follows the buggy program and bumps the chair
  {
    const step = 0.85, t0 = 1.0;
    const sim = simulate(PROG_BUG);
    const k = robotKeyframes('run1', sim.states, step);
    const [bx, by] = cellXY(sim.bumped.at);
    list.push({
      seconds: 12,
      html: `<div class="scene trio">
        ${floor({ extra: `<div class="token" style="animation:run1 ${k.total}s linear ${t0}s both">${robotToken()}</div><div class="burst pop" style="left:${bx - 10}px;top:${by + 20}px;--d:${t0 + k.total + 0.1}s">BUMP!</div>` })}
        <div class="cards prog1">${PROG_BUG.map((c) => card(c)).join('')}</div>
        <div class="caption">
          <div class="eyebrow up">Run it</div>
          <h2 class="up" style="--d:.3s">The robot follows every card exactly.</h2>
          <h2 class="up" style="--d:${t0 + k.total + 0.6}s;color:${C.coral}">Even the wrong ones.</h2>
        </div>
      </div>`,
      css: `${k.css}${highlightCss(PROG_BUG.length, sim.states, step, t0, 'prog1')}.token .robot-svg{display:block}.token{width:${CELL - 14}px}`,
    });
  }

  // 7. Debug: find the missing FORWARD, fix it, reach the charger
  {
    const step = 0.5, t0 = 4.6;
    const sim = simulate(PROG_FIX);
    const k = robotKeyframes('run2', sim.states, step);
    const [cx, cy] = cellXY(CHARGER);
    list.push({
      seconds: 12,
      html: `<div class="scene trio">
        ${floor({ extra: `<div class="token" style="animation:run2 ${k.total}s linear ${t0}s both">${robotToken()}</div><div class="burst pop" style="background:${C.teal};left:${cx - 230}px;top:${cy - 118}px;--d:${t0 + k.total + 0.1}s">CHARGED ✓</div>` })}
        <div class="cards prog2">${PROG_FIX.map((c, i) => card(c, { cls: i === 3 ? 'newcard' : '' })).join('')}</div>
        <div class="caption">
          <div class="eyebrow up">Debug it · C3.2</div>
          <div class="bubble up" style="--d:.5s">The bug was <span class="fill">one FORWARD missing</span>. It made the robot <span class="fill">turn too early</span>.</div>
          <p class="lead up" style="--d:2.4s;margin-top:20px">Add the card. Run it again.</p>
        </div>
      </div>`,
      css: `${k.css}${highlightCss(PROG_FIX.length, sim.states, step, t0, 'prog2')}.newcard{animation:newc .6s cubic-bezier(.3,1.6,.5,1) 3.2s both, lit .5s ease var(--hl) both}@keyframes newc{from{opacity:0;transform:translateX(-120px) scale(.6)}}.cards{gap:9px}.card{padding:9px 16px}`,
    });
  }

  // 8. Repeats: nine cards become three
  list.push({
    seconds: 9,
    html: `<div class="scene quad">
      <div class="cards long" style="gap:8px">${PROG_FIX.map((c) => card(c, { cls: 'mini' })).join('')}</div>
      <svg class="pop" style="--d:1.4s" viewBox="0 0 24 24" width="110" height="110"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="${C.teal}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <div class="cards">${[{ rep: 4, body: ['F'] }, 'R', { rep: 4, body: ['F'] }].map((c, i) => card(c, { cls: 'pop', style: `--d:${1.8 + i * 0.45}s` })).join('')}</div>
      <div class="caption">
        <div class="eyebrow up">Repeat · C3.1</div>
        <h2 class="up" style="--d:.3s">Nine cards become three.</h2>
        <p class="lead up" style="--d:3.4s">Then the challenge: a repeat <em class="hl">inside</em> a repeat.</p>
      </div>
    </div>`,
    css: `.long{animation:dim .6s ease 1.6s both}@keyframes dim{to{opacity:.35}}`,
  });

  // 9. Skills
  const skills = ['Sequencing steps in order', 'Repeats and nested repeats', 'Finding and fixing bugs', 'Explaining cause and effect', 'Working as a team'];
  list.push({
    seconds: 8,
    html: `<div class="scene pair">
      <div style="display:grid;gap:24px"><div class="eyebrow up">Skills learned</div><h2 class="up" style="--d:.2s;font-size:84px">What students practise</h2></div>
      <div style="display:grid;gap:30px">${skills.map((s, i) => `<div class="check up" style="--d:${0.6 + i * 0.55}s"><i><svg viewBox="0 0 24 24"><path d="${ICON.check}"/></svg></i>${s}</div>`).join('')}</div>
    </div>`,
  });

  // 10. Why it works in Grade 4
  list.push({
    seconds: 14,
    html: `<div class="scene" style="display:grid;gap:40px;align-content:center">
      <div class="eyebrow up">Why it works in Grade 4</div>
      <div class="tierbar up" style="--d:.3s;justify-self:start"><span style="width:18px;height:18px;border-radius:5px;background:${C.teal}"></span>Learn About AI · Grades 2 to 4: students don’t use AI. They learn what it is.</div>
      <div class="why">
        <div class="up" style="--d:1.4s"><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4zM4 10h16M10 4v16"/></svg><b>Concrete</b><span>Every step walks across the floor, so cause and effect is impossible to miss.</span></div>
        <div class="up" style="--d:3.2s"><svg viewBox="0 0 24 24"><path d="M12 3a4 4 0 014 4v4a4 4 0 01-8 0V7a4 4 0 014-4zM5 11a7 7 0 0014 0M12 18v3"/></svg><b>Visible</b><span>No device. All the thinking happens out loud, in the room, where you can assess it.</span></div>
        <div class="up" style="--d:5s"><svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0012 3z"/></svg><b>Foundational</b><span>Every program is a list of human decisions. That is the first step to understanding that AI is made by people too.</span></div>
      </div>
    </div>`,
  });

  // 11. Evidence
  list.push({
    seconds: 7,
    html: `<div class="scene pair">
      <div style="display:grid;gap:26px"><div class="eyebrow up">Evidence of learning</div><h2 class="up" style="--d:.2s;font-size:76px">What the teacher collects</h2>
        <p class="lead up" style="--d:.8s">Each group’s final code cards, and one sentence:</p></div>
      <div class="bubble pop" style="--d:1.3s;font-size:44px">The bug was <span class="fill" style="min-width:220px">&nbsp;</span>.<br>It made the robot <span class="fill" style="min-width:220px">&nbsp;</span>.</div>
    </div>`,
  });

  // 12. Outro
  list.push({
    seconds: 6,
    html: `<div class="scene" style="display:grid;place-items:center;text-align:center;background:${C.ink};color:#fff">
      <div style="display:grid;gap:30px;justify-items:center">
        <div class="pop" style="--d:.1s">${logo('#fff', { size: 150, build: true, delay: 0.1 })}</div>
        <h2 class="up" style="--d:.6s;font-size:80px">The full lesson is free.</h2>
        <p class="up" style="--d:1s;font:600 38px Jakarta;color:#BFD9D2">Steps, materials and curriculum links</p>
        <div class="up" style="--d:1.4s;font:700 48px Mono;color:${C.sun}">growthway.ca/projects</div>
      </div>
    </div>`,
    bg: C.ink,
  });
  return list;
}

// Logo build animation styles (the ring draws, the bar slides, the leaves grow), as in the reel style.
const LOGO_CSS = `.logo.build .ring{stroke-dasharray:100;animation:ring .9s ease var(--ld) both}@keyframes ring{from{stroke-dashoffset:100}}
.logo.build .bar{animation:bar .5s ease calc(var(--ld) + .6s) both;transform-box:fill-box;transform-origin:left}@keyframes bar{from{transform:scaleX(0)}}
.logo.build .leaf{animation:leaf .6s cubic-bezier(.3,1.5,.5,1) calc(var(--ld) + .8s) both;transform-box:fill-box;transform-origin:50% 100%}@keyframes leaf{from{transform:scale(0)}}`;

async function record(browser, html, seconds, file) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  const dir = await mkdtemp(path.join(os.tmpdir(), 'exp-'));
  try {
    await pg.setContent(html);
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const frames = Math.round(seconds * FPS);
    const endMs = await pg.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => a.effect?.getComputedTiming().endTime ?? 0)));
    const lastLive = Math.min(frames - 1, Math.ceil((endMs / 1000) * FPS) + 1);
    const f = (i) => path.join(dir, `${String(i).padStart(4, '0')}.jpg`);
    for (let i = 0; i <= lastLive; i++) {
      await pg.evaluate((t) => document.getAnimations().forEach((a) => (a.currentTime = t)), (i * 1000) / FPS);
      await pg.screenshot({ path: f(i), type: 'jpeg', quality: 90 });
    }
    for (let i = lastLive + 1; i < frames; i++) await copyFile(f(lastLive), f(i));
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20', file]);
  } finally {
    await pg.close();
    await rm(dir, { recursive: true, force: true });
  }
}

async function still(browser, html, at, file) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  try {
    await pg.setContent(html);
    await pg.evaluate(() => document.fonts.ready);
    await pg.evaluate((t) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t; }), at * 1000);
    await pg.screenshot({ path: file, type: 'png' });
  } finally {
    await pg.close();
  }
}

const fontCss = await fonts();
const list = scenes().map((s) => ({ ...s, page: page(fontCss, s.html, (s.css ?? '') + LOGO_CSS, { bg: s.bg }) }));
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
try {
  // One still per scene near its end, for review.
  const shots = [];
  for (const [i, s] of list.entries()) {
    const f = path.join(OUT, `still-${String(i + 1).padStart(2, '0')}.png`);
    await still(browser, s.page, s.seconds - 0.2, f);
    shots.push(f);
  }
  await copyFile(shots[0], path.join(OUT, 'poster.png'));
  const pg = await browser.newPage({ viewport: { width: 1600, height: 100 } });
  const imgs = await Promise.all(shots.map(async (f) => `<img src="data:image/png;base64,${(await readFile(f)).toString('base64')}">`));
  await pg.setContent(`<style>body{margin:0;background:#10211C;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:12px}img{width:100%;border-radius:8px}</style>${imgs.join('')}`);
  await pg.screenshot({ path: path.join(OUT, 'preview.png'), fullPage: true });
  await pg.close();

  if (!STILLS) {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'expl-'));
    const clips = [];
    for (const [i, s] of list.entries()) {
      const clip = path.join(tmp, `${i}.mp4`);
      await record(browser, s.page, s.seconds, clip);
      clips.push(clip);
      console.log(`scene ${i + 1}/${list.length} recorded`);
    }
    await writeFile(path.join(tmp, 'list.txt'), clips.map((c) => `file '${c}'`).join('\n'));
    const silent = path.join(tmp, 'silent.mp4');
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', silent]);
    const total = list.reduce((n, s) => n + s.seconds, 0);
    const wav = path.join(tmp, 'music.wav');
    await writeFile(wav, musicBed(total, { mood: 'bright', seed: 4242 }));
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-filter_complex', `[1:a]volume=0.55,afade=t=out:st=${total - 2.5}:d=2.5[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'explainer.mp4')]);
    await rm(tmp, { recursive: true, force: true });
    console.log(`explainer.mp4: ${total}s`);
  }
} finally {
  await browser.close();
}
