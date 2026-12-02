// Publishes a day's pitchn reel to the `social` branch, under pitchn/ (the Growthway brief owns the rest of the branch
// and leaves pitchn/ alone). Day folders older than 14 days are deleted; pitchn/covered.json keeps 60 days of topics.
// Usage: node social/publish-pitchn.mjs <old branch dir> <today's dir> <new branch dir> <YYYY-MM-DD>
// Today's dir holds notes.md (angle and sources), covered.json, and reel/ (+ reel-b/ for an A/B pair, carousel/ if any).
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const [oldDir, dayDir, newDir, date] = process.argv.slice(2);
if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Usage: publish-pitchn.mjs <old> <today> <new> <YYYY-MM-DD>');

const DOW = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const day = new Date(`${date}T12:00:00Z`);
const folder = `${date}-${DOW[day.getUTCDay()]}`;
const label = (f) => new Date(`${f.slice(0, 10)}T12:00:00Z`).toLocaleDateString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const ago = (n) => new Date(day.getTime() - n * 86400e3).toISOString().slice(0, 10);

await rm(newDir, { recursive: true, force: true });
await mkdir(newDir, { recursive: true });
if (existsSync(oldDir)) await cp(oldDir, newDir, { recursive: true, filter: (src) => !src.split(path.sep).includes('.git') });

const root = path.join(newDir, 'pitchn');
await mkdir(root, { recursive: true });
await rm(path.join(root, folder), { recursive: true, force: true });
await cp(dayDir, path.join(root, folder), { recursive: true });
await rm(path.join(root, folder, 'covered.json'), { force: true });

const days = (await readdir(root)).filter((f) => /^\d{4}-\d{2}-\d{2}-/.test(f)).sort().reverse();
for (const f of days) if (f.slice(0, 10) < ago(14)) await rm(path.join(root, f), { recursive: true, force: true });

const coveredFile = path.join(root, 'covered.json');
const covered = existsSync(coveredFile) ? JSON.parse(await readFile(coveredFile, 'utf8')) : [];
const todays = existsSync(path.join(dayDir, 'covered.json')) ? JSON.parse(await readFile(path.join(dayDir, 'covered.json'), 'utf8')) : [];
const merged = [...covered.filter((c) => !todays.some((t) => t.topic === c.topic)), ...todays.map((t) => ({ ...t, date }))].filter((c) => c.date >= ago(60));
await writeFile(coveredFile, `${JSON.stringify(merged, null, 2)}\n`);

let md = `# pitchn daily reels\n\nA reel for charity and non-profit people every morning (stats, news and tips), built to the playbook in social/PITCHN.md on the code branch. Each one waits for approval in the poster dashboard (growthway-poster.netlify.app); nothing posts automatically. Folders older than two weeks are deleted.\n`;
for (const f of (await readdir(root)).filter((x) => /^\d{4}-\d{2}-\d{2}-/.test(x)).sort().reverse()) {
  const dir = path.join(root, f);
  md += `\n---\n\n## ${label(f)}\n\n`;
  if (existsSync(path.join(dir, 'reel', 'reel.mp4'))) {
    md += `🎬 [reel.mp4](${f}/reel/reel.mp4) · [folder](${f}/reel)${existsSync(path.join(dir, 'reel-b', 'reel.mp4')) ? ` · 🅱️ [variant B](${f}/reel-b/reel.mp4)` : ''}\n\n<img src="${f}/reel/cover.png" width="200">\n\n`;
  }
  if (existsSync(path.join(dir, 'carousel', '01.jpg'))) md += `🖼️ [carousel](${f}/carousel) · <img src="${f}/carousel/01.jpg" width="160">\n\n`;
  if (existsSync(path.join(dir, 'notes.md'))) md += `${(await readFile(path.join(dir, 'notes.md'), 'utf8')).trim()}\n`;
}
await writeFile(path.join(root, 'README.md'), md);
console.log(`Published pitchn/${folder} to ${newDir}`);
