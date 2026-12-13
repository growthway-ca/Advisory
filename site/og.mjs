// Renders site/og.png, the 1200x630 preview image LinkedIn, Bluesky and others show when parreira.ca is shared.
// Run: node site/og.mjs
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
const here = path.dirname(fileURLToPath(import.meta.url));
const portrait = `data:image/webp;base64,${(await readFile(path.join(here, 'src/img/portrait.webp'))).toString('base64')}`;
const html = (await readFile(path.join(here, 'src/og.template.html'), 'utf8')).replace('{{PORTRAIT}}', portrait);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(here, 'og.png') });
await browser.close();
console.log('og.png written');
