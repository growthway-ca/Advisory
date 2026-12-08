// Share image (1200x630) for growthway.ca/projects. Run: node reels/explainers/og-projects.mjs <out.png>
import { existsSync } from 'node:fs';
import { chromium } from 'playwright';
import { fonts, logo } from '../growthway/style.mjs';
const out = process.argv[2];
const f = await fonts();
const tiers = [['Learn About AI', 'Grades 2–4', '#0B9E8C'], ['Engage With AI', 'Grades 5–7', '#D98200'], ['Build With AI', 'Grades 8–12', '#6D4AFF']];
const html = `<style>${f}*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;background:#10211C;color:#fff;font-family:Jakarta;padding:64px 72px;display:grid;grid-template-rows:auto 1fr auto}
.b{display:flex;align-items:center;gap:16px;font:800 34px Jakarta}h1{font:800 76px/1.02 Jakarta;letter-spacing:-.035em;margin-top:44px}h1 em{font-style:normal;color:#FFC23D}
p{font:600 28px/1.35 Jakarta;color:#BFD9D2;margin-top:18px}.t{display:flex;gap:16px}.t div{flex:1;border-radius:18px;padding:18px 22px;background:rgba(255,255,255,.06);border-top:6px solid var(--c)}
.t b{display:block;font:800 26px Jakarta}.t span{font:600 20px Mono;color:#BFD9D2}</style>
<div class="b">${logo('#fff', { size: 54 })}Growthway Projects</div>
<div><h1>Free lessons with a <em>clear place for AI</em>.</h1><p>Grades 2 to 12 · mapped to the Ontario curriculum · growthway.ca/projects</p></div>
<div class="t">${tiers.map(([n, g, c]) => `<div style="--c:${c}"><b>${n}</b><span>${g}</span></div>`).join('')}</div>`;
const b = await chromium.launch(existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(html); await p.evaluate(() => document.fonts.ready);
await p.screenshot({ path: out }); await b.close();
