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

const run = promisify(execFile);
const MODEL = process.env.IMAGE_MODEL ?? 'gemini-3-pro-image';
const STYLE = 'Editorial photograph for a Canadian business publication. Natural light, real materials, no text, no letters, no logos, no watermarks.';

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
for (const [name, def] of Object.entries(spec.images ?? {})) {
  if (only.length && !only.includes(name)) continue;
  const file = path.join(dir, 'photos', `${name}.jpg`);
  if (await access(file).then(() => true, () => false)) { console.log(`${name}: kept`); continue; }
  const { prompt, ratio = '4:5' } = typeof def === 'string' ? { prompt: def } : def;
  const raw = file.replace(/\.jpg$/, '.raw');
  await writeFile(raw, await generate(prompt, ratio));
  // Re-encode to a plain 1080-wide JPEG so the files stay small and consistent.
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', raw, '-vf', 'scale=1080:-2', '-q:v', '3', file]);
  await run('rm', [raw]);
  console.log(`${name}: generated`);
}
