// Voice-memo reels: an owner records a voice memo on their phone answering one question, and this turns it into a
// finished 1080x1920 reel in the parreira.ca look. Nobody has to film anything: Matt asks, they talk, the reel shows
// who they are, the words as they say them, and the line worth keeping.
//
// Usage: node reels/memo.mjs <folder>
// The folder holds memo.json, the audio file and (optional) a photo the owner sent. Writes <folder>/out/memo.mp4,
// cover.jpg and words.json. memo.json:
//   { "asked": "I asked a café owner in rural Ontario:", "question": "What's the hardest part of…?",
//     "guest": { "name": "…", "role": "…", "place": "…", "photo": "photo.jpg" },
//     "audio": "memo.m4a", "pull": "a line copied word for word from the memo",
//     "consent": "how and when they agreed to be posted", "sample": false }
// Captions come from words.json. The first run writes it with Gemini (word timings to about a quarter second); read it
// against the audio and fix any misheard word before posting: it is a quote. `pull` must appear word for word in it,
// and a real memo (sample false) needs `consent`, or the build stops.
import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright';
import { editorialFonts } from './editorial.mjs';
import { recordReel } from './reel.mjs';

const run = promisify(execFile);
const dir = process.argv[2];
if (!dir) { console.error('usage: node reels/memo.mjs <folder>'); process.exit(1); }
const spec = JSON.parse(await readFile(path.join(dir, 'memo.json'), 'utf8'));
if (!spec.sample && !spec.consent) throw new Error('memo.json needs "consent": how and when the owner agreed to be posted');
const audio = path.join(dir, spec.audio);
const out = path.join(dir, 'out');
await mkdir(out, { recursive: true });

const INTRO = 2.8, OUTRO = 3.6, FPS = 30;
const dur = Number((await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio])).stdout);

// Words with timings: cached in words.json so a human can correct them.
const wordsFile = path.join(dir, 'words.json');
if (!existsSync(wordsFile)) {
  const data = (await readFile(audio)).toString('base64');
  const mime = { '.mp3': 'audio/mp3', '.m4a': 'audio/mp4', '.wav': 'audio/wav', '.ogg': 'audio/ogg' }[path.extname(audio)] ?? 'audio/mp4';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${process.env.STT_MODEL ?? 'gemini-3.8-flash'}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY ?? 'proxy' },
    body: JSON.stringify({ contents: [{ parts: [{ inline_data: { mime_type: mime, data } }, { text: 'Transcribe this voice memo word for word. Return JSON: {"words":[{"w":word with its punctuation,"s":start seconds,"e":end seconds}]}. Times to 0.01s from the start of the audio. Do not change, tidy or skip any words.' }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0 } }),
  });
  if (!r.ok) throw new Error(`transcription: ${r.status} ${await r.text()}`);
  const text = (await r.json()).candidates[0].content.parts[0].text;
  const [parsed] = [JSON.parse(text.slice(0, text.lastIndexOf('}') + 1))];
  await writeFile(wordsFile, JSON.stringify(parsed, null, 1));
  console.log(`wrote ${wordsFile}: check every word against the audio before posting`);
}
const words = JSON.parse(await readFile(wordsFile, 'utf8')).words;
const norm = (s) => s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
if (spec.pull && !norm(words.map((w) => w.w).join(' ')).includes(norm(spec.pull))) throw new Error(`"pull" isn't word for word in the memo: ${spec.pull}`);

// Caption chunks: a short line at a time, broken at sentence ends, pauses and about 26 characters.
const chunks = [];
for (const [i, w] of words.entries()) {
  let c = chunks.at(-1);
  const gap = i ? w.s - words[i - 1].e : 0;
  const prev = words[i - 1]?.w ?? '';
  if (!c || c.text.length + w.w.length > 26 || gap > 0.45 || (/[.?!]$/.test(prev) && c.text.length > 6)) chunks.push(c = { s: w.s, words: [], text: '' });
  c.words.push(w); c.text += (c.text ? ' ' : '') + w.w;
}

// Waveform: RMS of the audio in 56 slices.
const BARS = 56;
const pcm = (await run('ffmpeg', ['-v', 'error', '-i', audio, '-ac', '1', '-ar', '8000', '-f', 's16le', '-'], { encoding: 'buffer', maxBuffer: 1 << 28 })).stdout;
const samples = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length >> 1);
const per = Math.floor(samples.length / BARS);
const rms = Array.from({ length: BARS }, (_, b) => { let s = 0; for (let i = b * per; i < (b + 1) * per; i++) s += samples[i] ** 2; return Math.sqrt(s / per); });
const peak = Math.max(...rms);
const bars = rms.map((v) => Math.max(0.08, (v / peak) ** 0.8));

const total = INTRO + dur + 0.5 + OUTRO;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const markPull = (s) => esc(s).replace(/==([^=]+)==/g, '<mark>$1</mark>');
const photo = spec.guest.photo && existsSync(path.join(dir, spec.guest.photo))
  ? `data:image/jpeg;base64,${(await run('ffmpeg', ['-v', 'error', '-i', path.join(dir, spec.guest.photo), '-vf', 'scale=640:-2', '-f', 'mjpeg', '-'], { encoding: 'buffer', maxBuffer: 1 << 26 })).stdout.toString('base64')}` : null;
const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
const noise = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .13 0 0 0 0'/></filter><rect width='360' height='360' filter='url(%23n)'/></svg>").replace(/%2523/g, '%23')}")`;

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${await editorialFonts()}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;font-family:Inter,Arial,sans-serif;color:#111;background:#F7F6F2}
.sc{position:absolute;inset:0;opacity:0}
.sc::after{content:"";position:absolute;inset:0;background-image:${noise};mix-blend-mode:multiply;pointer-events:none}
.intro{background:#FFD60A}.end{background:#111;color:#F7F6F2}
.chip{position:absolute;left:84px;top:250px;display:flex;align-items:center;gap:16px;font:700 34px/1 Inter;background:#111;color:#F7F6F2;padding:18px 26px 18px 22px}
.chip i{width:22px;height:22px;border-radius:50%;background:#FFD60A;display:block}
.asked{position:absolute;left:84px;right:120px;top:560px;font:600 46px/1.3 Inter}
.q{position:absolute;left:84px;right:110px;top:690px;font:900 112px/1.02 PF,Georgia,serif;letter-spacing:-.025em}
.sample{position:absolute;left:84px;top:150px;font:600 28px/1 Inter;background:#111;color:#FFD60A;padding:12px 18px}
.guest{position:absolute;left:84px;right:150px;top:250px;display:flex;gap:44px;align-items:flex-end}
.ph{width:300px;height:375px;flex:none;background:#ddd center/cover;transform:rotate(-2.2deg);box-shadow:0 22px 40px rgba(0,0,0,.22);border:12px solid #fff;border-bottom-width:30px}
.ini{width:200px;height:200px;border-radius:50%;background:#FFD60A;display:grid;place-items:center;font:400 96px/1 Anton;flex:none}
.gn{font:800 54px/1.1 Inter;letter-spacing:-.015em}.gr{font:italic 700 42px/1.2 PF,Georgia,serif;margin-top:12px}.gp{font:600 34px/1.3 Inter;color:#55524A;margin-top:14px}
.gp::before{content:"";display:inline-block;width:18px;height:18px;background:#FFD60A;margin-right:12px;vertical-align:-1px}
.cap{position:absolute;left:84px;right:130px;top:700px;height:520px;display:flex;align-items:flex-end}
.ch{position:absolute;left:0;right:0;bottom:0;opacity:0;font:900 116px/1.04 PF,Georgia,serif;letter-spacing:-.025em}
.ch span{opacity:.22}
.wave{position:absolute;left:84px;right:150px;top:1300px;height:150px;display:flex;align-items:center;gap:6px}
.wave b{flex:1;background:rgba(17,17,17,.18);border-radius:4px}
.wave.on{clip-path:inset(0 100% 0 0)}.wave.on b{background:#111}
.head{position:absolute;top:1280px;height:190px;width:8px;background:#FFD60A;left:84px;box-shadow:0 0 0 3px #111}
.meta{position:absolute;left:84px;right:150px;top:1490px;display:flex;justify-content:space-between;font:600 30px/1 Inter;color:#55524A}
.pull{position:absolute;left:84px;right:120px;top:420px;font:italic 900 96px/1.08 PF,Georgia,serif;letter-spacing:-.02em}
.pull::before{content:"\\201C";display:block;font:900 220px/.7 PF,Georgia,serif;color:#FFD60A;margin-bottom:10px}
.by{position:absolute;left:84px;right:120px;top:1130px;font:700 36px/1.35 Inter;color:rgba(247,246,242,.72)}
.cta{position:absolute;left:84px;right:150px;top:1330px;font:700 44px/1.3 Inter;border-top:4px solid #FFD60A;padding-top:34px}
mark{background:#FFD60A;color:#111;padding:0 .1em;box-decoration-break:clone;-webkit-box-decoration-break:clone}
.foot{position:absolute;left:84px;top:1640px;font:800 34px/1 Inter;letter-spacing:-.01em}
.foot::before{content:"";display:inline-block;width:20px;height:20px;background:#111;margin-right:14px;vertical-align:-1px}
.end .foot::before{background:#FFD60A}
</style></head><body>
<section class="sc intro" id="intro">
  <div class="chip"><i></i>One question, one voice memo</div>
  <div class="asked">${esc(spec.asked)}</div>
  <div class="q">${esc(spec.question)}</div>
  <div class="foot">parreira.ca</div>
</section>
<section class="sc memo" id="memo">
  ${spec.sample ? '<div class="sample">Sample: fictional owner, AI voice</div>' : ''}
  <div class="guest">${photo ? `<div class="ph" style="background-image:url(${photo})"></div>` : `<div class="ini">${esc(spec.guest.name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2))}</div>`}
    <div><div class="gn">${esc(spec.guest.name)}</div><div class="gr">${esc(spec.guest.role)}</div><div class="gp">${esc(spec.guest.place)}</div></div></div>
  <div class="cap">${chunks.map((c, i) => `<div class="ch" id="c${i}">${c.words.map((w, j) => `<span id="w${i}_${j}">${esc(w.w)}</span>`).join(' ')}</div>`).join('')}</div>
  <div class="wave">${bars.map((b) => `<b style="height:${(b * 100).toFixed(1)}%"></b>`).join('')}</div>
  <div class="wave on" id="on">${bars.map((b) => `<b style="height:${(b * 100).toFixed(1)}%"></b>`).join('')}</div>
  <div class="head" id="head"></div>
  <div class="meta"><span>Voice memo</span><span>${mmss(dur)}</span></div>
  <div class="foot">parreira.ca</div>
</section>
<section class="sc end" id="end">
  <div class="pull">${markPull(spec.pullMarked ?? spec.pull)}</div>
  <div class="by">${esc(spec.guest.name)}, ${esc(spec.guest.role)}, ${esc(spec.guest.place)}</div>
  <div class="cta">${esc(spec.cta ?? 'Run a business in Canada? Send me a voice memo.')}</div>
  <div class="foot">parreira.ca</div>
</section>
<script>
const T = ${total * 1000}, A = ${INTRO * 1000}, D = ${dur * 1000};
const C = ${JSON.stringify(chunks.map((c) => ({ s: c.s, w: c.words.map((w) => w.s) })))};
const at = (ms) => Math.min(1, Math.max(0, ms / T));
// One animation per element over the whole reel, with keyframe offsets as the timeline.
function vis(el, from, to, f = 220, move = 0) {
  const k = [{ offset: 0, opacity: 0, transform: 'translateY(' + move + 'px)' }];
  k.push({ offset: at(from), opacity: 0, transform: 'translateY(' + move + 'px)' }, { offset: at(from + f), opacity: 1, transform: 'none' });
  if (to < T) k.push({ offset: at(to), opacity: 1, transform: 'none' }, { offset: at(to + f), opacity: 0, transform: 'none' });
  k.push({ offset: 1, opacity: k.at(-1).opacity, transform: 'none' });
  el.animate(k, { duration: T, fill: 'both' });
}
vis(intro, -1, A - 200, 1, 0);
vis(memo, A - 200, A + D + 500, 250);
vis(end, A + D + 500, T + 1, 300);
C.forEach((c, i) => {
  const from = A + c.s * 1000 - 80, to = i < C.length - 1 ? A + C[i + 1].s * 1000 - 80 : A + D + 400;
  vis(document.getElementById('c' + i), from, to - 140, 140, 18);
  c.w.forEach((s, j) => document.getElementById('w' + i + '_' + j).animate([
    { offset: 0, opacity: .22 }, { offset: at(A + s * 1000 - 60), opacity: .22 }, { offset: at(A + s * 1000 + 60), opacity: 1 }, { offset: 1, opacity: 1 }], { duration: T, fill: 'both' }));
});
on.animate([{ offset: 0, clipPath: 'inset(0 100% 0 0)' }, { offset: at(A), clipPath: 'inset(0 100% 0 0)' }, { offset: at(A + D), clipPath: 'inset(0 0% 0 0)' }, { offset: 1, clipPath: 'inset(0 0% 0 0)' }], { duration: T, fill: 'both' });
const wv = ${1080 - 84 - 150};
head.animate([{ offset: 0, transform: 'translateX(0)' }, { offset: at(A), transform: 'translateX(0)' }, { offset: at(A + D), transform: 'translateX(' + wv + 'px)' }, { offset: 1, transform: 'translateX(' + wv + 'px)' }], { duration: T, fill: 'both' });
</script></body></html>`;

await writeFile(path.join(out, 'memo.html'), html);
const browser = await chromium.launch();
try {
  const silent = path.join(out, 'silent.mp4');
  console.log(`recording ${total.toFixed(1)}s (${Math.round(total * FPS)} frames)…`);
  await recordReel(browser, html, silent, { seconds: total, fps: FPS });
  const ms = Math.round(INTRO * 1000);
  await run('ffmpeg', ['-y', '-v', 'error', '-i', silent, '-i', audio, '-filter_complex', `[1:a]adelay=${ms}|${ms},apad[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', path.join(out, 'memo.mp4')]);
  await run('ffmpeg', ['-y', '-v', 'error', '-ss', '1.6', '-i', silent, '-frames:v', '1', '-q:v', '2', path.join(out, 'cover.jpg')]);
  console.log(`${path.join(out, 'memo.mp4')} and cover.jpg (${chunks.length} caption lines)`);
} finally { await browser.close(); }
