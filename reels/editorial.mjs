// The parreira.ca editorial engine: an independent Canadian business publication look, built from six reusable
// layout components. A post opts in with "engine": "editorial"; posts without it keep using reels/series.mjs.
//
// Palette: yellow #FFD60A, near black #111111, warm ivory #F7F6F2, white. Type: Playfair Display Black for
// headlines, Playfair Bold Italic for emphasis, Inter for supporting text, Anton for impact headlines.
// 1080 × 1350, 64px safe margins, parreira.ca bottom left, an arrow bottom right on every slide but the last.
//
// Components (slide.type)
//   story      Cinematic story. Full-bleed documentary photo, directional gradient, serif headline, yellow italic
//              hook, small yellow label, observations placed in the photo's negative space.
//              { img, title, hook?, sub?, kicker?, notes?: [..], notesBox?: [l, t, w], rows?: [[if, result, tail?]],
//                grad?: 'bottom'|'top'|'left', align?: 'bottom'|'top', swipe? }
//   collage    Editorial collage. Ivory paper, oversized serif headline, ==marker== highlights, a cutout or torn
//              photo with tape, numbered questions. { img, title, letter?, name?, sub?, items?: [..],
//              lines?: [[mark, text]], chart?, layout?: 'top'|'bottom'|'right', tape?: [[x, y, deg, w?]] }
//   signature  Signature yellow. Textured yellow, oversized black headline, a black-and-white cutout that can run
//              off the canvas, black labels. Opinions, conclusions, decisions.
//              { img, title, letter?, name?, text?: [..], lines?, tags?: [..], ask?, layout?: 'left'|'top' }
//   compare    Visual comparison. Two contrasting images, or a proportional chart, never a plain table.
//              { title, a?: { img, name, line }, b?: {...}, chart?, tone?: 'ivory'|'ink'|'yellow', note? }
//   reveal     Documentary reveal. Full-bleed black-and-white photo, yellow condensed headline, white italic line.
//              { img, title, text?, kicker?, align?: 'bottom'|'top' }
//   decision   Interactive decision. One physical object that carries the choice, two defensible options.
//              { img, title, options: [a, b], prompt?, tone?: 'yellow'|'ivory'|'ink', swipe? }
//
// Charts (slide.chart, any component that has room). Every chart is drawn to scale and checked before it renders.
//   { kind: 'bars', groups: [{ title?, max, rows: [{ letter, name?, parts: [[label, amount, 'own'|'owe'|'win'|'lose']], total? }] }] }
//   { kind: 'timeline', start, hours, rows: [{ letter, name, endAt?: 'h:mm', end, segs: [[label, minutes, 'work'|'drive']], sum? }] }
//   { kind: 'grid', days?, rows: [{ label, states: ['full'|'part'|'open'] }], key?: [[state, label]] }
//
// Images (slide.img, a.img, b.img). Each slide owns its image settings:
//   { src, prompt?, kind?: 'photo'|'cutout', mono?, pos?: 'x% y%', scale?, x?, y?, rotate?, crop?: [t, r, b, l] (%),
//     box?: [left, top, width] (cutouts, px; may run past the canvas), frame?: [left, top, width, height] (a photo
//     printed on paper), torn?, ratio? }
// Files live in <post>/photos/<src>.png (transparent cutouts) or .jpg. reels/imagegen.mjs makes the ones with a
// prompt; drop a real photo or PNG in with the same name to replace it. Replace, crop, position and scale are all
// per-slide fields, so changing one slide's image never moves another.
//
// Text: *italic emphasis*, **bold**, ==marker highlight==.
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FONTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../node_modules/@fontsource');
export const W = 1080;
export const H = 1350;
const M = 64;
const Y = '#FFD60A', K = '#111111', IV = '#F7F6F2';

export async function editorialFonts() {
  const face = async (family, dir, file, weight, style = 'normal') => {
    const data = (await readFile(path.join(FONTS, dir, 'files', file))).toString('base64');
    return `@font-face{font-family:${family};src:url(data:font/woff2;base64,${data}) format("woff2");font-weight:${weight};font-style:${style}}`;
  };
  return (await Promise.all([
    face('PF', 'playfair-display', 'playfair-display-latin-900-normal.woff2', 900),
    face('PF', 'playfair-display', 'playfair-display-latin-700-normal.woff2', 700),
    face('PF', 'playfair-display', 'playfair-display-latin-700-italic.woff2', 700, 'italic'),
    face('PF', 'playfair-display', 'playfair-display-latin-900-italic.woff2', 900, 'italic'),
    ...[400, 600, 700, 800].map((w) => face('Inter', 'inter', `inter-latin-${w}-normal.woff2`, w)),
    face('Anton', 'anton', 'anton-latin-400-normal.woff2', 400),
  ])).join('');
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rich = (s) => esc(s)
  .replace(/==([^=]+)==/g, '<mark>$1</mark>')
  .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
  .replace(/\*([^*]+)\*/g, '<em>$1</em>')
  .replace(/\n/g, '<br>');

// Tactile surfaces: fractal noise as a multiply layer, so ivory reads as paper and yellow as printed card.
const noise = (freq, alpha, oct = 3) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${freq}' numOctaves='${oct}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${alpha} 0 0 0 0'/></filter><rect width='360' height='360' filter='url(%23n)'/></svg>`).replace(/%2523/g, '%23')}")`;

// A torn paper edge along the top and bottom of a printed photo, deterministic per seed.
function torn(seed) {
  let x = (seed * 9301 + 49297) % 233280;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  const top = [], bot = [];
  for (let i = 0; i <= 36; i++) top.push(`${(i / 36) * 100}% ${(rnd() * 2.6).toFixed(2)}%`);
  for (let i = 36; i >= 0; i--) bot.push(`${(i / 36) * 100}% ${(97.4 + rnd() * 2.6).toFixed(2)}%`);
  return `polygon(${[...top, ...bot].join(',')})`;
}

const ARROW = '<svg viewBox="0 0 52 24" aria-hidden="true"><path d="M2 12h44M36 3l11 9-11 9" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#000}
.s{position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:Inter,sans-serif;break-after:page;--fg:${IV};--bg:${K};--acc:${Y};--soft:rgba(247,246,242,.78);--line:rgba(247,246,242,.24);background:var(--bg);color:var(--fg)}
.s.ivory{--bg:${IV};--fg:${K};--acc:${K};--soft:#4A4740;--line:rgba(17,17,17,.2)}
.s.yellow{--bg:${Y};--fg:${K};--acc:${K};--soft:#2B2600;--line:rgba(17,17,17,.3)}
.s.ink{--bg:${K};--fg:${IV};--acc:${Y};--soft:rgba(247,246,242,.72);--line:rgba(247,246,242,.22)}
.tex::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background-image:${noise(0.85, 0.11)},${noise(0.012, 0.05, 2)};mix-blend-mode:multiply}
.yellow.tex::before{background-image:${noise(0.9, 0.14)},${noise(0.02, 0.07, 2)}}
.s>*{position:absolute}
img.bleed{inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
.grad{inset:0;z-index:1}
.g-bottom{background:linear-gradient(180deg,rgba(8,7,6,0) 28%,rgba(8,7,6,.5) 50%,rgba(8,7,6,.93) 82%)}
.g-deep{background:linear-gradient(180deg,rgba(8,7,6,.1) 0%,rgba(8,7,6,.72) 24%,rgba(8,7,6,.94) 46%)}
.g-top{background:linear-gradient(0deg,rgba(8,7,6,0) 38%,rgba(8,7,6,.6) 62%,rgba(8,7,6,.92) 92%)}
.g-left{background:linear-gradient(90deg,rgba(8,7,6,.92),rgba(8,7,6,.7) 45%,rgba(8,7,6,.05) 80%),linear-gradient(0deg,rgba(8,7,6,.7),transparent 30%)}
.g-both{background:linear-gradient(180deg,rgba(8,7,6,.85),rgba(8,7,6,.2) 30%,rgba(8,7,6,.25) 52%,rgba(8,7,6,.94) 84%)}
.cut{z-index:3;position:absolute;filter:drop-shadow(0 34px 34px rgba(0,0,0,.26)) drop-shadow(0 8px 10px rgba(0,0,0,.22))}
.cut img{display:block;width:100%;height:auto}
.frame{z-index:3;filter:drop-shadow(0 26px 26px rgba(0,0,0,.24)) drop-shadow(0 4px 6px rgba(0,0,0,.2))}
.frame .paper{width:100%;height:100%;background:#FBFAF6;padding:16px}
.frame.torn .paper{padding:22px 16px}
.frame img{display:block;width:100%;height:100%;object-fit:cover}
.tape{z-index:4;height:58px;background:rgba(255,214,10,.86);box-shadow:0 2px 3px rgba(0,0,0,.12);-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 2%,#000 98%,transparent),${noise(0.9, 0.5)};mask-image:linear-gradient(90deg,transparent 0,#000 2.5%,#000 97.5%,transparent)}
.box{z-index:5;display:flex;flex-direction:column;overflow:hidden}
.lab{align-self:flex-start;background:${Y};color:${K};font-weight:800;font-size:28px;line-height:1;padding:11px 15px 10px;margin-bottom:30px;letter-spacing:-.005em}
.lab i{font-style:normal;opacity:.5;margin:0 .32em}
.serif{font-family:PF;font-weight:900;line-height:.98;letter-spacing:-.018em}
.serif em,.hook,.ask{font-family:PF;font-style:italic;font-weight:700}
.dark .serif em,.ink .serif em{color:${Y}}
.hook{color:${Y};font-size:66px;line-height:1.04;margin-top:20px;letter-spacing:-.01em}
.ivory .hook,.yellow .hook{color:${K}}
mark{color:inherit;background:linear-gradient(176deg,transparent 14%,${Y} 14%,${Y} 86%,transparent 88%);padding:0 .1em;margin:0 -.04em;border-radius:.08em .25em .12em .3em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.yellow mark{background:${K};color:${Y}}
.sub{font-weight:600;font-size:38px;line-height:1.3;color:var(--soft);margin-top:26px;max-width:28ch}
.notes{z-index:5;display:flex;flex-direction:column;gap:18px}
.notes p{font-weight:600;font-size:30px;line-height:1.3;color:${IV};border-left:5px solid ${Y};padding:2px 0 2px 18px;text-shadow:0 1px 12px rgba(0,0,0,.5)}
.rows{margin-top:30px;display:flex;flex-direction:column}
.rows .r{display:grid;grid-template-columns:1fr auto;align-items:end;gap:28px;padding:18px 0;border-top:2px solid var(--line)}
.rows .r:last-child{border-bottom:2px solid var(--line)}
.rows .if{font-weight:600;font-size:36px;line-height:1.2;color:var(--soft)}
.rows .res{text-align:right;font-family:PF;font-style:italic;font-weight:700;font-size:96px;line-height:.92;color:${Y}}
.rows .res small{display:block;font-family:Inter;font-style:normal;font-weight:600;font-size:28px;color:var(--fg);margin-top:10px}
.lead{font-family:PF;font-style:italic;font-weight:700;font-size:40px;color:var(--soft);text-align:right;margin-top:26px}
.items{list-style:none;margin-top:34px;display:flex;flex-direction:column;gap:22px}
.items li{display:grid;grid-template-columns:118px 1fr;align-items:baseline;font-weight:700;font-size:58px;line-height:1.12;letter-spacing:-.02em}
.items b{font-family:Anton;font-weight:400;font-size:76px;line-height:.8;color:${Y};-webkit-text-stroke:2px ${K};letter-spacing:.01em}
.yellow .items b{color:${K};-webkit-text-stroke:0}
.ink .items b,.dark .items b{-webkit-text-stroke:0}
.big-letter{display:flex;align-items:flex-end;gap:22px;margin-bottom:8px}
.big-letter b{font-family:PF;font-weight:900;font-size:300px;line-height:.74;letter-spacing:-.04em}
.big-letter span{font-family:PF;font-weight:900;font-size:92px;line-height:.94;letter-spacing:-.02em;padding-bottom:4px}
.lines{margin-top:34px;border-top:4px solid var(--fg)}
.lines p{display:grid;grid-template-columns:70px 1fr;align-items:baseline;padding:22px 0;border-bottom:2px solid var(--line);font-weight:700;font-size:48px;line-height:1.12;letter-spacing:-.02em}
.lines p i{font-style:normal;font-family:PF;font-weight:900;font-size:64px;line-height:.6}
.lines em{font-family:PF;font-style:italic;font-weight:700}
.text{display:flex;flex-direction:column;gap:20px;margin-top:30px}
.text p{font-weight:600;font-size:42px;line-height:1.32;max-width:24ch}
.text b{font-weight:800}
.tags{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:26px}
.tags span{background:${K};color:${Y};font-weight:800;font-size:28px;line-height:1;padding:11px 15px 10px}
.ask{font-size:52px;line-height:1.1;margin-top:auto;padding-top:28px;border-top:4px solid var(--fg)}
.anton{font-family:Anton;font-weight:400;color:${Y};line-height:1.02;letter-spacing:.002em}
.anton em{display:block;font-family:PF;font-style:italic;font-weight:700;color:#fff;font-size:.6em;line-height:1.1;margin-top:.2em;letter-spacing:-.01em}
.rv-text{font-family:PF;font-style:italic;font-weight:700;color:#fff;font-size:56px;line-height:1.12;margin-top:22px;letter-spacing:-.01em}
.opts{list-style:none;margin-top:auto;border-top:4px solid var(--fg)}
.opts li{display:grid;grid-template-columns:86px 1fr;align-items:baseline;padding:22px 0;border-bottom:4px solid var(--fg);font-weight:800;font-size:54px;line-height:1.08;letter-spacing:-.025em}
.opts li b{font-family:PF;font-weight:900;font-size:72px;line-height:.8}
.prompt{font-family:PF;font-style:italic;font-weight:700;font-size:44px;margin-top:22px}
.swipe{font-family:PF;font-style:italic;font-weight:700;font-size:44px;margin-top:30px;display:flex;align-items:center;gap:16px;color:var(--fg)}
.swipe svg{width:58px;height:26px;flex:none}
.cmp{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:36px}
.cmp .ph{height:560px;position:relative;filter:drop-shadow(0 18px 20px rgba(0,0,0,.2))}
.cmp .ph .paper{position:absolute;inset:0;background:#FBFAF6;padding:12px}
.cmp .ph img{width:100%;height:100%;object-fit:cover;display:block}
.cmp h4{display:flex;align-items:baseline;gap:14px;margin-top:26px;font-family:PF;font-weight:900;font-size:50px;line-height:1;letter-spacing:-.02em}
.cmp h4 b{font-size:96px;line-height:.7}
.cmp p{font-weight:700;font-size:34px;line-height:1.22;margin-top:14px}
.note{margin-top:auto;padding-top:22px;font-weight:500;font-size:26px;line-height:1.35;color:var(--soft)}
.ch{margin-top:56px;display:flex;flex-direction:column;gap:56px}
.grp h5{font-weight:800;font-size:36px;line-height:1.2;margin-bottom:16px;color:var(--soft)}
.brow{display:grid;grid-template-columns:64px 1fr;align-items:center;gap:14px;margin-bottom:14px}
.brow>b{font-family:PF;font-weight:900;font-size:62px;line-height:.8}
.bar{display:flex;height:96px}
.seg{display:flex;align-items:center;font-weight:800;font-size:40px;white-space:nowrap;position:relative}
.seg span{padding:0 18px}
.seg.own,.seg.win,.seg.work{background:var(--fg);color:var(--bg)}
.seg.win{background:${Y};color:${K}}
.yellow .seg.win{background:${K};color:${Y}}
.seg.lose{background:transparent;border:4px solid var(--fg)}
.seg.owe,.seg.drive{background:repeating-linear-gradient(135deg,var(--fg) 0 5px,transparent 5px 15px);border:4px solid var(--fg);border-left:0}
.seg.owe span{background:var(--bg);padding:4px 12px;margin-left:14px}
.seg.out{overflow:visible}.seg.out span{position:absolute;left:100%;padding-left:16px;color:var(--fg)}
.tl .who{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:12px}
.tl .who b{font-family:PF;font-weight:900;font-size:50px;letter-spacing:-.02em}.tl .who b span{font-size:76px;margin-right:12px}
.tl .who em{font-family:PF;font-style:italic;font-weight:700;font-size:50px}
.tl .bar{height:124px}.tl .seg.work{border:2px solid var(--bg)}
.ticks{position:relative;height:40px;margin-top:10px;font-weight:600;font-size:24px;color:var(--soft)}
.ticks span{position:absolute;top:6px;white-space:nowrap}
.tl .sum{font-weight:600;font-size:32px;margin-top:4px}
.key{display:flex;gap:34px;font-weight:600;font-size:28px;align-items:center}
.key span{display:flex;align-items:center;gap:12px}.key i{width:40px;height:40px;display:inline-block}
.grid .hd,.grid .gr{display:grid;grid-template-columns:200px 1fr;align-items:center;gap:20px}
.grid .cells{display:grid;grid-template-columns:repeat(7,1fr);gap:9px}
.grid .hd span{text-align:center;font-weight:700;font-size:26px;color:var(--soft)}
.grid .gr{margin-top:14px}.grid .gr p{font-weight:700;font-size:30px;line-height:1.1}
.c{aspect-ratio:1;border-radius:5px;display:block}
.c.full{background:var(--fg)}.c.part{background:linear-gradient(to top,var(--fg) 45%,transparent 45%);border:4px solid var(--fg)}.c.open{border:4px solid var(--line)}
.ft{left:${M}px;right:${M}px;bottom:0;height:116px;z-index:6;display:flex;align-items:center;justify-content:space-between;gap:24px;font-weight:700;font-size:30px;color:var(--fg)}
.dark .ft{color:${IV}}
.ft .fn{flex:1;text-align:center;font-weight:500;font-size:23px;opacity:.78}
.ft svg{width:54px;height:25px;flex:none}
`;

function picture(im, ctx, extra = '') {
  if (!im) return '';
  const src = ctx.asset(im.src);
  const cut = im.kind === 'cutout' || ctx.isCutout(im.src);
  const filt = [im.mono ? 'grayscale(1) contrast(1.12)' : '', im.filter ?? ''].join(' ').trim();
  const clip = im.crop ? `clip-path:inset(${im.crop.map((v) => `${v}%`).join(' ')});` : '';
  const move = `transform:translate(${im.x ?? 0}px,${im.y ?? 0}px) rotate(${im.rotate ?? 0}deg) scale(${im.scale ?? 1});`;
  const imgStyle = `${filt ? `filter:${filt};` : ''}${clip}object-position:${im.pos ?? '50% 50%'};`;
  if (cut) {
    const [l, t, w] = im.box ?? [480, 260, 560];
    // A clock face generated without hands gets exact hands drawn on top, so the time shown is the time in the copy.
    let hands = '';
    if (im.hands) {
      const [hh, mm] = im.hands.split(':').map(Number);
      const ha = ((hh % 12) + mm / 60) * 30, ma = mm * 6;
      hands = `<svg viewBox="-100 -100 200 200" style="position:absolute;inset:0;width:100%;height:100%"><g stroke="#111" stroke-linecap="round"><line x1="0" y1="8" x2="0" y2="-44" stroke-width="7" transform="rotate(${ha})"/><line x1="0" y1="10" x2="0" y2="-66" stroke-width="4.5" transform="rotate(${ma})"/></g><circle r="5" fill="#111"/></svg>`;
    }
    return `<div class="cut" style="left:${l}px;top:${t}px;width:${w}px;${move}${extra}"><img src="${src}" style="${imgStyle}" alt="">${hands}</div>`;
  }
  if (im.frame) {
    const [l, t, w, h] = im.frame;
    return `<div class="frame${im.torn ? ' torn' : ''}" style="left:${l}px;top:${t}px;width:${w}px;height:${h}px;${move}"><div class="paper" style="${im.torn ? `clip-path:${torn(im.seed ?? 3)};` : ''}"><img src="${src}" style="${imgStyle}" alt=""></div></div>`;
  }
  return `<img class="bleed" src="${src}" style="${imgStyle}${move}" alt="">`;
}

const tapes = (list) => (list ?? []).map(([x, y, deg, w = 210]) => `<i class="tape" style="left:${x}px;top:${y}px;width:${w}px;transform:rotate(${deg}deg)"></i>`).join('');

// ---------- charts: drawn to scale, and refused if the numbers don't add up ----------
const fmt = (min) => { const h = Math.floor(min / 60), m = Math.round(min % 60); return `${((h - 1) % 12) + 1}:${String(m).padStart(2, '0')}`; };
function chart(c, where) {
  if (!c) return '';
  if (c.kind === 'bars') {
    return `<div class="ch">${c.groups.map((g) => {
      for (const r of g.rows) {
        const sum = r.parts.reduce((t, p) => t + p[1], 0);
        if (sum > g.max + 1e-9) throw new Error(`${where}: bar ${r.letter} adds to ${sum}, more than its scale (${g.max})`);
        if (r.total != null && Math.abs(sum - r.total) > 0.5) throw new Error(`${where}: bar ${r.letter} parts add to ${sum}, not ${r.total}`);
      }
      return `<div class="grp">${g.title ? `<h5>${rich(g.title)}</h5>` : ''}${g.rows.map((r) => `<div class="brow"><b>${esc(r.letter)}</b><div class="bar"${c.barH ? ` style="height:${c.barH}px"` : ''}>${r.parts.map(([l, a, k]) => {
        const pct = (a / g.max) * 100;
        return `<div class="seg ${k}${pct < 22 ? ' out' : ''}" style="width:${pct}%"><span>${rich(l)}</span></div>`;
      }).join('')}</div></div>`).join('')}</div>`;
    }).join('')}</div>`;
  }
  if (c.kind === 'timeline') {
    const span = c.hours * 60;
    const tick = (h) => { const x = c.start + h; return `${((x - 1) % 12) + 1}${x < 12 ? ' a.m.' : ' p.m.'}`; };
    const n = c.hours / 2;
    return `<div class="ch tl">${c.rows.map((r) => {
      const total = r.segs.reduce((t, s) => t + s[1], 0);
      if (total > span) throw new Error(`${where}: timeline ${r.letter} runs ${total} min, longer than ${span}`);
      if (r.endAt && fmt(c.start * 60 + total) !== r.endAt) throw new Error(`${where}: timeline ${r.letter} ends at ${fmt(c.start * 60 + total)}, not ${r.endAt}`);
      return `<div><div class="who"><b><span>${esc(r.letter)}</span>${esc(r.name)}</b><em>${rich(r.end ?? '')}</em></div>
        <div class="bar">${r.segs.map(([l, m, k]) => `<div class="seg ${k}" style="width:${(m / span) * 100}%">${k === 'work' && l ? `<span>${esc(l)}</span>` : ''}</div>`).join('')}</div>
        <div class="ticks">${Array.from({ length: n + 1 }, (_, i) => `<span style="left:${(i / n) * 100}%;transform:translateX(${i === 0 ? 0 : i === n ? -100 : -50}%)">${tick(i * 2)}</span>`).join('')}</div>${r.sum ? `<p class="sum">${rich(r.sum)}</p>` : ''}</div>`;
    }).join('')}<div class="key"><span><i style="background:var(--fg)"></i>On site</span><span><i style="background:repeating-linear-gradient(135deg,var(--fg) 0 4px,transparent 4px 10px);border:3px solid var(--fg)"></i>Driving</span></div></div>`;
  }
  if (c.kind === 'grid') {
    return `<div class="ch grid" style="gap:0"><div class="hd"><span></span><div class="cells">${(c.days ?? ['M', 'T', 'W', 'T', 'F', 'S', 'S']).map((d) => `<span>${d}</span>`).join('')}</div></div>${c.rows.map((r) => `<div class="gr"><p>${rich(r.label)}</p><div class="cells">${r.states.map((s) => `<i class="c ${s}"></i>`).join('')}</div></div>`).join('')}${c.key ? `<div class="key" style="margin-top:26px">${c.key.map(([s, l]) => `<span><i class="c ${s}"></i>${esc(l)}</span>`).join('')}</div>` : ''}</div>`;
  }
  throw new Error(`${where}: unknown chart kind "${c.kind}"`);
}

// ---------- slides ----------
const pos = ([l, t, w, h]) => `left:${l}px;top:${t}px;width:${w}px;height:${h}px`;

function slide(s, i, n, ctx) {
  const where = `slide ${i + 1} (${s.type})`;
  const last = i === n - 1;
  const fnText = s.footnote ?? ((i === 0 || last) ? ctx.footnote : '');
  const foot = `<footer class="ft"><span>parreira.ca</span><span class="fn">${esc(fnText ?? '')}</span>${last ? '<span style="width:54px"></span>' : ARROW}</footer>`;
  const label = i === 0 && ctx.label ? `<p class="lab">${esc(ctx.label.name)}<i>/</i>${String(ctx.label.no).padStart(2, '0')}</p>` : (s.kicker ? `<p class="lab">${esc(s.kicker)}</p>` : '');
  const swipe = s.swipe ? `<p class="swipe">${rich(s.swipe)}${ARROW}</p>` : '';
  const fs = (d) => `font-size:${s.size ?? d}px`;
  const items = s.items ? `<ol class="items">${s.items.map((t, k) => `<li><b>${String(k + 1).padStart(2, '0')}</b><span>${rich(t)}</span></li>`).join('')}</ol>` : '';
  const lines = s.lines ? `<div class="lines">${s.lines.map(([m, t]) => `<p><i>${esc(m)}</i><span>${rich(t)}</span></p>`).join('')}</div>` : '';
  const letter = s.letter ? `<div class="big-letter"><b>${esc(s.letter)}</b><span>${rich(s.name)}</span></div>` : '';
  const note = s.note ? `<p class="note">${rich(s.note)}</p>` : '';
  const bottom = H - 116;
  let cls = '', inner = '';

  switch (s.type) {
    case 'story': {
      const top = (s.align ?? 'bottom') === 'top';
      cls = 'dark';
      const box = top ? [M, M, W - 2 * M, s.boxH ?? 760] : [M, s.boxTop ?? 380, W - 2 * M, bottom - (s.boxTop ?? 380) - 10];
      const rows = s.rows ? `${s.lead ? `<p class="lead">${rich(s.lead)}</p>` : ''}<div class="rows">${s.rows.map(([a, r, t]) => `<div class="r"><p class="if">${rich(a)}</p><p class="res">${rich(r)}${t ? `<small>${rich(t)}</small>` : ''}</p></div>`).join('')}</div>` : '';
      inner = `${picture(s.img, ctx)}<div class="grad g-${s.grad ?? (top ? 'top' : 'bottom')}"></div>
        <div class="box fit" style="${pos(box)};justify-content:${top ? 'flex-start' : 'flex-end'}">${label}<h2 class="serif" style="${fs(108)}">${rich(s.title)}</h2>${s.hook ? `<p class="hook">${rich(s.hook)}</p>` : ''}${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}${rows}${swipe}</div>
        ${s.notes ? `<aside class="notes" style="left:${(s.notesBox ?? [600])[0]}px;top:${(s.notesBox ?? [600, M])[1]}px;width:${(s.notesBox ?? [600, M, 416])[2]}px">${s.notes.map((t) => `<p>${rich(t)}</p>`).join('')}</aside>` : ''}`;
      break;
    }
    case 'collage': {
      cls = 'ivory tex';
      const layout = s.layout ?? 'top';
      const box = s.textBox ?? (layout === 'top' ? [M, s.textTop ?? 560, W - 2 * M, bottom - (s.textTop ?? 560)]
        : layout === 'right' ? [M, M, s.textW ?? 600, bottom - M]
        : [M, M, W - 2 * M, s.textH ?? 700]);
      inner = `${picture(s.img, ctx)}${tapes(s.tape)}
        <div class="box fit" style="${pos(box)}">${label}${letter}${s.title ? `<h2 class="serif" style="${fs(118)}${s.titleW ? `;max-width:${s.titleW}px` : ''}">${rich(s.title)}</h2>` : ''}${s.sub ? `<p class="sub">${rich(s.sub)}</p>` : ''}${items}${lines}${chart(s.chart, where)}${note}</div>`;
      break;
    }
    case 'signature': {
      cls = 'yellow tex';
      const box = s.textBox ?? ((s.layout ?? 'left') === 'left' ? [M, M, s.textW ?? 640, bottom - M] : [M, M, W - 2 * M, s.textH ?? 640]);
      inner = `${picture({ mono: true, ...s.img }, ctx)}${tapes(s.tape)}
        <div class="box fit" style="${pos(box)}">${label}${s.tags ? `<div class="tags">${s.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}${letter}${s.title ? `<h2 class="serif" style="${fs(124)}${s.titleW ? `;max-width:${s.titleW}px` : ''}">${rich(s.title)}</h2>` : ''}${s.text ? `<div class="text">${s.text.map((t) => `<p>${rich(t)}</p>`).join('')}</div>` : ''}${lines}${swipe}${s.ask ? `<p class="ask">${rich(s.ask)}</p>` : ''}</div>`;
      break;
    }
    case 'compare': {
      cls = `${s.tone ?? 'ivory'} tex`;
      const side = (o, L) => o ? `<div>${o.img ? `<div class="ph"><div class="paper"${o.img.torn ? ` style="clip-path:${torn(L === 'A' ? 5 : 9)}"` : ''}><img src="${ctx.asset(o.img.src)}" style="object-position:${o.img.pos ?? '50% 50%'};${o.img.mono ? 'filter:grayscale(1) contrast(1.1);' : ''}transform:scale(${o.img.scale ?? 1})" alt=""></div></div>` : ''}<h4><b>${L}</b>${rich(o.name)}</h4>${o.line ? `<p>${rich(o.line)}</p>` : ''}</div>` : '';
      inner = `${tapes(s.tape)}<div class="box fit" style="${pos([M, M, W - 2 * M, bottom - M])}">${label}<h2 class="serif" style="${fs(100)}">${rich(s.title)}</h2>${s.a || s.b ? `<div class="cmp">${side(s.a, 'A')}${side(s.b, 'B')}</div>` : ''}${chart(s.chart, where)}${note}</div>`;
      break;
    }
    case 'reveal': {
      cls = 'dark';
      const top = s.align === 'top';
      const box = top ? [M, M, W - 2 * M, 700] : [M, s.boxTop ?? 420, W - 2 * M, bottom - (s.boxTop ?? 420) - 10];
      inner = `${picture({ mono: true, ...s.img }, ctx)}<div class="grad g-${s.grad ?? (top ? 'top' : 'bottom')}"></div>
        <div class="box fit" style="${pos(box)};justify-content:${top ? 'flex-start' : 'flex-end'}">${label}<h2 class="anton" style="${fs(124)}">${rich(s.title)}</h2>${s.text ? `<p class="rv-text">${rich(s.text)}</p>` : ''}${swipe}</div>`;
      break;
    }
    case 'decision': {
      cls = `${s.tone ?? 'yellow'} tex`;
      inner = `${picture(s.img, ctx)}<div class="box fit" style="${pos([M, M, W - 2 * M, bottom - M])}">${label}<h2 class="serif" style="${fs(120)};max-width:${s.titleW ?? 952}px">${rich(s.title)}</h2>${s.sub ? `<p class="sub" style="max-width:${s.titleW ?? 952}px">${rich(s.sub)}</p>` : ''}<ul class="opts">${s.options.map((o, k) => `<li><b>${'AB'[k]}</b><span>${rich(o)}</span></li>`).join('')}</ul>${s.prompt ? `<p class="prompt">${rich(s.prompt)}</p>` : ''}${swipe}</div>`;
      break;
    }
    default:
      throw new Error(`${where}: unknown component. Use story, collage, signature, compare, reveal or decision.`);
  }
  return `<section class="s c-${s.type} ${cls}">${inner}${foot}</section>`;
}

export function editorialHtml(spec, assets, fonts) {
  const ctx = {
    label: spec.label, footnote: spec.footnote,
    asset: (n) => assets.get(n)?.uri ?? (() => { throw new Error(`photos/${n}.png or .jpg is missing. Run reels/imagegen.mjs or add the file.`); })(),
    isCutout: (n) => assets.get(n)?.cutout ?? false,
  };
  const n = spec.slides.length;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${fonts}${CSS}@page{size:${W}px ${H}px;margin:0}</style></head>
<body>${spec.slides.map((s, i) => slide(s, i, n, ctx)).join('\n')}</body></html>`;
}

// Every image a post's slides refer to, with the slide it belongs to. Used to load files and to write the prompt list.
export function slideImages(spec) {
  const out = [];
  const walk = (v, i) => {
    if (!v || typeof v !== 'object') return;
    if (typeof v.src === 'string') out.push({ slide: i + 1, ...v });
    for (const x of Object.values(v)) walk(x, i);
  };
  spec.slides.forEach((s, i) => walk(s, i));
  return out;
}

// Shrink text inside a box only while it overflows and shrinking still helps.
export function editorialFit() {
  for (const box of document.querySelectorAll('.fit')) {
    const els = [...box.querySelectorAll('.serif,.anton,.hook,.sub,.rv-text,.items li,.lines p,.text p,.ask,.opts li,.cmp p,.cmp h4,.rows .res,.rows .if,.big-letter b,.big-letter span,.prompt,.swipe')];
    let guard = 0, before = Infinity;
    while (box.scrollHeight > box.clientHeight + 6 && box.scrollHeight < before && guard++ < 60) {
      before = box.scrollHeight;
      for (const el of els) el.style.fontSize = `${parseFloat(getComputedStyle(el).fontSize) * 0.965}px`;
    }
  }
}
