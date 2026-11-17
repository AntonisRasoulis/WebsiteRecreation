// Records the Details dialog of every job on the search page, and what clicking
// a card and a table row does.
import { chromium } from 'playwright';
import fs from 'fs';
const CAP = process.env.CAPTURE_DIR || '.'; // where captures are saved
const REPO = process.env.REPO_DIR || new URL('../..', import.meta.url).pathname.replace(/\/$/, ''); // this site
const S = CAP + '/';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto('https://neighbrhub.com/search', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.getByRole('button', { name: 'Decline' }).click({ timeout: 1500 }).catch(() => {});
const out = { dialogs: {} };
const n = await page.getByRole('button', { name: 'Details' }).count();
for (let k = 0; k < n; k++) {
  await page.getByRole('button', { name: 'Details' }).nth(k).click(); await page.waitForTimeout(700);
  const d = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); return { title: d.querySelector('h2').textContent.trim(), html: d.outerHTML }; });
  out.dialogs[d.title] = d.html;
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
}
// Clicking the card itself (not the Details button).
await page.locator('main .cursor-pointer h3').first().click(); await page.waitForTimeout(800);
out.cardClick = { url: page.url(), dialog: await page.evaluate(() => !!document.querySelector('[role=dialog]')) };
await page.keyboard.press('Escape'); await page.waitForTimeout(400);
// Share button inside the dialog.
await page.getByRole('button', { name: 'Details' }).first().click(); await page.waitForTimeout(600);
await page.evaluate(() => { window.__toasts = []; });
await page.getByRole('button', { name: 'Share' }).click().catch(() => {}); await page.waitForTimeout(800);
out.shareAdded = await page.evaluate(() => [...document.querySelectorAll('[role=menu],[role=dialog]')].map(e => e.outerHTML));
await page.screenshot({ path: S + 'shots/ui/search-share.png' });
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
await page.keyboard.press('Escape'); await page.waitForTimeout(300);
await page.getByRole('button', { name: 'Details' }).first().click(); await page.waitForTimeout(600);
await page.getByRole('button', { name: 'Apply for Job' }).click(); await page.waitForTimeout(1200);
out.applyUrl = page.url();
await page.goto('https://neighbrhub.com/search', { waitUntil: 'networkidle' }); await page.waitForTimeout(1000);
// Table view: click a row.
await page.locator('main .bg-muted\\/50.rounded-full button').nth(1).click(); await page.waitForTimeout(800);
await page.locator('main tbody tr').first().click(); await page.waitForTimeout(800);
out.rowClick = { url: page.url(), dialog: await page.evaluate(() => !!document.querySelector('[role=dialog]')) };
fs.writeFileSync(S + 'search-details.json', JSON.stringify(out, null, 1));
console.log(Object.keys(out.dialogs), JSON.stringify(out.cardClick), JSON.stringify(out.rowClick), out.applyUrl, out.shareAdded.length);
await browser.close();
