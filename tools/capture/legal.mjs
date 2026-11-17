// Captures every tab of the Legal Center: its ?tab= id, its title and its content.
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const out = CAP + '/legal-tabs.json';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://neighbrhub.com/legal', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.getByRole('button', { name: 'Decline' }).click({ timeout: 2000 }).catch(() => {});
const n = await page.locator('main aside button').count();
const tabs = [];
for (let k = 0; k < n; k++) {
  const b = page.locator('main aside button').nth(k);
  const label = (await b.innerText()).trim();
  await b.click(); await page.waitForTimeout(900);
  const info = await page.evaluate(() => ({
    search: location.search, hash: location.hash, title: document.title,
    html: document.querySelector('main .flex-1.min-w-0').innerHTML,
  }));
  tabs.push({ label, ...info });
  console.log(label, '=>', info.search, info.title, info.html.length);
}
// The mobile tab picker (shown instead of the side list on phones).
await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(600);
const mobile = await page.evaluate(() => document.querySelector('main > div.md\\:hidden').outerHTML);
fs.writeFileSync(out, JSON.stringify({ tabs, mobile }, null, 1));
await browser.close();
