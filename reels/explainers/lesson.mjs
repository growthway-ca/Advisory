// Lesson explainer template, in the Growthway palette (Forest, Sage, Oat, Copper).
//   16:9 (default): instructional, for the lesson page. Title (logo + Growthway) -> where it fits (quoted Ontario
//     expectations) -> goal -> how it runs -> demo -> what must stay human -> skills -> why it works -> evidence ->
//     "Book a PD day at growthway.ca". About 60-75 s.
//   9:16 (--portrait): a 40-45 s hook cut for Instagram/LinkedIn. Opens on the demo's payoff under the hook line ->
//     how it runs -> curriculum proof -> why it works -> "The full lesson is free" + a share nudge.
// Lesson content lives in lessons.mjs. Curriculum quotes must be word for word from the Ministry site.
// Run: node reels/explainers/lesson.mjs <lesson-id> [--portrait] [--stills]
//   -> reels/explainers/out/<lesson-id>[-vertical]/{explainer.mp4, poster.png, preview.png}
import { existsSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { fonts, logo } from '../growthway/style.mjs';
import { hashSeed, musicBed } from '../growthway/music.mjs';
import { LESSONS } from './lessons.mjs';
import { robotKit } from './robot-kit.mjs';
import { mix } from './sfx.mjs';

const run = promisify(execFile);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ID = process.argv[2];
const P = process.argv.includes('--portrait');
const STILLS = process.argv.includes('--stills');
const L = LESSONS[ID];
if (!L) {
  console.error(`Unknown lesson "${ID}". Known: ${Object.keys(LESSONS).join(', ')}`);
  process.exit(1);
}
const OUT = path.join(HERE, 'out', P ? `${ID}-vertical` : ID);
const W = P ? 1080 : 1920, H = P ? 1920 : 1080, FPS = 30;
const CHROMIUM = process.env.PW_CHROMIUM ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);

// Growthway palette. Copper is the one accent; Sage marks highlights and "correct".
const C = { forest: '#1F3D2C', ink: '#1F3D2C', sage: '#DCEAC9', oat: '#F7F5EE', copper: '#C4632A', paper: '#FFFFFF', mute: '#5E6B60', line: '#E2DDD0' };
const TIER = {
  learn: { name: 'Learn About AI', grades: 'Grades 2 to 4', rule: 'Students don’t use AI. They learn what it is from their teacher.' },
  engage: { name: 'Engage With AI', grades: 'Grades 5 to 7', rule: 'Students use only a tool their teacher built or chose, inside the teacher’s limits.' },
  build: { name: 'Build With AI', grades: 'Grades 8 to 12', rule: 'Students use AI to build, and disclose how they used it.' },
};
const T = TIER[L.tier];
const GLYPH = {
  business: '<path d="M4 9.5h16v10.5H4zM3.5 9.5L5.5 4h13l2 5.5M9.5 20v-6h5v6M9 4v5.5M15 4v5.5"/>',
  science: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5.4 17.4A2 2 0 007.1 20.5h9.8a2 2 0 001.7-3.1l-5.1-8.7V3.5M7.6 14.5h8.8"/>',
  math: '<path d="M7.5 4v7M4 7.5h7M13.5 7.5h6.5M4.8 14.3l5.4 5.4M10.2 14.3l-5.4 5.4M13.5 17h6.5M16.75 14h.01M16.75 20h.01"/>',
  social: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z"/>',
  language: '<path d="M4 5.5h16v10H9l-5 4v-14zM8 9.5h8M8 12.5h5"/>',
  code: '<path d="M8.5 7.5L4 12l4.5 4.5M15.5 7.5L20 12l-4.5 4.5M13.5 4.5l-3 15"/>',
  ai: '<path d="M12 3l2.2 6.3L20.5 11.5l-6.3 2.2L12 20l-2.2-6.3L3.5 11.5l6.3-2.2z"/>',
};
const icon = (size) => `<div class="appicon" style="--s:${size}px"><svg viewBox="0 0 24 24">${GLYPH[L.glyph]}</svg></div>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = (s) => esc(s).replace(/\[\[(.*?)\]\]/g, '<em class="hl">$1</em>');
const hlOnly = (s) => (s.match(/\[\[(.*?)\]\]/) ?? [null, s])[1];
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const kit = robotKit({ C, P });

const css = (fontCss) => `${fontCss}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${C.oat};color:${C.ink};font-family:Jakarta,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.scene{position:absolute;inset:0;padding:${P ? '170px 70px 230px' : '90px 120px'};display:grid;align-content:center;gap:${P ? 40 : 34}px}
.eyebrow{font:600 ${P ? 30 : 26}px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;color:${C.copper}}
h1{font:800 ${P ? 112 : 124}px/1 Jakarta;letter-spacing:-.035em}
h2{font:800 ${P ? 76 : 66}px/1.06 Jakarta;letter-spacing:-.03em}
.lead{font:600 ${P ? 42 : 34}px/1.4 Jakarta;color:${C.mute}}
em.hl{font-style:normal;background:linear-gradient(transparent 56%,${C.sage} 56%);padding:0 4px}
.up{animation:up .55s cubic-bezier(.2,.9,.3,1) calc(var(--d,0s) * var(--k,1)) both}
.pop{animation:pop .45s cubic-bezier(.3,1.6,.5,1) calc(var(--d,0s) * var(--k,1)) both}
.fade{animation:fade .5s ease calc(var(--d,0s) * var(--k,1)) both}
.drop{animation:drop .5s cubic-bezier(.3,1.5,.5,1) calc(var(--d,0s) * var(--k,1)) both}
@keyframes up{from{opacity:0;transform:translateY(34px)}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes fade{from{opacity:0}}
@keyframes drop{from{opacity:0;transform:translateY(-70px) rotate(-8deg)}}
.appicon{width:var(--s);height:var(--s);border-radius:calc(var(--s)*.23);display:grid;place-items:center;background:${C.sage}}
.appicon svg{width:54%;height:54%;fill:none;stroke:${C.forest};stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.dark{background:${C.forest};color:${C.oat}}
.dark .eyebrow{color:${C.sage}}
.brandbar{position:absolute;z-index:3;top:${P ? 100 : 70}px;left:${P ? 70 : 120}px;display:flex;align-items:center;gap:18px;font:800 ${P ? 46 : 40}px/1 Jakarta;letter-spacing:-.02em;color:${C.oat}}
.title{grid-template-columns:${P ? '1fr' : '1.35fr 1fr'};align-items:center}
.title .art{justify-self:center;transform:rotate(-6deg)}
.title p{font:600 ${P ? 44 : 36}px/1.38 Jakarta;color:${C.sage};max-width:920px}
.chips{display:flex;flex-wrap:wrap;gap:12px}
.chips span{padding:10px 18px;border-radius:30px;background:rgba(220,234,201,.16);font:700 ${P ? 28 : 24}px Jakarta;color:${C.oat}}
.chips span.t{background:${C.sage};color:${C.forest}}
.quotes{display:grid;grid-template-columns:${P ? '1fr' : 'repeat(auto-fit,minmax(0,1fr))'};gap:24px}
.quote{background:${C.paper};border-radius:20px;padding:26px 30px;border-left:10px solid ${C.copper};display:grid;gap:12px;align-content:start}
.quote p{font:600 ${P ? 34 : 27}px/1.45 Jakarta}
.code{justify-self:start;font:700 ${P ? 30 : 26}px Mono;padding:6px 14px;border-radius:8px;background:${C.forest};color:${C.oat}}
.course{font:600 ${P ? 26 : 22}px Jakarta;color:${C.mute}}
.small{font:600 ${P ? 26 : 22}px Jakarta;color:${C.mute}}
.split{display:grid;grid-template-columns:${P ? '1fr' : '0.9fr 1.1fr'};gap:${P ? 46 : 80}px;align-items:center}
.steps{display:grid;gap:${P ? 24 : 20}px}
.step{display:flex;gap:22px;align-items:flex-start;font:700 ${P ? 40 : 32}px/1.3 Jakarta}
.step b{flex:none;width:${P ? 60 : 52}px;height:${P ? 60 : 52}px;border-radius:50%;display:grid;place-items:center;background:${C.forest};color:${C.oat};font:800 ${P ? 28 : 26}px Jakarta}
.paper{background:${C.paper};border:3px solid ${C.ink};border-radius:18px;box-shadow:0 6px 0 ${C.ink}}
.bubble{background:${C.paper};border:3px solid ${C.ink};border-radius:24px;padding:24px 28px;font:700 ${P ? 36 : 30}px/1.35 Jakarta;box-shadow:0 6px 0 ${C.ink};position:relative}
.bubble.tail:after{content:'';position:absolute;left:56px;bottom:-24px;border:13px solid transparent;border-top:18px solid ${C.ink}}
.fill{display:inline-block;min-width:150px;border-bottom:4px solid ${C.copper};color:${C.copper}}
.mark{flex:none;width:${P ? 58 : 50}px;height:${P ? 58 : 50}px;border-radius:14px;display:grid;place-items:center;font:800 ${P ? 34 : 30}px Jakarta;border:3px solid ${C.ink}}
.mark.y{background:${C.forest};color:${C.sage}}.mark.n{background:${C.copper};color:#fff}.mark.q{background:${C.sage};color:${C.forest}}
.callout{background:${C.forest};color:${C.oat};border-radius:26px;padding:${P ? '44px 40px' : '48px 56px'};display:grid;gap:16px}
.callout .eyebrow{color:${C.sage}}
.callout p{font:800 ${P ? 58 : 58}px/1.18 Jakarta;letter-spacing:-.02em}
.callout em.hl{background:linear-gradient(transparent 56%,rgba(196,99,42,.85) 56%)}
.check{display:flex;align-items:center;gap:24px;font:800 ${P ? 50 : 44}px/1.12 Jakarta;letter-spacing:-.02em}
.check i{flex:none;width:${P ? 66 : 58}px;height:${P ? 66 : 58}px;border-radius:16px;background:${C.sage};display:grid;place-items:center}
.check i svg{width:60%;height:60%;fill:none;stroke:${C.forest};stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.tierbar{justify-self:start;display:inline-flex;align-items:center;gap:16px;padding:14px 22px;border-radius:14px;background:${C.sage};font:700 ${P ? 32 : 28}px/1.35 Jakarta;color:${C.forest}}
.why{display:grid;grid-template-columns:${P ? '1fr' : 'repeat(3,1fr)'};gap:${P ? 22 : 26}px}
.why div{background:${C.paper};border:3px solid ${C.ink};border-radius:24px;padding:${P ? '26px 30px' : '30px'};box-shadow:0 7px 0 ${C.ink};display:grid;gap:8px;align-content:start}
.why b{font:800 ${P ? 44 : 38}px Jakarta;letter-spacing:-.02em;color:${C.copper}}
.why span{font:600 ${P ? 32 : 27}px/1.4 Jakarta}
.hook{display:grid;gap:18px}
.hook h1{font-size:${P ? 92 : 96}px;line-height:1.02}
.hook h1 em{font-style:normal;color:${C.copper}}
.proof{display:grid;gap:18px}
.proof div{display:flex;gap:18px;align-items:baseline;font:700 ${P ? 38 : 32}px/1.35 Jakarta}
.outro{justify-items:center;text-align:center}
.cta{font:800 ${P ? 74 : 72}px/1.08 Jakarta;letter-spacing:-.03em;max-width:1500px}
.url{font:700 ${P ? 52 : 50}px Mono;color:${C.copper}}
.share{display:inline-flex;align-items:center;gap:16px;padding:18px 28px;border-radius:40px;background:${C.sage};color:${C.forest};font:800 ${P ? 40 : 34}px Jakarta}
.share svg{width:40px;height:40px;fill:none;stroke:${C.forest};stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.prompt{font:700 ${P ? 34 : 30}px Mono;letter-spacing:.08em;text-transform:uppercase;color:${C.sage}}
.dark .url{color:${C.sage}}
.lockup{position:absolute;z-index:6;top:56px;left:56px;display:flex;align-items:center;gap:12px;font:800 28px Jakarta;color:${C.forest};opacity:.55}
${kit.css}
${L.css ? L.css({ C, P }) : ''}
`;

const LOGO_CSS = `.logo.build .ring{stroke-dasharray:100;animation:ring .8s ease var(--ld) both}@keyframes ring{from{stroke-dashoffset:100}}
.logo.build .bar{animation:bar .45s ease calc(var(--ld) + .5s) both;transform-box:fill-box;transform-origin:left}@keyframes bar{from{transform:scaleX(0)}}
.logo.build .leaf{animation:leaf .5s cubic-bezier(.3,1.5,.5,1) calc(var(--ld) + .7s) both;transform-box:fill-box;transform-origin:50% 100%}@keyframes leaf{from{transform:scale(0)}}`;

const page = (fontCss, body, { k = 1, extra = '' } = {}) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css(fontCss)}${LOGO_CSS}${extra}</style></head><body style="--k:${k}">${body}</body></html>`;

const brand = (d = 0.05) => `<div class="brandbar fade" style="--d:${d}s">${logo(C.oat, { size: P ? 72 : 60, build: true, delay: d })}Growthway</div>`;
// The vertical end card: copper share prompt, the logo building in the centre, the free-lesson line.
function verticalOutro(shareTo, { fast = false } = {}) {
  const d = fast ? [0.05, 0.1, 0.15, 0.85, 1.05] : [0.15, 0.3, 0.35, 1.4, 1.8];
  return `<div class="scene dark outro" style="gap:${fast ? 38 : 46}px">
      <div class="prompt up" style="--d:${d[0]}s">Send to a ${esc(shareTo)}</div>
      <div class="pop" style="--d:${d[1]}s">${logo(C.oat, { size: fast ? 220 : 260, build: true, delay: d[2] })}</div>
      <div class="cta up" style="--d:${d[3]}s">The full lesson is free.</div>
      <div class="url up" style="--d:${d[4]}s">growthway.ca/projects</div></div>`;
}
// A faint Growthway Projects lockup that stays in the corner, so a swipe-away still sees the brand.
const lockup = () => `<div class="lockup">${logo(C.forest, { size: 40 })}Growthway Projects</div>`;
const ctx = { C, P, esc, rich, kit, icon, logo, lockup, verticalOutro };

// ---------- 16:9: instructional, for the lesson page ----------
function wide() {
  const S = [];
  const n = L.expectations.length;
  S.push({ seconds: 4.5, html: `${brand()}<div class="scene title dark">
      <div style="display:grid;gap:24px">
        <div class="eyebrow up" style="--d:.15s">Free lesson · ${esc(L.gradeText)} ${esc(L.subject)}</div>
        <h1 class="up" style="--d:.25s">${esc(L.title)}</h1>
        <p class="up" style="--d:.55s">${esc(L.hook)}</p>
        <div class="chips up" style="--d:.8s"><span class="t">${esc(T.name)}</span>${L.facts.map((f) => `<span>${esc(f)}</span>`).join('')}</div>
      </div>
      <div class="art pop" style="--d:.35s">${icon(380)}</div></div>` });
  S.push({ seconds: 2.4 + n * 1.6, html: `<div class="scene">
      <div class="eyebrow up">Where it fits</div>
      <h2 class="up" style="--d:.1s">${esc(L.courseLine)}</h2>
      <div class="quotes">${L.expectations.map((e, i) => `<div class="quote up" style="--d:${0.4 + i * 0.5}s"><span class="code">${esc(e.code)}</span><span class="course">${esc(e.course)}</span><p>“${rich(e.quote)}”</p></div>`).join('')}</div>
      <div class="small fade" style="--d:${0.6 + n * 0.5}s">Quoted from the Ontario curriculum (dcp.edu.gov.on.ca)</div></div>` });
  S.push({ seconds: 4.5, html: `<div class="scene" style="max-width:1560px">
      <div class="eyebrow up">The goal</div>
      <h2 class="up" style="--d:.1s;font-size:74px">${rich(L.goal[0])}</h2>
      <h2 class="up" style="--d:.7s;font-size:74px;color:${C.copper}">${rich(L.goal[1])}</h2></div>` });
  S.push({ seconds: 2 + L.steps.length * 1.05, html: `<div class="scene split">
      <div style="display:grid;gap:18px"><div class="eyebrow up">How it runs · ${esc(L.time)}</div><h2 class="up" style="--d:.1s">${esc(L.stepsTitle)}</h2></div>
      <div class="steps">${L.steps.map((s, i) => `<div class="step up" style="--d:${0.35 + i * 0.6}s"><b>${i + 1}</b><span>${esc(s)}</span></div>`).join('')}</div></div>` });
  for (const d of [L.demo, L.demo2].filter(Boolean)) S.push({ seconds: d.wSeconds ?? +(d.seconds * 0.75).toFixed(1), k: d.wK ?? 0.72, html: d.html({ ...ctx, V: false }), extra: d.css?.({ ...ctx, V: false }) ?? '' });
  S.push({ seconds: 4, html: `<div class="scene"><div class="callout up"><span class="eyebrow">What must stay human</span><p>${rich(L.human)}</p></div></div>` });
  S.push({ seconds: 2 + L.skills.length * 0.65, html: `<div class="scene split">
      <div style="display:grid;gap:18px"><div class="eyebrow up">Skills learned</div><h2 class="up" style="--d:.1s;font-size:76px">What students practise</h2></div>
      <div style="display:grid;gap:26px">${L.skills.map((s, i) => `<div class="check up" style="--d:${0.3 + i * 0.3}s"><i>${CHECK}</i>${esc(s)}</div>`).join('')}</div></div>` });
  S.push({ seconds: 7.5, html: `<div class="scene">
      <div class="eyebrow up">Why it works in ${esc(L.gradeText)}</div>
      <div class="tierbar up" style="--d:.15s">${esc(T.name)} · ${esc(T.grades)}: ${esc(T.rule)}</div>
      <div class="why">${L.why.map((w, i) => `<div class="up" style="--d:${0.5 + i * 0.6}s"><b>${esc(w.b)}</b><span>${esc(w.s)}</span></div>`).join('')}</div></div>` });
  S.push({ seconds: 4.5, html: `<div class="scene split">
      <div style="display:grid;gap:20px"><div class="eyebrow up">Evidence of learning</div><h2 class="up" style="--d:.1s">What the teacher collects</h2><p class="lead up" style="--d:.4s">${esc(L.evidence.lead)}</p></div>
      <div class="bubble pop" style="--d:.7s;font-size:40px">${L.evidence.frame}</div></div>` });
  // They're already on the free lesson page: sell the PD day instead.
  S.push({ seconds: 6, html: `<div class="scene dark outro">
      <div class="pop" style="--d:.1s">${logo(C.oat, { size: 130, build: true, delay: 0.1 })}</div>
      <div class="cta up" style="--d:.5s">Want AI-resistant lessons like this built for your faculty?</div>
      <div class="url up" style="--d:1s">Book a PD day at growthway.ca</div></div>` });
  return S;
}

// ---------- 9:16: 40-45 s hook cut ----------
function vertical() {
  const S = [];
  // 1. Open on the payoff, hook line on top from frame one.
  for (const [i, d] of [L.demo, L.demo2].filter(Boolean).entries()) S.push({ seconds: d.vSeconds ?? 13, k: d.vK ?? 0.55, html: d.html({ ...ctx, V: true, hook: L.vhook, first: i === 0 }), extra: d.css?.({ ...ctx, V: true }) ?? '' });
  // 2. How it runs, in three beats.
  const steps = L.vsteps ?? L.steps.slice(0, 3);
  S.push({ seconds: 6.5, html: `<div class="scene">
      <div class="eyebrow up">How it runs · ${esc(L.time)}</div>
      <h2 class="up" style="--d:.1s">${esc(L.stepsTitle)}</h2>
      <div class="steps">${steps.map((s, i) => `<div class="step up" style="--d:${0.4 + i * 0.5}s"><b>${i + 1}</b><span>${esc(s)}</span></div>`).join('')}</div></div>` });
  // 3. The curriculum proof, once they've stopped scrolling.
  S.push({ seconds: 6, html: `<div class="scene">
      <div class="eyebrow up">It’s in the curriculum</div>
      <h2 class="up" style="--d:.1s">${esc(L.courseLine)}</h2>
      <div class="proof">${L.expectations.map((e, i) => `<div class="up" style="--d:${0.5 + i * 0.45}s"><span class="code">${esc(e.code)}</span><span>“…${esc(hlOnly(e.quote))}…”</span></div>`).join('')}</div>
      <div class="small fade" style="--d:1.6s">Ontario curriculum, quoted word for word</div></div>` });
  // 4. Why it works at this age.
  S.push({ seconds: 7.5, html: `<div class="scene">
      <div class="eyebrow up">Why it works in ${esc(L.gradeText)}</div>
      <div class="tierbar up" style="--d:.15s">${esc(T.name)}: ${esc(T.rule)}</div>
      <div class="why">${L.why.map((w, i) => `<div class="up" style="--d:${0.5 + i * 0.5}s"><b>${esc(w.b)}</b><span>${esc(w.s)}</span></div>`).join('')}</div></div>` });
  // 5. Free lesson + share nudge, logo building in the middle of the card.
  S.push({ seconds: 7, html: verticalOutro(L.shareTo) });
  return S;
}

async function record(browser, html, seconds, file) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  const dir = await mkdtemp(path.join(os.tmpdir(), 'lesson-'));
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
const list = (P ? (L.vertical ? L.vertical(ctx) : vertical()) : wide()).map((s) => ({ ...s, page: page(fontCss, s.html, { k: s.k ?? 1, extra: s.extra ?? '' }) }));
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
if (process.env.DUMP) for (const [i, sc] of list.entries()) await writeFile(path.join(OUT, `scene-${i + 1}.html`), sc.page);
const browser = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
try {
  const shots = [];
  for (const [i, s] of list.entries()) {
    const f = path.join(OUT, `still-${String(i + 1).padStart(2, '0')}.png`);
    await still(browser, s.page, s.seconds - 0.2, f);
    shots.push(f);
  }
  // Cover: the title card (16:9), or the hook scene once its payoff has landed (9:16).
  await copyFile(shots[0], path.join(OUT, 'poster.png'));
  const pg = await browser.newPage({ viewport: { width: 1600, height: 100 } });
  const imgs = await Promise.all(shots.map(async (f) => `<img src="data:image/png;base64,${(await readFile(f)).toString('base64')}">`));
  await pg.setContent(`<style>body{margin:0;background:#1F3D2C;display:grid;grid-template-columns:repeat(${P ? 5 : 4},1fr);gap:12px;padding:12px}img{width:100%;border-radius:8px}</style>${imgs.join('')}`);
  await pg.screenshot({ path: path.join(OUT, 'preview.png'), fullPage: true });
  await pg.close();
  const total = list.reduce((n, s) => n + s.seconds, 0);
  if (!STILLS) {
    const tmp = await mkdtemp(path.join(os.tmpdir(), 'lessonv-'));
    const clips = [];
    for (const [i, s] of list.entries()) {
      const clip = path.join(tmp, `${i}.mp4`);
      await record(browser, s.page, s.seconds, clip);
      clips.push(clip);
    }
    await writeFile(path.join(tmp, 'list.txt'), clips.map((c) => `file '${c}'`).join('\n'));
    const silent = path.join(tmp, 'silent.mp4');
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-c', 'copy', silent]);
    const wav = path.join(tmp, 'music.wav');
    // Sound effects: each scene can list [seconds-into-scene, sound, gain?] cues.
    const cues = [];
    let at = 0;
    for (const sc of list) { for (const [t, name, g] of sc.sfx ?? []) cues.push([at + t, name, g]); at += sc.seconds; }
    await writeFile(wav, mix(musicBed(total + 1, { mood: L.mood ?? 'bright', seed: hashSeed(ID) }), cues, total, { musicGain: cues.length ? 0.4 : 0.55 }));
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'explainer.mp4')]);
    await rm(tmp, { recursive: true, force: true });
  }
  console.log(`${ID}${P ? ' (vertical)' : ''}: ${total.toFixed(1)}s${STILLS ? ' (stills)' : ''}`);
} finally {
  await browser.close();
}
