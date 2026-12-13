// parreira.ca studio: turns one post spec (content/posts/<date>-<slug>/post.json) into everything the poster needs.
//
//   node reels/studio.mjs content/posts/2026-12-16-shop-or-barber          build one post
//   node reels/studio.mjs content/posts                                    build every post in the folder
//   add --draft to build posts that still contain [VERIFY: …] (they go to out-draft/ and can't be queued)
//
// Templates (spec.template):
//   question   2 slides: the question (with an empty answer line), then Matt's answer. Comments.
//   fieldtest  cover, the scene, a checklist, the cheapest test as a spec card, close. Saves.
//   compare    cover, A versus B, optional "what I'd ask", a vote slide. One-letter comments.
//   reel       kinetic type, 1080x1920, silent-safe; lines arrive one at a time and the last is the ask. Reach.
// Every template also writes a LinkedIn PDF (slide templates) and three separate captions, and checks them against
// each platform's limits. *Asterisks* in any text draw the yellow underline used on parreira.ca.
//
// Output (out/): instagram/01.jpg… or instagram/reel.mp4 + cover.png, linkedin.pdf, bluesky.jpg, captions/*.txt,
// preview.png (every slide on one sheet, for review) and queue.json (what reels/queue.mjs sends to the poster).
import { mkdir, readFile, readdir, rm, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { hasFfmpeg, recordReel } from './reel.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FONTS = path.join(HERE, '../node_modules/@fontsource');
const W = 1080;
const H = 1350;
const RH = 1920;

// ---------- type and colour ----------

async function fontCss() {
  const face = async (family, dir, file, weight, style = 'normal') => {
    const data = (await readFile(path.join(FONTS, dir, 'files', file))).toString('base64');
    return `@font-face{font-family:${family};src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight};font-style:${style}}`;
  };
  return (await Promise.all([
    ...[400, 500, 600, 700, 800].map((w) => face('Inter', 'inter', `inter-latin-${w}-normal.woff2`, w)),
    ...[400, 500, 600].map((w) => face('News', 'newsreader', `newsreader-latin-${w}-normal.woff2`, w)),
    ...[400, 500].map((w) => face('News', 'newsreader', `newsreader-latin-${w}-italic.woff2`, w, 'italic')),
  ])).join('');
}

const INK = '#111111';
const PAPER = '#F7F6F2';
const YELLOW = '#FFD60A';
const GREY = '#5C5C5A';
const GREY_ON_DARK = '#B4B2AB';

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:${INK}}
mark{color:inherit;background:linear-gradient(transparent 70%,${YELLOW} 70%,${YELLOW} 93%,transparent 93%);
  -webkit-box-decoration-break:clone;box-decoration-break:clone;padding:0 .04em}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;background:${PAPER};color:${INK};
  padding:104px 96px 0;display:flex;flex-direction:column;break-after:page}
.dark{background:${INK};color:${PAPER}}
.fit{flex:1;min-height:0;display:flex;flex-direction:column}
.series{font-family:News;font-style:italic;font-weight:500;font-size:40px;color:${GREY};display:flex;align-items:center;gap:18px;margin-bottom:56px}
.series::before{content:"";width:18px;height:18px;border-radius:50%;background:${YELLOW};flex:none}
.dark .series{color:${GREY_ON_DARK}}
.cover .hl{margin-top:auto;font-size:150px}
.cover .sub{margin-bottom:24px}
.hl{font-family:News;font-weight:500;font-size:124px;line-height:1.02;letter-spacing:-.025em}
.sub{font-weight:500;font-size:42px;line-height:1.3;color:${GREY};margin-top:48px;max-width:24ch}
.dark .sub{color:${GREY_ON_DARK}}
.label{font-family:News;font-style:italic;font-weight:500;font-size:44px;color:${GREY};margin-bottom:40px}
.dark .label{color:${YELLOW}}
.body{font-weight:600;font-size:76px;line-height:1.16;letter-spacing:-.02em}
.body p+p{margin-top:40px}
.body .soft{font-weight:500;font-size:44px;line-height:1.35;color:${GREY};letter-spacing:0}
.dark .body .soft{color:${GREY_ON_DARK}}
.foot{flex:none;display:flex;justify-content:space-between;align-items:center;height:128px;font-size:30px;font-weight:500;color:${GREY}}
.dark .foot{color:${GREY_ON_DARK}}
.foot b{font-weight:700;color:${INK}}
.dark .foot b{color:${PAPER}}
.push{margin-top:auto}

/* question */
.scene{font-weight:500;font-size:46px;line-height:1.34;color:#3B3B39;max-width:25ch}
.ask .hl{margin-top:auto;font-size:132px}
.answerline{margin-top:72px;margin-bottom:8px;border-bottom:5px solid ${INK};padding-bottom:20px;display:flex;align-items:flex-end;gap:14px;
  font-family:News;font-style:italic;font-size:40px;color:${GREY}}
.answerline i{display:block;width:6px;height:56px;background:${YELLOW}}
.mine{font-family:News;font-style:italic;font-weight:500;font-size:72px;color:${YELLOW};margin-bottom:36px}
.ans{font-weight:700;font-size:78px;line-height:1.1;letter-spacing:-.025em}
.why{margin-top:44px;font-weight:500;font-size:42px;line-height:1.38;color:${GREY_ON_DARK};max-width:30ch}
.cta{font-family:News;font-style:italic;font-weight:500;font-size:52px;line-height:1.2}
.dark .cta{color:${PAPER}}

/* checklist */
.checks{list-style:none;display:flex;flex-direction:column}
.checks li{display:grid;grid-template-columns:64px 1fr;gap:32px;align-items:start;padding:30px 0;border-top:3px solid #D9D6CC;
  font-weight:600;font-size:54px;line-height:1.14;letter-spacing:-.015em}
.checks li:last-child{border-bottom:3px solid #D9D6CC}
.checks li::before{content:"";width:52px;height:52px;border:5px solid ${INK};margin-top:6px}
.saveit{display:flex;align-items:center;gap:18px;margin-top:auto;padding-top:32px;font-family:News;font-style:italic;font-size:40px;color:${GREY}}
.saveit svg{width:34px;height:44px;flex:none}

/* the test: a spec card */
.card{background:#fff;border:4px solid ${INK};display:flex;flex-direction:column}
.row{display:grid;grid-template-columns:250px 1fr;gap:28px;padding:34px 40px;border-top:3px solid #E4E1D8;align-items:baseline}
.row:first-child{border-top:0}
.row dt{font-family:News;font-style:italic;font-size:42px;color:${GREY}}
.row dd{font-weight:600;font-size:48px;line-height:1.18;letter-spacing:-.015em}
.row.pass{background:${YELLOW};border-top-color:${YELLOW}}
.row.pass dt{color:${INK}}

/* compare */
.versus{padding:0}
.versus .panel{flex:1;display:grid;grid-template-columns:210px 1fr;gap:12px;padding:84px 96px 0;min-height:0}
.versus .panel.b{background:${INK};color:${PAPER};padding-top:96px}
.letter{font-family:News;font-weight:500;font-size:230px;line-height:.8}
.panel h3{font-weight:700;font-size:58px;line-height:1.08;letter-spacing:-.02em;margin-bottom:26px}
.panel ul{list-style:none;display:flex;flex-direction:column;gap:14px}
.panel li{font-weight:500;font-size:40px;line-height:1.3;color:${GREY};padding-left:34px;position:relative}
.panel li::before{content:"";position:absolute;left:0;top:.62em;width:16px;height:4px;background:currentColor}
.panel.b li{color:${GREY_ON_DARK}}
.or{position:absolute;left:96px;top:calc((100% - 128px) / 2);transform:translateY(-50%);width:132px;height:132px;border-radius:50%;background:${YELLOW};color:${INK};
  display:flex;align-items:center;justify-content:center;font-family:News;font-style:italic;font-weight:500;font-size:60px;z-index:2}
.versus .foot{background:${INK};color:${GREY_ON_DARK};padding:0 96px}
.versus .foot b{color:${PAPER}}
.vote .hl{font-size:280px;line-height:.9;margin-top:auto}
.list{list-style:none;display:flex;flex-direction:column;gap:36px;counter-reset:n}
.list li{counter-increment:n;display:grid;grid-template-columns:84px 1fr;font-weight:600;font-size:56px;line-height:1.14;letter-spacing:-.015em}
.list li::before{content:counter(n);font-family:News;font-style:italic;font-weight:500;color:${GREY}}
.dark .list li::before{color:${YELLOW}}
`;

const BOOKMARK = `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M3 3h28v38L17 31 3 41z" fill="none" stroke="${YELLOW}" stroke-width="5" stroke-linejoin="round"/></svg>`;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// *phrase* -> yellow underline. Escapes first so specs can't inject markup.
const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<mark>$1</mark>');
const plain = (s) => String(s ?? '').replace(/\*/g, '');
const paras = (v) => (Array.isArray(v) ? v : [v]).filter(Boolean);

// ---------- slides ----------
// Each slide is { type, ... }. Templates below turn a spec into a list of these.

function slideBody(s) {
  switch (s.type) {
    case 'cover':
      return `<div class="fit">${s.series ? `<p class="series">${esc(s.series)}</p>` : ''}<h1 class="hl">${rich(s.title)}</h1>${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}</div>`;
    case 'ask':
      return `<div class="fit">${s.series ? `<p class="series">${esc(s.series)}</p>` : ''}${s.scene ? `<p class="scene">${rich(s.scene)}</p>` : ''}
        <h1 class="hl">${rich(s.question)}</h1><p class="answerline"><i></i>${esc(s.prompt || 'Your answer')}</p></div>`;
    case 'answer':
      return `<div class="fit"><p class="mine">${esc(s.label || 'Mine:')}</p><p class="ans">${rich(s.answer)}</p>
        ${paras(s.why).map((w) => `<p class="why">${rich(w)}</p>`).join('')}<p class="cta push" style="padding-bottom:8px">${rich(s.cta)}</p></div>`;
    case 'text':
      return `<div class="fit">${s.label ? `<p class="label">${esc(s.label)}</p>` : ''}<div class="body">${paras(s.text)
        .map((t, i) => `<p${i > 0 && s.softRest ? ' class="soft"' : ''}>${rich(t)}</p>`).join('')}</div></div>`;
    case 'checklist':
      return `<div class="fit">${s.label ? `<p class="label">${esc(s.label)}</p>` : ''}<ul class="checks">${s.items.map((t) => `<li>${rich(t)}</li>`).join('')}</ul>
        ${s.save ? `<p class="saveit">${BOOKMARK}${esc(s.save)}</p>` : ''}</div>`;
    case 'test':
      return `<div class="fit">${s.label ? `<p class="label">${esc(s.label)}</p>` : ''}<dl class="card">${s.rows
        .map(([k, v], i) => `<div class="row${s.pass && i === s.rows.length - 1 ? ' pass' : ''}"><dt>${esc(k)}</dt><dd>${rich(v)}</dd></div>`).join('')}</dl></div>`;
    case 'list':
      return `<div class="fit">${s.label ? `<p class="label">${esc(s.label)}</p>` : ''}<ol class="list">${s.items.map((t) => `<li>${rich(t)}</li>`).join('')}</ol></div>`;
    case 'vote':
      return `<div class="fit">${s.series ? `<p class="series">${esc(s.series)}</p>` : ''}<h1 class="hl">${rich(s.title || 'A or B?')}</h1>
        <p class="sub" style="max-width:26ch">${rich(s.cta)}</p></div>`;
    case 'close':
      return `<div class="fit"><h1 class="hl" style="font-size:108px">${rich(s.title)}</h1>${s.cta ? `<p class="sub">${rich(s.cta)}</p>` : ''}</div>`;
    default:
      throw new Error(`Unknown slide type: ${s.type}`);
  }
}

function slideHtml(s, i, n) {
  const right = s.foot ?? (i === 0 ? 'Swipe →' : `${i + 1} / ${n}`);
  const foot = `<div class="foot"><b>parreira.ca</b><span>${esc(right)}</span></div>`;
  if (s.type === 'versus') {
    const panel = (p, k) => `<div class="panel ${k}"><div class="letter">${k.toUpperCase()}</div><div><h3>${rich(p.name)}</h3><ul>${p.facts
      .map((f) => `<li>${rich(f)}</li>`).join('')}</ul></div></div>`;
    return `<section class="slide versus">${panel(s.a, 'a')}<div class="or">or</div>${panel(s.b, 'b')}${foot}</section>`;
  }
  const dark = s.dark ?? ['cover', 'answer', 'vote', 'close'].includes(s.type);
  return `<section class="slide ${s.type}${dark ? ' dark' : ''}">${slideBody(s)}${foot}</section>`;
}

// Shrink any text block that overflows its slide, a little at a time, so long lines are never cut off.
function fitAll() {
  for (const box of document.querySelectorAll('.fit, .panel')) {
    const els = [...box.querySelectorAll('.hl,.sub,.scene,.body p,.checks li,.row dd,.ans,.why,.list li,.panel h3,.panel li,.cta,.label')];
    let guard = 0;
    while (box.scrollHeight > box.clientHeight + 1 && guard++ < 80) {
      for (const el of els) el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * 0.965}px`;
    }
  }
}

// ---------- templates ----------

const SERIES = { build: "I'd test it", buy: 'Which would you buy?', owner: 'The handover', market: 'Quiet Market', notes: 'Field notes' };

const TEMPLATES = {
  question: (p) => [
    { type: 'ask', series: p.series, scene: p.scene, question: p.question, prompt: p.prompt, foot: 'Swipe for mine →' },
    { type: 'answer', answer: p.answer, why: p.why, cta: p.cta ?? 'Yours? Reply below.', foot: '2 / 2' },
  ],
  fieldtest: (p) => [
    { type: 'cover', series: p.series, title: p.title, sub: p.sub },
    { type: 'text', label: p.sceneLabel ?? 'The scene', text: p.scene, softRest: true },
    { type: 'checklist', label: p.checkLabel ?? "What I'd look at", items: p.checks, save: p.save ?? 'Save this for the next one you walk through.' },
    { type: 'test', label: p.testLabel ?? 'The cheapest test', rows: p.test, pass: true },
    { type: 'close', title: p.close, cta: p.cta },
  ],
  compare: (p) => [
    { type: 'cover', series: p.series, title: p.title, sub: p.sub },
    { type: 'versus', a: p.a, b: p.b },
    ...(p.ask?.length ? [{ type: 'list', label: p.askLabel ?? "What I'd ask before choosing", items: p.ask }] : []),
    { type: 'vote', title: p.voteTitle ?? 'A or B?', cta: p.cta ?? 'One letter in the comments is enough. My pick is in the caption.' },
  ],
};

// ---------- the reel ----------

function reelHtml(p, fonts) {
  // One line on screen at a time, big, each held long enough to read (about 0.27s a word); the last one stays and gets the underline.
  let t = 0.5;
  const items = p.lines.map((line, i) => {
    const words = plain(line).split(/\s+/).length;
    const hold = Math.min(3.0, Math.max(1.3, words * 0.27));
    const last = i === p.lines.length - 1;
    const it = { line, at: t, last };
    t += hold;
    return it;
  });
  const total = t + 2.6;
  const dimAt = (i) => (items[i + 1] ? items[i + 1].at : null);
  const css = `${fonts}${CSS}
  body{width:1080px;height:${RH}px;background:${INK};color:${PAPER};font-family:Inter,sans-serif;overflow:hidden}
  .stage{position:absolute;left:96px;right:96px;top:360px;bottom:520px;display:grid;align-items:center}
  .series{position:absolute;left:96px;top:250px;margin:0}
  .l{grid-area:1/1;font-family:News;font-weight:500;font-size:108px;line-height:1.04;letter-spacing:-.025em;opacity:0}
  .l.last{font-size:124px}
  .l mark{background:linear-gradient(${YELLOW},${YELLOW}) no-repeat 0 88%/0 .2em;padding:0}
  .brand{position:absolute;left:96px;right:96px;bottom:400px;display:flex;justify-content:space-between;font-size:32px;font-weight:500;color:${GREY_ON_DARK}}
  .brand b{color:${PAPER};font-weight:700}
  @keyframes in{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
  @keyframes out{to{opacity:0;transform:translateY(-36px)}}
  @keyframes draw{to{background-size:100% .2em}}`;
  const anim = items.map((it, i) => {
    const d = dimAt(i);
    const parts = [`in .55s cubic-bezier(.2,.7,.2,1) ${it.at}s both`];
    if (d !== null) parts.push(`out .3s ease-in ${d - 0.3}s forwards`);
    return `.l:nth-child(${i + 1}){animation:${parts.join(',')}}` + (it.last ? `.l:nth-child(${i + 1}) mark{animation:draw .7s ease ${it.at + 0.5}s forwards}` : '');
  }).join('\n');
  return {
    seconds: Math.round(total * 10) / 10,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>${css}\n${anim}</style></head><body>
${p.series ? `<p class="series">${esc(p.series)}</p>` : ''}
<div class="stage">${items.map((it) => `<p class="l${it.last ? ' last' : ''}">${rich(it.line)}</p>`).join('')}</div>
<div class="brand"><b>parreira.ca</b><span>${esc(p.tag ?? '')}</span></div></body></html>`,
  };
}

// The grid shows the middle 1080x1350 of a reel cover, so the headline sits in that band.
function reelCoverHtml(p, fonts) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS}
  body{width:1080px;height:${RH}px;background:${INK};color:${PAPER};font-family:Inter,sans-serif;position:relative;overflow:hidden}
  .band{position:absolute;left:96px;right:96px;top:${(RH - H) / 2 + 96}px;height:${H - 230}px;display:flex;flex-direction:column}
  .band .hl{margin-top:auto;font-size:124px}
  .brand{position:absolute;left:96px;right:96px;top:${(RH + H) / 2 - 120}px;font-size:32px;font-weight:700}</style></head><body>
<div class="band fit">${p.series ? `<p class="series">${esc(p.series)}</p>` : ''}<h1 class="hl">${rich(p.cover)}</h1></div>
<div class="brand">parreira.ca</div></body></html>`;
}

// ---------- captions ----------

const graphemes = (t) => [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(t)].length;
// Bluesky shows a link as about 30 characters; a link alone on the last line becomes the card and is free.
const bskyLen = (t) => graphemes(t.replace(/\n[ \t]*https?:\/\/\S+\s*$/, '').replace(/https?:\/\/\S+/g, 'x'.repeat(30)));

function captions(spec) {
  const c = spec.captions ?? {};
  const tags = (spec.hashtags ?? []).map((h) => (h.startsWith('#') ? h : `#${h}`));
  const ig = [c.instagram, tags.join(' ')].filter(Boolean).join('\n\n');
  const out = { instagram: ig, linkedin: c.linkedin ?? '', bluesky: c.bluesky ?? '' };
  const problems = [];
  if (!c.instagram) problems.push('captions.instagram is empty');
  if (ig.length > 2200) problems.push(`Instagram caption is ${ig.length} characters (limit 2,200)`);
  if (tags.length > 5) problems.push(`${tags.length} hashtags: keep it to 3–5`);
  if (out.linkedin.length > 3000) problems.push(`LinkedIn post is ${out.linkedin.length} characters (limit 3,000)`);
  if (out.bluesky && bskyLen(out.bluesky) > 300) problems.push(`Bluesky post is ${bskyLen(out.bluesky)} characters (limit 300)`);
  const norm = (s) => s.replace(/\s+/g, ' ').trim().slice(0, 120);
  if (c.linkedin && c.instagram && norm(c.linkedin) === norm(c.instagram)) problems.push('Instagram and LinkedIn open with the same words: give each platform its own');
  if (c.bluesky && c.linkedin && norm(c.bluesky) === norm(c.linkedin)) problems.push('Bluesky repeats the LinkedIn opening');
  return { out, problems };
}

// ---------- build ----------

const SLOT = { reel: '11:30', question: '12:15', fieldtest: '11:30', compare: '11:30' };

export async function buildPost(dir, { draft = false } = {}) {
  const spec = JSON.parse(await readFile(path.join(dir, 'post.json'), 'utf8'));
  const name = path.basename(dir);
  const p = { ...spec, series: spec.series ?? SERIES[spec.pillar] };

  const verify = JSON.stringify(spec).match(/\[VERIFY[^\]]*\]/g) ?? [];
  if (verify.length && !draft) {
    console.warn(`${name}: skipped, ${verify.length} [VERIFY] note(s) left. Fix them or build with --draft:\n  ${verify.join('\n  ')}`);
    return null;
  }
  const { out: caps, problems } = captions(spec);
  for (const pr of problems) console.warn(`${name}: ${pr}`);

  const out = path.join(dir, draft ? 'out-draft' : 'out');
  await rm(out, { recursive: true, force: true });
  await mkdir(path.join(out, 'instagram'), { recursive: true });
  await mkdir(path.join(out, 'captions'), { recursive: true });
  for (const [k, v] of Object.entries(caps)) if (v) await writeFile(path.join(out, 'captions', `${k}.txt`), v + '\n');

  const fonts = await fontCss();
  const browser = await chromium.launch();
  const files = { instagram: [], bluesky: [] };
  try {
    if (spec.template === 'reel') {
      if (!(await hasFfmpeg())) throw new Error('ffmpeg is needed for reels');
      const r = reelHtml(p, fonts);
      await recordReel(browser, r.html, path.join(out, 'instagram', 'reel.mp4'), { seconds: r.seconds });
      const page = await browser.newPage({ viewport: { width: W, height: RH } });
      await page.setContent(reelCoverHtml(p, fonts));
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(fitAll);
      await page.screenshot({ path: path.join(out, 'instagram', 'cover.png') });
      // Bluesky and the preview get the 4:5 middle of the cover.
      await page.screenshot({ path: path.join(out, 'bluesky.jpg'), type: 'jpeg', quality: 90, clip: { x: 0, y: (RH - H) / 2, width: W, height: H } });
      await page.close();
      files.instagram = ['reel.mp4', 'cover.png'];
      console.log(`${name}: reel ${r.seconds}s`);
    } else {
      const make = TEMPLATES[spec.template];
      if (!make) throw new Error(`${name}: unknown template "${spec.template}"`);
      const slides = make(p);
      const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS}@page{size:${W}px ${H}px;margin:0}</style></head>
<body>${slides.map((s, i) => slideHtml(s, i, slides.length)).join('\n')}</body></html>`;
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      await page.setContent(html);
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(fitAll);
      const els = await page.$$('.slide');
      for (const [i, el] of els.entries()) {
        const f = `${String(i + 1).padStart(2, '0')}.jpg`;
        await el.screenshot({ path: path.join(out, 'instagram', f), type: 'jpeg', quality: 92 });
        files.instagram.push(f);
      }
      await page.pdf({ path: path.join(out, 'linkedin.pdf'), width: `${W}px`, height: `${H}px`, printBackground: true });
      await els[0].screenshot({ path: path.join(out, 'bluesky.jpg'), type: 'jpeg', quality: 90 });
      await page.close();
      console.log(`${name}: ${slides.length} slides`);
    }
    await preview(browser, out, files.instagram);
  } finally {
    await browser.close();
  }

  // What reels/queue.mjs sends to the poster. One entry per platform that has a caption.
  const when = spec.date ? `${spec.date}T${spec.time ?? SLOT[spec.template] ?? '11:30'}:00-05:00` : null;
  const base = { source: `parreira:${name}`, format: spec.template, hook: plain(spec.title ?? spec.question ?? spec.cover ?? spec.lines?.[0] ?? '').slice(0, 120), category: spec.pillar, scheduled_for: when };
  const queue = [
    { platform: 'instagram', handle: 'parreira.ca', kind: spec.template === 'reel' ? 'reel' : 'carousel', title: plain(spec.title ?? spec.question ?? spec.cover).slice(0, 80), caption: caps.instagram, files: files.instagram.map((f) => `instagram/${f}`), ...base },
  ];
  if (caps.bluesky) queue.push({ platform: 'bluesky', handle: spec.bluesky_handle ?? 'mattparreira.bsky.social', kind: 'text', caption: caps.bluesky, files: spec.bluesky_image === false ? [] : ['bluesky.jpg'], media_alt: [spec.alt ?? plain(spec.title ?? spec.question ?? spec.cover)], ...base });
  if (caps.linkedin && spec.template !== 'reel') queue.push({ platform: 'linkedin', kind: 'document', caption: caps.linkedin, files: files.instagram.map((f) => `instagram/${f}`), ...base });
  else if (caps.linkedin) queue.push({ platform: 'linkedin', kind: 'text', caption: caps.linkedin, files: [], ...base });
  await writeFile(path.join(out, 'queue.json'), JSON.stringify({ draft, built: new Date().toISOString(), posts: queue }, null, 2) + '\n');
  return out;
}

// Every slide (or the reel cover) side by side on one sheet, for a quick look before queueing.
async function preview(browser, out, files) {
  const imgs = files.filter((f) => /\.(jpg|png)$/.test(f));
  const tiles = await Promise.all(imgs.map(async (f) => `data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,${(await readFile(path.join(out, 'instagram', f))).toString('base64')}`));
  const tw = 360;
  const page = await browser.newPage({ viewport: { width: 40 + tiles.length * (tw + 24), height: 40 + Math.round(tw * (imgs[0]?.endsWith('png') ? RH / W : H / W)) + 40 } });
  await page.setContent(`<body style="margin:0;padding:40px;background:#2a2a2a;display:flex;gap:24px">${tiles.map((t) => `<img src="${t}" style="width:${tw}px;height:auto;display:block">`).join('')}</body>`);
  await page.screenshot({ path: path.join(out, 'preview.png'), fullPage: true });
  await page.close();
}

// ---------- CLI ----------

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const draft = process.argv.includes('--draft');
  const target = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'content/posts';
  const isPost = await access(path.join(target, 'post.json')).then(() => true, () => false);
  const dirs = isPost ? [target] : (await readdir(target, { withFileTypes: true })).filter((d) => d.isDirectory()).map((d) => path.join(target, d.name)).sort();
  for (const d of dirs) {
    if (!(await access(path.join(d, 'post.json')).then(() => true, () => false))) continue;
    try { await buildPost(d, { draft }); } catch (e) { console.error(`${path.basename(d)}: build failed:`, e.message); process.exitCode = 1; }
  }
}
