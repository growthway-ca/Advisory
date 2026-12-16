// Prints the expectations on Ontario curriculum pages (the Ministry site renders with JavaScript).
// Usage: NODE_PATH=$(npm root -g) node social/ontario-curriculum.cjs <dcp.edu.gov.on.ca page url> [...]
// Find a page from the course or grade home, e.g. .../elementary-mathematics/grades/g4-math/strand-c/c3,
// .../canadian-and-world-studies/courses/chv2o/c/c2. Quote the text exactly; never write codes from memory.
const { chromium } = require('playwright');
const { existsSync } = require('fs');
// The pre-installed browser; a global Playwright of another version won't find its own.
const EXE = process.env.PW_CHROMIUM || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
(async () => {
  const b = await chromium.launch(EXE ? { executablePath: EXE } : {});
  const p = await b.newPage();
  for (const u of process.argv.slice(2)) {
    await p.goto(u, { waitUntil: 'networkidle', timeout: 60000 });
    await p.waitForTimeout(3000);
    for (const t of await p.$$('button[aria-expanded="false"]')) { try { await t.click({ timeout: 500 }) } catch (e) {} }
    await p.waitForTimeout(1500);
    const t = await p.evaluate(() => (document.querySelector('main') || document.body).innerText);
    const i = t.indexOf('By the end of');
    console.log('=====', u, '\n', (i >= 0 ? t.slice(i) : t).replace(/\n\s*\n/g, '\n').slice(0, 6000));
  }
  await b.close();
})();
