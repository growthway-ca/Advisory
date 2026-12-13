// Hands a built post (reels/studio.mjs → out/queue.json) to the Growthway Poster's approval queue.
// Nothing is published from here: posts arrive as "Needs review" and Matt approves each one in the dashboard.
// Never set a post's status by hand.
//
// Step 1, print the SQL that creates the row (run it with the Supabase connector on project gacwxtcdzmxfvxqrrveb):
//   node reels/queue.mjs sql content/posts/2026-12-16-shop-or-barber instagram
// It returns id and upload_token. Step 2, upload the files:
//   NODE_USE_ENV_PROXY=1 node reels/queue.mjs upload content/posts/2026-12-16-shop-or-barber instagram <id> <upload_token>
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const FN = 'https://gacwxtcdzmxfvxqrrveb.supabase.co/functions/v1/ingest';
const [cmd, dir, platform, id, token] = process.argv.slice(2);
if (!['sql', 'upload'].includes(cmd) || !dir || !platform) {
  console.error('usage: queue.mjs sql <post dir> <instagram|bluesky>\n       queue.mjs upload <post dir> <instagram|bluesky> <id> <upload_token>');
  process.exit(1);
}

const out = path.join(dir, 'out');
const q = JSON.parse(await readFile(path.join(out, 'queue.json'), 'utf8'));
if (q.draft) throw new Error('This is a draft build. Rebuild without --draft first.');
const post = q.posts.find((p) => p.platform === platform);
if (!post) throw new Error(`No ${platform} entry in ${out}/queue.json`);
if (post.platform === 'linkedin') {
  // The ingest function only accepts reels, carousels and Bluesky text posts so far.
  throw new Error('LinkedIn posts need the poster\'s ingest function to accept kind "document" (treat it like "carousel"). Post the PDF by hand until then.');
}

// The name each file must have in storage: carousels 01.jpg…, reels reel.mp4 + cover.png, Bluesky images 01.jpg….
const names = post.files.map((f, i) => (post.kind === 'text' ? `${String(i + 1).padStart(2, '0')}.jpg` : path.basename(f)));

if (cmd === 'sql') {
  const lit = (v) => (v == null ? 'null' : `$q$${String(v)}$q$`);
  if (JSON.stringify(post).includes('$q$')) throw new Error('Text contains $q$, which would break the SQL quoting');
  const alt = post.media_alt ? `${lit(JSON.stringify(post.media_alt))}::jsonb` : 'null';
  console.log(`insert into posts (account_id, kind, title, caption, source, format, hook, category, scheduled_for, media_alt)
select id, ${lit(post.kind)}, ${lit(post.title)}, ${lit(post.caption)}, ${lit(post.source)}, ${lit(post.format)}, ${lit(post.hook)}, ${lit(post.category)}, ${post.scheduled_for ? `${lit(post.scheduled_for)}::timestamptz` : 'null'}, ${alt}
from ig_accounts where handle = ${lit(post.handle)} and coalesce(platform, 'instagram') = ${lit(platform)}
returning id, upload_token;`);
  process.exit(0);
}

if (!id || !token) throw new Error('upload needs <id> <upload_token> from the SQL step');
async function call(action, extra = {}) {
  const r = await fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ post_id: id, upload_token: token, action, ...extra }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${action}: ${j.error ?? r.status}`);
  return j;
}
const type = (n) => (n.endsWith('.mp4') ? 'video/mp4' : n.endsWith('.png') ? 'image/png' : 'image/jpeg');
const { urls } = await call('urls', { files: names });
for (const [i, f] of post.files.entries()) {
  const r = await fetch(urls[names[i]].signedUrl, { method: 'PUT', headers: { 'content-type': type(names[i]), 'x-upsert': 'true' }, body: await readFile(path.join(out, f)) });
  if (!r.ok) throw new Error(`upload ${f}: ${r.status} ${await r.text()}`);
}
const done = await call('done');
console.log(`queued ${id} (${platform}): ${done.status}`);
