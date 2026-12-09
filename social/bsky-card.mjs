// Image cards for Matt's Bluesky posts. Personal brand, not Growthway's: cream paper, forest ink, one coral signal colour,
// editorial serif headlines. Every card must carry information the post text doesn't (a comparison, the context, the
// full result), not just repeat it. 1600x900 (16:9 shows uncropped on Bluesky).
// Usage: node social/bsky-card.mjs <spec.json> <out dir>
// spec: an array of up to 4 cards. Every card takes `source` (a small line at the bottom). No header, date or name:
// the card is about the content, not Matt.
//   { "type": "stat",    "value": "2", "unit": "inspectors", "headline": "…", "context": [["2013", "…"], ["Now", "…"]] }
//   { "type": "compare", "headline": "…", "left": {"value": "2", "label": "…"}, "right": {"value": "408", "label": "…"}, "note": "…" }
//   { "type": "quote",   "text": "…", "who": "…", "role": "…", "context": "…" }
//   { "type": "facts",   "headline": "…", "facts": ["…", "…", "…"] }            (2–4 short facts, numbered)
//   { "type": "results", "headline": "…", "rows": [{"label": "…", "value": "…", "tag": "NDP", "hot": true}] }  (up to 6)
//   { "type": "statement", "headline": "One clear line with a [[highlight]]", "sub": "…" }
// In headlines, [[double brackets]] get the coral marker. Writes 01.jpg, 02.jpg, … (JPEG, under Bluesky's 1 MB limit).
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [specFile, outDir] = process.argv.slice(2);
if (!specFile || !outDir) { console.error('usage: bsky-card.mjs <spec.json> <out dir>'); process.exit(1); }
const FONTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@fontsource');
const font = async (pkg, file, family, weight, style = 'normal') =>
  `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${(await readFile(path.join(FONTS, pkg, 'files', file))).toString('base64')}) format("woff2");font-weight:${weight};font-style:${style}}`;
const fontCss = (await Promise.all([
  font('plus-jakarta-sans', 'plus-jakarta-sans-latin-600-normal.woff2', 'Jakarta', 600),
  font('plus-jakarta-sans', 'plus-jakarta-sans-latin-800-normal.woff2', 'Jakarta', 800),
  font('newsreader', 'newsreader-latin-600-normal.woff2', 'News', 600),
  font('newsreader', 'newsreader-latin-500-italic.woff2', 'News', 500, 'italic'),
  font('jetbrains-mono', 'jetbrains-mono-latin-500-normal.woff2', 'Mono', 500),
])).join('');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mark = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');
const len = (s) => String(s ?? '').replace(/\[\[|\]\]/g, '').length;
const fit = (s, sizes) => sizes.find(([max]) => len(s) <= max)?.[1] ?? sizes.at(-1)[1];

// Brand: cream paper, forest ink, coral signal.
const C = { paper: '#F4EEE1', ink: '#0F3A2B', coral: '#FF5A36', mute: '#5E6B62', line: 'rgba(15,58,43,.14)' };

const CSS = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;height:900px;background:${C.paper};color:${C.ink};font-family:Jakarta,sans-serif;position:relative;overflow:hidden}
body::before{content:"";position:absolute;inset:0;background:radial-gradient(1200px 700px at 85% -10%,rgba(255,255,255,.55),transparent 60%);pointer-events:none}
.top{position:absolute;left:96px;right:96px;top:70px;display:flex;justify-content:space-between;align-items:center;font:500 22px/1 Mono,monospace;letter-spacing:.14em;text-transform:uppercase}
.chip{background:${C.ink};color:${C.paper};padding:12px 18px 11px;border-radius:999px;display:flex;align-items:center;gap:12px}
.chip i{width:10px;height:10px;border-radius:50%;background:${C.coral};display:block}
.date{color:${C.mute}}
.main{position:absolute;left:110px;right:110px;top:80px;bottom:120px;display:flex;flex-direction:column;justify-content:center}
.h{font-family:News,serif;font-weight:600;letter-spacing:-.02em;line-height:1.04}
mark{background:linear-gradient(transparent 62%,${C.coral} 62%,${C.coral} 92%,transparent 92%);color:inherit;padding:0 .04em}
.sub{margin-top:26px;font:italic 500 40px/1.25 News,serif;color:${C.mute};max-width:1250px}
.foot{position:absolute;left:0;right:0;bottom:0;height:120px;background:${C.ink};color:${C.paper};display:flex;align-items:center;padding:0 96px;gap:22px}
.mono{width:58px;height:58px;border-radius:50%;background:${C.coral};color:${C.ink};display:grid;place-items:center;font:800 23px/1 Jakarta;letter-spacing:-.02em;flex:none}
.name{font:800 30px/1 Jakarta;letter-spacing:-.01em}.name span{display:block;font:500 19px/1 Mono;letter-spacing:.06em;opacity:.65;margin-top:9px}
.src{position:absolute;left:110px;right:110px;bottom:52px;font:500 19px/1.4 Mono,monospace;letter-spacing:.04em;color:${C.mute}}
/* stat */
.stat{display:grid;grid-template-columns:auto 1fr;gap:80px;align-items:center}
.big{font:800 330px/.82 Jakarta;letter-spacing:-.06em;position:relative}
.big small{display:block;font:500 24px/1.4 Mono;letter-spacing:.12em;text-transform:uppercase;margin-top:34px;color:${C.mute};max-width:340px}
.big::after{content:"";position:absolute;left:4px;top:-30px;width:90px;height:14px;background:${C.coral}}
.ctx{margin-top:34px;border-top:2px solid ${C.ink}}
.ctx div{display:grid;grid-template-columns:150px 1fr;gap:24px;padding:20px 0;border-bottom:1px solid ${C.line};font:600 34px/1.3 Jakarta}
.ctx b{font:500 22px/1.7 Mono;letter-spacing:.12em;text-transform:uppercase;color:${C.coral}}
/* compare */
.cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:56px;align-items:end;margin-top:46px}
.cmp .v{font:800 var(--v,210px)/.85 Jakarta;letter-spacing:-.05em}.cmp .r .v{color:${C.coral}}
.cmp .l{margin-top:22px;font:600 30px/1.3 Jakarta;max-width:560px}
.cmp .vs{font:italic 500 56px/1 News;color:${C.mute};padding-bottom:70px}
.note{margin-top:38px;padding-top:22px;border-top:2px solid ${C.ink};font:italic 500 34px/1.3 News;color:${C.mute}}
/* quote */
.q{font-family:News,serif;font-weight:600;letter-spacing:-.015em;line-height:1.1;position:relative;padding-left:110px}
.q::before{content:"“";position:absolute;left:-6px;top:-38px;font:600 230px/1 News;color:${C.coral}}
.who{margin-top:34px;padding-left:110px;font:800 32px/1 Jakarta}.who span{font:500 22px/1 Mono;letter-spacing:.08em;text-transform:uppercase;color:${C.mute};margin-left:16px}
.qctx{margin:30px 0 0 110px;padding:16px 22px;border-left:6px solid ${C.coral};background:rgba(15,58,43,.05);font:600 31px/1.35 Jakarta;max-width:1250px}
/* facts */
.facts{margin-top:34px;display:grid;gap:0;border-top:2px solid ${C.ink}}
.facts div{display:grid;grid-template-columns:90px 1fr;gap:20px;align-items:baseline;padding:20px 0;border-bottom:1px solid ${C.line};font:600 33px/1.3 Jakarta}
.facts b{font:500 26px/1 Mono;color:${C.coral};letter-spacing:.06em}
/* results */
.res{margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:0 56px;border-top:2px solid ${C.ink}}
.res div{display:flex;align-items:center;gap:18px;padding:22px 0;border-bottom:1px solid ${C.line};font:600 34px/1.2 Jakarta}
.res em{font-style:normal;margin-left:auto;font:500 21px/1 Mono;letter-spacing:.1em;padding:9px 12px 8px;border-radius:6px;border:2px solid ${C.ink}}
.res .hot em{background:${C.coral};border-color:${C.coral};color:${C.ink}}
.res small{display:block;font:500 22px/1.3 Mono;color:${C.mute};letter-spacing:.04em;margin-top:6px}`;

function page(c) {
  let body = '';
  const H = (t, sizes) => `<div class="h" style="font-size:${fit(t, sizes)}px">${mark(t)}</div>`;
  if (c.type === 'stat') {
    body = `<div class="stat"><div class="big" style="font-size:${fit(c.value, [[2, 330], [3, 280], [5, 210], [7, 170]])}px">${esc(c.value)}${c.unit ? `<small>${esc(c.unit)}</small>` : ''}</div><div>${H(c.headline, [[50, 74], [90, 62], [140, 52]])}${
      c.context?.length ? `<div class="ctx">${c.context.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join('')}</div>` : ''}</div></div>`;
  } else if (c.type === 'compare') {
    body = `${H(c.headline, [[50, 72], [90, 60], [140, 50]])}<div class="cmp" style="--v:${fit(String(c.left.value).length > String(c.right.value).length ? c.left.value : c.right.value, [[3, 210], [5, 160], [7, 128]])}px"><div><div class="v">${esc(c.left.value)}</div><div class="l">${esc(c.left.label)}</div></div><div class="vs">vs.</div><div class="r"><div class="v">${esc(c.right.value)}</div><div class="l">${esc(c.right.label)}</div></div></div>${c.note ? `<div class="note">${esc(c.note)}</div>` : ''}`;
  } else if (c.type === 'quote') {
    body = `<div class="q" style="font-size:${fit(c.text, [[60, 86], [110, 70], [170, 58], [240, 48]])}px">${esc(c.text)}</div><div class="who">${esc(c.who)}${c.role ? `<span>${esc(c.role)}</span>` : ''}</div>${c.context ? `<div class="qctx">${esc(c.context)}</div>` : ''}`;
  } else if (c.type === 'facts') {
    body = `${H(c.headline, [[50, 70], [90, 58], [140, 50]])}<div class="facts">${c.facts.slice(0, 4).map((f, i) => `<div><b>0${i + 1}</b><span>${mark(f)}</span></div>`).join('')}</div>`;
  } else if (c.type === 'results') {
    body = `${H(c.headline, [[50, 64], [90, 54], [140, 46]])}<div class="res">${c.rows.slice(0, 6).map((r) => `<div class="${r.hot ? 'hot' : ''}"><span>${esc(r.label)}${r.note ? `<small>${esc(r.note)}</small>` : ''}</span><em>${esc(r.tag ?? r.value)}</em></div>`).join('')}</div>`;
  } else {
    body = `${H(c.headline ?? c.text, [[50, 112], [90, 92], [140, 76], [220, 62]])}${c.sub ? `<div class="sub">${esc(c.sub)}</div>` : ''}`;
  }
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${CSS}</style></head><body>
<div class="main">${body}</div>
${c.source ? `<div class="src">Source: ${esc(c.source)}</div>` : ''}</body></html>`;
}

const cards = JSON.parse(await readFile(specFile, 'utf8'));
await mkdir(outDir, { recursive: true });
const exe = process.env.PW_CHROMIUM ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
try {
  for (const [i, c] of cards.slice(0, 4).entries()) {
    const p = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    await p.setContent(page(c)); await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => { const m = document.querySelector('.main'); return m.scrollHeight > m.clientHeight + 2; });
    if (over) console.warn(`warning: card ${i + 1} overflows; shorten the text`);
    const file = path.join(outDir, `${String(i + 1).padStart(2, '0')}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 90 });
    await p.close();
    const { size } = await stat(file);
    if (size > 950_000) throw new Error(`${file} is ${size} bytes, over Bluesky's limit`);
    console.log(`${file} (${Math.round(size / 1024)} KB)`);
  }
} finally { await browser.close(); }
