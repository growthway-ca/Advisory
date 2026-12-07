// Image cards for Matt's Bluesky posts: one stat, quote or statement on a clean 1600x900 card (16:9 shows uncropped on
// Bluesky), with his name in the footer. Personal brand, not Growthway's.
// Usage: node social/bsky-card.mjs <spec.json> <out dir>
//   spec: [{ "type": "stat", "value": "63%", "label": "...", "source": "..." },
//          { "type": "quote", "text": "...", "who": "...", "role": "...", "source": "..." },
//          { "type": "statement", "text": "One clear line with a [[highlight]]", "source": "..." }]
// Writes 01.jpg, 02.jpg, ... (JPEG, under Bluesky's 1 MB limit) into <out dir>.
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
  font('newsreader', 'newsreader-latin-500-italic.woff2', 'Newsreader', 500, 'italic'),
])).join('');
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mark = (s) => esc(s).replace(/\[\[(.+?)\]\]/g, '<mark>$1</mark>');
const fit = (s, sizes) => { const n = String(s).replace(/\[\[|\]\]/g, '').length; return sizes.find(([max]) => n <= max)?.[1] ?? sizes.at(-1)[1]; };

const CSS = `*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;height:900px;background:#F7F5F0;color:#14161a;font-family:Jakarta,sans-serif;position:relative;overflow:hidden}
.bar{position:absolute;left:0;top:0;bottom:0;width:22px;background:#C8102E}
.wrap{position:absolute;left:130px;right:130px;top:90px;bottom:150px;display:flex;flex-direction:column;justify-content:center}
.num{font-weight:800;font-size:300px;line-height:.9;letter-spacing:-.05em;color:#C8102E}
.label{margin-top:34px;font-weight:800;font-size:58px;line-height:1.12;letter-spacing:-.02em;max-width:1250px}
.q{font:italic 500 92px/1.12 Newsreader,serif;letter-spacing:-.01em}
.q::before{content:"“";color:#C8102E;margin-left:-.45em;padding-right:.05em}
.who{margin-top:40px;font-weight:800;font-size:38px}.who span{display:block;font-weight:600;font-size:28px;color:#5b6068;margin-top:6px}
.st{font-weight:800;letter-spacing:-.03em;line-height:1.06}
mark{background:linear-gradient(transparent 58%,rgba(200,16,46,.22) 58%);color:inherit;padding:0 .06em}
.src{position:absolute;left:130px;bottom:86px;font-weight:600;font-size:24px;color:#6b7078;max-width:1000px}
.me{position:absolute;right:120px;bottom:80px;font-weight:800;font-size:30px;color:#14161a}.me span{font-weight:600;color:#6b7078;font-size:24px;margin-left:10px}`;

function page(c) {
  let body = '';
  if (c.type === 'stat') body = `<div class="num">${esc(c.value)}</div><div class="label">${mark(c.label)}</div>`;
  else if (c.type === 'quote') body = `<div class="q" style="font-size:${fit(c.text, [[90, 92], [160, 74], [240, 60]])}px">${esc(c.text)}</div><div class="who">${esc(c.who)}${c.role ? `<span>${esc(c.role)}</span>` : ''}</div>`;
  else body = `<div class="st" style="font-size:${fit(c.text, [[50, 120], [90, 96], [140, 80], [220, 64]])}px">${mark(c.text)}</div>`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fontCss}${CSS}</style></head><body><div class="bar"></div>
<div class="wrap">${body}</div>${c.source ? `<div class="src">Source: ${esc(c.source)}</div>` : ''}<div class="me">Matt Parreira<span>@mattparreira.bsky.social</span></div></body></html>`;
}

const cards = JSON.parse(await readFile(specFile, 'utf8'));
await mkdir(outDir, { recursive: true });
const exe = process.env.PW_CHROMIUM ?? (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
try {
  for (const [i, c] of cards.slice(0, 4).entries()) {
    const p = await browser.newPage({ viewport: { width: 1600, height: 900 } });
    await p.setContent(page(c)); await p.evaluate(() => document.fonts.ready);
    const file = path.join(outDir, `${String(i + 1).padStart(2, '0')}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 88 });
    await p.close();
    const { size } = await stat(file);
    if (size > 950_000) throw new Error(`${file} is ${size} bytes, over Bluesky's limit`);
    console.log(`${file} (${Math.round(size / 1024)} KB)`);
  }
} finally { await browser.close(); }
