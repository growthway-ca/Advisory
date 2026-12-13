// Image cards for Matt's Bluesky posts, in the parreira.ca look: warm ivory paper, near-black ink, one yellow
// (#FFD60A), Playfair Display headlines, Inter text, Anton for big numbers. Every card must carry information the post
// text doesn't (a comparison, the context, the full result), not just repeat it. 1600x900 (16:9 shows uncropped).
// Usage: node social/bsky-card.mjs <spec.json> <out dir>
// spec: an array of up to 4 cards. Every card takes `source` (a small line at the bottom) and an optional `tone`
// ("ivory", "yellow" or "ink"; statements default to yellow, everything else to ivory). Labels are sentence case.
//   { "type": "stat",    "value": "2", "unit": "inspectors", "headline": "…", "context": [["2013", "…"], ["Now", "…"]] }
//   { "type": "compare", "headline": "…", "left": {"value": "2", "label": "…"}, "right": {"value": "408", "label": "…"}, "note": "…" }
//   { "type": "quote",   "text": "…", "who": "…", "role": "…", "context": "…" }
//   { "type": "facts",   "headline": "…", "facts": ["…", "…", "…"] }            (2–4 short facts, numbered)
//   { "type": "results", "headline": "…", "rows": [{"label": "…", "value": "…", "tag": "…", "hot": true}] }  (up to 6)
//   { "type": "statement", "headline": "One clear line with a [[highlight]]", "sub": "…" }
// In headlines, [[double brackets]] get the yellow marker (on a yellow card: black box, yellow type).
// Writes 01.jpg, 02.jpg, … (JPEG, under Bluesky's 1 MB limit).
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
import { mkdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [specFile, outDir] = process.argv.slice(2);
if (!specFile || !outDir) { console.error('usage: bsky-card.mjs <spec.json> <out dir>'); process.exit(1); }
const FONTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@fontsource');
const font = async (pkg, file, family, weight, style = 'normal') => {
  const f = path.join(FONTS, pkg, 'files', file);
  if (!existsSync(f)) { console.warn(`warning: missing font ${pkg} (run npm install); falling back`); return ''; }
  return `@font-face{font-family:"${family}";src:url(data:font/woff2;base64,${(await readFile(f)).toString('base64')}) format("woff2");font-weight:${weight};font-style:${style}}`;
};
const fontCss = (await Promise.all([
  font('playfair-display', 'playfair-display-latin-900-normal.woff2', 'PF', 900),
  font('playfair-display', 'playfair-display-latin-700-italic.woff2', 'PF', 700, 'italic'),
  font('inter', 'inter-latin-500-normal.woff2', 'Inter', 500),
  font('inter', 'inter-latin-600-normal.woff2', 'Inter', 600),
  font('inter', 'inter-latin-800-normal.woff2', 'Inter', 800),
  font('anton', 'anton-latin-400-normal.woff2', 'Anton', 400),
])).join('');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mark = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');
const len = (s) => String(s ?? '').replace(/\[\[|\]\]/g, '').length;
const fit = (s, sizes) => sizes.find(([max]) => len(s) <= max)?.[1] ?? sizes.at(-1)[1];

// Brand: parreira.ca. Ivory paper, near-black ink, one yellow.
const C = { ivory: '#F7F6F2', yellow: '#FFD60A', ink: '#111111', mute: '#55524A', line: 'rgba(17,17,17,.14)' };
const TONES = {
  ivory: `--bg:${C.ivory};--fg:${C.ink};--mute:${C.mute};--line:${C.line};--acc:${C.yellow};--mk:${C.yellow};--mkc:${C.ink}`,
  yellow: `--bg:${C.yellow};--fg:${C.ink};--mute:rgba(17,17,17,.72);--line:rgba(17,17,17,.2);--acc:${C.ink};--mk:${C.ink};--mkc:${C.yellow}`,
  ink: `--bg:${C.ink};--fg:${C.ivory};--mute:rgba(247,246,242,.66);--line:rgba(247,246,242,.18);--acc:${C.yellow};--mk:${C.yellow};--mkc:${C.ink}`,
};
const NOISE = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const CSS = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;height:900px;background:var(--bg);color:var(--fg);font-family:Inter,Arial,sans-serif;position:relative;overflow:hidden}
body::before{content:"";position:absolute;inset:0;background:${NOISE};opacity:.16;mix-blend-mode:multiply;pointer-events:none}
.main{position:absolute;left:110px;right:110px;top:70px;bottom:130px;display:flex;flex-direction:column;justify-content:center}
.h{font-family:PF,Georgia,serif;font-weight:900;letter-spacing:-.025em;line-height:1.08}
mark{background:linear-gradient(transparent 14%,var(--mk) 14%,var(--mk) 97%,transparent 97%);color:var(--mkc);padding:0 .1em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.sub{margin-top:30px;font:italic 700 42px/1.22 PF,Georgia,serif;color:var(--mute);max-width:1250px}
.foot{position:absolute;left:110px;right:110px;bottom:52px;display:flex;align-items:baseline;gap:40px;font:500 21px/1.35 Inter;color:var(--mute)}
.foot b{font:800 26px/1 Inter;color:var(--fg);letter-spacing:-.01em;flex:none}
.foot b::before{content:"";display:inline-block;width:16px;height:16px;background:var(--acc);margin-right:12px;vertical-align:-1px}
.foot span{margin-left:auto;text-align:right;max-width:1050px}
/* stat */
.stat{display:grid;grid-template-columns:auto 1fr;gap:84px;align-items:center}
.big{font:400 330px/.86 Anton,Impact,sans-serif;letter-spacing:-.01em;position:relative}
.big small{display:block;font:italic 700 36px/1.2 PF,Georgia,serif;margin-top:26px;color:var(--mute);max-width:360px;letter-spacing:0}
.big::before{content:"";position:absolute;left:0;top:-34px;width:96px;height:16px;background:var(--acc)}
.ctx{margin-top:34px;border-top:3px solid var(--fg)}
.ctx div{display:grid;grid-template-columns:150px 1fr;gap:24px;padding:20px 0;border-bottom:1px solid var(--line);font:500 33px/1.3 Inter}
.ctx b{font:800 30px/1.35 Inter}
/* compare */
.cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:56px;align-items:end;margin-top:46px}
.cmp .v{font:400 var(--v,210px)/.9 Anton,Impact,sans-serif}
.cmp .r .v{display:inline-block;background:var(--mk);color:var(--mkc);padding:.04em .12em 0}
.cmp .l{margin-top:22px;font:500 30px/1.3 Inter;max-width:560px}
.cmp .vs{font:italic 700 60px/1 PF,Georgia,serif;color:var(--mute);padding-bottom:70px}
.note{margin-top:38px;padding-top:22px;border-top:3px solid var(--fg);font:italic 700 34px/1.3 PF,Georgia,serif;color:var(--mute)}
/* quote */
.q{font-family:PF,Georgia,serif;font-weight:900;letter-spacing:-.02em;line-height:1.1;position:relative;padding-left:120px}
.q::before{content:"“";position:absolute;left:-4px;top:-46px;font:900 250px/1 PF,Georgia,serif;color:var(--acc)}
.who{margin-top:34px;padding-left:120px;font:800 32px/1 Inter}.who span{font:italic 700 30px/1 PF,Georgia,serif;color:var(--mute);margin-left:16px}
.qctx{margin:30px 0 0 120px;padding:16px 22px;border-left:8px solid var(--acc);font:500 31px/1.35 Inter;max-width:1250px}
/* facts */
.facts{margin-top:34px;border-top:3px solid var(--fg)}
.facts div{display:grid;grid-template-columns:96px 1fr;gap:20px;align-items:baseline;padding:20px 0;border-bottom:1px solid var(--line);font:500 33px/1.3 Inter}
.facts b{font:400 46px/1 Anton,Impact,sans-serif}
/* results */
.res{margin-top:30px;display:grid;grid-template-columns:1fr 1fr;gap:0 56px;border-top:3px solid var(--fg)}
.res div{display:flex;align-items:center;gap:18px;padding:22px 0;border-bottom:1px solid var(--line);font:600 33px/1.2 Inter}
.res em{font-style:normal;margin-left:auto;font:800 24px/1 Inter;padding:9px 14px 8px;border:2px solid var(--fg)}
.res .hot em{background:var(--mk);border-color:var(--mk);color:var(--mkc)}
.res small{display:block;font:500 22px/1.3 Inter;color:var(--mute);margin-top:6px}`;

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
  const tone = TONES[c.tone] ? c.tone : c.type === 'statement' ? 'yellow' : 'ivory';
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${CSS}</style></head><body style="${TONES[tone]}">
<div class="main">${body}</div>
<div class="foot"><b>parreira.ca</b>${c.source ? `<span>Source: ${esc(c.source)}</span>` : ''}</div></body></html>`;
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
