// The four parreira.ca series looks. Each post picks one (spec.look) and lists its slides; the look decides colour,
// type and how photos are treated, so a post is recognisable before anyone reads the handle.
//
//   buy     warm, dark documentary photos; cream serif headline, the key phrase in yellow italic
//   build   flat yellow; heavy black grotesk; route lines and pins drawn over the photo
//   owner   black-and-white documentary; yellow condensed headline, a white italic serif line under it
//   decide  cream paper and a still life; huge black serif; A/B options on ruled lines
//
// Slides (spec.slides), any look:
//   cover     { photo?, title, line?, swipe?, options?: [a, b], route?: true, align?: 'top'|'bottom' }
//   photo     { photo, text, kicker?, align? }                full-bleed photo with a line of story
//   statement { kicker?, text, sub? }                         one big sentence on the look's own background
//   points    { title, items: [text | [mark, text]] }         a short list; marks are + − ? or a number
//   calendar  { title, rows: [{ label, cells, state }], note? } booked weeks vs. the weeks the owner was away
//   routes    { title, a: { name, spread }, b: { … }, note? } two route maps drawn from the spread ('tight'|'wide')
//   table     { title, cols: [..], rows: [[..]], win?: 'a'|'b', note? }
//   option    { letter, name, gets: [..], good: [..], risk: [..] }
//   choice    { title, a, b, cta }                            the vote
//   day       { title, start?, hours?, rows: [{ letter, name, end, segs: [[label, minutes, 'work'|'drive']] }], note? }
//   band      { photo, kicker?, title, items: [[mark, text]], bh? }  photo across the top, a short loud list under it
//   outcomes  { photo?, title, lead, rows: [[if, result, tail?]] }  one question, each answer and what it means
//   pick      { photo, letter, name, plus, minus }        one option: a still life, what you gain, what you risk
//   money     { title, max, rows: [{ letter, name, parts: [[label, amount, 'own'|'owe']], text }], note? }
//   verdict   { title, text: [..], ask }                      Matt's judgement, his reasoning, and the real question
// Any slide can set tone: 'paper' | 'ink' | 'yellow' to change background within the look. **bold** works in text.
// *phrase* gets the look's accent (yellow italic, black highlight, white italic or italic).
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FONTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@fontsource');
export const W = 1080;
export const H = 1350;

export async function seriesFonts() {
  const face = async (family, dir, file, weight, style = 'normal') => {
    const data = (await readFile(path.join(FONTS, dir, 'files', file))).toString('base64');
    return `@font-face{font-family:${family};src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight};font-style:${style}}`;
  };
  return (await Promise.all([
    ...[500, 600, 700, 800, 900].map((w) => face('Inter', 'inter', `inter-latin-${w}-normal.woff2`, w)),
    ...[500, 600, 700].map((w) => face('News', 'newsreader', `newsreader-latin-${w}-normal.woff2`, w)),
    ...[500, 600, 700].map((w) => face('News', 'newsreader', `newsreader-latin-${w}-italic.woff2`, w, 'italic')),
    ...[600, 700].map((w) => face('Osw', 'oswald', `oswald-latin-${w}-normal.woff2`, w)),
  ])).join('');
}

const Y = '#FFD60A';
const LOOKS = {
  buy: { acc: '#FFD60A', bg: '#15110D', fg: '#F4EEE3', soft: '#C9BFAF', line: 'rgba(244,238,227,.22)', card: '#211B15', photo: 'saturate(.95) contrast(1.05)' },
  build: { acc: '#111', bg: Y, fg: '#111', soft: '#3A3200', line: 'rgba(17,17,17,.25)', card: '#111', photo: 'none' },
  owner: { acc: '#FFD60A', bg: '#0C0C0C', fg: '#FFFFFF', soft: '#BDBDBD', line: 'rgba(255,255,255,.2)', card: '#1A1A1A', photo: 'grayscale(1) contrast(1.12) brightness(.92)' },
  decide: { acc: '#111', bg: '#EFE8DA', fg: '#111', soft: '#55524B', line: 'rgba(17,17,17,.9)', card: '#FFFFFF', photo: 'none' },
};

const CSS = (k) => { const L = LOOKS[k]; return `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#000}
:root{--acc:${L.acc};--bg:${L.bg};--fg:${L.fg};--soft:${L.soft};--line:${L.line};--card:${L.card}}
.s{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:var(--bg);color:var(--fg);font-family:Inter,sans-serif;break-after:page;
  display:flex;flex-direction:column;padding:72px 80px 0}
.bgimg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:${L.photo};z-index:0}
.scrim{position:absolute;inset:0;z-index:1}
.s>*:not(.bgimg):not(.scrim):not(svg.route):not(img.band){position:relative;z-index:2}
svg.route{position:absolute;inset:0;z-index:1;pointer-events:none}
.lab{align-self:flex-start;font-weight:800;font-size:30px;line-height:1;padding:10px 14px;margin-bottom:34px}
.lab i{font-style:normal;opacity:.55;margin:0 .35em}
.fit{flex:1;min-height:0;display:flex;flex-direction:column}
.hl{letter-spacing:-.03em}
.ln{margin-top:28px}
.foot{flex:none;height:120px;display:flex;align-items:center;justify-content:space-between;font-weight:700;font-size:30px;gap:24px}
.foot .fn{font-weight:500;font-size:24px;opacity:.75;flex:1;text-align:center}
.foot svg{width:52px;height:24px;flex:none}
.swipe{font-family:News;font-style:italic;font-weight:500;font-size:46px;margin-top:36px;display:flex;align-items:center;gap:16px}
.swipe svg{width:56px;height:26px;flex:none}
/* Flat looks: the cover photo sits in the lower part of the slide and fades into the matched background. */
.flat .bgimg{top:auto;height:70%;-webkit-mask-image:linear-gradient(transparent,#000 20%);mask-image:linear-gradient(transparent,#000 20%)}
.kick{font-weight:800;font-size:30px;margin-bottom:28px}
.big{font-size:96px;line-height:1.02}
.sub{font-size:40px;line-height:1.35;font-weight:500;color:var(--soft);margin-top:36px;max-width:30ch}
.story{font-size:68px;line-height:1.08}
.pts{list-style:none;display:flex;flex-direction:column;margin-top:40px}
.pts li{display:grid;grid-template-columns:120px 1fr;gap:16px;padding:30px 0;border-top:3px solid var(--line);font-weight:600;font-size:56px;line-height:1.15;letter-spacing:-.015em}
.pts li:last-child{border-bottom:3px solid var(--line)}
.pts b{font-family:News;font-style:italic;font-weight:600;font-size:54px;line-height:1.05}
.cal{display:flex;flex-direction:column;gap:34px;margin-top:48px}
.cal .row{display:grid;grid-template-columns:230px 1fr;align-items:center;gap:24px}
.cal .hd .cells span{text-align:center;font-weight:700;font-size:30px;color:var(--soft)}
.cal .key{display:flex;gap:40px;margin-top:10px;font-weight:600;font-size:32px}.cal .key span{display:flex;align-items:center;gap:14px}.cal .key i{width:44px;height:44px;aspect-ratio:auto}
.cal .rl{font-weight:700;font-size:34px;line-height:1.15}
.cal .cells{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}
.cal .c{aspect-ratio:1;border-radius:6px;display:flex;align-items:center;justify-content:center;font-family:News;font-style:italic;font-size:44px}
.c.full{background:${Y}}
.c.empty{border:4px dashed var(--soft);color:var(--soft)}
.c.open{border:4px solid var(--line)}
.c.part{background:linear-gradient(to top,${Y} 35%,transparent 35%);border:4px solid ${Y}}
.note{margin-top:auto;padding-top:24px;font-size:28px;font-weight:500;color:var(--soft);line-height:1.35}
/* Photo band: a photo across the top that fades into the slide, the words underneath. */
img.band{position:absolute;top:0;left:0;width:100%;height:calc(var(--bh,46) * 1%);object-fit:cover;filter:${L.photo};z-index:0;
  -webkit-mask-image:linear-gradient(#000 60%,transparent);mask-image:linear-gradient(#000 60%,transparent)}
.banded .fit{padding-top:calc(var(--bh,46) * 13.5px - 190px)}
.pick .fit{justify-content:flex-end;padding-bottom:30px}
.outcomes:not(.banded) .fit{justify-content:center;padding-bottom:60px}
.outcomes:not(.banded) .if{font-size:46px}
.mn .bar{height:150px}
.bl{list-style:none;margin-top:30px;display:flex;flex-direction:column}
.bl li{display:grid;grid-template-columns:90px 1fr;align-items:baseline;padding:26px 0;border-top:3px solid var(--line);font-weight:700;font-size:62px;line-height:1.08;letter-spacing:-.025em}
.bl li b{font-family:News;font-style:italic;font-weight:600;color:var(--acc)}
.bl li em{font-style:normal;color:var(--acc)}
.out{margin-top:34px;display:flex;flex-direction:column}
.out .lead{font-family:News;font-style:italic;font-size:44px;color:var(--soft);text-align:right;margin-bottom:6px}
.out .r{display:grid;grid-template-columns:1fr auto;align-items:end;gap:30px;padding:24px 0;border-top:3px solid var(--line)}
.out .r:last-child{border-bottom:3px solid var(--line)}
.out .if{font-weight:600;font-size:40px;line-height:1.15;color:var(--soft)}
.out .res{text-align:right;font-family:News;font-style:italic;font-weight:600;font-size:118px;line-height:.9;letter-spacing:-.03em;color:var(--acc)}
.out .res small{display:block;font-family:Inter;font-style:normal;font-weight:600;font-size:32px;letter-spacing:0;color:var(--fg);margin-top:12px}
.pk{display:flex;align-items:flex-end;gap:26px}
.pk b{font-family:News;font-weight:700;font-size:300px;line-height:.72;letter-spacing:-.04em}
.pk h3{font-family:News;font-weight:600;font-size:92px;line-height:.95;letter-spacing:-.035em;padding-bottom:6px}
.pm{margin-top:48px;border-top:4px solid var(--fg)}
.pm p{display:grid;grid-template-columns:80px 1fr;align-items:baseline;padding:28px 0;border-bottom:2px solid var(--line);font-weight:700;font-size:58px;line-height:1.08;letter-spacing:-.025em}
.pm p i{font-style:normal;font-family:News;font-weight:700;font-size:80px;line-height:.6}
.mn{margin-top:56px;display:flex;flex-direction:column;gap:56px}
.mn h4{display:flex;align-items:baseline;gap:18px;font-family:News;font-weight:600;font-size:54px;letter-spacing:-.02em;margin-bottom:18px}
.mn h4 span{font-weight:700;font-size:76px}
.mn .bar{display:flex;height:120px}
.mn .seg{display:flex;align-items:center;padding:0 20px;font-weight:800;font-size:34px;white-space:nowrap;overflow:visible}
.mn .own{background:var(--fg);color:var(--bg)}
.mn .owe{background:repeating-linear-gradient(135deg,var(--fg) 0 5px,transparent 5px 16px);border:5px solid var(--fg);border-left:0}
.mn .owe span{background:var(--bg);padding:4px 12px}
.mn .tx{font-weight:600;font-size:40px;line-height:1.25;margin-top:20px}
.maps{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:40px}
.map{min-height:0;justify-content:center;background:var(--card);color:${k === 'build' ? Y : 'var(--fg)'};padding:28px;display:flex;flex-direction:column;gap:16px}
.t-paper .map{color:#111;border:4px solid #111}
.map ul{list-style:none;display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:32px}
.map h4{font-weight:900;font-size:44px;letter-spacing:-.03em;display:flex;gap:14px;align-items:baseline}
.map h4 span{font-family:News;font-style:italic;font-weight:600}
.map p{font-weight:600;font-size:34px;opacity:.85}
.map svg{width:100%;height:auto}
table{width:100%;border-collapse:collapse;margin-top:44px}
th{font-weight:900;font-size:56px;text-align:left;padding:0 0 18px;letter-spacing:-.03em}
th:first-child{width:38%}
td{font-weight:600;font-size:48px;padding:28px 0;border-top:3px solid var(--line);line-height:1.15;vertical-align:top}
td:first-child{font-weight:500;color:var(--soft);font-size:36px;padding-right:20px}
td.w{font-weight:900}
.opt{display:flex;flex-direction:column;gap:30px;margin-top:20px}
.opt .ol{display:flex;align-items:baseline;gap:28px}
.opt .ol b{font-family:News;font-weight:700;font-size:240px;line-height:.8}
.opt .ol h3{font-family:News;font-weight:600;font-size:96px;line-height:1;letter-spacing:-.03em}
.opt dl{display:grid;grid-template-columns:270px 1fr;margin-top:20px;border-top:4px solid var(--fg)}
.opt dt{font-family:News;font-style:italic;font-weight:600;font-size:46px;padding:30px 0;border-bottom:2px solid var(--line)}
.opt dd .it{display:block}.opt dd .it+.it{margin-top:18px;padding-top:18px;border-top:2px dashed var(--line)}
.opt dd{font-weight:600;font-size:46px;line-height:1.22;padding:30px 0;border-bottom:2px solid var(--line)}
.ab{list-style:none;margin-top:auto}
.ab li{display:grid;grid-template-columns:84px 1fr;align-items:center;font-weight:600;font-size:50px;padding:20px 0;border-top:4px solid currentColor;letter-spacing:-.02em}
.ab li:last-child{border-bottom:4px solid currentColor}
.ab b{font-weight:900;font-size:52px}
/* Per-slide tones, so a carousel can change background for rhythm without leaving the look. */
.s.t-paper{--bg:#F7F6F2;--fg:#111;--soft:#55524B;--line:rgba(17,17,17,.18);--card:#FFFFFF;--acc:#111}
.s.t-ink{--bg:#111;--fg:#F7F6F2;--soft:#B4B2AB;--line:rgba(247,246,242,.2);--card:#1E1E1E;--acc:#FFD60A}
.s.t-yellow{--bg:${Y};--fg:#111;--soft:#3A3200;--line:rgba(17,17,17,.25);--card:#111;--acc:#111}
.day{display:flex;flex-direction:column;gap:56px;margin-top:64px}
.day .who{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:18px}
.day .who b{font-weight:900;font-size:46px;letter-spacing:-.03em}
.day .who b span{font-family:News;font-style:italic;font-weight:600;margin-right:14px}
.day .who em{font-style:normal;font-weight:900;font-size:58px;letter-spacing:-.03em}
.day .bar{position:relative;height:96px;display:flex;border-bottom:3px solid var(--line)}
.day .ticks span{position:absolute;top:0;white-space:nowrap}
.day .seg{height:100%;display:flex;align-items:center;justify-content:center;padding:0;font-weight:800;font-size:28px;white-space:nowrap;overflow:hidden;flex:none}
.day .seg.drive{border-width:4px 0}
.day .sum{font-weight:600;font-size:34px;margin-top:18px}
.day .seg.work{background:var(--fg);color:var(--bg)}
.day .seg.drive{background:repeating-linear-gradient(135deg,#111 0 5px,transparent 5px 14px);background-color:${Y};color:#111;border:4px solid #111}
.day .seg.drive span{background:${Y};padding:0 6px}
.day .ticks{position:relative;height:40px;font-weight:600;font-size:26px;color:var(--soft);margin-top:12px}
.day .key{display:flex;gap:36px;font-weight:600;font-size:30px;margin-top:8px}
.day .key i{display:inline-block;width:30px;height:30px;vertical-align:-5px;margin-right:12px}
.verdict .vt{font-size:44px;line-height:1.35;font-weight:500;margin-top:34px;max-width:32ch}
.verdict .vt b{font-weight:800}
.verdict .ask{margin-top:auto;padding-top:30px;border-top:4px solid var(--fg);font-weight:800;font-size:54px;line-height:1.12;letter-spacing:-.025em}
td.w{font-weight:900}
` + {
  buy: `
.lab{background:${Y};color:#111}
.hl{font-family:News;font-weight:600;font-size:128px;line-height:.98;letter-spacing:-.035em}
.hl em,.big em,.story em{font-style:italic;color:${Y}}
.big,.story{font-family:News;font-weight:600;letter-spacing:-.03em}
.cover .scrim{background:linear-gradient(180deg,rgba(10,8,6,.86) 0%,rgba(10,8,6,.35) 38%,rgba(10,8,6,0) 55%,rgba(10,8,6,.55) 82%,rgba(10,8,6,.9) 100%)}
.photo .scrim{background:linear-gradient(180deg,rgba(10,8,6,0) 40%,rgba(10,8,6,.92) 88%)}
.choice .scrim{background:linear-gradient(180deg,rgba(10,8,6,.85),rgba(10,8,6,.55) 45%,rgba(10,8,6,.92) 75%)}
.t-paper .big em,.t-paper .hl em{color:#111;background:linear-gradient(transparent 64%,${Y} 64%,${Y} 92%,transparent 92%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.t-paper .c.full{background:#111}.t-paper .c.part{background:linear-gradient(to top,#111 40%,transparent 40%);border-color:#111}`,
  build: `
.flat .bgimg{top:auto;bottom:150px;height:100%;transform:scale(.66);transform-origin:50% 100%;
  -webkit-mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent),linear-gradient(transparent,#000 8%,#000 94%,transparent);-webkit-mask-composite:source-in;
  mask-image:linear-gradient(to right,transparent,#000 7%,#000 93%,transparent),linear-gradient(transparent,#000 8%,#000 94%,transparent);mask-composite:intersect}
.lab{background:none;padding-left:0;color:#111}
.hl{font-weight:900;font-size:150px;line-height:.98;letter-spacing:-.045em}
.big{font-weight:900;letter-spacing:-.04em;font-size:112px;line-height:1.08}
.t-ink .hl em,.t-ink .big em{background:${Y};color:#111}
.t-paper .big em{background:${Y};color:#111}
.story{font-weight:800;letter-spacing:-.04em}
.hl em,.big em,.story em,.ln em{font-style:normal;background:#111;color:${Y};padding:0 .12em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.ln{font-weight:900;font-size:56px;letter-spacing:-.03em;line-height:1.05}
.photo .scrim{background:linear-gradient(180deg,rgba(255,214,10,0) 45%,rgba(255,214,10,.95) 85%)}`,
  owner: `
.lab{background:none;padding-left:0;color:${Y}}
.hl{font-family:Osw;font-weight:700;font-size:124px;line-height:1;letter-spacing:-.01em;color:${Y}}
.hl em,.big em,.story em{display:block;font-family:News;font-style:italic;font-weight:500;color:#fff;letter-spacing:-.02em;font-size:.86em;margin-top:.12em}
.bl li{font-family:Osw;font-weight:700;font-size:84px;line-height:1;letter-spacing:0;color:${Y};grid-template-columns:80px 1fr}
.bl li b{font-size:60px;color:#fff}
.bl li em{display:block;font-family:News;font-style:italic;font-weight:500;color:#fff;font-size:.72em;margin-top:6px}
.big{font-family:Osw;font-weight:700;letter-spacing:-.005em;line-height:1.02;color:${Y};font-size:124px}
.story{font-family:News;font-weight:500;letter-spacing:-.02em;color:#fff}
.story em{display:inline;color:${Y};font-size:1em}
.cover .scrim,.photo .scrim{background:linear-gradient(180deg,rgba(0,0,0,.3) 0%,rgba(0,0,0,0) 26%,rgba(0,0,0,.35) 46%,rgba(0,0,0,.9) 70%)}`,
  decide: `
.flat .bgimg{top:24%;height:58%;object-position:50% 60%;-webkit-mask-image:linear-gradient(transparent,#000 16%,#000 80%,transparent);mask-image:linear-gradient(transparent,#000 16%,#000 80%,transparent)}
.lab{background:none;padding-left:0;color:#111}
.hl{font-family:News;font-weight:700;font-size:170px;line-height:.86;letter-spacing:-.05em}
.big{font-family:News;font-weight:700;letter-spacing:-.045em;font-size:120px;line-height:.92}
.story{font-family:News;font-weight:600;letter-spacing:-.03em}
.hl em,.big em,.story em{font-style:italic}`,
}[k]; };

const ARROW = '<svg viewBox="0 0 52 24" aria-hidden="true"><path d="M2 12h44M36 3l11 9-11 9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = (s) => esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');

// A small deterministic route map: a home pin and six jobs, close together or spread out, joined by a dashed path.
function routeMap(spread, seed) {
  let x = seed * 9301 + 49297;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const r = spread === 'tight' ? 44 : 150;
  const cx = spread === 'tight' ? 220 : 200, cy = 170;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + rnd() * 0.8;
    const d = r * (0.45 + rnd() * 0.55);
    return [cx + Math.cos(a) * d * (spread === 'tight' ? 1 : 1.25), cy + Math.sin(a) * d * 0.95];
  });
  const home = [40, 300];
  const path = [home, ...pts].map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(0)} ${p[1].toFixed(0)}`).join(' ');
  return `<svg viewBox="0 0 440 340"><path d="${path}" fill="none" stroke="currentColor" stroke-width="4" stroke-dasharray="10 10" opacity=".75"/>
  ${pts.map((p) => `<circle cx="${p[0].toFixed(0)}" cy="${p[1].toFixed(0)}" r="15" fill="#FFD60A" stroke="currentColor" stroke-width="5"/>`).join('')}
  <rect x="${home[0] - 16}" y="${home[1] - 16}" width="32" height="32" fill="none" stroke="currentColor" stroke-width="5"/></svg>`;
}

// Dashed route and two pins drawn over the build cover's photo.
const ROUTE_OVERLAY = `<svg class="route" viewBox="0 0 ${W} ${H}"><path d="M70 770 C 90 840, 200 830, 230 900 S 140 1010, 230 1060" fill="none" stroke="#111" stroke-width="6" stroke-dasharray="16 14"/>
<path d="M860 900 C 980 920, 1030 990, 960 1030" fill="none" stroke="#111" stroke-width="6" stroke-dasharray="16 14"/>
<g fill="#111"><path d="M70 680c-26 0-44 19-44 43 0 32 44 75 44 75s44-43 44-75c0-24-18-43-44-43zm0 60a17 17 0 1 1 0-34 17 17 0 0 1 0 34z"/>
<path d="M960 950c-26 0-44 19-44 43 0 32 44 75 44 75s44-43 44-75c0-24-18-43-44-43zm0 60a17 17 0 1 1 0-34 17 17 0 0 1 0 34z"/></g></svg>`;

function slide(s, i, n, ctx) {
  const { look, label, photo, footnote } = ctx;
  const img = s.photo ? `<img class="bgimg" src="${photo(s.photo)}" alt=""><div class="scrim"></div>` : '';
  const last = i === n - 1;
  const fn = (i === 0 || last) && footnote ? `<span class="fn">${esc(footnote)}</span>` : (s.footnote ? `<span class="fn">${esc(s.footnote)}</span>` : '<span class="fn"></span>');
  const foot = `<div class="foot"><span>parreira.ca</span>${fn}${last ? '<span style="width:52px"></span>' : ARROW}</div>`;
  const lab = (t) => `<p class="lab">${t}</p>`;
  const labHtml = label ? lab(`${esc(label.name)}<i>/</i>${String(label.no).padStart(2, '0')}`) : '';
  let body;
  switch (s.type) {
    case 'cover': {
      const top = (s.align ?? (look === 'owner' ? 'bottom' : 'top')) === 'top';
      const head = `<h1 class="hl">${rich(s.title)}</h1>${s.line && !s.lineBottom ? `<p class="ln">${rich(s.line)}</p>` : ''}`;
      const tail = `${s.line && s.lineBottom ? `<p class="ln">${rich(s.line)}</p>` : ''}${s.options ? `<ul class="ab">${s.options.map((o, k) => `<li><b>${'AB'[k]}</b>${rich(o)}</li>`).join('')}</ul>` : ''}${s.swipe ? `<p class="swipe">${rich(s.swipe)}${ARROW}</p>` : ''}`;
      body = top
        ? `<div class="fit">${labHtml}${head}<div style="margin-top:auto">${tail}</div></div>`
        : `<div class="fit">${labHtml}<div style="margin-top:auto">${head}${tail}</div></div>`;
      return `<section class="s cover${s.photo && ['build', 'decide'].includes(look) ? ' flat' : ''}">${img}${s.route ? ROUTE_OVERLAY : ''}${body}${foot}</section>`;
    }
    case 'photo': {
      const top = s.align === 'top';
      body = `<div class="fit" style="justify-content:${top ? 'flex-start' : 'flex-end'};padding-bottom:12px">${s.kicker ? `<p class="kick">${esc(s.kicker)}</p>` : ''}<p class="story">${rich(s.text)}</p>${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}</div>`;
      return `<section class="s photo">${img}${body}${foot}</section>`;
    }
    case 'statement':
      body = `<div class="fit" style="justify-content:center">${s.kicker ? `<p class="kick">${esc(s.kicker)}</p>` : ''}<p class="big">${rich(s.text)}</p>${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}</div>`;
      break;
    case 'points':
      body = `<div class="fit">${s.kicker ? `<p class="kick">${esc(s.kicker)}</p>` : ''}<p class="big" style="font-size:84px">${rich(s.title)}</p><ul class="pts">${s.items
        .map((it, k) => { const [m, t] = Array.isArray(it) ? it : [String(k + 1), it]; return `<li><b>${esc(m)}</b><span>${rich(t)}</span></li>`; }).join('')}</ul>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    case 'calendar':
      body = `<div class="fit"><p class="big" style="font-size:88px">${rich(s.title)}</p><div class="cal"><div class="row hd"><p class="rl"></p><div class="cells">${(s.days ?? ['M','T','W','T','F','S','S']).map((d) => `<span>${d}</span>`).join('')}</div></div>${s.rows.map((r) => `<div class="row"><p class="rl">${rich(r.label)}</p><div class="cells">${(r.states ?? Array.from({ length: r.cells ?? 7 }, () => r.state)).map((st) => `<span class="c ${st}">${st === 'empty' ? '?' : ''}</span>`).join('')}</div></div>`).join('')}${s.key ? `<div class="key">${s.key.map(([st, l]) => `<span><i class="c ${st}"></i>${esc(l)}</span>`).join('')}</div>` : ''}</div>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    case 'routes':
      body = `<div class="fit"><p class="big" style="font-size:92px">${rich(s.title)}</p><div class="maps">${['a', 'b'].map((k, j) => `<div class="map"><h4><span>${k.toUpperCase()}</span>${esc(s[k].name)}</h4>${routeMap(s[k].spread, j + 3)}${Array.isArray(s[k].detail) ? `<ul>${s[k].detail.map((d) => `<li>${rich(d)}</li>`).join('')}</ul>` : `<p>${esc(s[k].detail ?? '')}</p>`}</div>`).join('')}</div>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    case 'table':
      body = `<div class="fit"><p class="big" style="font-size:88px">${rich(s.title)}</p><table><tr>${s.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>${s.rows.map((r) => `<tr>${r.map((c, k) => `<td class="${k > 0 && s.win && 'ab'[k - 1] === s.win ? 'w' : ''}">${rich(c)}</td>`).join('')}</tr>`).join('')}</table>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    case 'day': {
      // A working day as a bar from the start hour; segments are [label, minutes, 'work'|'drive'].
      const span = (s.hours ?? 8) * 60;
      const tick = (h) => { const x = (s.start ?? 8) + h; return `${((x - 1) % 12) + 1}${x < 12 ? ' a.m.' : ' p.m.'}`; };
      body = `<div class="fit"><p class="big" style="font-size:104px">${rich(s.title)}</p><div class="day">${s.rows.map((r) => `<div><div class="who"><b><span>${esc(r.letter)}</span>${esc(r.name)}</b><em>${rich(r.end)}</em></div>
        <div class="bar">${r.segs.map(([l, m, k]) => `<div class="seg ${k}" style="width:${(m / span) * 100}%">${k === 'drive' && l ? `<span>${esc(l)}</span>` : esc(l)}</div>`).join('')}</div>
        <div class="ticks">${Array.from({ length: (s.hours ?? 8) / 2 + 1 }, (_, i) => `<span style="left:${(i / ((s.hours ?? 8) / 2)) * 100}%;transform:translateX(${i === 0 ? 0 : i === (s.hours ?? 8) / 2 ? -100 : -50}%)">${tick(i * 2)}</span>`).join('')}</div>${r.sum ? `<p class="sum">${rich(r.sum)}</p>` : ''}</div>`).join('')}
        <div class="key"><span><i style="background:var(--fg)"></i>On site</span><span><i style="background:repeating-linear-gradient(135deg,#111 0 4px,#FFD60A 4px 10px);border:3px solid #111"></i>Driving</span></div></div>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    }
    case 'verdict':
      body = `<div class="fit"><p class="big">${rich(s.title)}</p>${(s.text ?? []).map((t) => `<p class="vt">${rich(t)}</p>`).join('')}${s.ask ? `<p class="ask">${rich(s.ask)}</p>` : ''}</div>`;
      break;
    case 'band':
      body = `<div class="fit">${s.kicker ? `<p class="kick">${esc(s.kicker)}</p>` : ''}<p class="big" style="font-size:${s.size ?? 92}px">${rich(s.title)}</p><ul class="bl">${s.items.map(([m, t]) => `<li><b>${esc(m)}</b><span>${rich(t)}</span></li>`).join('')}</ul></div>`;
      return `<section class="s band banded${s.tone ? ` t-${s.tone}` : ''}" style="--bh:${s.bh ?? 46}">${s.photo ? `<img class="band" src="${photo(s.photo)}" alt="">` : ''}${body}${foot}</section>`;
    case 'outcomes':
      body = `<div class="fit">${s.kicker ? `<p class="kick">${esc(s.kicker)}</p>` : ''}<p class="big" style="font-size:${s.size ?? 84}px">${rich(s.title)}</p><div class="out">${s.lead ? `<p class="lead">${rich(s.lead)}</p>` : ''}${s.rows.map(([a, r, t]) => `<div class="r"><p class="if">${rich(a)}</p><p class="res">${rich(r)}${t ? `<small>${rich(t)}</small>` : ''}</p></div>`).join('')}</div></div>`;
      return `<section class="s outcomes${s.photo ? ' banded' : ''}${s.tone ? ` t-${s.tone}` : ''}" style="--bh:${s.bh ?? 40}">${s.photo ? `<img class="band" src="${photo(s.photo)}" alt="">` : ''}${body}${foot}</section>`;
    case 'pick':
      body = `<div class="fit"><div class="pk"><b>${esc(s.letter)}</b><h3>${rich(s.name)}</h3></div><div class="pm"><p><i>+</i><span>${rich(s.plus)}</span></p><p><i>−</i><span>${rich(s.minus)}</span></p></div></div>`;
      return `<section class="s pick banded${s.tone ? ` t-${s.tone}` : ''}" style="--bh:${s.bh ?? 44}">${s.photo ? `<img class="band" src="${photo(s.photo)}" alt="">` : ''}${body}${foot}</section>`;
    case 'money':
      body = `<div class="fit"><p class="big" style="font-size:${s.size ?? 104}px">${rich(s.title)}</p><div class="mn">${s.rows.map((r) => `<div><h4><span>${esc(r.letter)}</span>${rich(r.name)}</h4><div class="bar">${r.parts.map(([l, a, k]) => `<div class="seg ${k}" style="width:${(a / s.max) * 100}%"><span>${esc(l)}</span></div>`).join('')}</div><p class="tx">${rich(r.text)}</p></div>`).join('')}</div>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    case 'option':
      body = `<div class="fit"><div class="opt"><div class="ol"><b>${esc(s.letter)}</b><h3>${rich(s.name)}</h3></div><dl>${[['What you get', s.gets], ['The upside', s.good], ['The risk', s.risk]]
        .filter(([, v]) => v?.length).map(([k, v]) => `<dt>${k}</dt><dd>${v.map((x) => `<span class="it">${rich(x)}</span>`).join('')}</dd>`).join('')}</dl></div>${s.note ? `<p class="note">${rich(s.note)}</p>` : ''}</div>`;
      break;
    case 'choice':
      body = `<div class="fit">${labHtml}<p class="big">${rich(s.title)}</p><ul class="ab">${[s.a, s.b].map((o, k) => `<li><b>${'AB'[k]}</b>${rich(o)}</li>`).join('')}</ul>${s.cta ? `<p class="swipe" style="font-size:44px">${rich(s.cta)}</p>` : ''}</div>`;
      return `<section class="s choice">${img}${body}${foot}</section>`;
    default:
      throw new Error(`Unknown slide type: ${s.type}`);
  }
  return `<section class="s ${s.type}${s.tone ? ` t-${s.tone}` : ''}">${img}${body}${foot}</section>`;
}

export function seriesHtml(spec, photo, fonts) {
  const look = spec.look;
  if (!LOOKS[look]) throw new Error(`Unknown look "${look}" (buy, build, owner, decide)`);
  const ctx = { look, label: spec.label, photo, footnote: spec.footnote };
  const n = spec.slides.length;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS(look)}@page{size:${W}px ${H}px;margin:0}</style></head>
<body data-look="${look}">${spec.slides.map((s, i) => slide(s, i, n, ctx)).join('\n')}</body></html>`;
}

// Flat looks (build, decide) take their background from the cover photo's own backdrop, so photo and slides match.
export function matchBackdrop() {
  const img = document.querySelector('.cover .bgimg');
  if (!img || !['build', 'decide'].includes(document.body.dataset.look)) return;
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0);
  const d = g.getImageData(Math.round(c.width * 0.5), Math.round(c.height * 0.04), 1, 1).data;
  document.documentElement.style.setProperty('--bg', `rgb(${d[0]},${d[1]},${d[2]})`);
}

export function fitAll() {
  for (const box of document.querySelectorAll('.fit')) {
    const els = [...box.querySelectorAll('.hl,.big,.story,.sub,.pts li,.ln,td,th,.opt h3,.opt dd,.ab li,.swipe,.map h4,.map li,.vt,.ask,.day .who b,.day .who em,.bl li,.out .res,.out .if,.pm p,.pk h3,.mn .tx')];
    // Shrink only while it helps: a few pixels of overflow from something that isn't text must not shrink the text.
    let guard = 0;
    let before = Infinity;
    while (box.scrollHeight > box.clientHeight + 8 && box.scrollHeight < before && guard++ < 80) {
      before = box.scrollHeight;
      for (const el of els) el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * 0.965}px`;
    }
  }
}
