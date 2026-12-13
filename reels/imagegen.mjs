// Generates the illustrative photos a post asks for (spec.images: { name: prompt }) with Gemini's image model and
// saves them to <post>/photos/<name>.jpg. Existing photos are kept, so a real photo dropped in with the same name
// always wins and reruns cost nothing. Delete a file to regenerate it.
//
//   NODE_USE_ENV_PROXY=1 node reels/imagegen.mjs content/posts/<folder> [name …]
//
// The API key is injected by the environment's proxy; nothing is stored here. Every generated image is
// illustrative: posts that show a person or a place say so (see the "hypothetical" note in each spec).
import { access, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { slideImages } from './editorial.mjs';

const run = promisify(execFile);
const MODEL = process.env.IMAGE_MODEL ?? 'gemini-3-pro-image';
const STYLE = 'Editorial photograph for a Canadian business publication. Natural light, real materials, no text, no letters, no logos, no watermarks.';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CUTOUT = 'Studio product photograph of the object alone, centred, whole object in frame with generous margin, on a perfectly flat, evenly lit, pure chroma-key green (#00FF00) background. No shadow on the background, no reflections of green on the object, no other objects, no text, no letters, no logos.';

async function generate(prompt, ratio) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': 'injected-by-proxy' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${prompt}\n\n${STYLE}` }] }],
      generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ratio } },
    }),
  });
  const j = await r.json();
  const part = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error(JSON.stringify(j.error ?? j.candidates?.[0]?.finishReason ?? j).slice(0, 300));
  return Buffer.from(part.inlineData.data, 'base64');
}

const [dir, ...only] = process.argv.slice(2);
if (!dir) { console.error('usage: imagegen.mjs <post dir> [name …]'); process.exit(1); }
const spec = JSON.parse(await readFile(path.join(dir, 'post.json'), 'utf8'));
await mkdir(path.join(dir, 'photos'), { recursive: true });
// Post-level images (spec.images) plus every slide image that carries its own prompt (editorial engine).
const jobs = new Map(Object.entries(spec.images ?? {}).map(([n, d]) => [n, typeof d === 'string' ? { prompt: d } : d]));
for (const im of slideImages(spec)) if (im.prompt && !jobs.has(im.src)) jobs.set(im.src, im);
const exists = (f) => access(f).then(() => true, () => false);
await Promise.all([...jobs].map(async ([name, def]) => {
  if (only.length && !only.includes(name)) return;
  const cutout = def.kind === 'cutout';
  const file = path.join(dir, 'photos', `${name}.${cutout ? 'png' : 'jpg'}`);
  if (await exists(file)) { console.log(`${name}: kept`); return; }
  const prompt = cutout ? `${def.prompt}\n\n${CUTOUT}` : `${def.prompt}\n\n${STYLE}`;
  const raw = file.replace(/\.(jpg|png)$/, '.raw.png');
  if (cutout) {
    // Key out the green backdrop into a transparent PNG trimmed to the object. The model sometimes ignores the
    // backdrop and paints a scene; the keyer refuses those, and we try again.
    for (let attempt = 1; ; attempt++) {
      await writeFile(raw, await generate(prompt, def.ratio ?? '1:1'));
      try { await run('python3', [path.join(HERE, 'cutout.py'), raw, file]); break; } catch (e) {
        if (attempt >= 4) throw new Error(`${name}: no usable cutout after ${attempt} tries (${e.stderr?.trim() ?? e.message})`);
        console.log(`${name}: retrying, ${e.stderr?.trim() ?? e.message}`);
      }
    }
  } else {
    await writeFile(raw, await generate(prompt, def.ratio ?? '4:5'));
    // Re-encode to a plain 1080-wide JPEG so the files stay small and consistent.
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'scale=1080:-2', '-q:v', '3', file]);
  }
  await run('rm', [raw]);
  console.log(`${name}: generated${cutout ? ' (cutout)' : ''}`);
}));
