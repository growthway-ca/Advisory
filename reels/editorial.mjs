// Builds an editorial graphic carousel: type-only slides for research, statistics and sharp observations.
// Black #111111, warm white #F7F6F2, one yellow rule (#FFD60A, the same yellow as the photo stories), Inter.
// Outputs 1080x1350 PNGs for Instagram, one PDF of the same slides for a LinkedIn document post, and caption.txt.
//
// Numbers need a source. A stat slide without one is left out of the build, with a warning, so an
// unsourced figure can't be posted by accident. Run with --draft to see where those slides would sit.
//
// Slides (each one is { type, ...fields }):
//   cover      { title }                   dark slide, the question or claim that opens the carousel
//   statement  { text, dark? }             one sentence or two
//   list       { title, items, mute? }     a short title and up to five items; mute: index of an item to grey out
//   stat       { value, label, source }    a big number, what it measures, and where it comes from
//   close      { text }                    dark slide, the line people should leave with
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const FONT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@fontsource/inter/files');
const W = 1080;
const H = 1350;

async function fonts() {
  const face = async (weight) => {
    const data = (await readFile(path.join(FONT_DIR, `inter-latin-${weight}-normal.woff2`))).toString('base64');
    return `@font-face{font-family:Inter;src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight}}`;
  };
  return (await Promise.all([400, 500, 700, 800].map(face))).join('');
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const CSS = `
*{box-sizing:border-box;margin:0}
html,body{background:#111}
.slide{position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;
  background:#F7F6F2;color:#111;padding:120px 96px 0;display:flex;flex-direction:column;break-after:page}
.slide.dark{background:#111;color:#F7F6F2}
.rule{width:132px;height:16px;background:#FFD60A;margin-bottom:64px;flex:none}
.fit{flex:1;min-height:0;display:flex;flex-direction:column}
.title{font-weight:800;font-size:128px;line-height:1.02;letter-spacing:-.035em}
.text{font-weight:700;font-size:88px;line-height:1.08;letter-spacing:-.03em}
.close .text{font-size:96px}
.lt{font-weight:700;font-size:64px;line-height:1.1;letter-spacing:-.025em;margin-bottom:56px}
ol{list-style:none;padding:0;display:flex;flex-direction:column;gap:30px}
li{display:grid;grid-template-columns:96px 1fr;align-items:baseline;font-weight:800;font-size:84px;line-height:1.05;letter-spacing:-.03em}
li span{font-weight:500;font-size:40px;letter-spacing:0;color:#777}
li.mute{color:#9A9993}
.value{font-weight:800;font-size:300px;line-height:.9;letter-spacing:-.05em}
.label{font-weight:700;font-size:64px;line-height:1.12;letter-spacing:-.025em;margin-top:48px;max-width:16ch}
.source{margin-top:auto;padding-bottom:28px;font-size:30px;line-height:1.35;color:#5C5C5A;max-width:30ch}
.dark .source{color:#A8A7A2}
.missing{margin-top:12px;border:6px dashed #d33;color:#d33;font-weight:700;font-size:44px;line-height:1.25;padding:40px}
.foot{flex:none;display:flex;justify-content:space-between;align-items:center;height:132px;font-size:30px;font-weight:500;color:#5C5C5A}
.dark .foot{color:#A8A7A2}
.foot b{font-weight:700;color:inherit}
`;

function body(s) {
  switch (s.type) {
    case 'cover':
      return `<div class="fit"><h1 class="title">${esc(s.title)}</h1></div>`;
    case 'statement':
    case 'close':
      return `<div class="fit"><p class="text">${esc(s.text)}</p></div>`;
    case 'list':
      return `<div class="fit"><p class="lt">${esc(s.title)}</p><ol>${s.items
        .map((it, i) => `<li${i === s.mute ? ' class="mute"' : ''}><span>${i + 1}</span>${esc(it)}</li>`)
        .join('')}</ol></div>`;
    case 'stat':
      if (!s.source) {
        return `<div class="fit"><p class="missing">Needs a sourced figure:<br>${esc(s.need || s.label || 'statistic')}</p></div>`;
      }
      return `<div class="fit"><p class="value">${esc(s.value)}</p><p class="label">${esc(s.label)}</p><p class="source">Source: ${esc(s.source)}</p></div>`;
    default:
      throw new Error(`Unknown slide type: ${s.type}`);
  }
}

function slideHtml(s, i, n) {
  const dark = s.type === 'cover' || s.type === 'close' || s.dark;
  const right = i === 0 ? 'Swipe →' : `${i + 1} / ${n}`;
  return `<section class="slide ${s.type}${dark ? ' dark' : ''}"><div class="rule"></div>${body(s)}
<div class="foot"><b>parreira.ca</b><span>${right}</span></div></section>`;
}

// Shrink any text block that overflows its slide, a few pixels at a time, so long lines never get cut off.
function fitAll() {
  for (const fit of document.querySelectorAll('.fit')) {
    const els = [...fit.querySelectorAll('.title,.text,.lt,li,.value,.label')];
    let guard = 0;
    while (fit.scrollHeight > fit.clientHeight + 1 && guard++ < 60) {
      for (const el of els) el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * 0.96}px`;
    }
  }
}

export async function buildEditorial({ dir, name, slides, caption, draft = process.argv.includes('--draft') }) {
  const skipped = slides.filter((s) => s.type === 'stat' && !s.source);
  const used = draft ? slides : slides.filter((s) => !(s.type === 'stat' && !s.source));
  if (skipped.length) {
    console.warn(`${name}: ${skipped.length} stat slide(s) have no source and were ${draft ? 'marked in red (draft)' : 'left out'}:`);
    for (const s of skipped) console.warn(`  - ${s.need || s.label}`);
  }

  const sources = [...new Set(used.filter((s) => s.type === 'stat' && s.source).map((s) => s.source))];
  const fullCaption = caption.replace('{{sources}}', sources.length ? `\n\nSource${sources.length > 1 ? 's' : ''}: ${sources.join('; ')}` : '');

  const out = path.join(dir, draft ? 'out-draft' : 'out');
  await rm(out, { recursive: true, force: true });
  await mkdir(path.join(out, 'carousel'), { recursive: true });

  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${await fonts()}${CSS}@page{size:${W}px ${H}px;margin:0}</style></head>
<body>${used.map((s, i) => slideHtml(s, i, used.length)).join('\n')}</body></html>`;

  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    await page.setContent(html);
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(fitAll);
    const els = await page.$$('.slide');
    for (const [i, el] of els.entries()) {
      await el.screenshot({ path: path.join(out, 'carousel', `${String(i + 1).padStart(2, '0')}.png`) });
    }
    await page.pdf({ path: path.join(out, 'linkedin.pdf'), width: `${W}px`, height: `${H}px`, printBackground: true });
  } finally {
    await browser.close();
  }
  await writeFile(path.join(out, 'caption.txt'), fullCaption + '\n');
  console.log(`${name}: ${used.length} slides, PDF and caption in ${path.relative(process.cwd(), out)}`);
}

export function run(story) {
  buildEditorial(story).catch((err) => {
    console.error(`${story.name} build failed:`, err);
    process.exitCode = 1;
  });
}
