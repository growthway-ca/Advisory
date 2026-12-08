// Lesson explainer template: one animated video per Growthway project, 16:9 (lesson page) or 9:16 (--portrait,
// Instagram/LinkedIn). Scenes: title (logo + Growthway name), where it fits (quoted Ontario expectations), the goal,
// how it runs, a lesson-specific demo, what must stay human, skills, why it works at this age, evidence, outro.
// Lesson content lives in lessons.mjs. Every curriculum quote must come from the Ministry site, word for word.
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

// Tier colours match the project library: teal = Learn (2-4), amber = Engage (5-7), violet = Build (8-12).
const TIER = {
  learn: { name: 'Learn About AI', grades: 'Grades 2 to 4', rule: 'Students don’t use AI. They learn what it is from their teacher.', c: '#0B9E8C', dk: '#077567', bg: '#DDF3EF', title: '#0B9E8C' },
  engage: { name: 'Engage With AI', grades: 'Grades 5 to 7', rule: 'Students use only a tool their teacher built or chose, inside the teacher’s limits.', c: '#D98200', dk: '#9A5B00', bg: '#FDF1DC', title: '#B86E00' },
  build: { name: 'Build With AI', grades: 'Grades 8 to 12', rule: 'Students use AI to build, and disclose how they used it.', c: '#6D4AFF', dk: '#4B2FD1', bg: '#EEEAFF', title: '#5B3BEA' },
};
const T = TIER[L.tier];
const C = { bg: '#F2F5F4', ink: '#10211C', mute: '#5B6B66', paper: '#FFFFFF', sun: '#FFC23D', coral: '#F2675A', good: '#0B9E8C', line: '#D5E1DD' };

// Subject glyphs (same family as the library's project icons).
const GLYPH = {
  science: '<path d="M9.5 3.5h5M10.5 3.5v5.2L5.4 17.4A2 2 0 007.1 20.5h9.8a2 2 0 001.7-3.1l-5.1-8.7V3.5M7.6 14.5h8.8"/>',
  math: '<path d="M7.5 4v7M4 7.5h7M13.5 7.5h6.5M4.8 14.3l5.4 5.4M10.2 14.3l-5.4 5.4M13.5 17h6.5M16.75 14h.01M16.75 20h.01"/>',
  social: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5s1.2-6.1 3.6-8.5z"/>',
  ai: '<path d="M12 3l2.2 6.3L20.5 11.5l-6.3 2.2L12 20l-2.2-6.3L3.5 11.5l6.3-2.2z"/>',
};
const icon = (size, glyph = L.glyph) => `<div class="appicon" style="--s:${size}px"><svg viewBox="0 0 24 24">${GLYPH[glyph]}</svg></div>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// [[word]] highlights a phrase.
const rich = (s) => esc(s).replace(/\[\[(.*?)\]\]/g, '<em class="hl">$1</em>');
const CHECK = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

const css = (fontCss) => `${fontCss}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:${W}px;height:${H}px;overflow:hidden}
body{background:${C.bg};color:${C.ink};font-family:Jakarta,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
.scene{position:absolute;inset:0;padding:${P ? '170px 70px' : '90px 120px'};display:grid;align-content:center;gap:${P ? 44 : 36}px}
.eyebrow{font:600 ${P ? 30 : 26}px/1 Mono,monospace;letter-spacing:.08em;text-transform:uppercase;color:${T.c}}
h1{font:800 ${P ? 118 : 128}px/1 Jakarta;letter-spacing:-.035em}
h2{font:800 ${P ? 74 : 66}px/1.06 Jakarta;letter-spacing:-.03em}
.lead{font:600 ${P ? 42 : 34}px/1.4 Jakarta;color:${C.mute}}
em.hl{font-style:normal;background:linear-gradient(transparent 58%,${C.sun} 58%);padding:0 4px}
.up{animation:up .7s cubic-bezier(.2,.9,.3,1) var(--d,0s) both}
.pop{animation:pop .55s cubic-bezier(.3,1.6,.5,1) var(--d,0s) both}
.fade{animation:fade .6s ease var(--d,0s) both}
.drop{animation:drop .6s cubic-bezier(.3,1.5,.5,1) var(--d,0s) both}
@keyframes up{from{opacity:0;transform:translateY(40px)}}
@keyframes pop{from{opacity:0;transform:scale(.4)}}
@keyframes fade{from{opacity:0}}
@keyframes drop{from{opacity:0;transform:translateY(-80px) rotate(-8deg)}}
.appicon{width:var(--s);height:var(--s);border-radius:calc(var(--s)*.23);display:grid;place-items:center;background:linear-gradient(150deg,color-mix(in srgb,${T.c} 70%,#fff),${T.c} 55%,color-mix(in srgb,${T.c} 80%,#000));box-shadow:0 30px 60px -24px rgba(0,0,0,.45),inset 0 0 0 calc(var(--s)*.012) rgba(255,255,255,.35)}
.appicon svg{width:54%;height:54%;fill:none;stroke:#fff;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
/* title */
.brandbar{position:absolute;z-index:3;top:${P ? 110 : 70}px;left:${P ? 70 : 120}px;display:flex;align-items:center;gap:18px;font:800 ${P ? 46 : 40}px/1 Jakarta;letter-spacing:-.02em;color:#fff}
.title{grid-template-columns:${P ? '1fr' : '1.3fr 1fr'};align-items:center;color:#fff}
.title .art{justify-self:${P ? 'start' : 'center'};${P ? 'order:-1;' : ''}transform:rotate(-7deg)}
.title .eyebrow{color:rgba(255,255,255,.82)}
.title p{font:600 ${P ? 44 : 38}px/1.38 Jakarta;color:rgba(255,255,255,.92);max-width:900px}
.facts{display:flex;flex-wrap:wrap;gap:12px}
.facts span{padding:10px 18px;border-radius:30px;background:rgba(255,255,255,.18);font:700 ${P ? 28 : 24}px Jakarta;color:#fff}
/* quotes */
.quotes{display:grid;grid-template-columns:${P ? '1fr' : 'repeat(auto-fit,minmax(0,1fr))'};gap:28px}
.quote{background:${C.paper};border-radius:22px;padding:28px 32px;border-left:10px solid ${T.c};display:grid;gap:14px;align-content:start}
.quote p{font:600 ${P ? 34 : 28}px/1.45 Jakarta}
.code{justify-self:start;font:700 ${P ? 30 : 26}px Mono;padding:6px 14px;border-radius:8px;background:${C.ink};color:#fff}
.course{font:600 ${P ? 26 : 22}px Jakarta;color:${C.mute}}
.small{font:600 ${P ? 26 : 22}px Jakarta;color:${C.mute}}
/* steps */
.split{display:grid;grid-template-columns:${P ? '1fr' : '0.9fr 1.1fr'};gap:${P ? 50 : 80}px;align-items:center}
.steps{display:grid;gap:${P ? 26 : 22}px}
.step{display:flex;gap:22px;align-items:flex-start;font:700 ${P ? 38 : 32}px/1.3 Jakarta}
.step b{flex:none;width:${P ? 58 : 52}px;height:${P ? 58 : 52}px;border-radius:50%;display:grid;place-items:center;background:${T.c};color:#fff;font:800 ${P ? 28 : 26}px Jakarta}
/* paper cards */
.paper{background:${C.paper};border:3px solid ${C.ink};border-radius:18px;box-shadow:0 6px 0 ${C.ink}}
.bubble{background:${C.paper};border:3px solid ${C.ink};border-radius:24px;padding:24px 28px;font:700 ${P ? 36 : 30}px/1.35 Jakarta;box-shadow:0 6px 0 ${C.ink};position:relative}
.bubble.tail:after{content:'';position:absolute;left:56px;bottom:-24px;border:13px solid transparent;border-top:18px solid ${C.ink}}
.fill{display:inline-block;min-width:150px;border-bottom:4px solid ${T.c};color:${T.dk}}
.mark{flex:none;width:${P ? 58 : 50}px;height:${P ? 58 : 50}px;border-radius:14px;display:grid;place-items:center;font:800 ${P ? 34 : 30}px Jakarta;color:#fff;border:3px solid ${C.ink}}
.mark.y{background:${C.good}}.mark.n{background:${C.coral}}.mark.q{background:${C.sun};color:${C.ink}}
.callout{background:${C.ink};color:#fff;border-radius:26px;padding:${P ? '44px 40px' : '48px 56px'};display:grid;gap:16px}
.callout .eyebrow{color:${C.sun}}
.callout p{font:800 ${P ? 58 : 60}px/1.18 Jakarta;letter-spacing:-.02em}
.check{display:flex;align-items:center;gap:24px;font:800 ${P ? 50 : 44}px/1.12 Jakarta;letter-spacing:-.02em}
.check i{flex:none;width:${P ? 66 : 58}px;height:${P ? 66 : 58}px;border-radius:16px;background:${T.c};display:grid;place-items:center}
.check i svg{width:60%;height:60%;fill:none;stroke:#fff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.tierbar{justify-self:start;display:inline-flex;align-items:center;gap:16px;padding:14px 22px;border-radius:14px;background:${T.bg};font:700 ${P ? 32 : 28}px/1.35 Jakarta;color:${T.dk}}
.tierbar i{flex:none;width:18px;height:18px;border-radius:5px;background:${T.c}}
.why{display:grid;grid-template-columns:${P ? '1fr' : 'repeat(3,1fr)'};gap:${P ? 24 : 28}px}
.why div{background:${C.paper};border:3px solid ${C.ink};border-radius:24px;padding:${P ? '28px 32px' : '32px'};box-shadow:0 8px 0 ${C.ink};display:grid;gap:10px;align-content:start}
.why b{font:800 ${P ? 44 : 38}px Jakarta;letter-spacing:-.02em;color:${T.dk}}
.why span{font:600 ${P ? 34 : 28}px/1.4 Jakarta}
.outro{place-items:center;text-align:center;background:${C.ink};color:#fff;justify-items:center;align-content:center}
${L.css ? L.css({ C, T, P }) : ''}
`;

const page = (fontCss, body, { bg = C.bg } = {}) =>
  `<!doctype html><html><head><meta charset="utf-8"><style>${css(fontCss)}
.logo.build .ring{stroke-dasharray:100;animation:ring .9s ease var(--ld) both}@keyframes ring{from{stroke-dashoffset:100}}
.logo.build .bar{animation:bar .5s ease calc(var(--ld) + .6s) both;transform-box:fill-box;transform-origin:left}@keyframes bar{from{transform:scaleX(0)}}
.logo.build .leaf{animation:leaf .6s cubic-bezier(.3,1.5,.5,1) calc(var(--ld) + .8s) both;transform-box:fill-box;transform-origin:50% 100%}@keyframes leaf{from{transform:scale(0)}}
</style></head><body style="background:${bg}">${body}</body></html>`;

function scenes() {
  const S = [];
  // 1. Title: logo + Growthway name, lesson title, plain facts, the lesson icon.
  S.push({
    seconds: 6.5,
    bg: T.title,
    html: `<div class="brandbar fade" style="--d:.05s">${logo('#fff', { size: P ? 72 : 62, build: true, delay: 0.05 })}Growthway</div>
    <div class="scene title" style="background:${T.title}">
      <div style="display:grid;gap:28px">
        <div class="eyebrow up" style="--d:.2s">Free lesson · ${esc(L.gradeText)} ${esc(L.subject)}</div>
        <h1 class="up" style="--d:.35s">${esc(L.title)}</h1>
        <p class="up" style="--d:.8s">${esc(L.hook)}</p>
        <div class="facts up" style="--d:1.2s">${L.facts.map((f) => `<span>${esc(f)}</span>`).join('')}</div>
      </div>
      <div class="art pop" style="--d:.5s">${icon(P ? 300 : 420)}</div>
    </div>`,
  });

  // 2. Where it fits: the course and the quoted expectations.
  S.push({
    seconds: 4 + L.expectations.length * 2.6,
    html: `<div class="scene">
      <div class="eyebrow up">Where it fits</div>
      <h2 class="up" style="--d:.2s">${esc(L.courseLine)}</h2>
      <div class="quotes">${L.expectations.map((e, i) => `<div class="quote up" style="--d:${1 + i * 1.3}s"><span class="code">${esc(e.code)}</span><span class="course">${esc(e.course)}</span><p>“${rich(e.quote)}”</p></div>`).join('')}</div>
      <div class="small fade" style="--d:${1.4 + L.expectations.length * 1.3}s">Quoted from the Ontario curriculum (dcp.edu.gov.on.ca)</div>
    </div>`,
  });

  // 3. The goal.
  S.push({
    seconds: 7,
    html: `<div class="scene" style="max-width:${P ? 'none' : '1560px'}">
      <div class="eyebrow up">The goal</div>
      <h2 class="up" style="--d:.2s;font-size:${P ? 82 : 76}px">${rich(L.goal[0])}</h2>
      <h2 class="up" style="--d:1.5s;font-size:${P ? 82 : 76}px;color:${T.c}">${rich(L.goal[1])}</h2>
    </div>`,
  });

  // 4. How it runs.
  S.push({
    seconds: 3 + L.steps.length * 1.5,
    html: `<div class="scene split">
      <div style="display:grid;gap:20px"><div class="eyebrow up">How it runs · ${esc(L.time)}</div><h2 class="up" style="--d:.2s">${esc(L.stepsTitle)}</h2></div>
      <div class="steps">${L.steps.map((s, i) => `<div class="step up" style="--d:${0.7 + i * 1.1}s"><b>${i + 1}</b><span>${esc(s)}</span></div>`).join('')}</div>
    </div>`,
  });

  // 5. The lesson-specific demo.
  S.push({ seconds: L.demo.seconds, html: L.demo.html({ C, T, P, esc, rich, icon }) });

  // 6. What must stay human.
  S.push({
    seconds: 6,
    html: `<div class="scene"><div class="callout up"><span class="eyebrow">What must stay human</span><p>${rich(L.human)}</p></div></div>`,
  });

  // 7. Skills.
  S.push({
    seconds: 3 + L.skills.length * 1.1,
    html: `<div class="scene split">
      <div style="display:grid;gap:20px"><div class="eyebrow up">Skills learned</div><h2 class="up" style="--d:.2s;font-size:${P ? 80 : 78}px">What students practise</h2></div>
      <div style="display:grid;gap:${P ? 26 : 28}px">${L.skills.map((s, i) => `<div class="check up" style="--d:${0.6 + i * 0.55}s"><i>${CHECK}</i>${esc(s)}</div>`).join('')}</div>
    </div>`,
  });

  // 8. Why it works at this age.
  S.push({
    seconds: 13,
    html: `<div class="scene">
      <div class="eyebrow up">Why it works in ${esc(L.gradeText)}</div>
      <div class="tierbar up" style="--d:.3s"><i></i>${esc(T.name)} · ${esc(T.grades)}: ${esc(T.rule)}</div>
      <div class="why">${L.why.map((w, i) => `<div class="up" style="--d:${1.4 + i * 1.8}s"><b>${esc(w.b)}</b><span>${esc(w.s)}</span></div>`).join('')}</div>
    </div>`,
  });

  // 9. Evidence.
  S.push({
    seconds: 7,
    html: `<div class="scene split">
      <div style="display:grid;gap:22px"><div class="eyebrow up">Evidence of learning</div><h2 class="up" style="--d:.2s">What the teacher collects</h2><p class="lead up" style="--d:.8s">${esc(L.evidence.lead)}</p></div>
      <div class="bubble pop" style="--d:1.4s;font-size:${P ? 42 : 40}px">${L.evidence.frame}</div>
    </div>`,
  });

  // 10. Outro.
  S.push({
    seconds: 6,
    bg: C.ink,
    html: `<div class="scene outro">
      <div class="pop" style="--d:.1s">${logo('#fff', { size: 150, build: true, delay: 0.1 })}</div>
      <h2 class="up" style="--d:.6s;font-size:${P ? 84 : 80}px">The full lesson is free.</h2>
      <p class="up" style="--d:1s;font:600 ${P ? 40 : 36}px Jakarta;color:#BFD9D2">Steps, materials and curriculum links</p>
      <div class="up" style="--d:1.4s;font:700 ${P ? 50 : 48}px Mono;color:${C.sun}">growthway.ca/projects</div>
    </div>`,
  });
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
const list = scenes().map((s) => ({ ...s, page: page(fontCss, s.html, { bg: s.bg }) }));
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch(CHROMIUM ? { executablePath: CHROMIUM } : {});
try {
  const shots = [];
  for (const [i, s] of list.entries()) {
    const f = path.join(OUT, `still-${String(i + 1).padStart(2, '0')}.png`);
    await still(browser, s.page, s.seconds - 0.2, f);
    shots.push(f);
  }
  await copyFile(shots[0], path.join(OUT, 'poster.png'));
  const pg = await browser.newPage({ viewport: { width: 1600, height: 100 } });
  const imgs = await Promise.all(shots.map(async (f) => `<img src="data:image/png;base64,${(await readFile(f)).toString('base64')}">`));
  await pg.setContent(`<style>body{margin:0;background:#10211C;display:grid;grid-template-columns:repeat(${P ? 5 : 3},1fr);gap:12px;padding:12px}img{width:100%;border-radius:8px}</style>${imgs.join('')}`);
  await pg.screenshot({ path: path.join(OUT, 'preview.png'), fullPage: true });
  await pg.close();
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
    const total = list.reduce((n, s) => n + s.seconds, 0);
    const wav = path.join(tmp, 'music.wav');
    await writeFile(wav, musicBed(total, { mood: L.mood ?? 'bright', seed: hashSeed(ID) }));
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', silent, '-i', wav, '-filter_complex', `[1:a]volume=0.55,afade=t=out:st=${(total - 2.5).toFixed(2)}:d=2.5[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', path.join(OUT, 'explainer.mp4')]);
    await rm(tmp, { recursive: true, force: true });
    console.log(`${ID}${P ? ' (vertical)' : ''}: ${total.toFixed(1)}s -> ${path.relative(process.cwd(), path.join(OUT, 'explainer.mp4'))}`);
  } else console.log(`${ID}${P ? ' (vertical)' : ''}: stills only`);
} finally {
  await browser.close();
}
